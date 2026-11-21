import { AQIData, HouseholdProfile } from "@/types";
import { escapeForPrompt, sanitizeCityName } from "@/lib/validation";

/**
 * Builds the structured user prompt embedding real AQI telemetry and sanitized profile data.
 * 
 * @param profile - Validated and sanitized household profile.
 * @param aqiData - Real telemetry fetched from Open-Meteo.
 * @returns Serialized prompt message for the AI model.
 */
export function buildUserPrompt(
  profile: HouseholdProfile,
  aqiData: AQIData
): string {
  const sanitizedCity = sanitizeCityName(escapeForPrompt(profile.city));

  const payload = {
    location: {
      canonicalName: aqiData.cityName,
      queriedCity: sanitizedCity,
      latitude: aqiData.latitude,
      longitude: aqiData.longitude,
    },
    realtimeAirQualityTelemetry: {
      aqiIndexUS: aqiData.aqi,
      category: aqiData.category,
      dominantPollutant: aqiData.dominantPollutant,
      pollutantsConcentrationMicrogramsPerCubicMeter: {
        pm2_5: aqiData.pm25,
        pm10: aqiData.pm10,
        nitrogenDioxide_NO2: aqiData.no2,
        ozone_O3: aqiData.o3,
        sulphurDioxide_SO2: aqiData.so2,
        carbonMonoxide_CO: aqiData.co,
      },
      telemetryTimestamp: aqiData.timestamp,
    },
    householdProfile: {
      commuteMode: profile.commuteType,
      dwellingType: profile.homeType,
      primaryFuelSource: profile.fuelType,
      members: profile.householdMembers,
      requestedLanguage: profile.language,
    },
  };

  return `Here is the verified real-time air quality telemetry and household profile in JSON format:
\`\`\`json
${JSON.stringify(payload, null, 2)}
\`\`\`

Based SOLELY on the numbers above and the household context, generate the comprehensive SmogShield Plan. Output strictly valid JSON conforming to the schema.`;
}
