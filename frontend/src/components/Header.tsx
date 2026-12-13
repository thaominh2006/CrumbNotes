import Link from "next/link";
import { ReadingPreferences } from "@/components/ReadingPreferences";

/**
 * Thanh đầu trang dùng chung chứa tên thương hiệu, điều hướng chính và nút tùy chỉnh hiển thị.
 */
export function Header() {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--header-bg)]">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 py-1 text-xl font-bold tracking-tight text-[var(--foreground)] hover:text-[var(--accent-text)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 rounded-full border-2 border-[var(--accent)] bg-[var(--placeholder-via)]"
          />
          <span>Crumb Notes</span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="flex flex-wrap items-center gap-2"
        >
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-base font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--accent-text)]"
          >
            Trang chủ
          </Link>
          <Link
            href="/cong-thuc"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[var(--accent)] px-4 py-2 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Công thức
          </Link>
          <ReadingPreferences />
        </nav>
      </div>
    </header>
  );
}
