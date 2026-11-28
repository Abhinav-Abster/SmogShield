import { GoogleGenAI, type Content, type ContentListUnion } from "@google/genai";
import { API_CONFIG } from "@/config/constants";
import { buildSystemPrompt } from "@/prompts/systemPrompt";
import { buildUserPrompt } from "@/prompts/userPrompt";
import {
  GeminiPlanOutputSchema,
  type AQIData,
  type CleanAirPlan,
  type GeminiPlanOutput,
  type HouseholdProfile,
} from "@/types";
import {
  ConfigurationError,
  ExternalServiceError,
  SchemaValidationError,
  TimeoutError,
} from "./errors";
import { zodToGeminiSchema } from "./geminiSchema";
import { logger } from "./logger";
import { assembleCleanAirPlan } from "./planAssembler";

const PLACEHOLDER_API_KEY = "your_gemini_api_key_here";
const GEMINI_RESPONSE_SCHEMA = zodToGeminiSchema(GeminiPlanOutputSchema);

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function resolveTimeoutMs(): number {
  const raw = process.env.GEMINI_TIMEOUT_MS;
  if (!raw) return API_CONFIG.GEMINI_DEFAULT_TIMEOUT_MS;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : API_CONFIG.GEMINI_DEFAULT_TIMEOUT_MS;
}

function getGenAIClient(apiKey: string): GoogleGenAI {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: resolveTimeoutMs() },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function stripCodeFences(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith("```json")) {
    return trimmed
      .replace(/^```json\s*/, "")
      .replace(/```$/, "")
      .trim();
  }
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```\s*/, "")
      .replace(/```$/, "")
      .trim();
  }
  return trimmed;
}

type ParseOutcome =
  { ok: true; data: GeminiPlanOutput } | { ok: false; reason: string };

function parseAndValidateGeminiText(rawText: string): ParseOutcome {
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripCodeFences(rawText));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Malformed JSON response";
    return { ok: false, reason: `Invalid JSON: ${message}` };
  }

  const validation = GeminiPlanOutputSchema.safeParse(parsedJson);
  if (!validation.success) {
    return {
      ok: false,
      reason: `Schema validation failed: ${validation.error.message}`,
    };
  }

  return { ok: true, data: validation.data };
}

function classifyProviderError(err: unknown): {
  typedError: Error;
  retryable: boolean;
} {
  const message = err instanceof Error ? err.message : "Unknown Gemini provider error";
  const lower = message.toLowerCase();

  if (
    lower.includes("api_key_invalid") ||
    lower.includes("permission_denied") ||
    lower.includes("401") ||
    lower.includes("403")
  ) {
    return {
      typedError: new ConfigurationError(
        "Google Gemini API key is invalid or lacks permission."
      ),
      retryable: false,
    };
  }

  if (
    lower.includes("deadline_exceeded") ||
    lower.includes("504") ||
    lower.includes("timeout") ||
    (err instanceof Error && err.name === "AbortError")
  ) {
    return {
      typedError: new TimeoutError(
        "Gemini API deadline exceeded before operation could complete.",
        err
      ),
      retryable: false,
    };
  }

  const isTransient =
    lower.includes("429") ||
    lower.includes("500") ||
    lower.includes("502") ||
    lower.includes("503") ||
    lower.includes("rate") ||
    lower.includes("unavailable") ||
    lower.includes("fetch failed");

  return {
    typedError: new ExternalServiceError(
      `Gemini AI service failed: ${message}`,
      message,
      err
    ),
    retryable: isTransient,
  };
}

async function callGemini(
  ai: GoogleGenAI,
  model: string,
  systemPrompt: string,
  contents: ContentListUnion,
  temperature: number
): Promise<string> {
  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: GEMINI_RESPONSE_SCHEMA,
      temperature,
    },
  });

  if (!response.text || response.text.trim() === "") {
    throw new ExternalServiceError("No text response received from Gemini API.");
  }

  return response.text;
}

