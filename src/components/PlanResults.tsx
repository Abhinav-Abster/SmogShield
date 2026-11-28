"use client";

import { Bike, Home, Repeat, Sparkles } from "lucide-react";
import { getTranslations } from "@/i18n";
import type { AQIData, CleanAirPlan, Language } from "@/types";
import { AQIHeader } from "./AQIHeader";
import { CommunitySection } from "./CommunitySection";
import { FamilyMode } from "./FamilyMode";
import { PlanSection } from "./PlanSection";

interface PlanResultsProps {
  plan: CleanAirPlan;
  aqiData: AQIData;
  language: Language;
}

export function PlanResults({ plan, aqiData, language }: PlanResultsProps) {
  const t = getTranslations(language).home;

  return (
    <div className="space-y-6">
      <AQIHeader
        aqiData={aqiData}
        language={language}
        emergencyNotice={plan.emergencyNotice}
      />

      <div className="p-6 sm:p-7 clay-card mb-8">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles
            className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            {t.environmentalBrief}
          </h3>
        </div>
        <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
          {plan.summary}
        </p>
      </div>

      <PlanSection
        title={t.routinesTitle}
        subtitle={t.routinesSubtitle}
        items={plan.lowEmissionRoutines}
        icon={<Bike className="w-5 h-5" aria-hidden="true" />}
        language={language}
      />

      <PlanSection
        title={t.hacksTitle}
        subtitle={t.hacksSubtitle}
        items={plan.indoorAirQualityHacks}
        icon={<Home className="w-5 h-5" aria-hidden="true" />}
        language={language}
      />

      <PlanSection
        title={t.alternativesTitle}
        subtitle={t.alternativesSubtitle}
        items={plan.sustainableAlternatives}
        icon={<Repeat className="w-5 h-5" aria-hidden="true" />}
        language={language}
      />

      <FamilyMode familyAdvice={plan.familyMode} language={language} />

      <CommunitySection
        communityActions={plan.communityActions}
        cleanAirChallenge={plan.cleanAirChallenge}
        language={language}
      />
    </div>
  );
}
