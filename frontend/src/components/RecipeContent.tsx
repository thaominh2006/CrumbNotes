"use client";

import { useMemo, useRef, useState } from "react";
import { AddToShoppingList } from "@/components/AddToShoppingList";
import { CookingMode } from "@/components/CookingMode";
import type { IngredientGroup } from "@/components/CookingMode";
import { RunningTimersBar } from "@/components/RunningTimersBar";
import { StepTimer } from "@/components/StepTimer";
import {
  UNIT_LABELS,
  extractYouTubeEmbedUrl,
  formatScaledAmount,
  formatTimerHint,
} from "@/lib/labels";
import type { RecipeDetail, RecipeIngredientLine } from "@/lib/types";
import { useStepTimers } from "@/lib/use-step-timers";
import { useWakeLock } from "@/lib/use-wake-lock";

interface RecipeContentProps {
  recipe: RecipeDetail;
}

/**
 * Gom nhóm nguyên liệu theo groupName nhưng vẫn giữ nguyên thứ tự ban đầu.
 */
function groupIngredients(
  ingredients: RecipeIngredientLine[]
): IngredientGroup[] {
  const groups: IngredientGroup[] = [];
  const groupIndexByName = new Map<string, number>();

  for (const item of ingredients) {
    const normalized = item.groupName?.trim() || null;
    const key = normalized ?? "__DEFAULT__";
    const existingIndex = groupIndexByName.get(key);

    if (existingIndex === undefined) {
      groupIndexByName.set(key, groups.length);
      groups.push({ groupName: normalized, items: [item] });
    } else {
      groups[existingIndex].items.push(item);
    }
  }

  return groups;
}

function scrollToTargetElement(element: HTMLElement | null) {
  if (!element) {
    return;
  }
  const prefersReduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  element.scrollIntoView({
    behavior: prefersReduced ? "auto" : "smooth",
    block: "center",
  });
}

/**
 * Phần nội dung tương tác của trang chi tiết công thức:
 * điều chỉnh khẩu phần, chế độ nấu từng bước, hẹn giờ và video YouTube.
 */
