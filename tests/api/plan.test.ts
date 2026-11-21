import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST } from "@/app/api/plan/route";
import { NextRequest } from "next/server";
import * as aqiModule from "@/lib/aqi";
import * as aiModule from "@/lib/ai";
import { globalRateLimiter } from "@/lib/rateLimit";
import { generateFallbackPlan } from "@/lib/fallback";

vi.mock("@/lib/aqi");
vi.mock("@/lib/ai");

describe("POST /api/plan", () => {
  const validPayload = {
    city: "London",
    commuteType: "bus_metro",
    homeType: "apartment",
    fuelType: "electric_induction",
    householdMembers: ["adult", "child"],
    language: "en",
  };

  const mockGeo = {
    cityName: "London, Greater London",
    latitude: 51.5,
    longitude: -0.12,
  };

  const mockAqi = {
    aqi: 45,
    pm25: 12,
    pm10: 20,
    no2: 18,
    o3: 25,
    so2: 4,
    co: 150,
    category: "good" as const,
    dominantPollutant: "PM2.5",
    cityName: "London, Greater London",
    latitude: 51.5,
    longitude: -0.12,
    timestamp: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    globalRateLimiter.reset();

    vi.spyOn(aqiModule, "geocodeCity").mockResolvedValue(mockGeo);
    vi.spyOn(aqiModule, "fetchAirQualityData").mockResolvedValue(mockAqi);
  });

  it("returns 200 with plan data on valid request", async () => {
    const mockPlan = generateFallbackPlan(validPayload as any, mockAqi);
    vi.spyOn(aiModule, "generateCleanAirPlan").mockResolvedValue({
      plan: mockPlan,
      isFallback: false,
    });

    const req = new NextRequest("http://localhost:3000/api/plan", {
      method: "POST",
      body: JSON.stringify(validPayload),
      headers: { "x-forwarded-for": "127.0.0.1" },
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.plan.city).toBe("London, Greater London");
    expect(json.isFallback).toBe(false);
  });

  it("returns 400 when body fails Zod validation", async () => {
    const invalidPayload = { ...validPayload, city: "" };
    const req = new NextRequest("http://localhost:3000/api/plan", {
      method: "POST",
      body: JSON.stringify(invalidPayload),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toContain("City name is required");
  });

  it("handles AI failure gracefully by returning fallback plan with 200", async () => {
    const fallbackPlan = generateFallbackPlan(validPayload as any, mockAqi);
    vi.spyOn(aiModule, "generateCleanAirPlan").mockResolvedValue({
      plan: fallbackPlan,
      isFallback: true,
    });

    const req = new NextRequest("http://localhost:3000/api/plan", {
      method: "POST",
      body: JSON.stringify(validPayload),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.isFallback).toBe(true);
    expect(json.data.plan.lowEmissionRoutines.length).toBeGreaterThan(0);
  });

  it("returns 429 when IP rate limit is exceeded", async () => {
    // Deplete rate limit tokens
    for (let i = 0; i < 20; i++) {
      globalRateLimiter.check("10.0.0.1");
    }

    const req = new NextRequest("http://localhost:3000/api/plan", {
      method: "POST",
      body: JSON.stringify(validPayload),
      headers: { "x-forwarded-for": "10.0.0.1" },
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(429);
    expect(json.success).toBe(false);
    expect(json.error).toContain("Too many requests");
    expect(res.headers.get("Retry-After")).toBeDefined();
  });
});
