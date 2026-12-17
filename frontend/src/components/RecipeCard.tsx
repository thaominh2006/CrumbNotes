import Link from "next/link";
import { ClockIcon, PlayIcon } from "@/components/Icons";
import { FavoriteButton } from "@/components/FavoriteButton";
import { MetaChip } from "@/components/MetaChip";
import { RecipeMedia } from "@/components/RecipeMedia";
import {
  DIFFICULTY_LABELS,
  ORIGIN_LABELS,
  formatMinutesLabel,
} from "@/lib/labels";
import type { RecipeSummary } from "@/lib/types";

interface RecipeCardProps {
  recipe: RecipeSummary;
  headingLevel?: "h2" | "h3";
  /** Đặt false khi cùng công thức xuất hiện ở nhiều nhóm trên một trang. */
  morph?: boolean;
}

/**
 * Thẻ hiển thị tóm tắt một công thức làm bánh trong lưới danh sách.
 */
export function RecipeCard({
  recipe,
  headingLevel = "h3",
  morph = true,
}: RecipeCardProps) {
  const HeadingTag = headingLevel;
  const hasVideo = Boolean(recipe.videoUrl && recipe.videoUrl.trim());

  return (
    <article className="card-lift flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="relative">
        <Link
          href={`/cong-thuc/${recipe.slug}`}
          className="block bg-[var(--surface-muted)]"
          aria-label={`Xem chi tiết công thức ${recipe.title}`}
        >
          <RecipeMedia
            slug={recipe.slug}
            title={recipe.title}
            thumbnailUrl={recipe.thumbnailUrl}
            morph={morph}
          />
        </Link>
        <FavoriteButton slug={recipe.slug} title={recipe.title} variant="overlay" />
        {hasVideo ? (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-sm font-semibold text-white">
            <PlayIcon width={14} height={14} />
            Có video
          </span>
        ) : null}
      </div>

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

        <HeadingTag className="font-display text-xl font-bold leading-snug text-[var(--foreground)]">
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

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          <MetaChip label={ORIGIN_LABELS[recipe.origin]} tone="subtle" />
          <MetaChip label={DIFFICULTY_LABELS[recipe.difficulty]} tone="accent" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-sm font-medium text-[var(--foreground)]">
            <ClockIcon width={16} height={16} />
            <span className="sr-only">Tổng thời gian:</span>
            {formatMinutesLabel(recipe.totalMinutes)}
          </span>
          <MetaChip
            label={recipe.needsOven ? "Cần lò nướng" : "Không cần lò nướng"}
            tone="subtle"
          />
        </div>
      </div>
    </article>
  );
}