export function RecipeContent({ recipe }: RecipeContentProps) {
  const initialServings = Math.min(50, Math.max(1, recipe.baseServings || 1));
  const [servings, setServings] = useState<number>(initialServings);
  const [activeStartSecond, setActiveStartSecond] = useState<number | null>(
    null
  );
  const [playNonce, setPlayNonce] = useState<number>(0);

  const [isCookingModeOpen, setIsCookingModeOpen] = useState(false);
  const [cookingStepIndex, setCookingStepIndex] = useState(0);
  const [expandedTimerSteps, setExpandedTimerSteps] = useState<
    Record<number, boolean>
  >({});

  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const cookingTriggerRef = useRef<HTMLButtonElement | null>(null);

  const embedBaseUrl = extractYouTubeEmbedUrl(recipe.videoUrl);
  const hasYouTubeVideo = embedBaseUrl !== null;

  const iframeSrc = embedBaseUrl
    ? activeStartSecond !== null
      ? `${embedBaseUrl}?start=${activeStartSecond}&autoplay=1&rel=0`
      : `${embedBaseUrl}?rel=0`
    : null;

  const ingredientGroups = useMemo(
    () => groupIngredients(recipe.ingredients),
    [recipe.ingredients]
  );

  const {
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
  } = useStepTimers(recipe.slug, recipe.steps);

  const { isSupported: isWakeLockSupported } = useWakeLock(isCookingModeOpen);

  function handleDecreaseServings() {
    setServings((prev) => Math.max(1, prev - 1));
  }

  function handleIncreaseServings() {
    setServings((prev) => Math.min(50, prev + 1));
  }

  function handleJumpToVideo(startSecond: number) {
    setActiveStartSecond(startSecond);
    setPlayNonce((prev) => prev + 1);
    scrollToTargetElement(videoContainerRef.current);
  }

  function handleJumpToVideoFromCooking(startSecond: number) {
    setIsCookingModeOpen(false);
    setActiveStartSecond(startSecond);
    setPlayNonce((prev) => prev + 1);

    if (typeof window !== "undefined") {
      window.requestAnimationFrame(() => {
        scrollToTargetElement(videoContainerRef.current);
        videoContainerRef.current?.focus({ preventScroll: true });
      });
    }
  }

  function handleToggleStepTimer(stepOrder: number) {
    setExpandedTimerSteps((prev) => ({
      ...prev,
      [stepOrder]: !prev[stepOrder],
    }));
  }

  function handleSelectRunningStepFromPage(stepOrder: number) {
    setExpandedTimerSteps((prev) => ({
      ...prev,
      [stepOrder]: true,
    }));

    const element = document.getElementById(`step-${stepOrder}`);
    scrollToTargetElement(element);
    element?.focus({ preventScroll: true });
  }

  const hasViewportTimerBar =
    !isCookingModeOpen &&
    (runningTimers.length > 0 || completedSteps.length > 0);

  return (
    <div className={hasViewportTimerBar ? "space-y-10 pb-24" : "space-y-10"}>
      {/* Vùng thông báo trạng thái hẹn giờ cho trình đọc màn hình */}
      <div aria-live="polite" className="sr-only">
        {politeAnnouncement}
      </div>
      <div aria-live="assertive" className="sr-only">
        {assertiveAnnouncement}
      </div>

      {recipe.steps.length > 0 ? (
        <div className="no-print flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-accent)] bg-[var(--surface-muted)] p-4 shadow-sm sm:px-6 sm:py-5">
          <div>
            <p className="text-base font-bold text-[var(--foreground)]">
              Chế độ nấu từng bước
            </p>
            <p className="text-sm text-[var(--foreground-muted)]">
              Hiển thị chữ lớn toàn màn hình, dễ xem nguyên liệu và hẹn giờ cho từng bước.
            </p>
          </div>
          <button
            ref={cookingTriggerRef}
            type="button"
            onClick={() => setIsCookingModeOpen(true)}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-bold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)] sm:w-auto"
          >
            Bắt đầu nấu
          </button>
        </div>
      ) : null}

      {/* Khối nguyên liệu với bộ chỉnh khẩu phần */}
      <section
        id="nguyen-lieu"
        aria-labelledby="ingredients-heading"
        className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--divider-soft)] pb-4">
          <h2
            id="ingredients-heading"
            className="font-display text-xl font-bold text-[var(--foreground)] sm:text-2xl"
          >
            Nguyên liệu
          </h2>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-[var(--foreground-muted)]">
              Khẩu phần:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDecreaseServings}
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
                onClick={handleIncreaseServings}
                disabled={servings >= 50}
                aria-label="Tăng khẩu phần"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-lg font-bold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {ingredientGroups.length === 0 ? (
          <p className="mt-4 text-base text-[var(--foreground-muted)]">
            Chưa có danh sách nguyên liệu cho công thức này.
          </p>
        ) : (
          <div className="mt-5 space-y-6">
            {ingredientGroups.map((group, groupIndex) => (
              <div key={group.groupName ?? `group-${groupIndex}`}>
                {group.groupName ? (
                  <h3 className="mb-2.5 text-base font-bold text-[var(--accent-text)]">
                    {group.groupName}
                  </h3>
                ) : null}
                <ul className="divide-y divide-[var(--divider-subtle)]">
                  {group.items.map((item, itemIndex) => {
                    const formattedAmount = formatScaledAmount(
                      item.amount,
                      servings,
                      recipe.baseServings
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

        <div className="mt-6 border-t border-[var(--divider-soft)] pt-5">
          <AddToShoppingList recipe={recipe} servings={servings} />
        </div>
      </section>

      {/* Khối video hướng dẫn nếu có */}
      {recipe.videoUrl ? (
        <section
          id="video"
          aria-labelledby="video-heading"
          className="no-print scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7"
        >
          <h2
            id="video-heading"
            className="mb-4 font-display text-xl font-bold text-[var(--foreground)] sm:text-2xl"
          >
            Video hướng dẫn
          </h2>

          {iframeSrc ? (
            <div
              ref={videoContainerRef}
              tabIndex={-1}
              className="aspect-video w-full overflow-hidden rounded-xl border border-[var(--border)] bg-black outline-none"
            >
              <iframe
                key={playNonce}
                src={iframeSrc}
                title={`Video hướng dẫn làm ${recipe.title}`}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full border-0"
              />
            </div>
          ) : (
            <div
              ref={videoContainerRef}
              tabIndex={-1}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 outline-none"
            >
              <p className="mb-2 text-sm text-[var(--foreground-muted)]">
                Xem video hướng dẫn tại liên kết bên dưới:
              </p>
              <a
                href={recipe.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
              >
                Mở video hướng dẫn
              </a>
            </div>
          )}
        </section>
      ) : null}

      {/* Khối các bước thực hiện */}
      <section
        id="cac-buoc"
        aria-labelledby="steps-heading"
        className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7"
      >
        <h2
          id="steps-heading"
          className="mb-5 font-display text-xl font-bold text-[var(--foreground)] sm:text-2xl"
        >
          Các bước thực hiện
        </h2>

        {recipe.steps.length === 0 ? (
          <p className="text-base text-[var(--foreground-muted)]">
            Chưa có hướng dẫn chi tiết cho công thức này.
          </p>
        ) : (
          <ol className="space-y-6">
            {recipe.steps.map((step) => {
              const stepTimer = timerViewsByStep[step.stepOrder];
              const isTimerVisible =
                Boolean(stepTimer) &&
                (stepTimer.status !== "idle" ||
                  Boolean(expandedTimerSteps[step.stepOrder]));

              return (
                <li
                  key={step.stepOrder}
                  id={`step-${step.stepOrder}`}
                  tabIndex={-1}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-4 outline-none sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-lg font-bold text-[var(--accent-text)]">
                      Bước {step.stepOrder}
                    </h3>

                    <div className="no-print flex flex-wrap items-center gap-2">
                      {step.timerSeconds !== null && step.timerSeconds > 0 ? (
                        <>
                          <span className="inline-flex min-h-[36px] items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-medium text-[var(--foreground-muted)]">
                            Thời gian: {formatTimerHint(step.timerSeconds)}
                          </span>
                          <button
                            type="button"
                            aria-expanded={isTimerVisible}
                            onClick={() => handleToggleStepTimer(step.stepOrder)}
                            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-accent)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-muted)]"
                          >
                            Hẹn giờ
                          </button>
                        </>
                      ) : null}

                      {step.videoStartSecond !== null && embedBaseUrl !== null ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleJumpToVideo(step.videoStartSecond as number)
                          }
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-accent)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-muted)]"
                        >
                          Xem đoạn này
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[var(--foreground)] sm:text-lg">
                    {step.content}
                  </p>

                  {stepTimer && isTimerVisible ? (
                    <StepTimer
                      timer={stepTimer}
                      onStart={startTimer}
                      onPause={pauseTimer}
                      onResume={resumeTimer}
                      onReset={resetTimer}
                      variant="inline"
                    />
                  ) : null}

                  {step.imageUrl ? (
                    <div className="mt-4 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-muted)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={step.imageUrl}
                        alt={`Hình minh họa bước ${step.stepOrder}`}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      {!isCookingModeOpen ? (
        <RunningTimersBar
          runningTimers={runningTimers}
          completedSteps={completedSteps}
          onSelectStep={handleSelectRunningStepFromPage}
          onDismissAlarm={dismissAlarm}
          placement="viewport"
        />
      ) : null}

      <CookingMode
        isOpen={isCookingModeOpen}
        onClose={() => setIsCookingModeOpen(false)}
        recipeTitle={recipe.title}
        steps={recipe.steps}
        currentStepIndex={cookingStepIndex}
        onStepIndexChange={setCookingStepIndex}
        servings={servings}
        onServingsChange={setServings}
        ingredientGroups={ingredientGroups}
        baseServings={recipe.baseServings}
        hasYouTubeVideo={hasYouTubeVideo}
        onJumpToVideo={handleJumpToVideoFromCooking}
        timerViewsByStep={timerViewsByStep}
        runningTimers={runningTimers}
        completedSteps={completedSteps}
        onStartTimer={startTimer}
        onPauseTimer={pauseTimer}
        onResumeTimer={resumeTimer}
        onResetTimer={resetTimer}
        onDismissAlarm={dismissAlarm}
        isWakeLockSupported={isWakeLockSupported}
        returnFocusRef={cookingTriggerRef}
      />
    </div>
  );
}
