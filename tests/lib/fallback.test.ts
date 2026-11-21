import { describe, it, expect } from "vitest";
import { generateFallbackPlan } from "@/lib/fallback";
import { AQIData, CleanAirPlanSchema, HouseholdProfile } from "@/types";

describe("fallback plan generator", () => {
  const baseProfile: HouseholdProfile = {
    city: "Mumbai",
    commuteType: "car",
    homeType: "apartment",
    fuelType: "lpg",
    householdMembers: ["child", "adult", "elderly", "asthma_sensitive"],
    language: "en",
  };

  const createAQIData = (category: "good" | "moderate" | "poor" | "very_poor" | "severe", aqi: number): AQIData => ({
    aqi,
    pm25: aqi * 0.6,
    pm10: aqi * 1.1,
    no2: 24,
    o3: 30,
    so2: 5,
    co: 300,
    category,
    dominantPollutant: "PM2.5",
    cityName: "Mumbai, Maharashtra",
    latitude: 19.07,
    longitude: 72.87,
    timestamp: new Date().toISOString(),
  });

  it("produces schema-compliant plans for all AQI tiers", () => {
    const tiers = [
      { cat: "good" as const, aqi: 25 },
      { cat: "moderate" as const, aqi: 75 },
      { cat: "poor" as const, aqi: 125 },
      { cat: "very_poor" as const, aqi: 175 },
      { cat: "severe" as const, aqi: 350 },
    ];

    for (const { cat, aqi } of tiers) {
      const aqiData = createAQIData(cat, aqi);
      const plan = generateFallbackPlan(baseProfile, aqiData);

      // Must strictly conform to Zod schema
      const parseResult = CleanAirPlanSchema.safeParse(plan);
      expect(parseResult.success).toBe(true);

      // Verify sections exist
      expect(plan.lowEmissionRoutines.length).toBeGreaterThanOrEqual(3);
      expect(plan.indoorAirQualityHacks.length).toBeGreaterThanOrEqual(3);
      expect(plan.sustainableAlternatives.length).toBeGreaterThanOrEqual(3);
      expect(plan.familyMode.length).toBe(4);

      // Every item must have an honest impact statement
      for (const item of [...plan.lowEmissionRoutines, ...plan.indoorAirQualityHacks, ...plan.sustainableAlternatives]) {
        expect(item.impact).toBeTruthy();
        expect(item.impact.length).toBeGreaterThan(10);
      }
    }
  });

  it("includes emergency medical note during severe or very poor AQI", () => {
    const severePlan = generateFallbackPlan(
      baseProfile,
      createAQIData("severe", 380)
    );
    expect(severePlan.emergencyNotice).toBeDefined();
    expect(severePlan.emergencyNotice).toContain("trouble breathing");

    const goodPlan = generateFallbackPlan(
      baseProfile,
      createAQIData("good", 30)
    );
    expect(goodPlan.emergencyNotice).toBeUndefined();
  });

  it("generates Hindi localized content when requested", () => {
    const hindiProfile: HouseholdProfile = {
      ...baseProfile,
      language: "hi",
    };
    const plan = generateFallbackPlan(
      hindiProfile,
      createAQIData("moderate", 85)
    );

    expect(plan.summary).toContain("वायु गुणवत्ता");
    expect(plan.lowEmissionRoutines[0].title).toBeDefined();
    expect(plan.familyMode[0].advice).toBeDefined();
  });
});
