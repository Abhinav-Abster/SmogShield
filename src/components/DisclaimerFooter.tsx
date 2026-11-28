"use client";

import { HeartPulse, Lock, Shield } from "lucide-react";
import { getTranslations } from "@/i18n";
import type { Language } from "@/types";

interface DisclaimerFooterProps {
  language: Language;
}

export function DisclaimerFooter({ language }: DisclaimerFooterProps) {
  const t = getTranslations(language).footer;

  return (
    <footer className="mt-12 pt-8 pb-12 border-t border-slate-200/70 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="p-5 clay-card-sm flex items-start gap-3.5">
          <div className="p-2 rounded-xl clay-well text-red-500 shrink-0">
            <HeartPulse className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-slate-100 text-xs uppercase tracking-wider">
              {t.healthTitle}
            </div>
            <p className="mt-1 leading-relaxed text-xs">{t.healthBody}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-2.5 p-4 clay-well">
            <Lock
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {t.privacyTitle}
              </span>{" "}
              {t.privacyBody}
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-4 clay-well">
            <Shield
              className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {t.scienceTitle}
              </span>{" "}
              {t.scienceBody}
            </div>
          </div>
        </div>

        <div className="text-center pt-2 font-mono text-[11px] text-slate-500 dark:text-slate-500">
          {t.colophon}
        </div>
      </div>
    </footer>
  );
}
