"use client";

import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badgeText?: string;
}

export function SectionHeader({
  title,
  subtitle,
  icon,
  badgeText,
}: SectionHeaderProps) {
  return (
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
      {badgeText && (
        <span className="hidden sm:inline-block font-mono text-xs font-bold text-emerald-800 dark:text-emerald-300 clay-well px-3 py-1.5 rounded-full">
          {badgeText}
        </span>
      )}
    </div>
  );
}
