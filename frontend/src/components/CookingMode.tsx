"use client";

import { useEffect, useRef, useState } from "react";
import type { RefObject, TouchEvent } from "react";
import { RunningTimersBar } from "@/components/RunningTimersBar";
import { StepTimer } from "@/components/StepTimer";
import {
  UNIT_LABELS,
  formatScaledAmount,
  formatTimerHint,
} from "@/lib/labels";
import type { RecipeIngredientLine, RecipeStepLine } from "@/lib/types";
import type { StepTimerView } from "@/lib/use-step-timers";

export interface IngredientGroup {
  groupName: string | null;
  items: RecipeIngredientLine[];
}

interface CookingModeProps {
  isOpen: boolean;
  onClose: () => void;
  recipeTitle: string;
  steps: RecipeStepLine[];
  currentStepIndex: number;
  onStepIndexChange: (nextIndex: number) => void;
  servings: number;
  onServingsChange: (nextServings: number) => void;
  ingredientGroups: IngredientGroup[];
  baseServings: number;
  hasYouTubeVideo: boolean;
  onJumpToVideo: (startSecond: number) => void;
  timerViewsByStep: Record<number, StepTimerView>;
  runningTimers: StepTimerView[];
  completedSteps: number[];
  onStartTimer: (stepOrder: number) => void;
  onPauseTimer: (stepOrder: number) => void;
  onResumeTimer: (stepOrder: number) => void;
  onResetTimer: (stepOrder: number) => void;
  onDismissAlarm: (stepOrder: number) => void;
  isWakeLockSupported: boolean;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Lớp phủ toàn màn hình cho chế độ nấu từng bước trên công thức chi tiết.
 */
export function CookingMode({
  isOpen,
  onClose,
  recipeTitle,
  steps,
  currentStepIndex,
  onStepIndexChange,
  servings,
  onServingsChange,
  ingredientGroups,
  baseServings,
  hasYouTubeVideo,
  onJumpToVideo,
  timerViewsByStep,
  runningTimers,
  completedSteps,
  onStartTimer,
  onPauseTimer,
  onResumeTimer,
  onResetTimer,
  onDismissAlarm,
  isWakeLockSupported,
  returnFocusRef,
}: CookingModeProps) {
  const [showIngredients, setShowIngredients] = useState(false);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const wasOpenRef = useRef(false);
  const shouldReturnFocusRef = useRef(true);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const totalSteps = steps.length;
  const safeIndex = Math.min(Math.max(0, currentStepIndex), Math.max(0, totalSteps - 1));
  const currentStep = steps[safeIndex];
  const isFirstStep = safeIndex === 0;
  const isLastStep = safeIndex >= totalSteps - 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      wasOpenRef.current = isOpen;
      return;
    }

    if (isOpen) {
      shouldReturnFocusRef.current = true;
      if (!dialog.open) {
        dialog.showModal();
      }
    } else {
      if (dialog.open) {
        dialog.close();
      }
      if (wasOpenRef.current && shouldReturnFocusRef.current) {
        returnFocusRef.current?.focus();
      }
    }

