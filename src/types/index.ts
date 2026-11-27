import { z } from "zod";

/**
 * Commute modes available for household selection.
 */
export const COMMUTE_TYPES = [
  "walk",
  "bike",
  "bus_metro",
  "car",
  "two_wheeler",
] as const;
export type CommuteType = (typeof COMMUTE_TYPES)[number];

/**
 * Household residential dwelling types.
 */
export const HOME_TYPES = ["apartment", "house"] as const;
export type HomeType = (typeof HOME_TYPES)[number];

/**
 * Cooking and domestic heating fuel sources.
 */
export const FUEL_TYPES = [
  "lpg",
  "electric_induction",
  "biomass_wood",
  "coal_kerosene",
] as const;
export type FuelType = (typeof FUEL_TYPES)[number];

/**
 * Categories of household members requiring tailored guidance.
 */
export const MEMBER_TYPES = [
  "child",
  "adult",
  "elderly",
  "asthma_sensitive",
] as const;
export type MemberType = (typeof MEMBER_TYPES)[number];

/**
 * Supported UI and AI generation languages.
 */
export const SUPPORTED_LANGUAGES = ["en", "hi"] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Standard Air Quality Index classification categories.
 */
export const AQI_CATEGORIES = [
  "good",
  "moderate",
  "poor",
  "very_poor",
  "severe",
] as const;
export type AQICategory = (typeof AQI_CATEGORIES)[number];

/**
 * Safety indicator for venturing outdoors.
 */
export const OUTDOOR_SAFETY = ["safe", "caution", "unsafe"] as const;
export type OutdoorSafety = (typeof OUTDOOR_SAFETY)[number];

/**
 * Zod schema for household profile validation.
 */
export const HouseholdProfileSchema = z.object({
  city: z
    .string()
    .trim()
    .min(1, { message: "City name is required" })
    .max(100, { message: "City name cannot exceed 100 characters" })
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
    .max(10, { message: "Maximum 10 member selections allowed" }),
  language: z.enum(SUPPORTED_LANGUAGES).default("en"),
});

export type HouseholdProfile = z.infer<typeof HouseholdProfileSchema>;

/**
 * Air quality telemetry fetched from Open-Meteo.
 */
export interface AQIData {
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  o3: number;
  so2: number;
  co: number;
  category: AQICategory;
  dominantPollutant: string;
  cityName: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

/**
 * Structured recommendation item with verified impact.
 */
export const PlanItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  description: z.string().min(1),
  impact: z.string().min(1),
  category: z.string().default("routine"),
});

export type PlanItem = z.infer<typeof PlanItemSchema>;

/**
 * Member-specific advisory item for Family Mode.
 */
export const FamilyMemberAdviceSchema = z.object({
  memberType: z.enum(MEMBER_TYPES),
  safeToGoOutside: z.enum(OUTDOOR_SAFETY),
  advice: z.string().min(1),
  recommendedMask: z.string().min(1),
});

export type FamilyMemberAdvice = z.infer<typeof FamilyMemberAdviceSchema>;

/**
 * Community-level action item.
 */
export const CommunityActionSchema = z.object({
  id: z.string(),
  action: z.string().min(1),
  collectiveImpact: z.string().min(1),
});

export type CommunityAction = z.infer<typeof CommunityActionSchema>;

/**
 * Shared community clean air challenge task.
 */
export const ChallengeItemSchema = z.object({
  id: z.string(),
  task: z.string().min(1),
  impactLabel: z.string().min(1),
  points: z.number().int().positive().default(10),
});

export type ChallengeItem = z.infer<typeof ChallengeItemSchema>;

/**
 * Full clean air companion / SmogShield plan schema validated from AI or fallback generator.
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
  disclaimer: z.string().default("General guidance, not medical advice."),
  isFallback: z.boolean().default(false),
  generatedAt: z.string(),
});

export type CleanAirPlan = z.infer<typeof CleanAirPlanSchema>;

export const SmogShieldPlanSchema = CleanAirPlanSchema;
export type SmogShieldPlan = CleanAirPlan;

/**
 * API request payload schema for /api/plan.
 */
export const PlanRequestSchema = HouseholdProfileSchema;
export type PlanRequest = z.infer<typeof PlanRequestSchema>;

/**
 * API response format.
 */
export interface PlanResponse {
  success: boolean;
  data?: {
    plan: CleanAirPlan;
    aqiData: AQIData;
  };
  error?: string;
  isFallback?: boolean;
}
