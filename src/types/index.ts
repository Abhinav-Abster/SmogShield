import { z } from "zod";
import { APP_CONFIG } from "@/config/constants";
import type { ErrorCode } from "@/lib/errors";

export const COMMUTE_TYPES = [
  "walk",
  "bike",
  "bus_metro",
  "car",
  "two_wheeler",
] as const;
export type CommuteType = (typeof COMMUTE_TYPES)[number];

export const HOME_TYPES = ["apartment", "house"] as const;
export type HomeType = (typeof HOME_TYPES)[number];

export const FUEL_TYPES = [
  "lpg",
  "electric_induction",
  "biomass_wood",
  "coal_kerosene",
] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

export const MEMBER_TYPES = ["child", "adult", "elderly", "asthma_sensitive"] as const;
export type MemberType = (typeof MEMBER_TYPES)[number];

export const SUPPORTED_LANGUAGES = ["en", "hi"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const AQI_CATEGORIES = [
  "good",
  "moderate",
  "poor",
  "very_poor",
  "severe",
] as const;
export type AQICategory = (typeof AQI_CATEGORIES)[number];

export const OUTDOOR_SAFETY = ["safe", "caution", "unsafe"] as const;
export type OutdoorSafety = (typeof OUTDOOR_SAFETY)[number];

/**
 * Household profile input validated on API requests.
 */
export const HouseholdProfileSchema = z.object({
  city: z
    .string()
    .trim()
    .min(1, { message: "City name is required" })
    .max(APP_CONFIG.MAX_CITY_LENGTH, {
      message: `City name cannot exceed ${APP_CONFIG.MAX_CITY_LENGTH} characters`,
    })
    .regex(/^[a-zA-Z\s,.-]+$/, {
      message: "City name contains invalid characters",
    }),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  commuteType: z.enum(COMMUTE_TYPES, {
    errorMap: () => ({ message: "Invalid commute type" }),
  }),
  homeType: z.enum(HOME_TYPES, {
    errorMap: () => ({ message: "Invalid home type" }),
  }),
  fuelType: z.enum(FUEL_TYPES, {
    errorMap: () => ({ message: "Invalid fuel type" }),
  }),
  householdMembers: z
    .array(z.enum(MEMBER_TYPES))
    .min(1, { message: "Select at least one household member type" })
    .max(APP_CONFIG.MAX_HOUSEHOLD_MEMBERS, {
      message: `Maximum ${APP_CONFIG.MAX_HOUSEHOLD_MEMBERS} member selections allowed`,
    }),
  language: z.enum(SUPPORTED_LANGUAGES).default(APP_CONFIG.DEFAULT_LANGUAGE),
});

export type HouseholdProfile = z.infer<typeof HouseholdProfileSchema>;

/**
 * Verified air quality telemetry schema.
 * Secondary pollutant readings may be null when a station does not report them.
 */
export const AQIDataSchema = z.object({
  aqi: z.number().min(0),
  pm25: z.number().min(0).nullable(),
  pm10: z.number().min(0).nullable(),
  no2: z.number().min(0).nullable(),
  o3: z.number().min(0).nullable(),
  so2: z.number().min(0).nullable(),
  co: z.number().min(0).nullable(),
  category: z.enum(AQI_CATEGORIES),
  dominantPollutant: z.string().min(1),
  cityName: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timestamp: z.string().min(1),
  isStale: z.boolean().optional(),
});

export type AQIData = z.infer<typeof AQIDataSchema>;

/**
 * Open-Meteo Geocoding API response schema.
 */
export const OpenMeteoGeocodingResponseSchema = z.object({
  results: z
    .array(
      z.object({
        name: z.string().min(1),
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        country: z.string().optional(),
        admin1: z.string().optional(),
      })
    )
    .optional(),
});

/**
 * Open-Meteo Air Quality API response schema.
 */
export const OpenMeteoAirQualityResponseSchema = z.object({
  current: z
    .object({
      time: z.string().min(1),
      us_aqi: z.number().finite().min(0).nullable().optional(),
      pm2_5: z.number().finite().min(0).nullable().optional(),
      pm10: z.number().finite().min(0).nullable().optional(),
      nitrogen_dioxide: z.number().finite().min(0).nullable().optional(),
      ozone: z.number().finite().min(0).nullable().optional(),
      sulphur_dioxide: z.number().finite().min(0).nullable().optional(),
      carbon_monoxide: z.number().finite().min(0).nullable().optional(),
    })
    .optional(),
});

export const PlanItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  impact: z.string().min(1),
  category: z.string().min(1).default("routine"),
});

