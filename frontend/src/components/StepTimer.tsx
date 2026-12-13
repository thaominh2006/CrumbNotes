"use client";

import { formatCountdown } from "@/lib/labels";
import type { StepTimerView } from "@/lib/use-step-timers";

interface StepTimerProps {
  timer: StepTimerView;
  onStart: (stepOrder: number) => void;
  onPause: (stepOrder: number) => void;
  onResume: (stepOrder: number) => void;
  onReset: (stepOrder: number) => void;
  variant?: "inline" | "cooking";
}

/**
 * Bộ điều khiển hẹn giờ đếm ngược cho một bước thực hiện.
 */
export function StepTimer({
  timer,
  onStart,
  onPause,
  onResume,
  onReset,
  variant = "inline",
}: StepTimerProps) {
  const isLarge = variant === "cooking";

  return (
    <div
      role="region"
      aria-label={`Bộ hẹn giờ cho bước ${timer.stepOrder}`}
      className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] ${
        isLarge ? "p-4" : "p-3.5"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          aria-live="off"
          className={`font-mono font-bold tabular-nums text-[var(--foreground)] ${
            isLarge ? "text-2xl sm:text-3xl" : "text-xl"
          }`}
        >
          {formatCountdown(timer.remainingSeconds)}
        </span>

        {timer.status === "completed" ? (
          <span className="rounded-full border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-1 text-sm font-bold text-[var(--danger-text)]">
            Hết giờ
          </span>
        ) : timer.status === "paused" ? (
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1 text-sm font-semibold text-[var(--foreground-muted)]">
            Tạm dừng
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {timer.status === "idle" ? (
          <button
            type="button"
            onClick={() => onStart(timer.stepOrder)}
            aria-label={`Bắt đầu hẹn giờ bước ${timer.stepOrder}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Bắt đầu
          </button>
        ) : null}

        {timer.status === "running" ? (
          <button
            type="button"
            onClick={() => onPause(timer.stepOrder)}
            aria-label={`Tạm dừng hẹn giờ bước ${timer.stepOrder}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Tạm dừng
          </button>
        ) : null}

        {timer.status === "paused" ? (
          <button
            type="button"
            onClick={() => onResume(timer.stepOrder)}
            aria-label={`Tiếp tục hẹn giờ bước ${timer.stepOrder}`}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Tiếp tục
          </button>
        ) : null}

        {timer.status !== "idle" ? (
          <button
            type="button"
            onClick={() => onReset(timer.stepOrder)}
            aria-label={`Đặt lại hẹn giờ bước ${timer.stepOrder}`}
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            Đặt lại
          </button>
        ) : null}
      </div>
    </div>
  );
}
