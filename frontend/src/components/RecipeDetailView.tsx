import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { FavoriteButton } from "@/components/FavoriteButton";
import { MetaChip } from "@/components/MetaChip";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeContent } from "@/components/RecipeContent";
import { RecipeMedia } from "@/components/RecipeMedia";
import { ShareAndPrint } from "@/components/ShareAndPrint";
import { DIFFICULTY_LABELS, ORIGIN_LABELS, formatMinutesLabel } from "@/lib/labels";
import type { RecipeDetail, RecipeSummary } from "@/lib/types";

interface RecipeDetailViewProps {
  recipe: RecipeDetail;
  related: RecipeSummary[];
  /** Chuỗi JSON-LD đã được thoát ký tự, chỉ truyền ở trang công khai. */
  jsonLd?: string;
}

/**
 * Giao diện chi tiết một công thức, dùng chung cho trang công khai và trang xem trước của quản trị.
 */
export function RecipeDetailView({ recipe, related, jsonLd }: RecipeDetailViewProps) {
  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      {jsonLd ? (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd }}
      />
      ) : null}

      <Breadcrumb
        items={[
          { label: "Trang chủ", href: "/" },
          { label: "Công thức", href: "/cong-thuc" },
          { label: recipe.title },
        ]}
      />

      <header className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <div>
          <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-4xl">
            {recipe.title}
          </h1>
          {recipe.description ? (
            <p className="mt-3 text-lg leading-relaxed text-[var(--foreground-muted)]">
              {recipe.description}
            </p>
          ) : null}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]">
          <RecipeMedia
            slug={recipe.slug}
            title={recipe.title}
            thumbnailUrl={recipe.thumbnailUrl}
            className="aspect-[16/9] w-full"
            priority
          />
        </div>

        <div className="no-print flex flex-wrap items-center gap-3">
          <FavoriteButton slug={recipe.slug} title={recipe.title} variant="full" />
          <ShareAndPrint title={recipe.title} />
          <nav aria-label="Chuyển nhanh trong trang" className="flex flex-wrap gap-2">
            <a href="#nguyen-lieu" className="inline-flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-[var(--accent-text)] hover:underline">Nguyên liệu</a>
            {recipe.videoUrl ? (
              <a href="#video" className="inline-flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-[var(--accent-text)] hover:underline">Video</a>
            ) : null}
            <a href="#cac-buoc" className="inline-flex min-h-[44px] items-center rounded-xl px-3 font-semibold text-[var(--accent-text)] hover:underline">Các bước</a>
          </nav>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <MetaChip label="Xuất xứ:" value={ORIGIN_LABELS[recipe.origin]} />
          <MetaChip
            label="Độ khó:"
            value={DIFFICULTY_LABELS[recipe.difficulty]}
            tone="accent"
          />
          <MetaChip
            label="Chuẩn bị:"
            value={formatMinutesLabel(recipe.prepMinutes)}
          />
          <MetaChip
            label="Nướng / chế biến:"
            value={formatMinutesLabel(recipe.bakeMinutes)}
          />
          <MetaChip
            label="Tổng thời gian:"
            value={formatMinutesLabel(recipe.totalMinutes)}
            tone="accent"
          />
          <MetaChip
            label="Khẩu phần gốc:"
            value={`${recipe.baseServings} khẩu phần`}
          />
          <MetaChip
            label={recipe.needsOven ? "Cần lò nướng" : "Không cần lò nướng"}
            tone="subtle"
          />
        </div>

        {recipe.categories.length > 0 || recipe.tagNames.length > 0 ? (
          <div className="space-y-3 border-t border-[var(--divider-soft)] pt-4">
            {recipe.categories.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--foreground-muted)]">
                  Danh mục:
                </span>
                {recipe.categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/cong-thuc?category=${encodeURIComponent(category.slug)}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-1.5 text-sm font-semibold text-[var(--accent-text)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-muted)]"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            ) : null}

            {recipe.tagNames.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--foreground-muted)]">
                  Thẻ:
                </span>
                {recipe.tagNames.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg bg-[var(--surface-muted)] px-3 py-1 text-sm font-medium text-[var(--foreground-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </header>

      <RecipeContent recipe={recipe} />

      {related.length > 0 ? (
        <section aria-labelledby="related-heading" className="no-print mt-14">
          <h2 id="related-heading" className="font-display text-2xl font-bold">
            Có thể bạn cũng thích
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <RecipeCard key={item.id} recipe={item} headingLevel="h3" morph={false} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
