import type { Metadata } from "next";
import Link from "next/link";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeCard } from "@/components/RecipeCard";
import Image from "next/image";
import { Reveal } from "@/components/Reveal";
import { SectionTitle } from "@/components/SectionTitle";
import { INGREDIENT_GUIDES } from "@/content/ingredients";
import { TIP_ARTICLES } from "@/content/tips";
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
  const [categoriesResult, latestRecipesResult, noOvenResult, easyResult, videoResult] =
    await Promise.all([
      getCategories(),
      getRecipes({ page: "0", size: "6" }),
      getRecipes({ needsOven: "false", page: "0", size: "3" }),
      getRecipes({ difficulty: "EASY", page: "0", size: "3" }),
      getRecipes({ hasVideo: "true", page: "0", size: "3" }),
    ]);
  const noOven = noOvenResult.ok ? noOvenResult.data.content : [];
  const easy = easyResult.ok ? easyResult.data.content : [];
  const videos = videoResult.ok ? videoResult.data.content : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 px-4 py-8 sm:py-12">
      <section
        aria-labelledby="hero-heading"
        className="page-enter overflow-hidden rounded-3xl border border-[var(--border)] bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)] shadow-[var(--shadow-soft)]"
      >
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
              Sổ tay làm bánh tại nhà
            </p>
            <h1
              id="hero-heading"
              className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl"
            >
              Công thức làm bánh dễ làm theo
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-[var(--foreground-muted)]">
              Từ bánh mì truyền thống đến các món bánh Âu tại nhà, định lượng rõ ràng
              theo khẩu phần và hướng dẫn từng bước dễ hiểu cho người mới bắt đầu.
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
          <div className="float-soft mx-auto hidden w-full max-w-sm overflow-hidden rounded-3xl border border-[var(--border)] shadow-[var(--shadow-lift)] lg:block">
            <Image
              src="/images/hero-banh-quy.webp"
              alt="Khay bánh quy, muffin và bánh nướng mới ra lò"
              width={1400}
              height={933}
              priority
              sizes="(min-width: 1024px) 384px, 0px"
              className="h-auto w-full"
            />
          </div>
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
      {noOven.length > 0 ? (
        <Reveal>
          <section aria-labelledby="no-oven-heading">
            <SectionTitle
              title="Không cần lò nướng"
              subtitle="Làm được ngay cả khi nhà bạn chưa có lò"
              headingLevel="h2"
              action={
                <Link
                  href="/cong-thuc?needsOven=false"
                  className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
                >
                  Xem thêm
                </Link>
              }
            />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {noOven.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} headingLevel="h3" morph={false} />
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      {easy.length > 0 ? (
        <Reveal>
          <section aria-labelledby="easy-heading">
            <SectionTitle
              title="Dễ cho người mới"
              subtitle="Những công thức độ khó thấp, phù hợp để bắt đầu"
              headingLevel="h2"
              action={
                <Link
                  href="/cong-thuc?difficulty=EASY"
                  className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
                >
                  Xem thêm
                </Link>
              }
            />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {easy.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} headingLevel="h3" morph={false} />
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      {videos.length > 0 ? (
        <Reveal>
          <section aria-labelledby="video-heading">
            <SectionTitle
              title="Xem video hướng dẫn"
              subtitle="Vừa xem vừa làm theo từng thao tác"
              headingLevel="h2"
              action={
                <Link
                  href="/video"
                  className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
                >
                  Tất cả video
                </Link>
              }
            />
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} headingLevel="h3" morph={false} />
              ))}
            </div>
          </section>
        </Reveal>
      ) : null}

      <Reveal>
        <section aria-labelledby="learn-heading" className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)]">
            <h2 id="learn-heading" className="font-display text-2xl font-bold">
              Hiểu nguyên liệu
            </h2>
            <p className="mt-1 text-[var(--foreground-muted)]">
              Vai trò, cách thay thế và bảo quản từng nguyên liệu.
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {INGREDIENT_GUIDES.slice(0, 8).map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/nguyen-lieu/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-1.5 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/nguyen-lieu"
              className="mt-4 inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
            >
              Xem tất cả nguyên liệu
            </Link>
          </div>
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-soft)]">
            <h2 className="font-display text-2xl font-bold">Mẹo làm bánh</h2>
            <p className="mt-1 text-[var(--foreground-muted)]">Những điều nhỏ giúp bánh thành công.</p>
            <ul className="mt-4 space-y-1">
              {TIP_ARTICLES.slice(0, 4).map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/meo-lam-banh/${item.slug}`}
                    className="inline-flex min-h-[44px] items-center font-semibold hover:text-[var(--accent-text)] hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/meo-lam-banh"
              className="mt-2 inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
            >
              Xem tất cả mẹo
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
