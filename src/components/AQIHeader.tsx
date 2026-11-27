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
  Shield,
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
    const props = { className: "w-5 h-5", "aria-hidden": true };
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
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      {/* Emergency Alert Banner if Severe */}
      {emergencyNotice && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-100/90 dark:bg-red-950/75 border-2 border-red-400 dark:border-red-600 text-red-950 dark:text-red-100 flex items-start gap-3.5 shadow-md"
        >
          <AlertOctagon className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="font-bold text-xs tracking-wider uppercase text-red-800 dark:text-red-300">
              {isHindi ? "आपातकालीन स्वास्थ्य चेतावनी" : "Emergency Health Warning"}
            </h3>
            <p className="mt-1 text-sm font-semibold">{emergencyNotice}</p>
          </div>
        </div>
      )}

      {/* Station Header & Telemetry Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl clay-well flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {aqiData.cityName}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 text-xs font-mono text-slate-600 dark:text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {isHindi ? `अपडेट: ${formattedTime}` : `Live Telemetry: ${formattedTime}`}
          </span>
          {isFallback && (
            <span className="ml-2 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
              Rule-Based Verified
            </span>
          )}
        </div>
      </div>

      {/* Main AQI Clay Dial & Metadata */}
      <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {/* Metric Instrument Dial */}
        <div className="p-5 clay-well flex items-center gap-5">
          <div
            className={`w-22 h-22 min-w-[5.25rem] min-h-[5.25rem] rounded-2xl flex flex-col items-center justify-center border-2 shadow-md ${meta.badgeBg} ${meta.darkBadgeBg}`}
          >
            <span className="text-3xl font-extrabold font-mono tracking-tight leading-none">
              {aqiData.aqi}
            </span>
            <span className="text-[10px] font-mono font-bold tracking-wider uppercase mt-1 opacity-90">
              US AQI
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`p-1.5 rounded-xl border ${meta.badgeBg} ${meta.darkBadgeBg}`}>
                {renderCategoryIcon()}
              </span>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {isHindi ? meta.labelHindi : meta.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {meta.description}
            </p>
          </div>
        </div>

        {/* Dominant Pollutant */}
        <div className="p-5 clay-well flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isHindi ? "मुख्य वायु प्रदूषक" : "Dominant Pollutant"}
            </div>
            <div className="mt-2 text-xl font-mono font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wind className="w-5 h-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <span>{aqiData.dominantPollutant}</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {isHindi
              ? "यह प्रदूषक वर्तमान में स्थानीय वायु विषाक्तता का मुख्य कारक है।"
              : "Primary driver of local inhalation exposure and respiratory risk today."}
          </p>
        </div>

        {/* Recommended Mask Protection */}
        <div className="p-5 clay-well flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {isHindi ? "अनुशंसित बाहरी मास्क" : "Recommended Mask Protection"}
            </div>
            <div className="mt-2 text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                {aqiData.aqi > 100 ? "Certified N95 / FFP2 Respirator" : "Standard Cloth Mask or None"}
              </span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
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

      {/* Pollutant Breakdown Clay Tiles */}
      <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {isHindi ? "विस्तृत प्रदूषक सांद्रता (µg/m³)" : "Detailed Pollutant Concentrations (µg/m³)"}
          </h4>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Open-Meteo Live Feed
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {[
            { label: "PM2.5", val: aqiData.pm25 },
            { label: "PM10", val: aqiData.pm10 },
            { label: "NO₂", val: aqiData.no2 },
            { label: "O₃ (Ozone)", val: aqiData.o3 },
            { label: "SO₂", val: aqiData.so2 },
            { label: "CO", val: aqiData.co },
          ].map((item) => (
            <div
              key={item.label}
              className="p-3.5 clay-card-sm"
            >
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {item.label}
              </div>
              <div className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-1">
                {item.val}{" "}
                <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">µg/m³</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
