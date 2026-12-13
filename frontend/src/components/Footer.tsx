import Link from "next/link";

/**
 * Chân trang dùng chung hiển thị thông tin thương hiệu và liên kết nhanh.
 */
export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold text-[var(--foreground)]">
            Crumb Notes
          </p>
          <p className="text-base text-[var(--foreground-muted)]">
            Công thức làm bánh dễ làm theo
          </p>
        </div>

        <nav aria-label="Điều hướng chân trang" className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-base font-medium text-[var(--foreground)] underline-offset-4 hover:text-[var(--accent-text)] hover:underline"
          >
            Trang chủ
          </Link>
          <Link
            href="/cong-thuc"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-base font-medium text-[var(--foreground)] underline-offset-4 hover:text-[var(--accent-text)] hover:underline"
          >
            Tất cả công thức
          </Link>
        </nav>
      </div>
    </footer>
  );
}
