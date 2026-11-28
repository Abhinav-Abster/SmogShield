/**
 * Centralized domain constants for SmogShield.
 *
 * Scientific & regulatory references:
 * - US EPA Air Quality Index (AQI) Technical Assistance Document (40 CFR Part 58 Appendix G):
 *   0-50 Good, 51-100 Moderate, 101-150 Unhealthy for Sensitive Groups,
 *   151-200 Unhealthy, 201+ Very Unhealthy / Hazardous.
 * - Open-Meteo Air Quality API units: `us_aqi` (dimensionless US EPA scale),
 *   all mass/gas concentrations (`pm2_5`, `pm10`, `nitrogen_dioxide`, `ozone`,
 *   `sulphur_dioxide`, `carbon_monoxide`) returned in µg/m³.
 * - IPCC Urban Transport Factors: passenger car ~170 g CO₂/km, electric rail/metro ~45 g CO₂/p-km.
 * - NIOSH / EN149 N95/FFP2 filtration: >= 95% lab efficiency at 0.3 µm; ~85% typical real-world fit factor.
 * - WHO Indoor Air Quality & US EPA residential filtration guidance.
 */

export const APP_CONFIG = {
  DEFAULT_LANGUAGE: "en",
  MAX_CITY_LENGTH: 100,
  MAX_HOUSEHOLD_MEMBERS: 10,
  POPULAR_CITIES: ["New Delhi", "Mumbai", "Lahore", "Beijing", "London", "New York"],
  DAILY_CHALLENGE_STORAGE_KEY: "cleanair_completed_challenges",
  THEME_STORAGE_KEY: "theme",
  MASK_N95_AQI_THRESHOLD: 100,
} as const;

export const API_CONFIG = {
  OPEN_METEO_GEOCODING_URL: "https://geocoding-api.open-meteo.com/v1/search",
  OPEN_METEO_AIR_QUALITY_URL: "https://air-quality-api.open-meteo.com/v1/air-quality",
  OPEN_METEO_TIMEOUT_MS: 6000,
  GEMINI_DEFAULT_MODEL: "gemini-2.0-flash",
  GEMINI_DEFAULT_TIMEOUT_MS: 60000,
  TELEMETRY_STALE_THRESHOLD_MS: 6 * 60 * 60 * 1000,
} as const;

export const CACHE_CONFIG = {
  DEFAULT_TTL_MS: 30 * 60 * 1000,
  MAX_ENTRIES: 500,
} as const;

export const RATE_LIMIT_CONFIG = {
  DEFAULT_WINDOW_MS: 15 * 60 * 1000,
  DEFAULT_MAX_REQUESTS: 20,
  MAX_CLIENTS: 10_000,
} as const;

export const AQI_THRESHOLDS = {
  GOOD_MAX: 50,
  MODERATE_MAX: 100,
  POOR_MAX: 150,
  VERY_POOR_MAX: 200,
  SEVERE_MIN: 201,
} as const;

export const DOMINANT_POLLUTANT_THRESHOLDS = {
  PM10_DOMINANCE_MIN_UG_M3: 100,
  PM10_TO_PM25_RATIO: 2,
  NO2_ELEVATED_UG_M3: 80,
  O3_ELEVATED_UG_M3: 100,
} as const;

export const IMPACT_CONSTANTS = {
  DAILY_COMMUTE_KM: 20,
  CAR_CO2_PER_KM_GRAMS: 170,
  CAR_PM25_PER_KM_GRAMS: 0.03,
  METRO_CO2_PER_KM_GRAMS: 45,
  TWO_WHEELER_CO2_PER_KM_GRAMS: 70,
  N95_FIT_REDUCTION_PCT: 85,
  HEPA_ROOM_REDUCTION_PCT: 80,
  WET_MOP_RESUSPENSION_REDUCTION_PCT: 50,
  RANGE_HOOD_REDUCTION_PCT: 65,
  WEATHER_SEAL_INFILTRATION_REDUCTION_PCT: 40,
  INDUCTION_VS_BIOMASS_CO2_SAVINGS_KG: 2.4,
} as const;

export const POLLUTANT_UNIT = "µg/m³";
