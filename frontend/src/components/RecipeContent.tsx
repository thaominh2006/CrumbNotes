"use client";

import { useRef, useState } from "react";
import {
  UNIT_LABELS,
  extractYouTubeEmbedUrl,
  formatScaledAmount,
  formatTimerHint,
} from "@/lib/labels";
import type { RecipeDetail, RecipeIngredientLine } from "@/lib/types";

interface RecipeContentProps {
  recipe: RecipeDetail;
}

interface IngredientGroup {
  groupName: string | null;
  items: RecipeIngredientLine[];
}

function groupIngredients(
  ingredients: RecipeIngredientLine[]
): IngredientGroup[] {
  const groups: IngredientGroup[] = [];
  const groupIndexByName = new Map<string, number>();

  for (const item of ingredients) {
    const normalizedName = item.groupName?.trim() || null;

    if (normalizedName === null) {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.groupName === null) {
        lastGroup.items.push(item);
      } else {
        groups.push({ groupName: null, items: [item] });
      }
      continue;
    }

    const existingIndex = groupIndexByName.get(normalizedName);
    if (existingIndex !== undefined) {
      groups[existingIndex].items.push(item);
    } else {
      groupIndexByName.set(normalizedName, groups.length);
      groups.push({ groupName: normalizedName, items: [item] });
    }
  }

  return groups;
}

/**
 * Phần nội dung tương tác của trang chi tiết: điều chỉnh khẩu phần, video và các bước thực hiện.
 */
