"use client";

import React from "react";
import {
  AlertTriangle,
  Baby,
  CheckCircle,
  HeartPulse,
  ShieldCheck,
  User,
  Users,
  XCircle,
} from "lucide-react";
import { getTranslations } from "@/i18n";
import type { FamilyMemberAdvice, Language, MemberType, OutdoorSafety } from "@/types";
import { SectionHeader } from "./ui/SectionHeader";
import { StatusBadge } from "./ui/StatusBadge";

interface FamilyModeProps {
  familyAdvice: FamilyMemberAdvice[];
  language: Language;
}

const MEMBER_ICONS: Record<MemberType, React.ReactNode> = {
  child: (
    <Baby
      className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
      aria-hidden="true"
    />
  ),
  adult: (
    <User
      className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
      aria-hidden="true"
    />
  ),
  elderly: (
    <User
      className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
      aria-hidden="true"
    />
  ),
  asthma_sensitive: (
    <HeartPulse
      className="w-4 h-4 text-rose-500 dark:text-rose-400"
      aria-hidden="true"
    />
  ),
};

const SAFETY_STYLES: Record<
  OutdoorSafety,
  { colorClasses: string; icon: React.ReactNode }
> = {
  safe: {
    colorClasses:
      "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700",
    icon: (
      <CheckCircle
        className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400"
        aria-hidden="true"
      />
    ),
  },
  caution: {
    colorClasses:
      "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700",
    icon: (
      <AlertTriangle
        className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
    ),
  },
  unsafe: {
    colorClasses:
      "bg-red-100 text-red-950 border-red-300 dark:bg-red-950/80 dark:text-red-200 dark:border-red-700",
    icon: (
      <XCircle
        className="w-3.5 h-3.5 text-red-600 dark:text-red-400"
        aria-hidden="true"
      />
    ),
  },
};

export function FamilyMode({ familyAdvice, language }: FamilyModeProps) {
  const t = getTranslations(language).family;

  return (
    <section
      aria-label={t.ariaLabel}
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      <SectionHeader
        title={t.title}
        subtitle={t.subtitle}
        icon={<Users className="w-5 h-5" aria-hidden="true" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {familyAdvice.map((item) => {
          const safetyStyle = SAFETY_STYLES[item.safeToGoOutside];
          return (
            <article
              key={item.memberType}
              className="clay-card-sm p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl clay-well">
                      {MEMBER_ICONS[item.memberType]}
                    </span>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {t.memberNames[item.memberType]}
                    </h4>
                  </div>

                  <StatusBadge
                    icon={safetyStyle.icon}
                    label={t.safetyLabels[item.safeToGoOutside]}
                    colorClasses={safetyStyle.colorClasses}
                  />
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.advice}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  {t.maskShieldLabel}
                </span>
                <span className="font-bold text-slate-900 dark:text-slate-100">
                  {item.recommendedMask}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
