import { NextRequest, NextResponse } from "next/server";
import { generateCleanAirPlan } from "@/lib/ai";
import { fetchAirQualityData, geocodeCity } from "@/lib/aqi";
import { RateLimitError, toSafeErrorResponse, ValidationError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { globalRateLimiter } from "@/lib/rateLimit";
import { validatePlanRequest } from "@/lib/validation";
import type { PlanResponse } from "@/types";

export const maxDuration = 60;

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "127.0.0.1";
  }
  const realIp = req.headers.get("x-real-ip");
  if (realIp) {
    return realIp.trim();
  }
  return "127.0.0.1";
}

function errorResponse(err: unknown): NextResponse<PlanResponse> {
  const safe = toSafeErrorResponse(err);
  const headers: Record<string, string> = {};
  if (safe.retryAfterSeconds !== undefined) {
    headers["Retry-After"] = String(safe.retryAfterSeconds);
    headers["X-RateLimit-Remaining"] = "0";
  }

  return NextResponse.json(
    {
      success: false,
      error: safe.message,
      errorCode: safe.code,
    },
    {
      status: safe.statusCode,
      headers,
    }
  );
}

/**
 * POST /api/plan
 * Generates an air quality plan tailored to household profile using live
 * Open-Meteo telemetry and Google Gemini personalization.
 */
export async function POST(req: NextRequest): Promise<NextResponse<PlanResponse>> {
  const ip = getClientIp(req);
  const rateLimit = globalRateLimiter.check(ip);

  if (!rateLimit.allowed) {
    logger.warn("plan_rate_limit_exceeded", {
      retryAfterSeconds: rateLimit.retryAfterSeconds,
    });
    return errorResponse(new RateLimitError(rateLimit.retryAfterSeconds));
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch (err: unknown) {
    return errorResponse(new ValidationError("Malformed JSON body in request", err));
  }

  const validation = validatePlanRequest(rawBody);
  if (!validation.success) {
    return errorResponse(new ValidationError(validation.error));
  }

  const profile = validation.data;

  try {
    const geo = await geocodeCity(profile.city);
    const aqiData = await fetchAirQualityData(
      geo.latitude,
      geo.longitude,
      geo.cityName
    );
    const plan = await generateCleanAirPlan(profile, aqiData);

    logger.info("plan_generated", {
      aqiCategory: aqiData.category,
      language: profile.language,
      memberCount: profile.householdMembers.length,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          plan,
          aqiData,
        },
      },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": String(rateLimit.remaining),
        },
      }
    );
  } catch (err: unknown) {
    const safe = toSafeErrorResponse(err);
    logger.error("plan_generation_failed", {
      code: safe.code,
      statusCode: safe.statusCode,
      message: safe.message,
    });
    return errorResponse(err);
  }
}
