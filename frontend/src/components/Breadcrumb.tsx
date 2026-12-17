import Link from "next/link";

interface BreadcrumbProps {
  items: { label: string; href?: string }[];
}

/**
 * Đường dẫn phân cấp ở đầu trang chi tiết.
 */
export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Đường dẫn"
      className="no-print mb-6 flex flex-wrap items-center gap-2 text-base text-[var(--foreground-muted)]"
    >
      {items.map((item, index) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          {index > 0 ? <span aria-hidden="true">/</span> : null}
          {item.href ? (
            <Link
              href={item.href}
              className="inline-flex min-h-[44px] items-center rounded-lg px-2 hover:text-[var(--accent-text)] hover:underline"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[var(--foreground)]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
