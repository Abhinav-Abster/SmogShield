"use client";

import React, { useState, useEffect } from "react";
import { CommunityAction, ChallengeItem, Language } from "@/types";
import {
  Users2,
  CheckSquare,
  Square,
  Sparkles,
  Award,
  Megaphone,
} from "lucide-react";

interface CommunitySectionProps {
  communityActions: CommunityAction[];
  cleanAirChallenge: ChallengeItem[];
  language: Language;
}

export function CommunitySection({
  communityActions,
  cleanAirChallenge,
  language,
}: CommunitySectionProps) {
  const isHindi = language === "hi";

  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("cleanair_completed_challenges");
      if (stored) {
        setCompletedTasks(JSON.parse(stored));
      }
    } catch {
      // Graceful fallback for environments with disabled storage
    }
  }, []);

  const toggleTask = (id: string) => {
    const next = completedTasks.includes(id)
      ? completedTasks.filter((t) => t !== id)
      : [...completedTasks, id];

    setCompletedTasks(next);
    try {
      localStorage.setItem("cleanair_completed_challenges", JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const totalPoints = cleanAirChallenge.reduce((sum, item) => {
    return completedTasks.includes(item.id) ? sum + item.points : sum;
  }, 0);

  const maxPoints = cleanAirChallenge.reduce((sum, item) => sum + item.points, 0);

  return (
    <section
      aria-label={isHindi ? "सामुदायिक पहल व स्वच्छ वायु चुनौती" : "Community Actions & Clean Air Challenge"}
      className="clay-card p-6 sm:p-8 mb-8 transition-colors duration-200"
    >
      {/* Section Header */}
      <div className="flex items-start gap-3.5 pb-4 mb-6 border-b border-slate-200/70 dark:border-slate-700/60">
        <div className="w-11 h-11 rounded-2xl clay-well flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
          <Users2 className="w-5 h-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {isHindi ? "सामुदायिक पहल व स्वच्छ वायु चुनौती" : "Community & Clean Air Challenge"}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            {isHindi
              ? "पड़ोस स्तर की सामूहिक गतिविधियां और दैनिक स्वच्छ वायु प्रतिज्ञा (बिना किसी खाते या व्यक्तिगत डेटा के)।"
              : "Neighborhood-level collective smog mitigation tips and a shared daily challenge checklist (no accounts, no tracking)."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Neighborhood Collective Tips */}
        <div className="p-5 clay-card-sm">
          <div className="flex items-center gap-2 mb-4 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/60">
            <Megaphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              {isHindi ? "पड़ोस में सामूहिक उपाय" : "Neighborhood Action Tips"}
            </h4>
          </div>

          <div className="space-y-3">
            {communityActions.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 clay-well"
              >
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                  {item.action}
                </p>
                <div className="mt-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {isHindi ? "सामूहिक प्रभाव:" : "Collective Impact:"} {item.collectiveImpact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Clean Air Challenge Checklist */}
        <div className="p-5 clay-card-sm">
          <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-200/70 dark:border-slate-700/60">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" aria-hidden="true" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                {isHindi ? "दैनिक स्वच्छ वायु चुनौती" : "Daily Clean Air Challenge"}
              </h4>
            </div>
            <div className="font-mono text-xs font-bold px-3 py-1 rounded-full clay-well text-emerald-800 dark:text-emerald-300">
              {totalPoints} / {maxPoints} {isHindi ? "अंक" : "Pts"}
            </div>
          </div>

          <div className="space-y-3">
            {cleanAirChallenge.map((item) => {
              const isDone = completedTasks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleTask(item.id)}
                  aria-pressed={isDone}
                  className={`w-full touch-target p-3.5 rounded-2xl text-left flex items-start gap-3 transition-all duration-150 ${
                    isDone
                      ? "clay-well ring-2 ring-emerald-500/60 text-slate-900 dark:text-slate-100"
                      : "clay-btn text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">
                    {isDone ? (
                      <CheckSquare className="w-5 h-5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400" />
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
      </div>
    </section>
  );
}
