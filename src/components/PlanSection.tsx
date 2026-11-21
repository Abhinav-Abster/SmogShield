"use client";

import React from "react";
import { PlanItem, Language } from "@/types";
import { Sparkles, TrendingDown, CheckCircle2 } from "lucide-react";

interface PlanSectionProps {
  title: string;
  subtitle: string;
  items: PlanItem[];
  icon: React.ReactNode;
  language: Language;
}

export function PlanSection({
  title,
  subtitle,
  items,
  icon,
  language,
}: PlanSectionProps) {
  const isHindi = language === "hi";

  return (
    <section
      aria-label={title}
      className="bg-white dark:bg-stone-850 rounded-3xl p-6 sm:p-8 shadow-soft border border-stone-200/80 dark:border-stone-800 transition-all mb-8"
    >
      <div className="flex items-center gap-3.5 mb-2">
        <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          {icon}
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
        {items.map((item, index) => (
          <article
            key={item.id || index}
            className="p-5 rounded-2xl bg-stone-50/80 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80 flex flex-col justify-between hover:shadow-sm transition-all"
          >
            <div>
              {/* Category tag */}
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-stone-200/70 dark:bg-stone-700 text-stone-700 dark:text-stone-300">
                  {item.category || "Recommendation"}
                </span>
                <span className="text-stone-400 text-xs font-mono">0{index + 1}</span>
              </div>

              {/* Title */}
              <h4 className="text-base font-bold text-stone-900 dark:text-stone-100 tracking-tight leading-snug">
                {item.title}
              </h4>

              {/* Description */}
              <p className="mt-2 text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Direct Impact Banner (MANDATORY REQUIREMENT) */}
            <div className="mt-4 pt-3 border-t border-stone-200/80 dark:border-stone-700/80">
              <div className="flex items-start gap-2 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/80">
                <TrendingDown className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-300 tracking-wide">
                    {isHindi ? "प्रत्यक्ष प्रभाव (Direct Impact):" : "Direct Impact:"}
                  </div>
                  <div className="text-xs font-medium text-emerald-950 dark:text-emerald-100 mt-0.5 leading-snug">
                    {item.impact}
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
