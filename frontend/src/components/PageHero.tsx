import Image from "next/image";
import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
  image?: { src: string; alt: string };
}

/**
 * Phần đầu trang dùng chung cho các trang nội dung: nhãn nhỏ, tiêu đề chính và mô tả.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  children,
  image,
}: PageHeroProps) {
  return (
    <section className="page-hero border-b border-[var(--border)] bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)]">
      <div
        className={`mx-auto w-full max-w-6xl px-4 py-10 sm:py-14 ${
          image ? "grid items-center gap-8 md:grid-cols-[1.3fr_1fr]" : ""
        }`}
      >
        <div>
          {eyebrow ? (
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="font-display max-w-3xl text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-5xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--foreground-muted)]">
              {description}
            </p>
          ) : null}
          {children}
        </div>
        {image ? (
          <div className="hidden overflow-hidden rounded-3xl border border-[var(--border)] shadow-[var(--shadow-lift)] md:block">
            <Image
              src={image.src}
              alt={image.alt}
              width={1400}
              height={933}
              sizes="(min-width: 768px) 40vw, 0px"
              className="h-auto w-full"
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
