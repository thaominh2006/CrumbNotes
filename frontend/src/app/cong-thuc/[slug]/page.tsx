import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { MetaChip } from "@/components/MetaChip";
import { RecipeContent } from "@/components/RecipeContent";
import { getRecipeBySlug } from "@/lib/api";
import {
  DIFFICULTY_LABELS,
  ORIGIN_LABELS,
  UNIT_LABELS,
  formatMinutesLabel,
  formatScaledAmount,
  toIsoDuration,
} from "@/lib/labels";
import { buildAbsoluteUrl } from "@/lib/site";
import type { RecipeDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

interface RecipeDetailPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Tạo metadata SEO và Open Graph động cho trang chi tiết công thức.
 */
export async function generateMetadata({
  params,
}: RecipeDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const result = await getRecipeBySlug(slug);

  if (!result.ok) {
    return {
      title: result.isNotFound
        ? "Không tìm thấy công thức"
        : "Chi tiết công thức",
    };
  }

  const recipe = result.data;
  const description =
    recipe.description?.trim() ||
    `Hướng dẫn làm ${recipe.title} chi tiết từng bước tại Crumb Notes.`;
  const canonicalUrl = buildAbsoluteUrl(
    `/cong-thuc/${encodeURIComponent(recipe.slug)}`
  );
  const trimmedThumbnail = recipe.thumbnailUrl?.trim();
  const absoluteThumbnailUrl = trimmedThumbnail
    ? buildAbsoluteUrl(trimmedThumbnail)
    : undefined;

  return {
    title: {
      absolute: `${recipe.title} | Crumb Notes`,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `${recipe.title} | Crumb Notes`,
      description,
      url: canonicalUrl,
      type: "article",
      images: absoluteThumbnailUrl
        ? [{ url: absoluteThumbnailUrl, alt: recipe.title }]
        : undefined,
    },
  };
}

function buildRecipeJsonLd(recipe: RecipeDetail): string {
  const trimmedThumbnail = recipe.thumbnailUrl?.trim();
  const absoluteThumbnailUrl = trimmedThumbnail
    ? buildAbsoluteUrl(trimmedThumbnail)
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    ...(recipe.description ? { description: recipe.description } : {}),
    ...(absoluteThumbnailUrl ? { image: [absoluteThumbnailUrl] } : {}),
    prepTime: toIsoDuration(recipe.prepMinutes),
    cookTime: toIsoDuration(recipe.bakeMinutes),
    totalTime: toIsoDuration(recipe.totalMinutes),
    recipeYield: `${recipe.baseServings} khẩu phần`,
    ...(recipe.categories.length > 0
      ? {
          recipeCategory: recipe.categories
            .map((category) => category.name)
            .join(", "),
        }
      : {}),
    ...(recipe.tagNames.length > 0
      ? { keywords: recipe.tagNames.join(", ") }
      : {}),
    recipeIngredient: recipe.ingredients.map((item) => {
      const amount = formatScaledAmount(
        item.amount,
        recipe.baseServings,
        recipe.baseServings
      );
      const unit = UNIT_LABELS[item.unit];
      const notePart = item.note ? ` (${item.note})` : "";
      return `${amount} ${unit} ${item.ingredientName}${notePart}`;
    }),
    recipeInstructions: recipe.steps.map((step) => {
      const trimmedStepImage = step.imageUrl?.trim();
      return {
        "@type": "HowToStep",
        position: step.stepOrder,
        text: step.content,
        ...(trimmedStepImage
          ? { image: buildAbsoluteUrl(trimmedStepImage) }
          : {}),
      };
    }),
  };

  return JSON.stringify(jsonLd).replace(/</g, "\\u003c");
}

/**
 * Trang chi tiết công thức làm bánh với khẩu phần quy đổi, video và các bước thực hiện.
 */
export default async function RecipeDetailPage({
  params,
}: RecipeDetailPageProps) {
  const { slug } = await params;
  const result = await getRecipeBySlug(slug);

  if (!result.ok) {
    if (result.isNotFound) {
      notFound();
    }

    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <ErrorBox
          title="Không thể tải công thức"
          message={result.message}
          actionHref="/cong-thuc"
          actionLabel="Quay lại danh sách công thức"
        />
      </div>
    );
  }

  const recipe = result.data;
  const initialLetter = recipe.title.trim().charAt(0).toUpperCase() || "C";
  const safeJsonLd = buildRecipeJsonLd(recipe);

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />

      <nav
        aria-label="Đường dẫn"
        className="mb-6 flex flex-wrap items-center gap-2 text-base text-[var(--foreground-muted)]"
      >
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 hover:text-[var(--accent-text)] hover:underline"
        >
          Trang chủ
        </Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/cong-thuc"
          className="inline-flex min-h-[44px] items-center rounded-lg px-2 hover:text-[var(--accent-text)] hover:underline"
        >
          Công thức
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-[var(--foreground)]">
          {recipe.title}
        </span>
      </nav>

      <header className="space-y-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:p-8">
        <div>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[var(--foreground)] sm:text-4xl">
            {recipe.title}
          </h1>
          {recipe.description ? (
            <p className="mt-3 text-lg leading-relaxed text-[var(--foreground-muted)]">
              {recipe.description}
            </p>
          ) : null}
        </div>

        <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)]">
          {recipe.thumbnailUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={recipe.thumbnailUrl}
                alt={`Hình ảnh món ${recipe.title}`}
                loading="lazy"
                className="aspect-[16/9] w-full object-cover"
              />
            </>
          ) : (
            <div
              aria-hidden="true"
              className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[var(--placeholder-from)] via-[var(--placeholder-via)] to-[var(--placeholder-to)]"
            >
              <span className="text-6xl font-bold text-[var(--placeholder-text)]">
                {initialLetter}
              </span>
            </div>
          )}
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
    </article>
  );
}
