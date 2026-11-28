import { describe, it, expect, vi, beforeEach } from "vitest";
import { geocodeCity, fetchAirQualityData } from "@/lib/aqi";
import { generateCleanAirPlan } from "@/lib/ai";
import { serverCache } from "@/lib/cache";
import {
  ConfigurationError,
  ExternalServiceError,
  NotFoundError,
  SchemaValidationError,
  TimeoutError,
} from "@/lib/errors";
import type { AQIData, GeminiPlanOutput, HouseholdProfile } from "@/types";

const hoistedMocks = vi.hoisted(() => ({
  generateContent: vi.fn(),
}));

vi.mock("@google/genai", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@google/genai")>();
  return {
    ...actual,
    GoogleGenAI: class {
      models = {
        generateContent: hoistedMocks.generateContent,
      };
    },
  };
});

describe("Open-Meteo AQI client (aqi.ts)", () => {
  beforeEach(() => {
    serverCache.clear();
    vi.restoreAllMocks();
  });

  it("geocodes city name and caches result", async () => {
    const mockGeoResponse = {
      results: [
        {
          name: "Berlin",
          country: "Germany",
          admin1: "Berlin",
          latitude: 52.52,
          longitude: 13.4,
        },
      ],
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockGeoResponse,
    });

    const result = await geocodeCity("Berlin");
    expect(result.cityName).toBe("Berlin, Berlin");
    expect(result.latitude).toBeCloseTo(52.52, 2);

    const cachedResult = await geocodeCity("Berlin");
    expect(cachedResult.cityName).toBe("Berlin, Berlin");
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("throws NotFoundError when city is not found", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    });

    await expect(geocodeCity("UnknownFakeCityXYZ")).rejects.toThrow(NotFoundError);
  });

  it("fetches air quality telemetry and computes dominant pollutant", async () => {
    const mockAqiResponse = {
      current: {
        time: new Date().toISOString(),
        us_aqi: 165,
        pm2_5: 85.4,
        pm10: 120.2,
        nitrogen_dioxide: 45.1,
        ozone: 25.0,
        sulphur_dioxide: 8.0,
        carbon_monoxide: 320.0,
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockAqiResponse,
    });

    const data = await fetchAirQualityData(52.52, 13.4, "Berlin, Germany");
    expect(data.aqi).toBe(165);
    expect(data.category).toBe("very_poor");
    expect(data.dominantPollutant).toBe("PM2.5");
    expect(data.pm25).toBeCloseTo(85.4, 1);
    expect(data.isStale).toBe(false);
  });

  it("keeps missing secondary pollutants as null instead of fabricating defaults", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          time: new Date().toISOString(),
          us_aqi: 82,
          pm2_5: 24.5,
          pm10: null,
          nitrogen_dioxide: null,
        },
      }),
    });

    const data = await fetchAirQualityData(40.71, -74.0, "New York, NY");
    expect(data.aqi).toBe(82);
    expect(data.pm25).toBe(24.5);
    expect(data.pm10).toBeNull();
    expect(data.no2).toBeNull();
    expect(data.o3).toBeNull();
    expect(data.so2).toBeNull();
    expect(data.co).toBeNull();
  });

  it("throws ExternalServiceError when us_aqi is missing", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          time: new Date().toISOString(),
          us_aqi: null,
          pm2_5: 20,
        },
      }),
    });

    await expect(fetchAirQualityData(51.5, -0.12, "London, UK")).rejects.toThrow(
      ExternalServiceError
    );
  });

  it("flags stale telemetry when timestamp is older than 6 hours", async () => {
    const oldTime = new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString();
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: {
          time: oldTime,
          us_aqi: 55,
          pm2_5: 15,
        },
      }),
    });

    const data = await fetchAirQualityData(48.85, 2.35, "Paris, France");
    expect(data.isStale).toBe(true);
  });

  it("throws TimeoutError when Open-Meteo aborts", async () => {
    const abortError = new Error("Aborted");
    abortError.name = "AbortError";
    global.fetch = vi.fn().mockRejectedValue(abortError);

    await expect(geocodeCity("TimeoutCity")).rejects.toThrow(TimeoutError);
  });
});

