"use client";

import React from "react";
import { FamilyMemberAdvice, Language, MemberType, OutdoorSafety } from "@/types";
import {
  Users,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Baby,
  User,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";

interface FamilyModeProps {
  familyAdvice: FamilyMemberAdvice[];
  language: Language;
}

export function FamilyMode({ familyAdvice, language }: FamilyModeProps) {
  const isHindi = language === "hi";

  const memberLabels: Record<
    MemberType,
    { labelEn: string; labelHi: string; icon: React.ReactNode }
  > = {
    child: {
      labelEn: "Children & Youth",
      labelHi: "बच्चे और किशोर",
      icon: <Baby className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    },
    adult: {
      labelEn: "Healthy Adults",
      labelHi: "स्वस्थ वयस्क",
      icon: <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    },
    elderly: {
      labelEn: "Elderly Family Members (60+)",
      labelHi: "बुजुर्ग सदस्य (60+ वर्ष)",
      icon: <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
    },
    asthma_sensitive: {
      labelEn: "Persons with Asthma / Breathing Sensitivity",
      labelHi: "अस्थमा या श्वसन संवेदनशीलता वाले व्यक्ति",
      icon: <HeartPulse className="w-4 h-4 text-rose-500 dark:text-rose-400" />,
    },
  };

  const safetyMeta: Record<
    OutdoorSafety,
    {
      badgeBg: string;
      labelEn: string;
      labelHi: string;
      icon: React.ReactNode;
    }
  > = {
    safe: {
      badgeBg: "bg-emerald-100 text-emerald-900 border-emerald-300 dark:bg-emerald-950/80 dark:text-emerald-200 dark:border-emerald-700",
      labelEn: "Safe for Outdoors",
      labelHi: "बाहर जाना सुरक्षित",
      icon: <CheckCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />,
    },
    caution: {
      badgeBg: "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950/80 dark:text-amber-200 dark:border-amber-700",
      labelEn: "Caution: Limit Exertion",
      labelHi: "सावधानी: सीमित समय",
      icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />,
    },
    unsafe: {
      badgeBg: "bg-red-100 text-red-950 border-red-300 dark:bg-red-950/80 dark:text-red-200 dark:border-red-700",
      labelEn: "Unsafe: Remain Indoors",
      labelHi: "असुरक्षित: घर के अंदर रहें",
      icon: <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400" aria-hidden="true" />,
    },
  };

  return (
    <section
      aria-label={isHindi ? "फैमिली मोड: सदस्यवार सलाह" : "Family Mode: Member Guidance"}
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      {/* Section Header */}
      <div className="flex items-start justify-between gap-4 pb-4 mb-6 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl clay-well flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {isHindi ? "फैमिली मोड (Family Mode)" : "Family Mode"}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {isHindi
                ? "परिवार के प्रत्येक सदस्य के लिए विशेष सुरक्षा स्तर और 'बाहर जाना सुरक्षित है?' संकेतक।"
                : "Specific safety advice and 'Safe to go outside?' indicator tailored to each household vulnerability profile."}
            </p>
          </div>
        </div>
      </div>

      {/* Grid: 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {familyAdvice.map((item) => {
          const meta = memberLabels[item.memberType];
          const safety = safetyMeta[item.safeToGoOutside];

          return (
            <article
              key={item.memberType}
              className="clay-card-sm p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl clay-well">{meta.icon}</span>
                    <h4 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white">
                      {isHindi ? meta.labelHi : meta.labelEn}
                    </h4>
                  </div>

                  {/* Indicator with Icon + Text */}
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${safety.badgeBg}`}
                  >
                    {safety.icon}
                    <span>{isHindi ? safety.labelHi : safety.labelEn}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.advice}
                </p>
              </div>

              {/* Recommended Mask */}
              <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  {isHindi ? "मास्क सुरक्षा:" : "Mask Shield:"}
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
