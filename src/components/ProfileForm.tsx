"use client";

import React, { useState } from "react";
import {
  CommuteType,
  COMMUTE_TYPES,
  FuelType,
  FUEL_TYPES,
  HomeType,
  HOME_TYPES,
  HouseholdProfile,
  Language,
  MemberType,
  MEMBER_TYPES,
} from "@/types";
import {
  Search,
  Car,
  Bike,
  Footprints,
  Bus,
  Home,
  Building,
  Flame,
  Zap,
  TreeDeciduous,
  Fuel,
  Baby,
  User,
  HeartPulse,
  Sparkles,
} from "lucide-react";

interface ProfileFormProps {
  language: Language;
  onSubmit: (profile: HouseholdProfile) => void;
  isLoading: boolean;
}

const POPULAR_CITIES = [
  "New Delhi",
  "Mumbai",
  "Lahore",
  "Beijing",
  "London",
  "New York",
];

export function ProfileForm({
  language,
  onSubmit,
  isLoading,
}: ProfileFormProps) {
  const isHindi = language === "hi";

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
        setError(
          isHindi
            ? "कम से कम एक सदस्य का चयन आवश्यक है"
            : "Select at least one household member type"
        );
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
      setError(isHindi ? "कृपया शहर का नाम दर्ज करें" : "Please enter a city name");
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

  // Helper icons and labels
  const commuteIcons: Record<CommuteType, { icon: React.ReactNode; labelEn: string; labelHi: string }> = {
    walk: { icon: <Footprints className="w-5 h-5" />, labelEn: "Walk", labelHi: "पैदल" },
    bike: { icon: <Bike className="w-5 h-5" />, labelEn: "Bicycle", labelHi: "साइकिल" },
    bus_metro: { icon: <Bus className="w-5 h-5" />, labelEn: "Bus / Metro", labelHi: "बस / मेट्रो" },
    car: { icon: <Car className="w-5 h-5" />, labelEn: "Private Car", labelHi: "कार" },
    two_wheeler: { icon: <Bike className="w-5 h-5" />, labelEn: "Two-Wheeler", labelHi: "दोपहिया" },
  };

  const fuelIcons: Record<FuelType, { icon: React.ReactNode; labelEn: string; labelHi: string }> = {
    lpg: { icon: <Flame className="w-5 h-5" />, labelEn: "LPG Gas", labelHi: "एलपीजी गैस" },
    electric_induction: { icon: <Zap className="w-5 h-5" />, labelEn: "Induction / Electric", labelHi: "इंडक्शन / बिजली" },
    biomass_wood: { icon: <TreeDeciduous className="w-5 h-5" />, labelEn: "Biomass / Wood", labelHi: "लकड़ी / उपले" },
    coal_kerosene: { icon: <Fuel className="w-5 h-5" />, labelEn: "Coal / Kerosene", labelHi: "कोयला / मिट्टी का तेल" },
  };

  const memberLabels: Record<MemberType, { icon: React.ReactNode; labelEn: string; labelHi: string }> = {
    child: { icon: <Baby className="w-5 h-5" />, labelEn: "Children (<12y)", labelHi: "बच्चे (<12 वर्ष)" },
    adult: { icon: <User className="w-5 h-5" />, labelEn: "Healthy Adult", labelHi: "वयस्क" },
    elderly: { icon: <User className="w-5 h-5" />, labelEn: "Elderly (60+)", labelHi: "बुजुर्ग (60+)" },
    asthma_sensitive: { icon: <HeartPulse className="w-5 h-5" />, labelEn: "Asthma / Sensitivity", labelHi: "अस्थमा / सांस की संवेदनशीलता" },
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={isHindi ? "घरेलू प्रोफ़ाइल फ़ॉर्म" : "Household Profile Setup"}
      className="bg-white dark:bg-stone-850 rounded-3xl p-6 sm:p-8 shadow-soft border border-stone-200/80 dark:border-stone-800 transition-all"
    >
      <div className="mb-6">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
          {isHindi ? "अपना घरेलू प्रोफ़ाइल सेट करें" : "Configure Household Profile"}
        </h2>
        <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
          {isHindi
            ? "अपने शहर और जीवनशैली की जानकारी दें ताकि AI आपके लिए व्यक्तिगत योजना बना सके।"
            : "Enter your city and daily lifestyle factors to generate tailored, low-emission advice."}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 text-sm font-medium"
        >
          {error}
        </div>
      )}

      {/* 1. City Search Input & Quick Chips */}
      <div className="mb-6">
        <label
          htmlFor="city-input"
          className="block text-sm font-semibold text-stone-800 dark:text-stone-200 mb-2"
        >
          {isHindi ? "शहर का नाम" : "Target City or Region"}
        </label>
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400"
            aria-hidden="true"
          />
          <input
            id="city-input"
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={isHindi ? "उदा. नई दिल्ली, मुंबई..." : "e.g. New Delhi, London, Beijing..."}
            maxLength={100}
            required
            aria-required="true"
            className="w-full pl-12 pr-4 py-3 bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-2xl text-stone-900 dark:text-white placeholder:text-stone-400 focus:ring-2 focus:ring-emerald-500 transition-all outline-none"
          />
        </div>

        {/* Quick select chips */}
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-stone-500 dark:text-stone-400">
            {isHindi ? "सुझाव:" : "Popular:"}
          </span>
          {POPULAR_CITIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                city.toLowerCase() === c.toLowerCase()
                  ? "bg-emerald-100 border-emerald-300 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-700 dark:text-emerald-300 font-semibold"
                  : "bg-stone-100 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-200"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Commute Type */}
      <fieldset className="mb-6">
        <legend className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-2">
          {isHindi ? "दैनिक आवागमन का साधन" : "Primary Daily Commute Mode"}
        </legend>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {COMMUTE_TYPES.map((type) => {
            const isSelected = commuteType === type;
            const item = commuteIcons[type];
            return (
              <button
                key={type}
                type="button"
                onClick={() => setCommuteType(type)}
                aria-pressed={isSelected}
                className={`touch-target p-3 rounded-2xl border text-left flex flex-col items-center justify-center gap-2 transition-all ${
                  isSelected
                    ? "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100 ring-2 ring-emerald-500/20"
                    : "bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                }`}
              >
                <div className={isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-stone-500"}>
                  {item.icon}
                </div>
                <span className="text-xs font-medium text-center">
                  {isHindi ? item.labelHi : item.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 3. Dwelling & Fuel in 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Home Type */}
        <fieldset>
          <legend className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-2">
            {isHindi ? "आवास का प्रकार" : "Dwelling Type"}
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {HOME_TYPES.map((type) => {
              const isSelected = homeType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setHomeType(type)}
                  aria-pressed={isSelected}
                  className={`touch-target p-3 rounded-2xl border flex items-center justify-center gap-2.5 transition-all ${
                    isSelected
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100"
                      : "bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                  }`}
                >
                  {type === "apartment" ? (
                    <Building className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Home className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <span className="text-sm font-medium">
                    {type === "apartment"
                      ? isHindi
                        ? "अपार्टमेंट / फ्लैट"
                        : "Apartment"
                      : isHindi
                      ? "स्वतंत्र घर"
                      : "Independent House"}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Cooking & Heating Fuel */}
        <fieldset>
          <legend className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-2">
            {isHindi ? "रसोई व हीटिंग ईंधन" : "Cooking & Domestic Fuel"}
          </legend>
          <div className="grid grid-cols-2 gap-2.5">
            {FUEL_TYPES.map((type) => {
              const isSelected = fuelType === type;
              const item = fuelIcons[type];
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFuelType(type)}
                  aria-pressed={isSelected}
                  className={`touch-target p-3 rounded-2xl border flex items-center justify-center gap-2 text-center transition-all ${
                    isSelected
                      ? "bg-emerald-50 border-emerald-500 text-emerald-900 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100"
                      : "bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300"
                  }`}
                >
                  <span className={isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-stone-500"}>
                    {item.icon}
                  </span>
                  <span className="text-xs font-medium">
                    {isHindi ? item.labelHi : item.labelEn}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>

      {/* 4. Household Members Multi-Select */}
      <fieldset className="mb-8">
        <legend className="text-sm font-semibold text-stone-800 dark:text-stone-200 mb-1">
          {isHindi ? "परिवार के सदस्य (फैमिली मोड)" : "Household Members (Family Mode)"}
        </legend>
        <p className="text-xs text-stone-500 dark:text-stone-400 mb-3">
          {isHindi
            ? "उन सभी का चयन करें जो आपके घर में रहते हैं। प्रत्येक सदस्य के लिए व्यक्तिगत सुरक्षा सलाह तैयार की जाएगी।"
            : "Select all that apply. Tailored safety advisories and mask guidelines will be built for each group."}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5">
          {MEMBER_TYPES.map((member) => {
            const isSelected = householdMembers.includes(member);
            const item = memberLabels[member];
            return (
              <button
                key={member}
                type="button"
                onClick={() => toggleMember(member)}
                aria-pressed={isSelected}
                className={`touch-target p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  isSelected
                    ? "bg-emerald-50 border-emerald-500 text-emerald-950 dark:bg-emerald-950/60 dark:border-emerald-500 dark:text-emerald-100 ring-2 ring-emerald-500/20"
                    : "bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                }`}
              >
                <div className={isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-stone-400"}>
                  {item.icon}
                </div>
                <div className="text-left">
                  <div className="text-xs font-semibold">
                    {isHindi ? item.labelHi : item.labelEn}
                  </div>
                  <div className="text-[10px] text-stone-500 dark:text-stone-400">
                    {isSelected ? (isHindi ? "शामिल है" : "Included") : (isHindi ? "जोड़ें" : "Add")}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* 5. Submit Action */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full touch-target py-4 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-base shadow-soft hover:shadow-elevated flex items-center justify-center gap-2.5 transition-all focus:ring-4 focus:ring-emerald-400/30 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <>
            <div
              className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"
              aria-hidden="true"
            />
            <span>
              {isHindi ? "वायु गुणवत्ता का विश्लेषण हो रहा है..." : "Analyzing Air Quality & Generating Plan..."}
            </span>
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" aria-hidden="true" />
            <span>
              {isHindi ? "आज की स्वच्छ वायु योजना बनाएं" : "Generate Today's Clean Air Plan"}
            </span>
          </>
        )}
      </button>
    </form>
  );
}
