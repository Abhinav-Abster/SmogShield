"use client";

import { useCallback, useEffect, useState } from "react";
import { APP_CONFIG } from "@/config/constants";
import { DailyChallengeStorageSchema } from "@/types";

export function getTodayDateKey(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readStoredCompletedIds(todayKey: string): string[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return [];
    }
    const raw = window.localStorage.getItem(APP_CONFIG.DAILY_CHALLENGE_STORAGE_KEY);
    if (!raw) return [];

    const parsedJson: unknown = JSON.parse(raw);
    const validated = DailyChallengeStorageSchema.safeParse(parsedJson);
    if (!validated.success) {
      return [];
    }

    if (validated.data.date !== todayKey) {
      return [];
    }

    return validated.data.completedIds;
  } catch {
    return [];
  }
}

function writeStoredCompletedIds(todayKey: string, completedIds: string[]): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(
      APP_CONFIG.DAILY_CHALLENGE_STORAGE_KEY,
      JSON.stringify({
        date: todayKey,
        completedIds,
      })
    );
  } catch {
    // Ignore storage errors when storage is disabled or full
  }
}

/**
 * Manages daily Clean Air Challenge completions with schema-validated
 * localStorage persistence and automatic daily reset.
 */
export function useDailyChallenge() {
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    const todayKey = getTodayDateKey();
    const initial = readStoredCompletedIds(todayKey);
    setCompletedIds(initial);
  }, []);

  const toggleTask = useCallback((id: string) => {
    const todayKey = getTodayDateKey();
    setCompletedIds((prev) => {
      const currentValid = readStoredCompletedIds(todayKey);
      const base = prev.length > 0 ? prev : currentValid;
      const next = base.includes(id)
        ? base.filter((item) => item !== id)
        : [...base, id];
      writeStoredCompletedIds(todayKey, next);
      return next;
    });
  }, []);

  return { completedIds, toggleTask };
}
