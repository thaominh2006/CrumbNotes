import Link from "next/link";
import { MetaChip } from "@/components/MetaChip";
import {
  DIFFICULTY_LABELS,
  ORIGIN_LABELS,
  formatMinutesLabel,
} from "@/lib/labels";
import type { RecipeSummary } from "@/lib/types";

interface RecipeCardProps {
  recipe: RecipeSummary;
  headingLevel?: "h2" | "h3";
}

/**
 * Thẻ hiển thị tóm tắt một công thức làm bánh trong lưới danh sách.
 */
export function RecipeCard({
  recipe,
  headingLevel = "h3",
}: RecipeCardProps) {
  const HeadingTag = headingLevel;
  const initialLetter = recipe.title.trim().charAt(0).toUpperCase() || "C";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={`/cong-thuc/${recipe.slug}`}
        className="block overflow-hidden bg-[var(--surface-muted)]"
        aria-label={`Xem chi tiết công thức ${recipe.title}`}
      >
        {recipe.thumbnailUrl ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={recipe.thumbnailUrl}
              alt={`Hình ảnh món ${recipe.title}`}
              loading="lazy"
              className="aspect-[16/10] w-full object-cover"
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-[var(--placeholder-from)] via-[var(--placeholder-via)] to-[var(--placeholder-to)]"
          >
            <span className="text-5xl font-bold text-[var(--placeholder-text)]">
              {initialLetter}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        {recipe.categoryNames.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {recipe.categoryNames.map((categoryName) => (
              <span
                key={categoryName}
                className="rounded-md bg-[var(--surface-muted)] px-2.5 py-0.5 text-sm font-medium text-[var(--accent-text)]"
              >
                {categoryName}
              </span>
            ))}
          </div>
        ) : null}

        <HeadingTag className="text-xl font-bold leading-snug text-[var(--foreground)]">
          <Link
            href={`/cong-thuc/${recipe.slug}`}
            className="inline-flex min-h-[44px] items-center hover:text-[var(--accent-text)]"
          >
            {recipe.title}
          </Link>
        </HeadingTag>

        {recipe.description ? (
          <p className="line-clamp-2 text-base text-[var(--foreground-muted)]">
            {recipe.description}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-2 pt-2">
          <MetaChip label={ORIGIN_LABELS[recipe.origin]} tone="subtle" />
          <MetaChip label={DIFFICULTY_LABELS[recipe.difficulty]} tone="accent" />
          <MetaChip
            label="Tổng thời gian:"
            value={formatMinutesLabel(recipe.totalMinutes)}
          />
          <MetaChip
            label={recipe.needsOven ? "Cần lò nướng" : "Không cần lò nướng"}
            tone="subtle"
          />
        </div>
      </div>
    </article>
  );
}
