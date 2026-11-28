"use client";

import React from "react";
import {
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Clock,
  MapPin,
  Shield,
  ShieldAlert,
  Skull,
  Smile,
  Wind,
} from "lucide-react";
import { APP_CONFIG, POLLUTANT_UNIT } from "@/config/constants";
import { getTranslations } from "@/i18n";
import { getAQIMetadata } from "@/lib/aqiCategory";
import type { AQIData, Language } from "@/types";
import { StatusBadge } from "./ui/StatusBadge";

interface AQIHeaderProps {
  aqiData: AQIData;
  language: Language;
  emergencyNotice?: string;
}

function renderCategoryIcon(category: AQIData["category"]): React.ReactNode {
  const props = { className: "w-5 h-5", "aria-hidden": true as const };
  switch (category) {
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
}

export function AQIHeader({ aqiData, language, emergencyNotice }: AQIHeaderProps) {
  const t = getTranslations(language).aqi;
  const meta = getAQIMetadata(aqiData.category);
  const localizedCategory = t.categories[aqiData.category];
  const needsN95 = aqiData.aqi > APP_CONFIG.MASK_N95_AQI_THRESHOLD;

  const formattedTime = new Date(aqiData.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const pollutants: Array<{ label: string; val: number | null }> = [
    { label: "PM2.5", val: aqiData.pm25 },
    { label: "PM10", val: aqiData.pm10 },
    { label: "NO₂", val: aqiData.no2 },
    { label: "O₃ (Ozone)", val: aqiData.o3 },
    { label: "SO₂", val: aqiData.so2 },
    { label: "CO", val: aqiData.co },
  ];

  return (
    <section
      aria-label={t.ariaLabel}
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      {emergencyNotice && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-100/90 dark:bg-red-950/75 border-2 border-red-400 dark:border-red-600 text-red-950 dark:text-red-100 flex items-start gap-3.5 shadow-md"
        >
          <AlertOctagon
            className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-bold text-xs tracking-wider uppercase text-red-800 dark:text-red-300">
              {t.emergencyTitle}
            </h3>
            <p className="mt-1 text-sm font-semibold">{emergencyNotice}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl clay-well flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {aqiData.cityName}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-600 dark:text-slate-300">
          <span
            className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"
            aria-hidden="true"
          />
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {t.liveTelemetry} {formattedTime}
          </span>
          {aqiData.isStale && (
            <StatusBadge
              icon={<AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />}
              label={t.staleTelemetryWarning}
              colorClasses="bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700"
            />
          )}
        </div>
      </div>

      <div className="py-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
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
              <span
                className={`p-1.5 rounded-xl border ${meta.badgeBg} ${meta.darkBadgeBg}`}
              >
                {renderCategoryIcon(aqiData.category)}
              </span>
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                {localizedCategory.label}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {localizedCategory.description}
            </p>
          </div>
        </div>

        <div className="p-5 clay-well flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.dominantPollutantLabel}
            </div>
            <div className="mt-2 text-xl font-mono font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wind
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <span>{aqiData.dominantPollutant}</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {t.dominantPollutantNote}
          </p>
        </div>

        <div className="p-5 clay-well flex flex-col justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.recommendedMaskLabel}
            </div>
            <div className="mt-2 text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield
                className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
              <span>{needsN95 ? t.n95Title : t.clothMaskTitle}</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
            {needsN95 ? t.n95Note : t.clothMaskNote}
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
            {t.pollutantMatrixTitle}
          </h4>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            {t.feedSource}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {pollutants.map((item) => (
            <div key={item.label} className="p-3.5 clay-card-sm">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {item.label}
              </div>
              <div className="text-base font-mono font-extrabold text-slate-900 dark:text-white mt-1">
                {item.val !== null ? (
                  <>
                    {item.val}{" "}
                    <span className="text-[10px] font-normal text-slate-500 dark:text-slate-400">
                      {POLLUTANT_UNIT}
                    </span>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.unavailable}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
