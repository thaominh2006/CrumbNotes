import type { Metadata } from "next";
import Link from "next/link";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeCard } from "@/components/RecipeCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getCategories, getRecipes } from "@/lib/api";
import { getSiteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

/**
 * Tạo metadata canonical cho trang chủ Crumb Notes.
 */
export async function generateMetadata(): Promise<Metadata> {
  return {
    alternates: {
      canonical: getSiteUrl(),
    },
  };
}

/**
 * Trang chủ Crumb Notes: hero tìm kiếm, danh mục bánh và 6 công thức mới nhất.
 */
export default async function HomePage() {
  const [categoriesResult, latestRecipesResult] = await Promise.all([
    getCategories(),
    getRecipes({ page: "0", size: "6" }),
  ]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-8 sm:py-12">
      <section
        aria-labelledby="hero-heading"
        className="rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] p-6 shadow-sm sm:p-10"
      >
        <div className="max-w-2xl">
          <h1
            id="hero-heading"
            className="text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl"
          >
            Crumb Notes
          </h1>
          <p className="mt-3 text-xl font-semibold text-[var(--accent-text)] sm:text-2xl">
            Công thức làm bánh dễ làm theo
          </p>
          <p className="mt-3 text-base leading-relaxed text-[var(--foreground-muted)]">
            Từ bánh mì truyền thống đến các món bánh Âu tại nhà, định lượng rõ
            ràng theo khẩu phần và hướng dẫn từng bước dễ hiểu cho người mới bắt
            đầu.
          </p>

          <form
            method="get"
            action="/cong-thuc"
            role="search"
            aria-label="Tìm kiếm công thức làm bánh"
            className="mt-6 flex flex-col gap-3 sm:flex-row"
          >
            <label htmlFor="home-search-keyword" className="sr-only">
              Từ khóa tìm kiếm công thức
            </label>
            <input
              id="home-search-keyword"
              name="keyword"
              type="search"
              placeholder="Tìm tên bánh hoặc mô tả, ví dụ: bánh bông lan..."
              className="min-h-[48px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2.5 text-base text-[var(--foreground)] placeholder:text-[var(--foreground-placeholder)]"
            />
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
            >
              Tìm công thức
            </button>
          </form>
        </div>
      </section>

      <section aria-labelledby="categories-heading">
        <SectionTitle
          title="Khám phá theo danh mục"
          subtitle="Chọn loại bánh bạn muốn thử hôm nay"
          headingLevel="h2"
        />

        <div className="mt-5">
          {!categoriesResult.ok ? (
            <ErrorBox
              title="Chưa tải được danh mục"
              message={categoriesResult.message}
            />
          ) : categoriesResult.data.length === 0 ? (
            <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-base text-[var(--foreground-muted)]">
              Hiện chưa có danh mục nào.
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categoriesResult.data.map((category) => (
                <Link
                  key={category.id}
                  href={`/cong-thuc?category=${encodeURIComponent(category.slug)}`}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2 text-base font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent-text)]"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="latest-recipes-heading">
        <SectionTitle
          title="Công thức mới nhất"
          subtitle="Sáu công thức vừa được cập nhật gần đây"
          headingLevel="h2"
          action={
            <Link
              href="/cong-thuc"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--accent)] bg-[var(--surface)] px-5 py-2 text-base font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)]"
            >
              Xem tất cả công thức
            </Link>
          }
        />

        <div className="mt-6">
          {!latestRecipesResult.ok ? (
            <ErrorBox
              title="Chưa tải được công thức mới nhất"
              message={latestRecipesResult.message}
              actionHref="/cong-thuc"
              actionLabel="Đi đến trang công thức"
            />
          ) : latestRecipesResult.data.content.length === 0 ? (
            <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-base text-[var(--foreground-muted)]">
              Hiện chưa có công thức nào được đăng tải.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestRecipesResult.data.content.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  headingLevel="h3"
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
