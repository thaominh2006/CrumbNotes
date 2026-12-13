"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RecipeStepLine } from "@/lib/types";

export type StepTimerStatus = "idle" | "running" | "paused" | "completed";

export interface StepTimerState {
  status: StepTimerStatus;
  durationSeconds: number;
  remainingSeconds: number;
  endTimeMs: number | null;
}

export interface StepTimerView {
  stepOrder: number;
  status: StepTimerStatus;
  durationSeconds: number;
  remainingSeconds: number;
}

interface StoredTimerRecord {
  status: "running" | "paused" | "completed";
  durationSeconds: number;
  remainingSeconds: number;
  endTimeMs: number | null;
}

function getStorageKey(recipeSlug: string, stepOrder: number): string {
  return `cn_timer:${recipeSlug}:${stepOrder}`;
}

function writeStoredTimer(
  recipeSlug: string,
  stepOrder: number,
  state: StepTimerState
): void {
  try {
    const key = getStorageKey(recipeSlug, stepOrder);
    if (state.status === "idle") {
      window.sessionStorage.removeItem(key);
      return;
    }
    const payload: StoredTimerRecord = {
      status: state.status,
      durationSeconds: state.durationSeconds,
      remainingSeconds: state.remainingSeconds,
      endTimeMs: state.endTimeMs,
    };
    window.sessionStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // Bỏ qua nếu sessionStorage không khả dụng.
  }
}

function readStoredTimer(
  recipeSlug: string,
  stepOrder: number,
  defaultDurationSeconds: number,
  nowMs: number
): StepTimerState | null {
  try {
    const raw = window.sessionStorage.getItem(
      getStorageKey(recipeSlug, stepOrder)
    );
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<StoredTimerRecord>;
    if (
      typeof parsed.durationSeconds !== "number" ||
      parsed.durationSeconds <= 0
    ) {
      return null;
    }

    if (parsed.status === "running" && typeof parsed.endTimeMs === "number") {
      if (parsed.endTimeMs <= nowMs) {
        return {
          status: "completed",
          durationSeconds: parsed.durationSeconds,
          remainingSeconds: 0,
          endTimeMs: null,
        };
      }
      return {
        status: "running",
        durationSeconds: parsed.durationSeconds,
        remainingSeconds: Math.ceil((parsed.endTimeMs - nowMs) / 1000),
        endTimeMs: parsed.endTimeMs,
      };
    }

    if (
      parsed.status === "paused" &&
      typeof parsed.remainingSeconds === "number"
    ) {
      return {
        status: "paused",
        durationSeconds: parsed.durationSeconds,
        remainingSeconds: Math.max(0, Math.floor(parsed.remainingSeconds)),
        endTimeMs: null,
      };
    }

    if (parsed.status === "completed") {
      return {
        status: "completed",
        durationSeconds: parsed.durationSeconds,
        remainingSeconds: 0,
        endTimeMs: null,
      };
    }
  } catch {
    // Bỏ qua khi dữ liệu lưu trữ hỏng hoặc bị chặn.
  }

  return {
    status: "idle",
    durationSeconds: defaultDurationSeconds,
    remainingSeconds: defaultDurationSeconds,
    endTimeMs: null,
  };
}

function buildDefaultTimers(steps: RecipeStepLine[]): Record<number, StepTimerState> {
  const initial: Record<number, StepTimerState> = {};
  for (const step of steps) {
    if (step.timerSeconds !== null && step.timerSeconds > 0) {
      initial[step.stepOrder] = {
        status: "idle",
        durationSeconds: step.timerSeconds,
        remainingSeconds: step.timerSeconds,
        endTimeMs: null,
      };
    }
  }
  return initial;
}

/**
 * Hook quản lý nhiều bộ hẹn giờ đếm ngược theo mốc thời gian tuyệt đối, lưu bền trong sessionStorage.
 */