type AttemptResult =
  | { success: true; data: GeminiPlanOutput }
  | { success: false; responseText: string | null; reason: string };

async function runFirstAttempt(
  ai: GoogleGenAI,
  model: string,
  systemPrompt: string,
  userPrompt: string
): Promise<AttemptResult> {
  try {
    const text = await callGemini(ai, model, systemPrompt, userPrompt, 0.2);
    const parsed = parseAndValidateGeminiText(text);
    if (parsed.ok) {
      return { success: true, data: parsed.data };
    }
    logger.warn("gemini_attempt_1_invalid", { model, reason: parsed.reason });
    return { success: false, responseText: text, reason: parsed.reason };
  } catch (err: unknown) {
    if (err instanceof ExternalServiceError && !err.cause) {
      logger.warn("gemini_attempt_1_empty", { model, reason: err.message });
      return { success: false, responseText: null, reason: err.message };
    }

    const classified = classifyProviderError(err);
    if (!classified.retryable) {
      logger.error("gemini_non_retryable_error", {
        model,
        code:
          classified.typedError instanceof ConfigurationError
            ? "CONFIGURATION_ERROR"
            : "TIMEOUT_ERROR",
      });
      throw classified.typedError;
    }

    logger.warn("gemini_attempt_1_transient_error", {
      model,
      reason: classified.typedError.message,
    });
    return {
      success: false,
      responseText: null,
      reason: classified.typedError.message,
    };
  }
}

async function runRetryAttempt(
  ai: GoogleGenAI,
  model: string,
  systemPrompt: string,
  userPrompt: string,
  firstAttempt: Extract<AttemptResult, { success: false }>
): Promise<GeminiPlanOutput> {
  const repairTurns: Content[] = firstAttempt.responseText
    ? [
        { role: "user", parts: [{ text: userPrompt }] },
        { role: "model", parts: [{ text: firstAttempt.responseText }] },
        {
          role: "user",
          parts: [
            {
              text: `The previous response could not be validated (${firstAttempt.reason}). Output strictly valid JSON conforming to the schema.`,
            },
          ],
        },
      ]
    : [{ role: "user", parts: [{ text: userPrompt }] }];

  try {
    const retryText = await callGemini(ai, model, systemPrompt, repairTurns, 0.1);
    const retryParsed = parseAndValidateGeminiText(retryText);
    if (retryParsed.ok) {
      return retryParsed.data;
    }
    throw new SchemaValidationError(
      `AI response failed schema validation: ${retryParsed.reason}`
    );
  } catch (err: unknown) {
    if (err instanceof SchemaValidationError) {
      throw err;
    }
    throw classifyProviderError(err).typedError;
  }
}

/**
 * Generates a personalized CleanAir plan using Google Gemini and merges it
 * with deterministic telemetry, safety tiers, and verified impact metrics.
 */
export async function generateCleanAirPlan(
  profile: HouseholdProfile,
  aqiData: AQIData
): Promise<CleanAirPlan> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === "" || apiKey === PLACEHOLDER_API_KEY) {
    throw new ConfigurationError(
      "GEMINI_API_KEY is not configured. Please set a valid Google Gemini API key in .env.local."
    );
  }

  const model = process.env.GEMINI_MODEL || API_CONFIG.GEMINI_DEFAULT_MODEL;
  const ai = getGenAIClient(apiKey);
  const systemPrompt = buildSystemPrompt(profile.language);
  const userPrompt = buildUserPrompt(profile, aqiData);

  const firstAttempt = await runFirstAttempt(ai, model, systemPrompt, userPrompt);
  if (firstAttempt.success) {
    return assembleCleanAirPlan(firstAttempt.data, profile, aqiData);
  }

  const retryData = await runRetryAttempt(
    ai,
    model,
    systemPrompt,
    userPrompt,
    firstAttempt
  );
  return assembleCleanAirPlan(retryData, profile, aqiData);
}
