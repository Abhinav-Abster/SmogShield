"use client";

import { Megaphone, Sparkles } from "lucide-react";
import type { Translations } from "@/i18n";
import type { CommunityAction } from "@/types";

interface NeighborhoodTipsCardProps {
  actions: CommunityAction[];
  t: Translations["community"];
}

export function NeighborhoodTipsCard({ actions, t }: NeighborhoodTipsCardProps) {
  return (
    <div className="p-5 clay-card-sm">
      <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/60">
        <Megaphone
          className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
          aria-hidden="true"
        />
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          {t.tipsHeading}
        </h4>
      </div>

      <div className="space-y-3">
        {actions.map((item, idx) => (
          <div key={item.id || idx} className="p-4 clay-well">
            <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {item.action}
            </p>
            <div className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {t.collectiveImpactLabel} {item.collectiveImpact}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
