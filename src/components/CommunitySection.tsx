"use client";

import React, { useState, useEffect } from "react";
import { ChallengeItem, CommunityAction, Language } from "@/types";
import {
  Users2,
  CheckSquare,
  Square,
  Award,
  Sparkles,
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
      className="bg-white dark:bg-stone-850 rounded-3xl p-6 sm:p-8 shadow-soft border border-stone-200/80 dark:border-stone-800 transition-all mb-8"
    >
      <div className="flex items-center gap-3.5 mb-2">
        <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
          <Users2 className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            {isHindi ? "सामुदायिक पहल व स्वच्छ वायु चुनौती" : "Community & Clean Air Challenge"}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
            {isHindi
              ? "पड़ोस स्तर की सामूहिक गतिविधियां और दैनिक स्वच्छ वायु प्रतिज्ञा (बिना किसी खाते या व्यक्तिगत डेटा के)।"
              : "Neighborhood-level collective smog mitigation tips and a shared daily challenge checklist (no accounts, no tracking)."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-6">
        {/* Left: Neighborhood Collective Tips */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Megaphone className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <h4 className="text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              {isHindi ? "पड़ोस में सामूहिक उपाय" : "Neighborhood Action Tips"}
            </h4>
          </div>

          <div className="space-y-3">
            {communityActions.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 rounded-2xl bg-stone-50/90 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80"
              >
                <p className="text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                  {item.action}
                </p>
                <div className="mt-2 text-xs font-medium text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {isHindi ? "सामूहिक प्रभाव:" : "Collective Impact:"} {item.collectiveImpact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Clean Air Challenge Checklist */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h4 className="text-sm font-bold uppercase tracking-wider text-stone-700 dark:text-stone-300">
                {isHindi ? "दैनिक स्वच्छ वायु चुनौती" : "Daily Clean Air Challenge"}
              </h4>
            </div>
            <div className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
              {totalPoints} / {maxPoints} {isHindi ? "अंक" : "Pts"}
            </div>
          </div>

          <div className="space-y-2.5">
            {cleanAirChallenge.map((item) => {
              const isDone = completedTasks.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleTask(item.id)}
                  aria-pressed={isDone}
                  className={`w-full touch-target p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all ${
                    isDone
                      ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500 text-stone-900 dark:text-stone-100"
                      : "bg-stone-50 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:border-stone-300"
                  }`}
                >
                  <div className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">
                    {isDone ? (
                      <CheckSquare className="w-5 h-5 fill-emerald-600 text-white dark:fill-emerald-400 dark:text-stone-900" />
                    ) : (
                      <Square className="w-5 h-5 text-stone-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <span
                      className={`text-xs sm:text-sm font-medium leading-snug block ${
                        isDone ? "line-through opacity-70" : ""
                      }`}
                    >
                      {item.task}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mt-1 inline-block">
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
