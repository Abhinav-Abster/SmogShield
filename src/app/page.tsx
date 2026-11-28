"use client";

import { useState } from "react";
import { DisclaimerFooter } from "@/components/DisclaimerFooter";
import { Navbar } from "@/components/Navbar";
import { PlanResults } from "@/components/PlanResults";
import { ProfileForm } from "@/components/ProfileForm";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { useCleanAirPlan } from "@/hooks/useCleanAirPlan";
import { getTranslations } from "@/i18n";
import type { AQIData, CleanAirPlan, Language } from "@/types";

function buildSpokenText(plan: CleanAirPlan, aqiData: AQIData): string {
  const firstRoutine = plan.lowEmissionRoutines[0];
  const routineText = firstRoutine
    ? `Key recommendation: ${firstRoutine.title}. ${firstRoutine.description}. Impact: ${firstRoutine.impact}.`
    : "";
  return `${plan.summary}. Current AQI in ${aqiData.cityName} is ${aqiData.aqi}, classified as ${aqiData.category}. ${routineText} Disclaimer: ${plan.disclaimer}`;
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("en");
  const { state, lastProfile, fetchPlan } = useCleanAirPlan();
  const t = getTranslations(language).home;

  const isLoading = state.status === "loading";
  const textToRead =
    state.status === "success" ? buildSpokenText(state.plan, state.aqiData) : undefined;

  let liveAnnouncement = "";
  if (state.status === "loading") {
    liveAnnouncement = t.loadingAnnouncement;
  } else if (state.status === "error") {
    liveAnnouncement = `Error: ${state.error}`;
  } else if (state.status === "success") {
    liveAnnouncement =
      language === "hi"
        ? `योजना तैयार है: ${state.plan.city} का AQI ${state.aqiData.aqi} है।`
        : `Plan ready: AQI for ${state.plan.city} is ${state.aqiData.aqi}.`;
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-clay-light dark:bg-clay-dark text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar
        language={language}
        onLanguageChange={(nextLang) => {
          setLanguage(nextLang);
          if (lastProfile) {
            void fetchPlan({ ...lastProfile, language: nextLang });
          }
        }}
        textToRead={textToRead}
      />

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {liveAnnouncement}
      </div>

      <main
        id="main-content"
        className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8"
      >
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase clay-card-sm text-emerald-700 dark:text-emerald-300 mb-4">
            {t.heroBadge}
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {t.heroTitle}
          </h1>

          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.heroDescription}
          </p>
        </div>

        <div className="mb-10">
          <ProfileForm
            language={language}
            onSubmit={(profile) => {
              void fetchPlan(profile);
            }}
            isLoading={isLoading}
          />
        </div>

        {state.status === "error" && (
          <ErrorAlert
            title={t.errorTitle}
            message={state.error}
            retryLabel={state.lastProfile ? t.tryAgain : undefined}
            onRetry={
              state.lastProfile
                ? () => {
                    if (state.lastProfile) {
                      void fetchPlan(state.lastProfile);
                    }
                  }
                : undefined
            }
            className="mb-8"
          />
        )}

        {state.status === "success" && (
          <PlanResults plan={state.plan} aqiData={state.aqiData} language={language} />
        )}
      </main>

      <DisclaimerFooter language={language} />
    </div>
  );
}
