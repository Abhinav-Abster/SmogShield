"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  PlanResponseSchema,
  type AsyncPlanState,
  type HouseholdProfile,
} from "@/types";

export interface UseCleanAirPlanResult {
  state: AsyncPlanState;
  lastProfile: HouseholdProfile | null;
  fetchPlan: (profile: HouseholdProfile) => Promise<void>;
}

/**
 * Manages asynchronous Clean Air plan fetching with discriminated state,
 * runtime response validation, and stale-request cancellation.
 */
export function useCleanAirPlan(): UseCleanAirPlanResult {
  const [state, setState] = useState<AsyncPlanState>({ status: "idle" });
  const [lastProfile, setLastProfile] = useState<HouseholdProfile | null>(null);
  const requestIdRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const fetchPlan = useCallback(async (profile: HouseholdProfile) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;

    setLastProfile(profile);
    setState({ status: "loading", profile });

    try {
      const res = await fetch("/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
        signal: controller.signal,
      });

      const rawJson: unknown = await res.json();
      if (currentRequestId !== requestIdRef.current) return;

      const parsed = PlanResponseSchema.safeParse(rawJson);
      if (!parsed.success) {
        throw new Error("Received an unexpected response format from server");
      }

      if (!res.ok || !parsed.data.success) {
        const message = parsed.data.success
          ? "Failed to generate Clean Air Plan"
          : parsed.data.error;
        throw new Error(message);
      }

      setState({
        status: "success",
        plan: parsed.data.data.plan,
        aqiData: parsed.data.data.aqiData,
        profile,
      });
    } catch (err: unknown) {
      if (controller.signal.aborted || currentRequestId !== requestIdRef.current) {
        return;
      }
      const message =
        err instanceof Error ? err.message : "An unexpected network error occurred";
      setState({
        status: "error",
        error: message,
        lastProfile: profile,
      });
    }
  }, []);

  return { state, lastProfile, fetchPlan };
}
