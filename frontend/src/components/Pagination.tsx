import Link from "next/link";
import type { RecipeSearchQuery } from "@/lib/types";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  isLast: boolean;
  query: RecipeSearchQuery;
  basePath?: string;
}

function buildPageHref(
  query: RecipeSearchQuery,
  targetPage: number,
  basePath: string
): string {
  const params = new URLSearchParams();
  if (query.keyword?.trim()) {
    params.set("keyword", query.keyword.trim());
  }
  if (query.category?.trim()) {
    params.set("category", query.category.trim());
  }
  if (query.origin?.trim()) {
    params.set("origin", query.origin.trim());
  }
  if (query.difficulty?.trim()) {
    params.set("difficulty", query.difficulty.trim());
  }
  if (query.maxMinutes?.trim()) {
    params.set("maxMinutes", query.maxMinutes.trim());
  }
  if (query.needsOven?.trim()) {
    params.set("needsOven", query.needsOven.trim());
  }
  if (query.size?.trim()) {
    params.set("size", query.size.trim());
  }
  params.set("page", String(targetPage));
  return `${basePath}?${params.toString()}`;
}

/**
 * Thanh phân trang giữ nguyên toàn bộ tham số lọc hiện tại trên URL.
 */
export function Pagination({
  currentPage,
  totalPages,
  isLast,
  query,
  basePath = "/cong-thuc",
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrevious = currentPage > 0;
  const hasNext = !isLast && currentPage + 1 < totalPages;

  return (
    <nav
      aria-label="Phân trang danh sách công thức"
      className="mt-10 flex flex-wrap items-center justify-center gap-3"
    >
      {hasPrevious ? (
        <Link
          href={buildPageHref(query, currentPage - 1, basePath)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          Trang trước
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-5 py-2.5 text-base font-medium text-[var(--foreground-placeholder)]"
        >
          Trang trước
        </span>
      )}

      <span className="inline-flex min-h-[44px] items-center px-3 text-base font-medium text-[var(--foreground)]">
        Trang {currentPage + 1} / {totalPages}
      </span>

      {hasNext ? (
        <Link
          href={buildPageHref(query, currentPage + 1, basePath)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          Trang sau
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-5 py-2.5 text-base font-medium text-[var(--foreground-placeholder)]"
        >
          Trang sau
        </span>
      )}
    </nav>
  );
}