describe("AI generator (ai.ts)", () => {
  const profile: HouseholdProfile = {
    city: "Delhi",
    commuteType: "car",
    homeType: "apartment",
    fuelType: "lpg",
    householdMembers: ["child", "adult"],
    language: "en",
  };

  const aqiData: AQIData = {
    aqi: 215,
    pm25: 140,
    pm10: 195,
    no2: 30,
    o3: 20,
    so2: 5,
    co: 200,
    category: "severe",
    dominantPollutant: "PM2.5",
    cityName: "Delhi, NCT",
    latitude: 28.6,
    longitude: 77.2,
    timestamp: new Date().toISOString(),
  };

  const validGeminiOutput: GeminiPlanOutput = {
    summary: "Severe winter smog in Delhi requires indoor filtration.",
    lowEmissionRoutines: [
      {
        id: "r-1",
        title: "Switch to Metro",
        description: "Avoid morning car commute.",
        impact: "Cuts personal emissions.",
        category: "commute",
      },
      {
        id: "r-2",
        title: "Wear N95 Outdoors",
        description: "Ensure tight facial seal.",
        impact: "Blocks fine particles.",
        category: "protection",
      },
    ],
    indoorAirQualityHacks: [
      {
        id: "h-1",
        title: "Seal Doors",
        description: "Block door gaps with damp towels.",
        impact: "Reduces outdoor smog infiltration.",
        category: "sealing",
      },
    ],
    sustainableAlternatives: [
      {
        id: "a-1",
        title: "Use Electric Induction",
        description: "Prefer electric kettle or induction over open gas flame.",
        impact: "Lowers indoor NO2.",
        category: "fuel",
      },
    ],
    familyAdvice: [
      {
        memberType: "child",
        advice: "Keep children indoors with HEPA filtration.",
      },
      {
        memberType: "adult",
        advice: "Restrict outdoor exercise.",
      },
    ],
    communityActions: [
      {
        id: "c-1",
        action: "Report biomass burning",
        collectiveImpact: "Lowers neighborhood smoke plumes.",
      },
    ],
    cleanAirChallenge: [
      {
        id: "random-id",
        task: "Take metro today",
        impactLabel: "~2.5 kg CO2 saved",
        points: 20,
      },
    ],
  };

  beforeEach(() => {
    hoistedMocks.generateContent.mockReset();
  });

  it("throws ConfigurationError when GEMINI_API_KEY is not configured", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(
      ConfigurationError
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it("throws ConfigurationError when GEMINI_API_KEY is a placeholder", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "your_gemini_api_key_here";

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(
      ConfigurationError
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it("assembles deterministic telemetry, safety tiers, and stable challenge IDs from Gemini output", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-live-key";

    hoistedMocks.generateContent.mockResolvedValue({
      text: JSON.stringify(validGeminiOutput),
    });

    const plan = await generateCleanAirPlan(profile, aqiData);

    expect(plan.city).toBe("Delhi, NCT");
    expect(plan.aqiLevel).toBe("severe");
    expect(plan.dominantPollutant).toBe("PM2.5");
    expect(plan.emergencyNotice).toContain("seek immediate medical care");
    expect(plan.disclaimer).toBe("General guidance, not medical advice.");
    expect(plan.familyMode).toHaveLength(2);
    expect(plan.familyMode[0]?.safeToGoOutside).toBe("unsafe");
    expect(plan.familyMode[0]?.recommendedMask).toBe("Certified N95 / FFP2");
    expect(plan.cleanAirChallenge[0]?.id).toBe("daily-challenge-1");
    expect(plan.lowEmissionRoutines[0]?.impact).toContain(
      "Approximately 2.5 kg CO₂ avoided"
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it("retries once when attempt 1 returns malformed JSON and succeeds on attempt 2", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-live-key";

    hoistedMocks.generateContent
      .mockResolvedValueOnce({ text: "{bad json" })
      .mockResolvedValueOnce({ text: JSON.stringify(validGeminiOutput) });

    const plan = await generateCleanAirPlan(profile, aqiData);
    expect(hoistedMocks.generateContent).toHaveBeenCalledTimes(2);
    expect(plan.city).toBe("Delhi, NCT");

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it("throws SchemaValidationError when both attempts fail validation", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-live-key";

    hoistedMocks.generateContent
      .mockResolvedValueOnce({ text: JSON.stringify({ summary: "" }) })
      .mockResolvedValueOnce({ text: JSON.stringify({ summary: "" }) });

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(
      SchemaValidationError
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });

  it("throws TimeoutError immediately on DEADLINE_EXCEEDED without retrying", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-live-key";

    hoistedMocks.generateContent.mockRejectedValueOnce(
      new Error("504 DEADLINE_EXCEEDED")
    );

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(TimeoutError);
    expect(hoistedMocks.generateContent).toHaveBeenCalledTimes(1);

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });
});
