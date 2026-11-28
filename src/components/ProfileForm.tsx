"use client";

import React, { useState } from "react";
import {
  Baby,
  Bike,
  Building,
  Bus,
  Car,
  Flame,
  Footprints,
  Fuel,
  HeartPulse,
  Home,
  Sparkles,
  TreeDeciduous,
  User,
  Zap,
} from "lucide-react";
import { getTranslations } from "@/i18n";
import {
  COMMUTE_TYPES,
  FUEL_TYPES,
  HOME_TYPES,
  MEMBER_TYPES,
  type CommuteType,
  type FuelType,
  type HomeType,
  type HouseholdProfile,
  type Language,
  type MemberType,
} from "@/types";
import { ErrorAlert } from "./ui/ErrorAlert";
import { LoadingSpinner } from "./ui/LoadingSpinner";
import { SelectableCard } from "./ui/SelectableCard";
import { CitySelector } from "./profile/CitySelector";

interface ProfileFormProps {
  language: Language;
  onSubmit: (profile: HouseholdProfile) => void;
  isLoading: boolean;
}

const COMMUTE_ICONS: Record<CommuteType, React.ReactNode> = {
  walk: <Footprints className="w-5 h-5" aria-hidden="true" />,
  bike: <Bike className="w-5 h-5" aria-hidden="true" />,
  bus_metro: <Bus className="w-5 h-5" aria-hidden="true" />,
  car: <Car className="w-5 h-5" aria-hidden="true" />,
  two_wheeler: <Bike className="w-5 h-5" aria-hidden="true" />,
};

const FUEL_ICONS: Record<FuelType, React.ReactNode> = {
  lpg: <Flame className="w-5 h-5" aria-hidden="true" />,
  electric_induction: <Zap className="w-5 h-5" aria-hidden="true" />,
  biomass_wood: <TreeDeciduous className="w-5 h-5" aria-hidden="true" />,
  coal_kerosene: <Fuel className="w-5 h-5" aria-hidden="true" />,
};

const MEMBER_ICONS: Record<MemberType, React.ReactNode> = {
  child: <Baby className="w-5 h-5" aria-hidden="true" />,
  adult: <User className="w-5 h-5" aria-hidden="true" />,
  elderly: <User className="w-5 h-5" aria-hidden="true" />,
  asthma_sensitive: <HeartPulse className="w-5 h-5" aria-hidden="true" />,
};

export function ProfileForm({ language, onSubmit, isLoading }: ProfileFormProps) {
  const t = getTranslations(language).form;

  const [city, setCity] = useState("New Delhi");
  const [commuteType, setCommuteType] = useState<CommuteType>("bus_metro");
  const [homeType, setHomeType] = useState<HomeType>("apartment");
  const [fuelType, setFuelType] = useState<FuelType>("lpg");
  const [householdMembers, setHouseholdMembers] = useState<MemberType[]>([
    "child",
    "adult",
  ]);
  const [error, setError] = useState<string | null>(null);

  const toggleMember = (member: MemberType) => {
    if (householdMembers.includes(member)) {
      if (householdMembers.length === 1) {
        setError(t.memberRequiredError);
        return;
      }
      setHouseholdMembers(householdMembers.filter((m) => m !== member));
    } else {
      setHouseholdMembers([...householdMembers, member]);
    }
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim()) {
      setError(t.cityRequiredError);
      return;
    }
    setError(null);
    onSubmit({
      city: city.trim(),
      commuteType,
      homeType,
      fuelType,
      householdMembers,
      language,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={t.ariaLabel}
      className="clay-card p-6 sm:p-8 transition-colors duration-200"
    >
      <div className="mb-6 pb-4 border-b border-slate-200/70 dark:border-slate-700/60">
        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {t.title}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {t.subtitle}
        </p>
      </div>

      {error && <ErrorAlert message={error} className="mb-6" />}

      <CitySelector city={city} onChange={setCity} t={t} />

      <fieldset className="mb-6">
        <legend className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2.5">
          {t.commuteLegend}
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {COMMUTE_TYPES.map((type) => {
            const isSelected = commuteType === type;
            return (
              <SelectableCard
                key={type}
                selected={isSelected}
                onClick={() => setCommuteType(type)}
                className="p-3.5 flex flex-col items-center justify-center gap-2"
              >
                <div
                  className={
                    isSelected
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-500 dark:text-slate-400"
                  }
                >
                  {COMMUTE_ICONS[type]}
                </div>
                <span className="text-xs font-semibold text-center">
                  {t.commuteOptions[type]}
                </span>
              </SelectableCard>
            );
          })}
        </div>
      </fieldset>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <fieldset>
          <legend className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2.5">
            {t.homeLegend}
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {HOME_TYPES.map((type) => (
              <SelectableCard
                key={type}
                selected={homeType === type}
                onClick={() => setHomeType(type)}
                className="p-3.5 flex items-center justify-center gap-2.5"
              >
                {type === "apartment" ? (
                  <Building
                    className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <Home
                    className="w-5 h-5 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                )}
                <span className="text-xs sm:text-sm font-semibold">
                  {t.homeOptions[type]}
                </span>
              </SelectableCard>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-2.5">
            {t.fuelLegend}
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {FUEL_TYPES.map((type) => {
              const isSelected = fuelType === type;
              return (
                <SelectableCard
                  key={type}
                  selected={isSelected}
                  onClick={() => setFuelType(type)}
                  className="p-3.5 flex items-center justify-center gap-2 text-center"
                >
                  <span
                    className={
                      isSelected
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-500 dark:text-slate-400"
                    }
                  >
                    {FUEL_ICONS[type]}
                  </span>
                  <span className="text-xs font-semibold">{t.fuelOptions[type]}</span>
                </SelectableCard>
              );
            })}
          </div>
        </fieldset>
      </div>

      <fieldset className="mb-8">
        <legend className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-1">
          {t.membersLegend}
        </legend>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
          {t.membersHint}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {MEMBER_TYPES.map((member) => {
            const isSelected = householdMembers.includes(member);
            return (
              <SelectableCard
                key={member}
                selected={isSelected}
                onClick={() => toggleMember(member)}
                className="p-3.5 flex items-center gap-3"
              >
                <div
                  className={
                    isSelected
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-slate-400"
                  }
                >
                  {MEMBER_ICONS[member]}
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold">{t.memberOptions[member]}</div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {isSelected ? t.memberIncluded : t.memberAdd}
                  </div>
                </div>
              </SelectableCard>
            );
          })}
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full touch-target py-4 px-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 hover:from-emerald-400 hover:to-emerald-600 text-white font-bold text-sm sm:text-base clay-btn-primary flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <LoadingSpinner label={t.submitLoading} />
        ) : (
          <>
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>{t.submitIdle}</span>
          </>
        )}
      </button>
    </form>
  );
}