export type PlanItem = z.infer<typeof PlanItemSchema>;

export const FamilyMemberAdviceSchema = z.object({
  memberType: z.enum(MEMBER_TYPES),
  safeToGoOutside: z.enum(OUTDOOR_SAFETY),
  advice: z.string().min(1),
  recommendedMask: z.string().min(1),
});

export type FamilyMemberAdvice = z.infer<typeof FamilyMemberAdviceSchema>;

export const GeminiFamilyAdviceItemSchema = z.object({
  memberType: z.enum(MEMBER_TYPES),
  advice: z.string().min(1),
});

export const CommunityActionSchema = z.object({
  id: z.string().min(1),
  action: z.string().min(1),
  collectiveImpact: z.string().min(1),
});

export type CommunityAction = z.infer<typeof CommunityActionSchema>;

export const ChallengeItemSchema = z.object({
  id: z.string().min(1),
  task: z.string().min(1),
  impactLabel: z.string().min(1),
  points: z.number().int().positive().default(10),
});

export type ChallengeItem = z.infer<typeof ChallengeItemSchema>;

/**
 * Canonical schema for Gemini's structured natural-language & personalization output.
 * Factual telemetry, AQI tiers, outdoor safety classifications, mask specs,
 * emergency notices, and disclaimers are merged deterministically on the server.
 */
export const GeminiPlanOutputSchema = z.object({
  summary: z.string().min(1),
  lowEmissionRoutines: z.array(PlanItemSchema).min(1),
  indoorAirQualityHacks: z.array(PlanItemSchema).min(1),
  sustainableAlternatives: z.array(PlanItemSchema).min(1),
  familyAdvice: z.array(GeminiFamilyAdviceItemSchema).min(1),
  communityActions: z.array(CommunityActionSchema).min(1),
  cleanAirChallenge: z.array(ChallengeItemSchema).min(1),
});

export type GeminiPlanOutput = z.infer<typeof GeminiPlanOutputSchema>;

/**
 * Full assembled CleanAir plan validated and returned to clients.
 */
export const CleanAirPlanSchema = z.object({
  summary: z.string().min(1),
  aqiLevel: z.enum(AQI_CATEGORIES),
  city: z.string().min(1),
  dominantPollutant: z.string().min(1),
  lowEmissionRoutines: z.array(PlanItemSchema).min(1),
  indoorAirQualityHacks: z.array(PlanItemSchema).min(1),
  sustainableAlternatives: z.array(PlanItemSchema).min(1),
  familyMode: z.array(FamilyMemberAdviceSchema).min(1),
  communityActions: z.array(CommunityActionSchema).min(1),
  cleanAirChallenge: z.array(ChallengeItemSchema).min(1),
  emergencyNotice: z
    .string()
    .nullish()
    .transform((val) => val ?? undefined),
  disclaimer: z.string().min(1),
  generatedAt: z.string().min(1),
});

export type CleanAirPlan = z.infer<typeof CleanAirPlanSchema>;

export const PlanRequestSchema = HouseholdProfileSchema;
export type PlanRequest = z.infer<typeof PlanRequestSchema>;

/**
 * Discriminated union schema for POST /api/plan responses.
 */
export const PlanResponseSchema = z.discriminatedUnion("success", [
  z.object({
    success: z.literal(true),
    data: z.object({
      plan: CleanAirPlanSchema,
      aqiData: AQIDataSchema,
    }),
  }),
  z.object({
    success: z.literal(false),
    error: z.string().min(1),
    errorCode: z.string().optional(),
  }),
]);

export type PlanResponse =
  | {
      success: true;
      data: {
        plan: CleanAirPlan;
        aqiData: AQIData;
      };
    }
  | {
      success: false;
      error: string;
      errorCode?: ErrorCode | string;
    };

/**
 * Discriminated union for validation results.
 */
export type ValidationResult<T> =
  { success: true; data: T } | { success: false; error: string };

/**
 * Discriminated union for asynchronous UI state.
 */
export type AsyncPlanState =
  | { status: "idle" }
  | { status: "loading"; profile: HouseholdProfile }
  | {
      status: "success";
      plan: CleanAirPlan;
      aqiData: AQIData;
      profile: HouseholdProfile;
    }
  | {
      status: "error";
      error: string;
      lastProfile: HouseholdProfile | null;
    };

/**
 * Persisted localStorage schema for daily clean air challenges.
 */
export const DailyChallengeStorageSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  completedIds: z.array(z.string().min(1)),
});

export type DailyChallengeStorage = z.infer<typeof DailyChallengeStorageSchema>;
