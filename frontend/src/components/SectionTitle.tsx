import type { ReactNode } from "react";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  headingLevel?: "h1" | "h2";
  eyebrow?: string;
}

/**
 * Tiêu đề phân vùng nội dung kèm mô tả ngắn và hành động phụ tùy chọn.
 */
export function SectionTitle({
  title,
  subtitle,
  action,
  headingLevel = "h2",
  eyebrow,
}: SectionTitleProps) {
  const HeadingTag = headingLevel;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="mb-1 text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
            {eyebrow}
          </p>
        ) : null}
        <HeadingTag className="font-display text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          {title}
        </HeadingTag>
        {subtitle ? (
          <p className="mt-1.5 text-base text-[var(--foreground-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