export function useStepTimers(recipeSlug: string, steps: RecipeStepLine[]) {
  const [timers, setTimers] = useState<Record<number, StepTimerState>>(() =>
    buildDefaultTimers(steps)
  );
  const [nowMs, setNowMs] = useState<number>(0);
  const [politeAnnouncement, setPoliteAnnouncement] = useState("");
  const [assertiveAnnouncement, setAssertiveAnnouncement] = useState("");

  const timersRef = useRef(timers);
  const audioContextRef = useRef<AudioContext | null>(null);
  const baseTitleRef = useRef<string | null>(null);

  useEffect(() => {
    timersRef.current = timers;
  }, [timers]);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (typeof AudioCtx !== "function") {
      return null;
    }

    try {
      if (
        !audioContextRef.current ||
        audioContextRef.current.state === "closed"
      ) {
        audioContextRef.current = new AudioCtx();
      }
      if (audioContextRef.current.state === "suspended") {
        void audioContextRef.current.resume().catch(() => {});
      }
      return audioContextRef.current;
    } catch {
      return null;
    }
  }, []);

  const playCompletionBeep = useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx) {
      return;
    }

    try {
      const startTime = ctx.currentTime;
      const pulseOffsets = [0, 0.28, 0.56];
      for (const offset of pulseOffsets) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, startTime + offset);

        gain.gain.setValueAtTime(0.0001, startTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.25, startTime + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + offset + 0.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(startTime + offset);
        osc.stop(startTime + offset + 0.22);
      }
    } catch {
      // Bỏ qua nếu trình duyệt chặn phát âm thanh.
    }
  }, [ensureAudioContext]);

  const triggerDeviceVibration = useCallback(() => {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.vibrate === "function"
    ) {
      try {
        navigator.vibrate([200, 100, 200]);
      } catch {
        // Bỏ qua nếu thiết bị không hỗ trợ rung.
      }
    }
  }, []);

  useEffect(() => {
    if (!baseTitleRef.current && typeof document !== "undefined") {
      baseTitleRef.current = document.title.replace(/^Hết giờ\s*\|\s*/i, "");
    }

    const currentNow = Date.now();
    const restored = buildDefaultTimers(steps);
    for (const step of steps) {
      if (step.timerSeconds !== null && step.timerSeconds > 0) {
        const stored = readStoredTimer(
          recipeSlug,
          step.stepOrder,
          step.timerSeconds,
          currentNow
        );
        if (stored) {
          restored[step.stepOrder] = stored;
          if (stored.status === "completed") {
            writeStoredTimer(recipeSlug, step.stepOrder, stored);
          }
        }
      }
    }

    const frameId = window.requestAnimationFrame(() => {
      setNowMs(currentNow);
      setTimers(restored);
    });

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [recipeSlug, steps]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        void audioContextRef.current.close().catch(() => {});
        audioContextRef.current = null;
      }
      if (typeof document !== "undefined" && baseTitleRef.current) {
        document.title = baseTitleRef.current;
      }
    };
  }, []);

  const hasRunningTimers = useMemo(
    () => Object.values(timers).some((item) => item.status === "running"),
    [timers]
  );

  const syncRunningTimers = useCallback(
    (now: number) => {
      setNowMs(now);
      const current = timersRef.current;
      const expiredSteps: number[] = [];

      for (const [stepKey, entry] of Object.entries(current)) {
        if (
          entry.status === "running" &&
          entry.endTimeMs !== null &&
          now >= entry.endTimeMs
        ) {
          expiredSteps.push(Number(stepKey));
        }
      }

      if (expiredSteps.length === 0) {
        return;
      }

      setTimers((prev) => {
        const next = { ...prev };
        for (const stepOrder of expiredSteps) {
          const entry = prev[stepOrder];
          if (entry && entry.status === "running") {
            const completedState: StepTimerState = {
              status: "completed",
              durationSeconds: entry.durationSeconds,
              remainingSeconds: 0,
              endTimeMs: null,
            };
            next[stepOrder] = completedState;
            writeStoredTimer(recipeSlug, stepOrder, completedState);
          }
        }
        return next;
      });

      playCompletionBeep();
      triggerDeviceVibration();
      setAssertiveAnnouncement(
        expiredSteps.map((step) => `Hết giờ bước ${step}`).join(". ")
      );
    },
    [playCompletionBeep, recipeSlug, triggerDeviceVibration]
  );

  useEffect(() => {
    if (!hasRunningTimers) {
      return;
    }

    const intervalId = window.setInterval(() => {
      syncRunningTimers(Date.now());
    }, 250);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncRunningTimers(Date.now());
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [hasRunningTimers, syncRunningTimers]);

  const completedSteps = useMemo(() => {
    return Object.entries(timers)
      .filter(([, entry]) => entry.status === "completed")
      .map(([stepOrder]) => Number(stepOrder))
      .sort((a, b) => a - b);
  }, [timers]);

  useEffect(() => {
    if (typeof document === "undefined") {
      return;
    }
    if (!baseTitleRef.current) {
      baseTitleRef.current = document.title.replace(/^Hết giờ\s*\|\s*/i, "");
    }
    const baseTitle = baseTitleRef.current;
    document.title =
      completedSteps.length > 0 ? `Hết giờ | ${baseTitle}` : baseTitle;
  }, [completedSteps]);

  const startTimer = useCallback(
    (stepOrder: number) => {
      ensureAudioContext();
      const now = Date.now();
      setNowMs(now);

      setTimers((prev) => {
        const entry = prev[stepOrder];
        if (!entry) {
          return prev;
        }
        const nextState: StepTimerState = {
          status: "running",
          durationSeconds: entry.durationSeconds,
          remainingSeconds: entry.durationSeconds,
          endTimeMs: now + entry.durationSeconds * 1000,
        };
        writeStoredTimer(recipeSlug, stepOrder, nextState);
        return { ...prev, [stepOrder]: nextState };
      });
      setAssertiveAnnouncement("");
      setPoliteAnnouncement(`Đã bắt đầu hẹn giờ bước ${stepOrder}`);
    },
    [ensureAudioContext, recipeSlug]
  );

  const pauseTimer = useCallback(
    (stepOrder: number) => {
      const now = Date.now();
      setNowMs(now);

      setTimers((prev) => {
        const entry = prev[stepOrder];
        if (!entry || entry.status !== "running" || entry.endTimeMs === null) {
          return prev;
        }
        const remaining = Math.max(
          1,
          Math.ceil((entry.endTimeMs - now) / 1000)
        );
        const nextState: StepTimerState = {
          status: "paused",
          durationSeconds: entry.durationSeconds,
          remainingSeconds: remaining,
          endTimeMs: null,
        };
        writeStoredTimer(recipeSlug, stepOrder, nextState);
        return { ...prev, [stepOrder]: nextState };
      });
      setPoliteAnnouncement(`Đã tạm dừng hẹn giờ bước ${stepOrder}`);
    },
    [recipeSlug]
  );

  const resumeTimer = useCallback(
    (stepOrder: number) => {
      ensureAudioContext();
      const now = Date.now();
      setNowMs(now);

      setTimers((prev) => {
        const entry = prev[stepOrder];
        if (!entry || entry.status !== "paused") {
          return prev;
        }
        const safeRemaining = Math.max(1, entry.remainingSeconds);
        const nextState: StepTimerState = {
          status: "running",
          durationSeconds: entry.durationSeconds,
          remainingSeconds: safeRemaining,
          endTimeMs: now + safeRemaining * 1000,
        };
        writeStoredTimer(recipeSlug, stepOrder, nextState);
        return { ...prev, [stepOrder]: nextState };
      });
      setPoliteAnnouncement(`Đã tiếp tục hẹn giờ bước ${stepOrder}`);
    },
    [ensureAudioContext, recipeSlug]
  );

  const resetTimer = useCallback(
    (stepOrder: number) => {
      setTimers((prev) => {
        const entry = prev[stepOrder];
        if (!entry) {
          return prev;
        }
        const nextState: StepTimerState = {
          status: "idle",
          durationSeconds: entry.durationSeconds,
          remainingSeconds: entry.durationSeconds,
          endTimeMs: null,
        };
        writeStoredTimer(recipeSlug, stepOrder, nextState);
        return { ...prev, [stepOrder]: nextState };
      });
      setAssertiveAnnouncement("");
      setPoliteAnnouncement(`Đã đặt lại hẹn giờ bước ${stepOrder}`);
    },
    [recipeSlug]
  );

  const dismissAlarm = useCallback(
    (stepOrder: number) => {
      resetTimer(stepOrder);
    },
    [resetTimer]
  );

  const timerViewsByStep = useMemo(() => {
    const map: Record<number, StepTimerView> = {};
    for (const [stepKey, entry] of Object.entries(timers)) {
      const stepOrder = Number(stepKey);
      let remainingSeconds = entry.remainingSeconds;
      if (entry.status === "running" && entry.endTimeMs !== null) {
        const referenceNow = nowMs > 0 ? nowMs : entry.endTimeMs;
        remainingSeconds = Math.max(
          0,
          Math.ceil((entry.endTimeMs - referenceNow) / 1000)
        );
      }
      map[stepOrder] = {
        stepOrder,
        status: entry.status,
        durationSeconds: entry.durationSeconds,
        remainingSeconds,
      };
    }
    return map;
  }, [nowMs, timers]);

  const runningTimers = useMemo(() => {
    return Object.values(timerViewsByStep)
      .filter((item) => item.status === "running")
      .sort((a, b) => a.stepOrder - b.stepOrder);
  }, [timerViewsByStep]);

  return {
    timerViewsByStep,
    runningTimers,
    completedSteps,
    politeAnnouncement,
    assertiveAnnouncement,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
    dismissAlarm,
  };
}
