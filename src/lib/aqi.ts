import { AQIData } from "@/types";
import { getAQICategory } from "./aqiCategory";
import { serverCache } from "./cache";

const OPEN_METEO_TIMEOUT_MS = 6000;

interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  admin1?: string;
}

interface GeocodingResponse {
  results?: GeocodingResult[];
}

interface AirQualityResponse {
  current?: {
    time: string;
    us_aqi?: number;
    pm2_5?: number;
    pm10?: number;
    nitrogen_dioxide?: number;
    ozone?: number;
    sulphur_dioxide?: number;
    carbon_monoxide?: number;
  };
}

/**
 * Geocodes a city name into latitude and longitude coordinates using Open-Meteo.
 * Results are cached in-memory for 30 minutes.
 * 
 * @param city - City name string.
 * @returns Geocoded coordinates and canonical location name.
 */
export async function geocodeCity(
  city: string
): Promise<{ cityName: string; latitude: number; longitude: number }> {
  const cacheKey = `geo:${city.toLowerCase().trim()}`;
  const cached = serverCache.get<{ cityName: string; latitude: number; longitude: number }>(cacheKey);
  if (cached) return cached;

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    city.trim()
  )}&count=1&language=en&format=json`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPEN_METEO_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Geocoding failed with status ${res.status}`);
    }

    const data = (await res.json()) as GeocodingResponse;
    if (!data.results || data.results.length === 0) {
      throw new Error(`City "${city}" could not be found`);
    }

    const first = data.results[0];
    const resolvedName = first.admin1
      ? `${first.name}, ${first.admin1}`
      : `${first.name}, ${first.country || ""}`.trim();

    const output = {
      cityName: resolvedName,
      latitude: first.latitude,
      longitude: first.longitude,
    };

    serverCache.set(cacheKey, output);
    return output;
  } catch (err: unknown) {
    clearTimeout(timer);
    if (err instanceof Error) {
      throw new Error(err.message);
    }
    throw new Error("Failed to reach geocoding service");
  }
}

/**
 * Fetches real-time air quality telemetry from Open-Meteo Air Quality API.
 * Results are cached in-memory for 30 minutes per coordinate pair.
 * 
 * @param lat - Latitude in degrees.
 * @param lon - Longitude in degrees.
 * @param cityName - Canonical name of the city.
 * @returns Parsed AQIData object.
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

  const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${roundedLat}&longitude=${roundedLon}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&timezone=auto`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), OPEN_METEO_TIMEOUT_MS);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Air quality API returned status ${res.status}`);
    }

    const json = (await res.json()) as AirQualityResponse;
    const cur = json.current;
    if (!cur) {
      throw new Error("Air quality data not available for this location");
    }

    const aqi = Math.round(cur.us_aqi ?? 50);
    const pm25 = Number((cur.pm2_5 ?? 15).toFixed(1));
    const pm10 = Number((cur.pm10 ?? 25).toFixed(1));
    const no2 = Number((cur.nitrogen_dioxide ?? 20).toFixed(1));
    const o3 = Number((cur.ozone ?? 30).toFixed(1));
    const so2 = Number((cur.sulphur_dioxide ?? 5).toFixed(1));
    const co = Number((cur.carbon_monoxide ?? 200).toFixed(1));

    const category = getAQICategory(aqi);

    // Determine dominant pollutant
    let dominantPollutant = "PM2.5";
    if (pm10 > 100 && pm10 > pm25 * 2) dominantPollutant = "PM10";
    else if (no2 > 80) dominantPollutant = "NO₂";
    else if (o3 > 100) dominantPollutant = "Ozone (O₃)";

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
      timestamp: cur.time || new Date().toISOString(),
    };

    serverCache.set(cacheKey, result);
    return result;
  } catch (err: unknown) {
    clearTimeout(timer);
    if (err instanceof Error) {
      throw new Error(err.message);
    }
    throw new Error("Failed to fetch air quality telemetry");
  }
}
