"use client";

import { Award, CheckSquare, Square } from "lucide-react";
import type { Translations } from "@/i18n";
import type { ChallengeItem } from "@/types";

interface ChallengeChecklistCardProps {
  items: ChallengeItem[];
  completedIds: string[];
  onToggle: (id: string) => void;
  t: Translations["community"];
}

export function ChallengeChecklistCard({
  items,
  completedIds,
  onToggle,
  t,
}: ChallengeChecklistCardProps) {
  const totalPoints = items.reduce(
    (sum, item) => (completedIds.includes(item.id) ? sum + item.points : sum),
    0
  );
  const maxPoints = items.reduce((sum, item) => sum + item.points, 0);

  return (
    <div className="p-5 clay-card-sm">
      <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            {t.challengeHeading}
          </h4>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
            {t.dailyResetNote}
          </span>
          <div className="font-mono text-xs font-bold px-3 py-1 rounded-full clay-well text-emerald-800 dark:text-emerald-300">
            {totalPoints} / {maxPoints} {t.pointsUnit}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const isDone = completedIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item.id)}
              aria-pressed={isDone}
              className={`w-full touch-target p-3.5 rounded-2xl text-left flex items-start gap-3 transition-all duration-150 ${
                isDone
                  ? "clay-well ring-2 ring-emerald-500/60 text-slate-900 dark:text-slate-100"
                  : "clay-btn text-slate-700 dark:text-slate-200"
              }`}
            >
              <div className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">
                {isDone ? (
                  <CheckSquare className="w-5 h-5" aria-hidden="true" />
                ) : (
                  <Square className="w-5 h-5 text-slate-400" aria-hidden="true" />
                )}
              </div>
              <div className="flex-1">
                <span
                  className={`text-xs sm:text-sm font-semibold leading-snug block ${
                    isDone ? "line-through opacity-65" : ""
                  }`}
                >
                  {item.task}
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1 inline-block">
                  +{item.points} pts • {item.impactLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
