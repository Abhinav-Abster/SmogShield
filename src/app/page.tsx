"use client";

import React, { useState } from "react";
import { AQIData, CleanAirPlan, HouseholdProfile, Language, PlanResponse } from "@/types";
import { Navbar } from "@/components/Navbar";
import { ProfileForm } from "@/components/ProfileForm";
import { AQIHeader } from "@/components/AQIHeader";
import { PlanSection } from "@/components/PlanSection";
import { FamilyMode } from "@/components/FamilyMode";
import { CommunitySection } from "@/components/CommunitySection";
import { DisclaimerFooter } from "@/components/DisclaimerFooter";
import {
  Bike,
  Home,
  Repeat,
  AlertTriangle,
  RotateCcw,
} from "lucide-react";

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("en");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [plan, setPlan] = useState<CleanAirPlan | null>(null);
  const [aqiData, setAqiData] = useState<AQIData | null>(null);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [lastProfile, setLastProfile] = useState<HouseholdProfile | null>(null);

  const isHindi = language === "hi";

  const handleFetchPlan = async (profile: HouseholdProfile) => {
    setIsLoading(true);
    setError(null);
    setLastProfile(profile);

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });

      const json = (await res.json()) as PlanResponse;

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || "Failed to generate Clean Air Plan");
      }

      setPlan(json.data.plan);
      setAqiData(json.data.aqiData);
      setIsFallback(Boolean(json.isFallback));
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected network error occurred";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  // Build spoken text for Read Aloud button
  const buildSpokenText = (): string => {
    if (!plan || !aqiData) return "";
    return `${plan.summary}. Current AQI in ${aqiData.cityName} is ${aqiData.aqi}, classified as ${aqiData.category}. Key recommendation: ${plan.lowEmissionRoutines[0]?.title}. ${plan.lowEmissionRoutines[0]?.description}. Impact: ${plan.lowEmissionRoutines[0]?.impact}. Disclaimer: General guidance, not medical advice.`;
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      {/* Top Navigation */}
      <Navbar
        language={language}
        onLanguageChange={(l) => {
          setLanguage(l);
          if (lastProfile) {
            handleFetchPlan({ ...lastProfile, language: l });
          }
        }}
        textToRead={plan ? buildSpokenText() : undefined}
      />

      {/* Screen Reader Live Region for status announcements */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {isLoading
          ? isHindi
            ? "वायु गुणवत्ता डेटा प्राप्त हो रहा है और योजना तैयार की जा रही है..."
            : "Fetching air quality telemetry and generating your tailored plan..."
          : error
          ? `Error: ${error}`
          : plan
          ? isHindi
            ? `योजना तैयार है: ${plan.city} का AQI ${aqiData?.aqi} है।`
            : `Plan ready: AQI for ${plan.city} is ${aqiData?.aqi}.`
          : ""}
      </div>

      {/* Main Content */}
      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 mb-3">
            {isHindi ? "सर्दियों के स्मॉग से सुरक्षा" : "Winter Smog & Pollution Navigator"}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-stone-50 leading-tight">
            {isHindi ? "स्वच्छ वायु, सुरक्षित परिवार" : "Breathe Easier. Emit Less."}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-stone-600 dark:text-stone-300 leading-relaxed">
            {isHindi
              ? "गंभीर प्रदूषण और स्मॉग के दौरान परिवारों और समुदायों के लिए व्यक्तिगत कम-उत्सर्जन दिनचर्या, इनडोर वायु सुरक्षा उपाय और स्थायी विकल्प।"
              : "A GenAI assistant helping families and communities navigate severe winter smog with low-emission daily routines, indoor air quality hacks, and sustainable alternatives with clear direct impact."}
          </p>
        </div>

        {/* Profile Setup Form */}
        <div className="mb-10">
          <ProfileForm
            language={language}
            onSubmit={handleFetchPlan}
            isLoading={isLoading}
          />
        </div>

        {/* Error Alert Display */}
        {error && (
          <div
            role="alert"
            className="mb-8 p-5 rounded-3xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-900 dark:text-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="font-bold text-sm">
                  {isHindi ? "योजना प्राप्त करने में समस्या" : "Unable to load Clean Air Plan"}
                </h3>
                <p className="text-xs text-red-700 dark:text-red-300 mt-0.5">{error}</p>
              </div>
            </div>
            {lastProfile && (
              <button
                type="button"
                onClick={() => handleFetchPlan(lastProfile)}
                className="touch-target px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-2 transition-all shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{isHindi ? "पुनः प्रयास करें" : "Try Again"}</span>
              </button>
            )}
          </div>
        )}

        {/* Plan Results Display */}
        {plan && aqiData && (
          <div className="space-y-2 animate-fadeIn">
            {/* Summary & AQI Header */}
            <AQIHeader
              aqiData={aqiData}
              language={language}
              emergencyNotice={plan.emergencyNotice}
              isFallback={isFallback}
            />

            {/* AI Summary Banner */}
            <div className="p-6 rounded-3xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 mb-8">
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 mb-1">
                {isHindi ? "आज का दैनिक अवलोकन" : "Today's Environmental Brief"}
              </h3>
              <p className="text-sm sm:text-base text-stone-800 dark:text-stone-200 leading-relaxed font-medium">
                {plan.summary}
              </p>
            </div>

            {/* Core Section 1: Low-Emission Routines */}
            <PlanSection
              title={isHindi ? "कम-उत्सर्जन दैनिक दिनचर्या" : "Low-Emission Daily Routines"}
              subtitle={
                isHindi
                  ? "स्मॉग के चरम घंटों में अपने व्यक्तिगत उत्सर्जन और संपर्क को न्यूनतम करने के उपाय।"
                  : "Optimized daily actions to reduce your personal footprint and minimize toxic roadside exposure."
              }
              items={plan.lowEmissionRoutines}
              icon={<Bike className="w-6 h-6" aria-hidden="true" />}
              language={language}
            />

            {/* Core Section 2: Indoor Air Quality Hacks */}
            <PlanSection
              title={isHindi ? "इनडोर वायु गुणवत्ता उपाय" : "Indoor Air Quality Hacks"}
              subtitle={
                isHindi
                  ? "घर के अंदर हवा को साफ रखने और प्रदूषण के प्रवेश को रोकने की व्यावहारिक तकनीकें।"
                  : "Practical dwelling interventions to prevent outdoor smog infiltration and purify indoor air."
              }
              items={plan.indoorAirQualityHacks}
              icon={<Home className="w-6 h-6" aria-hidden="true" />}
              language={language}
            />

            {/* Core Section 3: Sustainable Alternatives */}
            <PlanSection
              title={isHindi ? "टिकाऊ व स्वच्छ विकल्प" : "Sustainable Alternatives"}
              subtitle={
                isHindi
                  ? "ईंधन, ऊर्जा और जीवनशैली में दीर्घकालिक स्वच्छ विकल्प जिनका स्पष्ट प्रभाव है।"
                  : "Cleaner fuel, heating, and neighborhood habits that directly cut urban smog at the source."
              }
              items={plan.sustainableAlternatives}
              icon={<Repeat className="w-6 h-6" aria-hidden="true" />}
              language={language}
            />

            {/* Family Mode */}
            <FamilyMode
              familyAdvice={plan.familyMode}
              language={language}
            />

            {/* Community Section */}
            <CommunitySection
              communityActions={plan.communityActions}
              cleanAirChallenge={plan.cleanAirChallenge}
              language={language}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <DisclaimerFooter language={language} />
    </div>
  );
}