export function RecipeContent({ recipe }: RecipeContentProps) {
  const initialServings =
    recipe.baseServings >= 1 && recipe.baseServings <= 50
      ? recipe.baseServings
      : 1;
  const [servings, setServings] = useState<number>(initialServings);
  const [activeStartSecond, setActiveStartSecond] = useState<number | null>(
    null
  );
  const [playNonce, setPlayNonce] = useState<number>(0);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);

  const embedBaseUrl = extractYouTubeEmbedUrl(recipe.videoUrl);
  const iframeSrc = embedBaseUrl
    ? activeStartSecond !== null
      ? `${embedBaseUrl}?start=${activeStartSecond}&autoplay=1&rel=0`
      : embedBaseUrl
    : null;

  const ingredientGroups = groupIngredients(recipe.ingredients);

  function handleDecreaseServings() {
    setServings((prev) => Math.max(1, prev - 1));
  }

  function handleIncreaseServings() {
    setServings((prev) => Math.min(50, prev + 1));
  }

  function handleJumpToVideo(startSecond: number) {
    setActiveStartSecond(startSecond);
    setPlayNonce((prev) => prev + 1);

    if (videoContainerRef.current) {
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      videoContainerRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
      });
    }
  }

  return (
    <div className="mt-10 space-y-12">
      <section aria-labelledby="ingredients-heading">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#e4d4c2] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2
              id="ingredients-heading"
              className="text-2xl font-bold text-[#2a1e17]"
            >
              Nguyên liệu
            </h2>
            <p className="mt-1 text-base text-[#5c4638]">
              Tăng hoặc giảm số khẩu phần để tự động quy đổi định lượng.
            </p>
          </div>

          <div
            className="inline-flex items-center gap-2 self-start rounded-xl border border-[#cfb89e] bg-[#fdf8f2] p-1.5"
            role="group"
            aria-label="Điều chỉnh số khẩu phần"
          >
            <button
              type="button"
              onClick={handleDecreaseServings}
              disabled={servings <= 1}
              aria-label="Giảm số khẩu phần"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#cfb89e] bg-white px-3 text-xl font-bold text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] disabled:cursor-not-allowed disabled:opacity-45"
            >
              -
            </button>
            <span
              aria-live="polite"
              className="min-w-[110px] px-2 text-center text-base font-semibold text-[#2a1e17]"
            >
              {servings} khẩu phần
            </span>
            <button
              type="button"
              onClick={handleIncreaseServings}
              disabled={servings >= 50}
              aria-label="Tăng số khẩu phần"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#cfb89e] bg-white px-3 text-xl font-bold text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] disabled:cursor-not-allowed disabled:opacity-45"
            >
              +
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-6 rounded-2xl border border-[#e4d4c2] bg-white p-6 shadow-sm">
          {ingredientGroups.length === 0 ? (
            <p className="text-base text-[#5c4638]">
              Chưa có thông tin nguyên liệu cho công thức này.
            </p>
          ) : (
            ingredientGroups.map((group, groupIndex) => (
              <div key={group.groupName ?? `ungrouped-${groupIndex}`}>
                {group.groupName ? (
                  <h3 className="mb-3 border-b border-[#f0e3d4] pb-2 text-lg font-bold text-[#6f300d]">
                    {group.groupName}
                  </h3>
                ) : null}
                <ul className="divide-y divide-[#f3eae0]">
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
                        className="flex flex-wrap items-baseline gap-x-2 gap-y-1 py-3 text-base text-[#2a1e17]"
                      >
                        <span className="font-bold text-[#8b3e13]">
                          {formattedAmount} {unitLabel}
                        </span>
                        <span className="font-medium">
                          {item.ingredientName}
                        </span>
                        {item.note ? (
                          <span className="text-[#5c4638]">({item.note})</span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>

      {recipe.videoUrl ? (
        <section aria-labelledby="video-heading" ref={videoContainerRef}>
          <h2 id="video-heading" className="text-2xl font-bold text-[#2a1e17]">
            Video hướng dẫn
          </h2>
          {iframeSrc ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-[#e4d4c2] bg-black shadow-sm">
              <div className="aspect-video w-full">
                <iframe
                  key={`${iframeSrc}-${playNonce}`}
                  src={iframeSrc}
                  title={`Video hướng dẫn làm ${recipe.title}`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-[#e4d4c2] bg-white p-5 shadow-sm">
              <a
                href={recipe.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
              >
                Mở video hướng dẫn bên ngoài
              </a>
            </div>
          )}
        </section>
      ) : null}

      <section aria-labelledby="steps-heading">
        <h2 id="steps-heading" className="text-2xl font-bold text-[#2a1e17]">
          Các bước thực hiện
        </h2>

        {recipe.steps.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#e4d4c2] bg-white p-6 text-base text-[#5c4638]">
            Chưa có hướng dẫn các bước cho công thức này.
          </p>
        ) : (
          <ol className="mt-4 space-y-5">
            {recipe.steps.map((step) => (
              <li
                key={step.stepOrder}
                className="rounded-2xl border border-[#e4d4c2] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-lg font-bold text-[#8b3e13]">
                    Bước {step.stepOrder}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3">
                    {step.timerSeconds !== null ? (
                      <span className="rounded-full border border-[#e4d4c2] bg-[#fdf8f2] px-3.5 py-1 text-sm font-medium text-[#5c4638]">
                        Thời gian: {formatTimerHint(step.timerSeconds)}
                      </span>
                    ) : null}

                    {step.videoStartSecond !== null && embedBaseUrl !== null ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleJumpToVideo(step.videoStartSecond as number)
                        }
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-[#8b3e13] bg-[#fdf8f2] px-4 py-2 text-sm font-semibold text-[#8b3e13] transition-colors hover:bg-[#8b3e13] hover:text-white"
                      >
                        Xem đoạn này
                      </button>
                    ) : null}
                  </div>
                </div>

                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#2a1e17]">
                  {step.content}
                </p>

                {step.imageUrl ? (
                  <div className="mt-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={step.imageUrl}
                      alt={`Hình minh họa bước ${step.stepOrder} của món ${recipe.title}`}
                      loading="lazy"
                      className="aspect-[16/10] w-full max-w-xl rounded-xl border border-[#e4d4c2] object-cover"
                    />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
