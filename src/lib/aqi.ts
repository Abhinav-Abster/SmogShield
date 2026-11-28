import { API_CONFIG, DOMINANT_POLLUTANT_THRESHOLDS } from "@/config/constants";
import {
  OpenMeteoAirQualityResponseSchema,
  OpenMeteoGeocodingResponseSchema,
  type AQIData,
} from "@/types";
import { getAQICategory } from "./aqiCategory";
import { serverCache } from "./cache";
import { ExternalServiceError, NotFoundError } from "./errors";
import { fetchValidatedJson } from "./http";

export interface GeocodedLocation {
  cityName: string;
  latitude: number;
  longitude: number;
}

function roundConcentration(value: number | null | undefined): number | null {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return null;
  }
  return Number(value.toFixed(1));
}

function determineDominantPollutant(metrics: {
  pm25: number | null;
  pm10: number | null;
  no2: number | null;
  o3: number | null;
}): string {
  const pm25Val = metrics.pm25 ?? 0;
  const pm10Val = metrics.pm10 ?? 0;
  const no2Val = metrics.no2 ?? 0;
  const o3Val = metrics.o3 ?? 0;

  if (
    pm10Val > DOMINANT_POLLUTANT_THRESHOLDS.PM10_DOMINANCE_MIN_UG_M3 &&
    pm10Val > pm25Val * DOMINANT_POLLUTANT_THRESHOLDS.PM10_TO_PM25_RATIO
  ) {
    return "PM10";
  }
  if (no2Val > DOMINANT_POLLUTANT_THRESHOLDS.NO2_ELEVATED_UG_M3) {
    return "NO₂";
  }
  if (o3Val > DOMINANT_POLLUTANT_THRESHOLDS.O3_ELEVATED_UG_M3) {
    return "Ozone (O₃)";
  }
  if (metrics.pm25 !== null) {
    return "PM2.5";
  }
  if (metrics.pm10 !== null) {
    return "PM10";
  }
  return "US AQI Composite";
}

/**
 * Geocodes a city name into latitude and longitude coordinates using Open-Meteo.
 * Results are cached in-memory for 30 minutes.
 */
export async function geocodeCity(city: string): Promise<GeocodedLocation> {
  const cacheKey = `geo:${city.toLowerCase().trim()}`;
  const cached = serverCache.get<GeocodedLocation>(cacheKey);
  if (cached) return cached;

  const url = `${API_CONFIG.OPEN_METEO_GEOCODING_URL}?name=${encodeURIComponent(
    city.trim()
  )}&count=1&language=en&format=json`;

  const data = await fetchValidatedJson({
    url,
    timeoutMs: API_CONFIG.OPEN_METEO_TIMEOUT_MS,
    schema: OpenMeteoGeocodingResponseSchema,
    serviceName: "Open-Meteo Geocoding",
  });

  const first = data.results?.[0];
  if (!first) {
    throw new NotFoundError(`City "${city}" could not be found`);
  }

  const resolvedName = first.admin1
    ? `${first.name}, ${first.admin1}`
    : `${first.name}, ${first.country ?? ""}`.trim();

  const output: GeocodedLocation = {
    cityName: resolvedName,
    latitude: first.latitude,
    longitude: first.longitude,
  };

  serverCache.set(cacheKey, output);
  return output;
}

/**
 * Fetches real-time air quality telemetry from Open-Meteo Air Quality API.
 * Validates measurements explicitly without fabricating missing defaults.
 */
export async function fetchAirQualityData(
  lat: number,
  lon: number,
  cityName: string
): Promise<AQIData> {
  const roundedLat = Number(lat.toFixed(2));
  const roundedLon = Number(lon.toFixed(2));
  const cacheKey = `aqi:${roundedLat},${roundedLon}`;

  const cached = serverCache.get<AQIData>(cacheKey);
  if (cached) return cached;

  const url = `${API_CONFIG.OPEN_METEO_AIR_QUALITY_URL}?latitude=${roundedLat}&longitude=${roundedLon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&timezone=auto`;

  const json = await fetchValidatedJson({
    url,
    timeoutMs: API_CONFIG.OPEN_METEO_TIMEOUT_MS,
    schema: OpenMeteoAirQualityResponseSchema,
    serviceName: "Open-Meteo Air Quality",
  });

  const cur = json.current;
  if (!cur) {
    throw new ExternalServiceError("Air quality data not available for this location");
  }

  if (cur.us_aqi === null || cur.us_aqi === undefined || !Number.isFinite(cur.us_aqi)) {
    throw new ExternalServiceError(
      "Air quality index (US AQI) measurement is unavailable for this location"
    );
  }

  const parsedTimeMs = Date.parse(cur.time);
  if (Number.isNaN(parsedTimeMs)) {
    throw new ExternalServiceError(
      "Air quality telemetry contained an invalid timestamp"
    );
  }

  const isStale = Date.now() - parsedTimeMs > API_CONFIG.TELEMETRY_STALE_THRESHOLD_MS;

  const aqi = Math.round(cur.us_aqi);
  const pm25 = roundConcentration(cur.pm2_5);
  const pm10 = roundConcentration(cur.pm10);
  const no2 = roundConcentration(cur.nitrogen_dioxide);
  const o3 = roundConcentration(cur.ozone);
  const so2 = roundConcentration(cur.sulphur_dioxide);
  const co = roundConcentration(cur.carbon_monoxide);

  const category = getAQICategory(aqi);
  const dominantPollutant = determineDominantPollutant({ pm25, pm10, no2, o3 });

  const result: AQIData = {
    aqi,
    pm25,
    pm10,
    no2,
    o3,
    so2,
    co,
    category,
    dominantPollutant,
    cityName,
    latitude: roundedLat,
    longitude: roundedLon,
    timestamp: cur.time,
    isStale,
  };

  serverCache.set(cacheKey, result);
  return result;
}
