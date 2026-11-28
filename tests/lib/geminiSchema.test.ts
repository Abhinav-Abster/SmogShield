import { describe, it, expect } from "vitest";
import { Type } from "@google/genai";
import { zodToGeminiSchema } from "@/lib/geminiSchema";
import { GeminiPlanOutputSchema } from "@/types";

describe("zodToGeminiSchema", () => {
  it("derives Gemini responseSchema cleanly from canonical GeminiPlanOutputSchema", () => {
    const schema = zodToGeminiSchema(GeminiPlanOutputSchema);

    expect(schema.type).toBe(Type.OBJECT);
    expect(schema.properties?.summary?.type).toBe(Type.STRING);
    expect(schema.properties?.lowEmissionRoutines?.type).toBe(Type.ARRAY);
    expect(schema.properties?.familyAdvice?.type).toBe(Type.ARRAY);

    const familyItemProps = schema.properties?.familyAdvice?.items?.properties;
    expect(familyItemProps?.memberType?.type).toBe(Type.STRING);
    expect(familyItemProps?.memberType?.enum).toEqual([
      "child",
      "adult",
      "elderly",
      "asthma_sensitive",
    ]);

    const challengeProps = schema.properties?.cleanAirChallenge?.items?.properties;
    expect(challengeProps?.points?.type).toBe(Type.INTEGER);
  });
});
