import type { Metadata } from "next";
import Link from "next/link";
import { ErrorBox } from "@/components/ErrorBox";
import { Pagination } from "@/components/Pagination";
import { PageHero } from "@/components/PageHero";
import { PlayIcon } from "@/components/Icons";
import { getRecipes } from "@/lib/api";
import { formatMinutesLabel, youTubeThumbnailUrl } from "@/lib/labels";
import { buildAbsoluteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video hướng dẫn làm bánh",
  description: "Các công thức làm bánh có video hướng dẫn từng bước.",
  alternates: { canonical: buildAbsoluteUrl("/video") },
};

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Trang tổng hợp các công thức có video hướng dẫn.
 */
export default async function VideoPage({ searchParams }: PageProps) {
  const raw = await searchParams;
  const pageParam = typeof raw.page === "string" ? raw.page : "0";
  const result = await getRecipes({ hasVideo: "true", page: pageParam, size: "12" });

  return (
    <>
      <PageHero
        image={{ src: "/images/video.webp", alt: "Thợ làm bánh đeo tạp dề đang xếp bánh vào giỏ" }}
        eyebrow="Xem và làm theo"
        title="Video hướng dẫn làm bánh"
        description="Chọn một công thức có video để xem từng thao tác rồi làm theo ngay trên trang công thức."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        {!result.ok ? (
          <ErrorBox title="Chưa tải được danh sách video" message={result.message} />
        ) : result.data.content.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <p className="text-lg text-[var(--foreground-muted)]">
              Video hướng dẫn đang được bổ sung. Bạn hãy quay lại sau hoặc xem các công
              thức có hướng dẫn từng bước.
            </p>
            <Link
              href="/cong-thuc"
              className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              Xem tất cả công thức
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.data.content.map((recipe) => {
                const thumb = recipe.thumbnailUrl || youTubeThumbnailUrl(recipe.videoUrl);
                return (
                  <Link
                    key={recipe.id}
                    href={`/cong-thuc/${recipe.slug}#video`}
                    className="card-lift group overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <div className="relative aspect-video bg-[var(--surface-muted)]">
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={thumb}
                          alt={`Video ${recipe.title}`}
                          loading="lazy"
                          className="card-media h-full w-full object-cover"
                        />
                      ) : null}
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] shadow-lg">
                          <PlayIcon className="h-6 w-6" />
                        </span>
                      </span>
                    </div>
                    <div className="p-5">
                      <h2 className="font-display text-lg font-semibold">{recipe.title}</h2>
                      <p className="mt-1 text-sm text-[var(--foreground-muted)]">
                        {formatMinutesLabel(recipe.totalMinutes)}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
            <Pagination
              currentPage={result.data.page}
              totalPages={result.data.totalPages}
              isLast={result.data.last}
              query={{}}
              basePath="/video"
            />
          </>
        )}
      </div>
    </>
  );
}
