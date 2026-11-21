import { CommuteType, FuelType } from "@/types";

/**
 * Baseline scientific constants used in impact calculations.
 * Sources & Assumptions:
 * - IPCC Urban Transport Emissions Factor: Passenger car ~170 g CO2/km, Metro ~45 g CO2/p-km.
 * - Average urban daily round-trip commute distance: 20 km (10 km one-way).
 * - NIOSH / EN149 filtration efficacy: Certified N95 mask blocks >= 95% of 0.3um particulates; 
 *   effective real-world reduction with standard fit is ~85%.
 * - WHO Air Quality Guidelines & EPA indoor air research: HEPA purification reduces room PM2.5 by ~75-85%.
 * - Indoor Combustion Research: Induction cooking avoids 100% of indoor combustion NO2 and unburned methane.
 */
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

/**
 * Calculates estimated emissions avoided by shifting from a private commute to mass transit.
 * 
 * @param commute - The household's primary commute mode.
 * @returns Human-readable, honest impact string.
 */
export function calculateCommuteImpact(commute: CommuteType): string {
  if (commute === "car") {
    const co2AvoidedKg = (
      ((IMPACT_CONSTANTS.CAR_CO2_PER_KM_GRAMS - IMPACT_CONSTANTS.METRO_CO2_PER_KM_GRAMS) *
        IMPACT_CONSTANTS.DAILY_COMMUTE_KM) /
      1000
    ).toFixed(1);
    const pmAvoidedGrams = (
      IMPACT_CONSTANTS.CAR_PM25_PER_KM_GRAMS * IMPACT_CONSTANTS.DAILY_COMMUTE_KM
    ).toFixed(1);
    return `Approximately ${co2AvoidedKg} kg CO₂ avoided and ~${pmAvoidedGrams} g particulate matter eliminated per 20 km daily round-trip`;
  }

  if (commute === "two_wheeler") {
    const co2AvoidedKg = (
      ((IMPACT_CONSTANTS.TWO_WHEELER_CO2_PER_KM_GRAMS - IMPACT_CONSTANTS.METRO_CO2_PER_KM_GRAMS) *
        IMPACT_CONSTANTS.DAILY_COMMUTE_KM) /
      1000
    ).toFixed(1);
    return `Approximately ${co2AvoidedKg} kg CO₂ avoided and substantial reduction in personal roadside NO₂ and soot inhalation`;
  }

  if (commute === "bus_metro") {
    return "Approximately 70% lower carbon footprint per passenger-km compared to single-occupancy driving";
  }

  return "Zero direct tailpipe emissions and zero personal contribution to urban road congestion";
}

/**
 * Calculates estimated exposure reduction from using personal respiratory protection (N95).
 * 
 * @param ambientPM25 - Current outdoor PM2.5 concentration in ug/m3.
 * @returns Honest exposure reduction statement.
 */
export function calculateMaskImpact(ambientPM25: number): string {
  const safePM25 = Math.max(0, ambientPM25);
  const estimatedInhaled = Math.round(
    safePM25 * (1 - IMPACT_CONSTANTS.N95_FIT_REDUCTION_PCT / 100)
  );
  return `Approximately ${IMPACT_CONSTANTS.N95_FIT_REDUCTION_PCT}% reduction in inhaled particulate matter (from ~${Math.round(
    safePM25
  )} µg/m³ down to approximately ${estimatedInhaled} µg/m³) with a snug seal`;
}

/**
 * Calculates estimated indoor air improvement from air filtration or weather-stripping.
 * 
 * @param action - Type of indoor clean air intervention.
 * @returns Human-readable impact statement.
 */
export function calculateIndoorAirImpact(
  action: "hepa_purifier" | "wet_mop" | "range_hood" | "weather_seal"
): string {
  switch (action) {
    case "hepa_purifier":
      return `Estimated ${IMPACT_CONSTANTS.HEPA_ROOM_REDUCTION_PCT}% to 85% reduction in indoor PM2.5 concentration within an enclosed living room in under 45 minutes`;
    case "wet_mop":
      return `Approximately ${IMPACT_CONSTANTS.WET_MOP_RESUSPENSION_REDUCTION_PCT}% lower airborne particulate dust compared to traditional dry sweeping`;
    case "range_hood":
      return `Approximately ${IMPACT_CONSTANTS.RANGE_HOOD_REDUCTION_PCT}% reduction in fine cooking aerosols and volatile organics when venting to the outside`;
    case "weather_seal":
      return `Estimated ${IMPACT_CONSTANTS.WEATHER_SEAL_INFILTRATION_REDUCTION_PCT}% reduction in outdoor smog infiltration across leaky door gaps and window joints`;
    default:
      return "Noticeable reduction in indoor airborne particulate exposure";
  }
}

/**
 * Calculates estimated emission reductions and indoor safety gains from cleaner domestic fuel.
 * 
 * @param currentFuel - Current household cooking or heating fuel.
 * @returns Documented impact description.
 */
export function calculateFuelImpact(currentFuel: FuelType): string {
  if (currentFuel === "biomass_wood" || currentFuel === "coal_kerosene") {
    return `Estimated 90% to 95% reduction in indoor toxic combustion gases and approximately ${IMPACT_CONSTANTS.INDUCTION_VS_BIOMASS_CO2_SAVINGS_KG} kg of daily CO₂ equivalent avoided`;
  }
  if (currentFuel === "lpg") {
    return "Approximately 80% reduction in indoor nitrogen dioxide (NO₂) emissions compared to open flame gas cooking";
  }
  return "Zero in-kitchen combustion emissions and maximum thermal transfer efficiency (~85-90%)";
}
