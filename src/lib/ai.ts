import { GoogleGenAI, Type } from "@google/genai";
import {
  AQIData,
  CleanAirPlan,
  CleanAirPlanSchema,
  HouseholdProfile,
} from "@/types";
import { buildSystemPrompt } from "@/prompts/systemPrompt";
import { buildUserPrompt } from "@/prompts/userPrompt";

const GEMINI_DEFAULT_MODEL = "gemini-2.0-flash";
const AI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 120000;

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

/**
 * Returns a cached GoogleGenAI instance or initializes a new one.
 */
function getGenAIClient(apiKey: string): GoogleGenAI {
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: { timeout: AI_TIMEOUT_MS },
    });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

const planItemProperties = {
  id: { type: Type.STRING },
  title: { type: Type.STRING },
  description: { type: Type.STRING },
  impact: { type: Type.STRING },
  category: { type: Type.STRING },
};

const planItemRequired = ["id", "title", "description", "impact", "category"];

const cleanAirPlanResponseSchema = {
  type: Type.OBJECT,
  properties: {
    summary: { type: Type.STRING },
    aqiLevel: {
      type: Type.STRING,
      enum: ["good", "moderate", "poor", "very_poor", "severe"],
    },
    city: { type: Type.STRING },
    dominantPollutant: { type: Type.STRING },
    lowEmissionRoutines: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: planItemProperties,
        required: planItemRequired,
      },
    },
    indoorAirQualityHacks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: planItemProperties,
        required: planItemRequired,
      },
    },
    sustainableAlternatives: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: planItemProperties,
        required: planItemRequired,
      },
    },
    familyMode: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          memberType: {
            type: Type.STRING,
            enum: ["child", "adult", "elderly", "asthma_sensitive"],
          },
          safeToGoOutside: {
            type: Type.STRING,
            enum: ["safe", "caution", "unsafe"],
          },
          advice: { type: Type.STRING },
          recommendedMask: { type: Type.STRING },
        },
        required: ["memberType", "safeToGoOutside", "advice", "recommendedMask"],
      },
    },
    communityActions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          action: { type: Type.STRING },
          collectiveImpact: { type: Type.STRING },
        },
        required: ["id", "action", "collectiveImpact"],
      },
    },
    cleanAirChallenge: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          task: { type: Type.STRING },
          impactLabel: { type: Type.STRING },
          points: { type: Type.INTEGER },
        },
        required: ["id", "task", "impactLabel", "points"],
      },
    },
    emergencyNotice: { type: Type.STRING },
    disclaimer: { type: Type.STRING },
    isFallback: { type: Type.BOOLEAN },
    generatedAt: { type: Type.STRING },
  },
  required: [
    "summary",
    "aqiLevel",
    "city",
    "dominantPollutant",
    "lowEmissionRoutines",
    "indoorAirQualityHacks",
    "sustainableAlternatives",
    "familyMode",
    "communityActions",
    "cleanAirChallenge",
    "disclaimer",
    "isFallback",
    "generatedAt",
  ],
};

/**
 * Extracts and cleans JSON content from model response text.
 */
function extractJSON(rawText: string): unknown {
  let cleaned = rawText.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/, "").replace(/```$/, "").trim();
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/, "").replace(/```$/, "").trim();
  }
  return JSON.parse(cleaned);
}

/**
 * Calls Google Gemini to generate a tailored CleanAir plan.
 * Validates against CleanAirPlanSchema with a 1-time retry on schema failure.
 * Throws a descriptive error if the API key is missing or if AI generation fails.
 *
 * @param profile - Validated household profile.
 * @param aqiData - Real Open-Meteo telemetry.
 * @returns Fully validated CleanAirPlan.
 */
export async function generateCleanAirPlan(
  profile: HouseholdProfile,
  aqiData: AQIData
): Promise<{ plan: CleanAirPlan; isFallback: boolean }> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey.trim() === "" || apiKey === "your_gemini_api_key_here") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please set a valid Google Gemini API key in .env.local."
    );
  }

  const model = process.env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL;
  const ai = getGenAIClient(apiKey);

  const systemPrompt = buildSystemPrompt(profile.language);
  const userPrompt = buildUserPrompt(profile, aqiData);

  // Attempt 1: Initial Generation
  const response = await ai.models.generateContent({
    model,
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: cleanAirPlanResponseSchema,
      temperature: 0.2,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("No text response received from Gemini API.");
  }

  const parsedJson = extractJSON(responseText);
  const validation = CleanAirPlanSchema.safeParse(parsedJson);

  if (validation.success) {
    return {
      plan: { ...validation.data, isFallback: false },
      isFallback: false,
    };
  }

  // Attempt 2: Retry with validation error feedback
  const retryFeedback = `The previous JSON response did not match the expected schema: ${validation.error.message}. Please output strictly valid JSON meeting all schema fields.`;
  const retryResponse = await ai.models.generateContent({
    model,
    contents: [
      { role: "user", parts: [{ text: userPrompt }] },
      { role: "model", parts: [{ text: responseText }] },
      { role: "user", parts: [{ text: retryFeedback }] },
    ],
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      responseSchema: cleanAirPlanResponseSchema,
      temperature: 0.1,
    },
  });

  const retryText = retryResponse.text;
  if (retryText) {
    const retryJson = extractJSON(retryText);
    const retryValidation = CleanAirPlanSchema.safeParse(retryJson);
    if (retryValidation.success) {
      return {
        plan: { ...retryValidation.data, isFallback: false },
        isFallback: false,
      };
    }
    throw new Error(
      `AI response failed schema validation: ${retryValidation.error.message}`
    );
  }

  throw new Error(
    `AI response failed schema validation: ${validation.error.message}`
  );
}
