import { describe, it, expect, vi, beforeEach } from "vitest";
import { geocodeCity, fetchAirQualityData } from "@/lib/aqi";
import { generateCleanAirPlan } from "@/lib/ai";
import { serverCache } from "@/lib/cache";
import { AQIData, HouseholdProfile } from "@/types";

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
    expect(result.latitude).toBe(52.52);

    // Second call should come from cache without refetching
    const cachedResult = await geocodeCity("Berlin");
    expect(cachedResult.cityName).toBe("Berlin, Berlin");
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("throws clear error when city is not found", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    });

    await expect(geocodeCity("UnknownFakeCityXYZ")).rejects.toThrow(
      'City "UnknownFakeCityXYZ" could not be found'
    );
  });

  it("fetches air quality telemetry and computes dominant pollutant", async () => {
    const mockAqiResponse = {
      current: {
        time: "2026-11-22T01:00:00Z",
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
    expect(data.pm25).toBe(85.4);
  });
});

describe("AI generator (ai.ts)", () => {
  const profile: HouseholdProfile = {
    city: "Delhi",
    commuteType: "bus_metro",
    homeType: "apartment",
    fuelType: "lpg",
    householdMembers: ["child", "adult"],
    language: "en",
  };

  const aqiData: AQIData = {
    aqi: 110,
    pm25: 65,
    pm10: 95,
    no2: 30,
    o3: 20,
    so2: 5,
    co: 200,
    category: "poor",
    dominantPollutant: "PM2.5",
    cityName: "Delhi",
    latitude: 28.6,
    longitude: 77.2,
    timestamp: new Date().toISOString(),
  };

  it("throws a clear error when GEMINI_API_KEY is not configured", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(
      /GEMINI_API_KEY is not configured/i
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it("throws a clear error when GEMINI_API_KEY is a placeholder", async () => {
    const originalKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "your_gemini_api_key_here";

    await expect(generateCleanAirPlan(profile, aqiData)).rejects.toThrow(
      /GEMINI_API_KEY is not configured/i
    );

    if (originalKey !== undefined) {
      process.env.GEMINI_API_KEY = originalKey;
    } else {
      delete process.env.GEMINI_API_KEY;
    }
  });
});
