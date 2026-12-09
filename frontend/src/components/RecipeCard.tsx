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
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e4d4c2] bg-white shadow-sm transition-shadow hover:shadow-md">
      <Link
        href={`/cong-thuc/${recipe.slug}`}
        className="block overflow-hidden bg-[#f5ebe0]"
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
            className="flex aspect-[16/10] w-full items-center justify-center bg-gradient-to-br from-[#f3dcc4] via-[#e9c49c] to-[#d59d6a]"
          >
            <span className="text-5xl font-bold text-[#5c2a0d]">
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
                className="rounded-md bg-[#f5ebe0] px-2.5 py-0.5 text-sm font-medium text-[#6f300d]"
              >
                {categoryName}
              </span>
            ))}
          </div>
        ) : null}

        <HeadingTag className="text-xl font-bold leading-snug text-[#2a1e17]">
          <Link
            href={`/cong-thuc/${recipe.slug}`}
            className="inline-flex min-h-[44px] items-center hover:text-[#8b3e13]"
          >
            {recipe.title}
          </Link>
        </HeadingTag>

        {recipe.description ? (
          <p className="line-clamp-2 text-base text-[#5c4638]">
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
