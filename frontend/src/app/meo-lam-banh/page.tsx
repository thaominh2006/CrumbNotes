import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { TIP_ARTICLES } from "@/content/tips";
import { buildAbsoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mẹo làm bánh",
  description:
    "Mẹo làm bánh cho người mới: cân đo, làm nóng lò, đánh bông trứng và kem, bảo quản bánh đúng cách.",
  alternates: { canonical: buildAbsoluteUrl("/meo-lam-banh") },
};

/**
 * Trang danh sách các bài mẹo và kỹ thuật làm bánh.
 */
export default function TipsPage() {
  return (
    <>
      <PageHero
        image={{ src: "/images/meo-lam-banh.webp", alt: "Giá bánh mì nướng trong tiệm bánh" }}
        eyebrow="Mẹo và kỹ thuật"
        title="Những điều nhỏ làm nên chiếc bánh thành công"
        description="Các bài viết ngắn gọn, dễ áp dụng cho người mới bắt đầu."
      />
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3">
        {TIP_ARTICLES.map((article, index) => (
          <Reveal key={article.slug} delayMs={index * 50}>
            <Link
              href={`/meo-lam-banh/${article.slug}`}
              className="card-lift flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <span className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
                {article.topic} - {article.readMinutes} phút đọc
              </span>
              <h2 className="font-display mt-2 text-xl font-semibold leading-snug">
                {article.title}
              </h2>
              <p className="mt-2 flex-1 text-base text-[var(--foreground-muted)]">
                {article.summary}
              </p>
              <span className="mt-4 font-semibold text-[var(--accent-text)]">Đọc bài</span>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
