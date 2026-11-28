import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { APP_CONFIG } from "@/config/constants";
import { getTodayDateKey, useDailyChallenge } from "@/hooks/useDailyChallenge";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (idx: number) => Array.from(store.keys())[idx] ?? null,
    get length() {
      return store.size;
    },
  };
}

describe("useDailyChallenge hook", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      writable: true,
      value: createMemoryStorage(),
    });
  });

  it("ignores corrupted localStorage data safely", () => {
    window.localStorage.setItem(
      APP_CONFIG.DAILY_CHALLENGE_STORAGE_KEY,
      "{invalid-json"
    );

    const { result } = renderHook(() => useDailyChallenge());
    expect(result.current.completedIds).toEqual([]);
  });

  it("resets completed challenges when stored date is from a previous day", () => {
    window.localStorage.setItem(
      APP_CONFIG.DAILY_CHALLENGE_STORAGE_KEY,
      JSON.stringify({
        date: "2020-01-01",
        completedIds: ["daily-challenge-1"],
      })
    );

    const { result } = renderHook(() => useDailyChallenge());
    expect(result.current.completedIds).toEqual([]);
  });

  it("persists completed stable IDs for today and toggles cleanly", () => {
    const today = getTodayDateKey();
    const { result } = renderHook(() => useDailyChallenge());

    act(() => {
      result.current.toggleTask("daily-challenge-1");
    });

    expect(result.current.completedIds).toEqual(["daily-challenge-1"]);
    const raw = window.localStorage.getItem(APP_CONFIG.DAILY_CHALLENGE_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(JSON.parse(raw!)).toEqual({
      date: today,
      completedIds: ["daily-challenge-1"],
    });

    act(() => {
      result.current.toggleTask("daily-challenge-1");
    });
    expect(result.current.completedIds).toEqual([]);
  });
});
