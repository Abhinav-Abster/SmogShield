import { NextRequest, NextResponse } from "next/server";
import { validatePlanRequest } from "@/lib/validation";
import { geocodeCity, fetchAirQualityData } from "@/lib/aqi";
import { generateCleanAirPlan } from "@/lib/ai";
import { globalRateLimiter } from "@/lib/rateLimit";
import { PlanResponse } from "@/types";

export const maxDuration = 60;

/**
 * Extracts client IP safely for rate limiting.
 */
function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}

/**
 * POST /api/plan
 * Generates an air quality plan tailored to household profile.
 */
export async function POST(req: NextRequest): Promise<NextResponse<PlanResponse>> {
  // 1. Per-IP Rate Limiting
  const ip = getClientIp(req);
  const rateLimit = globalRateLimiter.check(ip);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Too many requests. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  // 2. Body Parsing & Validation
  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Malformed JSON body in request",
      },
      { status: 400 }
    );
  }

  const validation = validatePlanRequest(rawBody);
  if (!validation.success || !validation.data) {
    return NextResponse.json(
      {
        success: false,
        error: validation.error || "Invalid input data",
      },
      { status: 400 }
    );
  }

  const profile = validation.data;

  // 3. Geocoding & Air Quality Telemetry
  try {
    const geo = await geocodeCity(profile.city);
    const aqiData = await fetchAirQualityData(
      geo.latitude,
      geo.longitude,
      geo.cityName
    );

    // 4. Plan Generation (AI with deterministic fallback)
    const { plan, isFallback } = await generateCleanAirPlan(profile, aqiData);

    return NextResponse.json(
      {
        success: true,
        data: {
          plan,
          aqiData,
        },
        isFallback,
      },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": String(rateLimit.remaining),
        },
      }
    );
  } catch (err: unknown) {
    const errorMessage =
      err instanceof Error ? err.message : "An unexpected server error occurred";

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
      },
      { status: 500 }
    );
  }
}
