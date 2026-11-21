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
      icon: <Baby className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    },
    adult: {
      labelEn: "Healthy Adults",
      labelHi: "स्वस्थ वयस्क",
      icon: <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    },
    elderly: {
      labelEn: "Elderly Family Members (60+)",
      labelHi: "बुजुर्ग सदस्य (60+ वर्ष)",
      icon: <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    },
    asthma_sensitive: {
      labelEn: "Persons with Asthma / Breathing Sensitivity",
      labelHi: "अस्थमा या श्वसन संवेदनशीलता वाले व्यक्ति",
      icon: <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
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
      badgeBg: "bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700",
      labelEn: "Safe for Outdoors",
      labelHi: "बाहर जाना सुरक्षित",
      icon: <CheckCircle className="w-4 h-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />,
    },
    caution: {
      badgeBg: "bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700",
      labelEn: "Caution: Limit Exertion",
      labelHi: "सावधानी: सीमित समय",
      icon: <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />,
    },
    unsafe: {
      badgeBg: "bg-red-100 text-red-950 border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-700",
      labelEn: "Unsafe: Remain Indoors",
      labelHi: "असुरक्षित: घर के अंदर रहें",
      icon: <XCircle className="w-4 h-4 text-red-700 dark:text-red-400" aria-hidden="true" />,
    },
  };

  return (
    <section
      aria-label={isHindi ? "फैमिली मोड: सदस्यवार सलाह" : "Family Mode: Member Guidance"}
      className="bg-white dark:bg-stone-850 rounded-3xl p-6 sm:p-8 shadow-soft border border-stone-200/80 dark:border-stone-800 transition-all mb-8"
    >
      <div className="flex items-center gap-3.5 mb-2">
        <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          <Users className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            {isHindi ? "फैमिली मोड (Family Mode)" : "Family Mode"}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            {isHindi
              ? "परिवार के प्रत्येक सदस्य के लिए विशेष सुरक्षा स्तर और 'बाहर जाना सुरक्षित है?' संकेतक।"
              : "Specific safety advice and 'Safe to go outside?' indicator tailored to each household vulnerability profile."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
        {familyAdvice.map((item) => {
          const meta = memberLabels[item.memberType];
          const safety = safetyMeta[item.safeToGoOutside];

          return (
            <article
              key={item.memberType}
              className="p-5 rounded-2xl bg-stone-50/80 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    {meta.icon}
                    <h4 className="font-bold text-sm sm:text-base text-stone-900 dark:text-stone-100">
                      {isHindi ? meta.labelHi : meta.labelEn}
                    </h4>
                  </div>

                  {/* Safe to go outside? Indicator with Icon + Text (Never color alone) */}
                  <div
                    className={`px-2.5 py-1 rounded-xl text-xs font-semibold border flex items-center gap-1.5 ${safety.badgeBg}`}
                  >
                    {safety.icon}
                    <span>{isHindi ? safety.labelHi : safety.labelEn}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {item.advice}
                </p>
              </div>

              {/* Recommended Mask */}
              <div className="mt-4 pt-3 border-t border-stone-200/80 dark:border-stone-700/80 flex items-center justify-between text-xs">
                <span className="text-stone-500 dark:text-stone-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  {isHindi ? "मास्क सुरक्षा:" : "Mask Shield:"}
                </span>
                <span className="font-bold text-stone-800 dark:text-stone-200">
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
