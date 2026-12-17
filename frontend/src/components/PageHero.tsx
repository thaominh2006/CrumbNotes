import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

/**
 * Phần đầu trang dùng chung cho các trang nội dung: nhãn nhỏ, tiêu đề chính và mô tả.
 */
export function PageHero({ eyebrow, title, description, children }: PageHeroProps) {
  return (
    <section className="page-hero border-b border-[var(--border)] bg-gradient-to-br from-[var(--hero-from)] via-[var(--hero-via)] to-[var(--hero-to)]">
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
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
    </section>
  );
}
