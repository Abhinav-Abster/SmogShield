import Anthropic from "@anthropic-ai/sdk";
import {
  AQIData,
  CleanAirPlan,
  CleanAirPlanSchema,
  HouseholdProfile,
} from "@/types";
import { buildSystemPrompt } from "@/prompts/systemPrompt";
import { buildUserPrompt } from "@/prompts/userPrompt";
import { generateFallbackPlan } from "./fallback";

const CLAUDE_DEFAULT_MODEL = "claude-3-5-sonnet-20241022";
const AI_TIMEOUT_MS = 14000;
const MAX_OUTPUT_TOKENS = 2500;

/**
 * Extracts and cleans JSON content from Claude's response text.
 */
function extractJSON(rawText: string): unknown {
  let cleaned = rawText.trim();
  // Strip markdown code fences if model wrapped in ```json ... ```
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

/**
 * Calls Anthropic Claude to generate a tailored CleanAir plan.
 * Validates against CleanAirPlanSchema with a 1-time retry on schema failure,
 * and gracefully falls back to deterministic rule-based plan if unavailable.
 * 
 * @param profile - Validated household profile.
 * @param aqiData - Real Open-Meteo telemetry.
 * @returns Fully validated CleanAirPlan.
 */
export async function generateCleanAirPlan(
  profile: HouseholdProfile,
  aqiData: AQIData
): Promise<{ plan: CleanAirPlan; isFallback: boolean }> {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // If no key or placeholder key is configured, immediately provide deterministic fallback
  if (!apiKey || apiKey.trim() === "" || apiKey === "your_anthropic_api_key_here") {
    return {
      plan: generateFallbackPlan(profile, aqiData),
      isFallback: true,
    };
  }

  const model = process.env.ANTHROPIC_MODEL || CLAUDE_DEFAULT_MODEL;
  const anthropic = new Anthropic({
    apiKey,
    timeout: AI_TIMEOUT_MS,
  });

  const systemPrompt = buildSystemPrompt(profile.language);
  const userPrompt = buildUserPrompt(profile, aqiData);

  // Attempt 1: Initial Generation
  try {
    const response = await anthropic.messages.create({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.2,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    const firstBlock = response.content[0];
    if (!firstBlock || firstBlock.type !== "text") {
      throw new Error("No text response from AI");
    }

    const parsedJson = extractJSON(firstBlock.text);
    const validation = CleanAirPlanSchema.safeParse(parsedJson);

    if (validation.success) {
      return { plan: validation.data, isFallback: false };
    }

    // Attempt 2: Retry with validation error feedback
    const retryFeedback = `The previous JSON response did not match the expected schema: ${validation.error.message}. Please output strictly valid JSON meeting all schema fields.`;
    const retryResponse = await anthropic.messages.create({
      model,
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: 0.1,
      system: systemPrompt,
      messages: [
        { role: "user", content: userPrompt },
        { role: "assistant", content: firstBlock.text },
        { role: "user", content: retryFeedback },
      ],
    });

    const retryBlock = retryResponse.content[0];
    if (retryBlock && retryBlock.type === "text") {
      const retryJson = extractJSON(retryBlock.text);
      const retryValidation = CleanAirPlanSchema.safeParse(retryJson);
      if (retryValidation.success) {
        return { plan: retryValidation.data, isFallback: false };
      }
    }
  } catch {
    // If Claude API fails, times out, or errors out, fallback immediately
  }

  return {
    plan: generateFallbackPlan(profile, aqiData),
    isFallback: true,
  };
}
