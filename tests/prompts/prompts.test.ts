import { describe, it, expect } from "vitest";
import { buildSystemPrompt } from "@/prompts/systemPrompt";
import { buildUserPrompt } from "@/prompts/userPrompt";
import { AQIData, HouseholdProfile } from "@/types";

describe("prompts builders", () => {
  it("builds English system prompt with required operational constraints", () => {
    const prompt = buildSystemPrompt("en");
    expect(prompt).toContain("CleanAir Companion");
    expect(prompt).toContain("USE ONLY THE REAL AQI NUMBERS PROVIDED");
    expect(prompt).toContain("NO MEDICAL DIAGNOSIS");
    expect(prompt).toContain("General guidance, not medical advice.");
    expect(prompt).toContain("HONEST IMPACT METRICS");
    expect(prompt).toContain("English");
  });

  it("builds Hindi system prompt with Devanagari output instruction", () => {
    const prompt = buildSystemPrompt("hi");
    expect(prompt).toContain("Hindi (हिन्दी)");
    expect(prompt).toContain("Devanagari script");
  });

  it("builds structured user prompt embedding real telemetry data safely", () => {
    const mockProfile: HouseholdProfile = {
      city: "Delhi <script>",
      commuteType: "bus_metro",
      homeType: "apartment",
      fuelType: "lpg",
      householdMembers: ["child", "adult"],
      language: "en",
    };

    const mockAqi: AQIData = {
      aqi: 280,
      pm25: 180,
      pm10: 290,
      no2: 50,
      o3: 20,
      so2: 15,
      co: 500,
      category: "severe",
      dominantPollutant: "PM2.5",
      cityName: "Delhi, NCT",
      latitude: 28.6,
      longitude: 77.2,
      timestamp: "2026-11-22T00:00:00Z",
    };

    const userPrompt = buildUserPrompt(mockProfile, mockAqi);
    expect(userPrompt).toContain("realtimeAirQualityTelemetry");
    expect(userPrompt).toContain('"aqiIndexUS": 280');
    expect(userPrompt).toContain('"dominantPollutant": "PM2.5"');
    expect(userPrompt).toContain('"commuteMode": "bus_metro"');
    expect(userPrompt).not.toContain("<script>");
  });
});
