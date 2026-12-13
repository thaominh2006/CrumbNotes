import type { Metadata } from "next";
import Link from "next/link";
import { ErrorBox } from "@/components/ErrorBox";
import { FilterForm } from "@/components/FilterForm";
import { Pagination } from "@/components/Pagination";
import { RecipeCard } from "@/components/RecipeCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getCategories, getRecipes } from "@/lib/api";
import type { RecipeSearchQuery } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Danh sách công thức",
  description:
    "Tìm kiếm và lọc công thức làm bánh theo danh mục, xuất xứ, độ khó và thời gian thực hiện.",
};

interface RecipesPageProps {
  searchParams: Promise<RecipeSearchQuery>;
}

/**
 * Trang danh sách công thức hỗ trợ lọc, tìm kiếm và phân trang qua tham số URL.
 */
export default async function RecipesPage({ searchParams }: RecipesPageProps) {
  const query = await searchParams;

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
