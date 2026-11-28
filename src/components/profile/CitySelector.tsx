"use client";

import { Search } from "lucide-react";
import { APP_CONFIG } from "@/config/constants";
import type { Translations } from "@/i18n";

interface CitySelectorProps {
  city: string;
  onChange: (city: string) => void;
  t: Translations["form"];
}

export function CitySelector({ city, onChange, t }: CitySelectorProps) {
  return (
    <div className="mb-6">
      <label
        htmlFor="city-input"
        className="block text-sm font-bold text-slate-800 dark:text-slate-200 mb-2"
      >
        {t.cityLabel}
      </label>
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="city-input"
          type="text"
          value={city}
          onChange={(e) => onChange(e.target.value)}
          placeholder={t.cityPlaceholder}
          maxLength={APP_CONFIG.MAX_CITY_LENGTH}
          required
          aria-required="true"
          className="w-full pl-12 pr-4 py-3.5 clay-well text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 outline-none transition-shadow text-sm font-medium"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t.popularLabel}
        </span>
        {APP_CONFIG.POPULAR_CITIES.map((preset) => {
          const active = city.toLowerCase() === preset.toLowerCase();
          return (
            <button
              key={preset}
              type="button"
              onClick={() => onChange(preset)}
              className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-all duration-150 ${
                active
                  ? "bg-emerald-500 text-white clay-btn-primary"
                  : "clay-btn text-slate-700 dark:text-slate-300"
              }`}
            >
              {preset}
            </button>
          );
        })}
      </div>
    </div>
  );
}