    wasOpenRef.current = isOpen;
  }, [isOpen, returnFocusRef]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (showIngredients) {
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowRight" && !isLastStep) {
        event.preventDefault();
        onStepIndexChange(safeIndex + 1);
      } else if (event.key === "ArrowLeft" && !isFirstStep) {
        event.preventDefault();
        onStepIndexChange(safeIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isOpen,
    showIngredients,
    isFirstStep,
    isLastStep,
    safeIndex,
    onStepIndexChange,
  ]);

  useEffect(() => {
    if (contentScrollRef.current && !showIngredients) {
      contentScrollRef.current.scrollTop = 0;
    }
  }, [safeIndex, showIngredients]);

  function handleClose(returnFocus = true) {
    shouldReturnFocusRef.current = returnFocus;
    setShowIngredients(false);
    onClose();
  }

  function handleGoPrev() {
    if (showIngredients) {
      setShowIngredients(false);
    }
    if (!isFirstStep) {
      onStepIndexChange(safeIndex - 1);
    }
  }

  function handleGoNext() {
    if (showIngredients) {
      setShowIngredients(false);
    }
    if (isLastStep) {
      handleClose(true);
    } else {
      onStepIndexChange(safeIndex + 1);
    }
  }

  function handleJumpVideoClick(startSecond: number) {
    shouldReturnFocusRef.current = false;
    setShowIngredients(false);
    onJumpToVideo(startSecond);
  }

  function handleSelectRunningStep(stepOrder: number) {
    const foundIndex = steps.findIndex((item) => item.stepOrder === stepOrder);
    if (foundIndex >= 0) {
      setShowIngredients(false);
      onStepIndexChange(foundIndex);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (showIngredients || event.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }

    const activeSelection =
      typeof window !== "undefined"
        ? window.getSelection()?.toString().trim()
        : "";
    if (activeSelection) {
      touchStartRef.current = null;
      return;
    }

    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;

    if (!start || showIngredients || event.changedTouches.length !== 1) {
      return;
    }

    const activeSelection =
      typeof window !== "undefined"
        ? window.getSelection()?.toString().trim()
        : "";
    if (activeSelection) {
      return;
    }

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    // Chỉ chuyển bước khi thao tác vuốt ngang rõ rệt và không phải cuộn dọc
    if (Math.abs(deltaX) < 60 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.5) {
      return;
    }

    if (deltaX < 0 && !isLastStep) {
      onStepIndexChange(safeIndex + 1);
    } else if (deltaX > 0 && !isFirstStep) {
      onStepIndexChange(safeIndex - 1);
    }
  }

  function handleTouchCancel() {
    touchStartRef.current = null;
  }

  if (!currentStep) {
    return null;
  }

  const progressPercent =
    totalSteps > 0 ? Math.round(((safeIndex + 1) / totalSteps) * 100) : 0;
  const currentStepTimer = timerViewsByStep[currentStep.stepOrder];

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cooking-mode-title"
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        handleClose(true);
      }}
      onClose={() => {
        if (isOpen) {
          handleClose(true);
        }
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-[var(--background)] p-0 text-[var(--foreground)]"
    >
      <div className="flex h-full w-full flex-col overflow-hidden">
        <header className="shrink-0 border-b border-[var(--border)] bg-[var(--header-bg)] px-4 py-2.5 sm:px-6 sm:py-3">
          <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h2
                id="cooking-mode-title"
                className="text-lg font-extrabold text-[var(--foreground)] sm:text-xl"
              >
                Bước {safeIndex + 1} / {totalSteps}
              </h2>
              {isWakeLockSupported ? (
                <p className="text-xs font-medium text-[var(--foreground-muted)]">
                  Màn hình sẽ luôn sáng khi bạn ở chế độ nấu
                </p>
              ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                aria-expanded={showIngredients}
                aria-controls="cooking-ingredients-panel"
                onClick={() => setShowIngredients((prev) => !prev)}
                className={`inline-flex min-h-[44px] items-center rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors sm:text-base ${
                  showIngredients
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                Nguyên liệu
              </button>

              <button
                type="button"
                onClick={() => handleClose(true)}
                aria-label="Đóng chế độ nấu"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] sm:text-base"
              >
                Đóng
              </button>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Tiến độ các bước thực hiện"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={safeIndex + 1}
            className="mx-auto mt-2.5 h-2 w-full max-w-4xl overflow-hidden rounded-full bg-[var(--surface-muted)]"
          >
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-200 motion-reduce:transition-none"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </header>

        <div
          ref={contentScrollRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-5 sm:px-6 sm:py-6"
        >
          <div className="mx-auto w-full max-w-3xl">
            {showIngredients ? (
              <section
                id="cooking-ingredients-panel"
                aria-labelledby="cooking-ingredients-heading"
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--divider-soft)] pb-4">
                  <div>
                    <h3
                      id="cooking-ingredients-heading"
                      className="text-xl font-bold text-[var(--foreground)]"
                    >
                      Nguyên liệu
                    </h3>
                    <p className="text-sm text-[var(--foreground-muted)]">
                      Điều chỉnh khẩu phần đồng bộ với trang công thức
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowIngredients(false)}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-2 text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                  >
                    Quay lại bước {safeIndex + 1}
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] px-4 py-2.5">
                  <span className="text-base font-medium text-[var(--foreground-muted)]">
                    Khẩu phần:
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onServingsChange(Math.max(1, servings - 1))}
                      disabled={servings <= 1}
                      aria-label="Giảm khẩu phần"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-lg font-bold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      -
                    </button>
                    <span
                      aria-live="polite"
                      className="min-w-[3.5rem] text-center text-lg font-bold text-[var(--foreground)]"
                    >
                      {servings}
                    </span>
                    <button
                      type="button"
                      onClick={() => onServingsChange(Math.min(50, servings + 1))}
                      disabled={servings >= 50}
                      aria-label="Tăng khẩu phần"
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-lg font-bold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                {ingredientGroups.length === 0 ? (
                  <p className="mt-4 text-base text-[var(--foreground-muted)]">
                    Chưa có danh sách nguyên liệu cho công thức này.
                  </p>
                ) : (
                  <div className="mt-5 space-y-5">
                    {ingredientGroups.map((group, groupIndex) => (
                      <div key={group.groupName ?? `cooking-group-${groupIndex}`}>
                        {group.groupName ? (
                          <h4 className="mb-2 text-base font-bold text-[var(--accent-text)]">
                            {group.groupName}
                          </h4>
                        ) : null}
                        <ul className="divide-y divide-[var(--divider-subtle)]">
                          {group.items.map((item, itemIndex) => {
                            const formattedAmount = formatScaledAmount(
                              item.amount,
                              servings,
                              baseServings
                            );
                            const unitLabel = UNIT_LABELS[item.unit];
                            return (
                              <li
                                key={`${item.ingredientName}-${itemIndex}`}
                                className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-base"
                              >
                                <span className="font-medium text-[var(--foreground)]">
                                  {item.ingredientName}
                                  {item.note ? (
                                    <span className="font-normal text-[var(--foreground-muted)]">
                                      {" "}
                                      ({item.note})
                                    </span>
                                  ) : null}
                                </span>
                                <span className="font-bold text-[var(--accent-text)]">
                                  {formattedAmount} {unitLabel}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <article
                aria-label={`Nội dung bước ${currentStep.stepOrder}`}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7"
              >
                <p className="mb-3 text-sm font-semibold text-[var(--foreground-muted)] break-words">
                  {recipeTitle}
                </p>

                <p className="whitespace-pre-line break-words text-[1.5rem] leading-relaxed font-medium text-[var(--foreground)] sm:text-3xl sm:leading-relaxed">
                  {currentStep.content}
                </p>

                {currentStep.imageUrl ? (
                  <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={currentStep.imageUrl}
                      alt={`Hình minh họa bước ${currentStep.stepOrder}`}
                      loading="lazy"
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                ) : null}

                {currentStep.videoStartSecond !== null && hasYouTubeVideo ? (
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() =>
                        handleJumpVideoClick(currentStep.videoStartSecond as number)
                      }
                      className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-accent)] bg-[var(--surface-muted)] px-4 py-2 text-base font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)]"
                    >
                      Xem video đoạn này
                    </button>
                  </div>
                ) : null}

                {currentStep.timerSeconds !== null && currentStep.timerSeconds > 0 ? (
                  <div className="mt-5 border-t border-[var(--divider-soft)] pt-4">
                    <p className="text-sm font-semibold text-[var(--foreground-muted)]">
                      Thời gian gợi ý: {formatTimerHint(currentStep.timerSeconds)}
                    </p>
                    {currentStepTimer ? (
                      <StepTimer
                        timer={currentStepTimer}
                        onStart={onStartTimer}
                        onPause={onPauseTimer}
                        onResume={onResumeTimer}
                        onReset={onResetTimer}
                        variant="cooking"
                      />
                    ) : null}
                  </div>
                ) : null}
              </article>
            )}
          </div>
        </div>

        <div className="shrink-0">
          <RunningTimersBar
            runningTimers={runningTimers}
            completedSteps={completedSteps}
            onSelectStep={handleSelectRunningStep}
            onDismissAlarm={onDismissAlarm}
            placement="inline"
          />

          <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 sm:px-6">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-2.5 sm:flex-row sm:gap-3">
              <button
                type="button"
                onClick={handleGoPrev}
                disabled={isFirstStep}
                className="inline-flex min-h-[56px] w-full items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-5 py-3 text-lg font-bold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40 sm:flex-1"
              >
                Bước trước
              </button>

              <button
                type="button"
                onClick={handleGoNext}
                className="inline-flex min-h-[56px] w-full items-center justify-center rounded-xl bg-[var(--accent)] px-5 py-3 text-lg font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] sm:flex-1"
              >
                {isLastStep ? "Hoàn thành" : "Bước tiếp"}
              </button>
            </div>
          </footer>
        </div>
      </div>
    </dialog>
  );
}
