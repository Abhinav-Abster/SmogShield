"use client";

import React from "react";
import { PlanItem, Language } from "@/types";
import { TrendingDown } from "lucide-react";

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
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      {/* Section Header */}
      <div className="flex items-start justify-between gap-4 pb-4 mb-6 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl clay-well flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            {icon}
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-block font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300 clay-well px-3 py-1.5 rounded-full">
          {items.length} {isHindi ? "उपाय" : "Actions"}
        </span>
      </div>

      {/* Claymorphic Recommendation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {items.map((item, index) => (
          <article
            key={item.id || index}
            className="clay-card-sm p-5 flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div>
              {/* Category Tag */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="font-mono text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full clay-well text-emerald-800 dark:text-emerald-300">
                  {item.category || "routine"}
                </span>
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                  #{index + 1}
                </span>
              </div>

              {/* Title & Description */}
              <h4 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                {item.title}
              </h4>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>

            {/* Direct Impact Callout */}
            <div className="mt-4 pt-3 border-t border-slate-200/70 dark:border-slate-700/60">
              <div className="p-3 clay-well">
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5 mb-1">
                  <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Direct Impact:</span>
                </div>
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-normal">
                  {item.impact}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
