import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeDetailView } from "@/components/RecipeDetailView";
import { getRecipeBySlug, getRecipes } from "@/lib/api";
import {
  UNIT_LABELS,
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
  const firstCategory = recipe.categories[0];
  const relatedResult = firstCategory
    ? await getRecipes({ category: firstCategory.slug, page: "0", size: "4" })
    : null;
  const related = relatedResult?.ok
    ? relatedResult.data.content.filter((item) => item.slug !== recipe.slug).slice(0, 3)
    : [];
  const safeJsonLd = buildRecipeJsonLd(recipe);

  return (
    <RecipeDetailView recipe={recipe} related={related} jsonLd={safeJsonLd} />
  );
}
