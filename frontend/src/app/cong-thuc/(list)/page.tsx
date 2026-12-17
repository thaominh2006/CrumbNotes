import type { Metadata } from "next";
import Link from "next/link";
import { ErrorBox } from "@/components/ErrorBox";
import { FilterForm } from "@/components/FilterForm";
import { Pagination } from "@/components/Pagination";
import { RecipeCard } from "@/components/RecipeCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getCategories, getRecipes } from "@/lib/api";
import { buildAbsoluteUrl } from "@/lib/site";
import type { RecipeSearchQuery } from "@/lib/types";

export const dynamic = "force-dynamic";

type RawSearchParams = Record<string, string | string[] | undefined>;

interface RecipesPageProps {
  searchParams: Promise<RawSearchParams>;
}

const DEFAULT_TITLE = "Danh sách công thức";
const DEFAULT_DESCRIPTION =
  "Tìm kiếm và lọc công thức làm bánh theo danh mục, xuất xứ, độ khó và thời gian thực hiện.";

function extractFirstParam(
  rawParams: RawSearchParams,
  key: keyof RecipeSearchQuery
): string | undefined {
  const value = rawParams[key];
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    return value[0];
  }
  return undefined;
}

function normalizeRecipeSearchQuery(rawParams: RawSearchParams): RecipeSearchQuery {
  return {
    keyword: extractFirstParam(rawParams, "keyword"),
    category: extractFirstParam(rawParams, "category"),
    origin: extractFirstParam(rawParams, "origin"),
    difficulty: extractFirstParam(rawParams, "difficulty"),
    maxMinutes: extractFirstParam(rawParams, "maxMinutes"),
    needsOven: extractFirstParam(rawParams, "needsOven"),
    page: extractFirstParam(rawParams, "page"),
    size: extractFirstParam(rawParams, "size"),
  };
}

/**
 * Tạo metadata, thẻ canonical và quy tắc robots theo từng tổ hợp tham số lọc.
 */
export async function generateMetadata({
  searchParams,
}: RecipesPageProps): Promise<Metadata> {
  const rawParams = await searchParams;
  const keys = Object.keys(rawParams);
  const baseCanonical = buildAbsoluteUrl("/cong-thuc");

  if (keys.length === 0) {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      alternates: {
        canonical: baseCanonical,
      },
      robots: {
        index: true,
        follow: true,
      },
    };
  }

  const onlyCategoryAndOptionalPage = keys.every(
    (key) => key === "category" || key === "page"
  );
  const rawCategory = rawParams.category;
  const rawPage = rawParams.page;

  const isCategoryValid =
    typeof rawCategory === "string" && rawCategory.trim().length > 0;
  const isPageShapeValid =
    rawPage === undefined ||
    (typeof rawPage === "string" &&
      (rawPage.trim() === "" || /^\d+$/.test(rawPage.trim())));

  if (onlyCategoryAndOptionalPage && isCategoryValid && isPageShapeValid) {
    const categorySlug = rawCategory.trim();
    const pageNumber =
      typeof rawPage === "string" && rawPage.trim().length > 0
        ? Number.parseInt(rawPage.trim(), 10)
        : 0;

    if (Number.isSafeInteger(pageNumber) && pageNumber >= 0) {
      const canonicalParams = new URLSearchParams();
      canonicalParams.set("category", categorySlug);
      if (pageNumber > 0) {
        canonicalParams.set("page", String(pageNumber));
      }

      const categoriesResult = await getCategories();
      const matchedCategory = categoriesResult.ok
        ? categoriesResult.data.find((item) => item.slug === categorySlug)
        : undefined;

      const title = matchedCategory
        ? pageNumber > 0
          ? `Công thức ${matchedCategory.name} - Trang ${pageNumber + 1}`
          : `Công thức ${matchedCategory.name}`
        : DEFAULT_TITLE;
      const description =
        matchedCategory?.description?.trim() ||
        (matchedCategory
          ? `Tổng hợp công thức ${matchedCategory.name} dễ làm theo tại Crumb Notes.`
          : DEFAULT_DESCRIPTION);

      return {
        title,
        description,
        alternates: {
          canonical: buildAbsoluteUrl(
            `/cong-thuc?${canonicalParams.toString()}`
          ),
        },
        robots: {
          index: true,
          follow: true,
        },
      };
    }
  }

  // Mọi bộ lọc khác hoặc tham số không hợp lệ đều đặt noindex, follow về canonical gốc.
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    alternates: {
      canonical: baseCanonical,
    },
    robots: {
      index: false,
      follow: true,
    },
  };
}

/**
 * Trang danh sách công thức hỗ trợ lọc, tìm kiếm và phân trang qua tham số URL.
 */
export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const rawParams = await searchParams;
  const query = normalizeRecipeSearchQuery(rawParams);

  const [categoriesResult, recipesResult] = await Promise.all([
    getCategories(),
    getRecipes(query),
  ]);

  const categories = categoriesResult.ok ? categoriesResult.data : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:py-10">
      <SectionTitle
        title="Công thức làm bánh"
        subtitle="Lọc theo danh mục, nguồn gốc, độ khó, thời gian hoặc món không cần lò nướng"
        headingLevel="h1"
      />

      {!categoriesResult.ok ? (
        <ErrorBox
          title="Không thể tải danh mục lọc"
          message={categoriesResult.message}
        />
      ) : null}

      <FilterForm categories={categories} initialValues={query} />

      {!recipesResult.ok ? (
        <ErrorBox
          title="Không thể tải danh sách công thức"
          message={recipesResult.message}
          actionHref="/cong-thuc"
          actionLabel="Xóa bộ lọc và thử lại"
        />
      ) : (
        <section aria-labelledby="results-heading" className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p
              id="results-heading"
              aria-live="polite"
              className="text-base font-medium text-[var(--foreground-muted)]"
            >
              Tìm thấy{" "}
              <strong className="font-bold text-[var(--foreground)]">
                {recipesResult.data.totalElements}
              </strong>{" "}
              công thức
            </p>
          </div>

          {recipesResult.data.content.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center shadow-sm">
              <p className="text-xl font-bold text-[var(--foreground)]">
                Không tìm thấy công thức phù hợp
              </p>
              <p className="mt-2 text-base text-[var(--foreground-muted)]">
                Hãy thử đổi từ khóa hoặc xóa bớt điều kiện lọc để xem thêm nhiều
                món bánh khác.
              </p>
              <div className="mt-5">
                <Link
                  href="/cong-thuc"
                  className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
                >
                  Xóa bộ lọc
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {recipesResult.data.content.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    headingLevel="h2"
                  />
                ))}
              </div>

              <Pagination
                currentPage={recipesResult.data.page}
                totalPages={recipesResult.data.totalPages}
                isLast={recipesResult.data.last}
                query={query}
              />
            </>
          )}
        </section>
      )}
    </div>
  );
}
