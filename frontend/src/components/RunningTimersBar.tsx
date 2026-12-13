"use client";

import { formatCountdown } from "@/lib/labels";
import type { StepTimerView } from "@/lib/use-step-timers";

interface RunningTimersBarProps {
  runningTimers: StepTimerView[];
  completedSteps: number[];
  onSelectStep: (stepOrder: number) => void;
  onDismissAlarm: (stepOrder: number) => void;
  placement?: "viewport" | "inline";
}

/**
 * Thanh nổi hiển thị các bộ hẹn giờ đang chạy và biểu ngữ báo hết giờ kèm nút tắt báo.
 */
export function RunningTimersBar({
  runningTimers,
  completedSteps,
  onSelectStep,
  onDismissAlarm,
  placement = "viewport",
}: RunningTimersBarProps) {
  if (runningTimers.length === 0 && completedSteps.length === 0) {
    return null;
  }

  const containerClasses =
    placement === "viewport"
      ? "fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 px-4 py-3 shadow-lg backdrop-blur-sm"
      : "border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3";

  return (
    <div
      aria-label="Thanh theo dõi bộ hẹn giờ"
      className={containerClasses}
    >
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2">
        {completedSteps.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {completedSteps.map((stepOrder) => (
              <div
                key={`alarm-${stepOrder}`}
                role="alert"
                className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--danger-border)] bg-[var(--danger-bg)] px-4 py-2.5 text-[var(--danger-text)] sm:w-auto"
              >
                <span className="text-base font-bold">
                  Hết giờ - Bước {stepOrder}
                </span>
                <button
                  type="button"
                  onClick={() => onDismissAlarm(stepOrder)}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--accent)] px-4 py-1.5 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
                >
                  Tắt báo
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {runningTimers.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--foreground-muted)]">
              Đang đếm ngược:
            </span>
            {runningTimers.map((timer) => (
              <button
                key={`running-${timer.stepOrder}`}
                type="button"
                onClick={() => onSelectStep(timer.stepOrder)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-accent)] bg-[var(--surface-muted)] px-4 py-1.5 font-mono text-sm font-bold tabular-nums text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
              >
                Bước {timer.stepOrder}: {formatCountdown(timer.remainingSeconds)}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
