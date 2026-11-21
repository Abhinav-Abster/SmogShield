"use client";

import React from "react";
import { AQIData, Language } from "@/types";
import { getAQIMetadata } from "@/lib/aqiCategory";
import {
  Smile,
  AlertCircle,
  ShieldAlert,
  AlertTriangle,
  Skull,
  Wind,
  Clock,
  MapPin,
  AlertOctagon,
} from "lucide-react";

interface AQIHeaderProps {
  aqiData: AQIData;
  language: Language;
  emergencyNotice?: string;
  isFallback?: boolean;
}

export function AQIHeader({
  aqiData,
  language,
  emergencyNotice,
  isFallback,
}: AQIHeaderProps) {
  const isHindi = language === "hi";
  const meta = getAQIMetadata(aqiData.category);

  // Accessible icons map
  const renderCategoryIcon = () => {
    const props = { className: "w-6 h-6", "aria-hidden": true };
    switch (aqiData.category) {
      case "good":
        return <Smile {...props} />;
      case "moderate":
        return <AlertCircle {...props} />;
      case "poor":
        return <ShieldAlert {...props} />;
      case "very_poor":
        return <AlertTriangle {...props} />;
      case "severe":
        return <Skull {...props} />;
    }
  };

  const formattedTime = new Date(aqiData.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <section
      aria-label={isHindi ? "वायु गुणवत्ता रिपोर्ट" : "Air Quality Summary"}
      className="bg-white dark:bg-stone-850 rounded-3xl p-6 sm:p-8 shadow-soft border border-stone-200/80 dark:border-stone-800 transition-all mb-8"
    >
      {/* Emergency Alert Banner if Severe */}
      {emergencyNotice && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-100 dark:bg-red-950/80 border-2 border-red-500 text-red-950 dark:text-red-100 flex items-start gap-3.5 shadow-sm"
        >
          <AlertOctagon className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-bold text-sm tracking-wide uppercase text-red-800 dark:text-red-300">
              {isHindi ? "आपातकालीन स्वास्थ्य चेतावनी" : "Emergency Health Warning"}
            </h3>
            <p className="mt-0.5 text-sm font-semibold">{emergencyNotice}</p>
          </div>
        </div>
      )}

      {/* Location & Timestamp header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-stone-200 dark:border-stone-800">
        <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200">
          <MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
            {aqiData.cityName}
          </h2>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
          <Clock className="w-4 h-4" aria-hidden="true" />
          <span>
            {isHindi ? `अपडेट: ${formattedTime}` : `Live Telemetry: ${formattedTime}`}
          </span>
          {isFallback && (
            <span className="ml-2 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[10px] font-semibold border border-amber-300 dark:border-amber-700">
              Rule-Based Verified
            </span>
          )}
        </div>
      </div>

      {/* Main AQI Dial & Category Display */}
      <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        {/* Metric dial */}
        <div className="flex items-center gap-5">
          <div
            className={`w-24 h-24 rounded-3xl flex flex-col items-center justify-center border-2 shadow-soft ${meta.badgeBg} ${meta.darkBadgeBg}`}
          >
            <span className="text-3xl font-extrabold tracking-tight">
              {aqiData.aqi}
            </span>
            <span className="text-[11px] font-bold tracking-wider uppercase opacity-90">
              US AQI
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`p-1 rounded-lg ${meta.badgeBg} ${meta.darkBadgeBg}`}>
                {renderCategoryIcon()}
              </span>
              <span className="text-lg font-bold tracking-tight text-stone-900 dark:text-stone-50">
                {isHindi ? meta.labelHindi : meta.label}
              </span>
            </div>
            <p className="mt-1 text-xs text-stone-600 dark:text-stone-400 max-w-xs">
              {meta.description}
            </p>
          </div>
        </div>

        {/* Dominant Pollutant Badge */}
        <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
          <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {isHindi ? "मुख्य वायु प्रदूषक" : "Dominant Pollutant"}
          </div>
          <div className="mt-1 text-lg font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <Wind className="w-5 h-5 text-emerald-600" aria-hidden="true" />
            <span>{aqiData.dominantPollutant}</span>
          </div>
          <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
            {isHindi
              ? "यह प्रदूषक वर्तमान में स्थानीय वायु विषाक्तता का मुख्य कारक है।"
              : "Primary driver of local inhalation exposure and respiratory risk today."}
          </p>
        </div>

        {/* Quick Mask Recommendation */}
        <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700">
          <div className="text-xs font-semibold text-stone-500 dark:text-stone-400">
            {isHindi ? "अनुशंसित बाहरी मास्क" : "Recommended Mask Protection"}
          </div>
          <div className="mt-1 text-base font-bold text-stone-900 dark:text-stone-100">
            {aqiData.aqi > 100 ? "Certified N95 / FFP2 Respirator" : "Standard Cloth Mask or None"}
          </div>
          <p className="mt-1 text-[11px] text-stone-500 dark:text-stone-400">
            {aqiData.aqi > 100
              ? isHindi
                ? "सामान्य कपड़ा या सर्जिकल मास्क सूक्ष्म PM2.5 कणों को नहीं रोक सकता।"
                : "Cloth bandanas do not stop sub-micron winter smog particles."
              : isHindi
              ? "सामान्य परिस्थितियों में मास्क अनिवार्य नहीं है।"
              : "Air is clean enough for standard outdoor movement."}
          </p>
        </div>
      </div>

      {/* Pollutant Breakdown Micro-Cards */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-3">
          {isHindi ? "विस्तृत प्रदूषक सांद्रता (µg/m³)" : "Detailed Pollutant Concentrations (µg/m³)"}
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">PM2.5</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.pm25} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">PM10</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.pm10} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">NO₂</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.no2} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">O₃ (Ozone)</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.o3} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">SO₂</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.so2} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
          <div className="p-3 rounded-2xl bg-stone-100/70 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
            <div className="text-[11px] font-semibold text-stone-500 dark:text-stone-400">CO</div>
            <div className="text-base font-bold text-stone-900 dark:text-stone-100">{aqiData.co} <span className="text-[10px] font-normal text-stone-500">µg/m³</span></div>
          </div>
        </div>
      </div>
    </section>
  );
}
