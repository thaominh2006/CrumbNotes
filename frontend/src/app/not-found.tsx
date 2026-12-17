import Link from "next/link";

/**
 * Trang thông báo 404 thân thiện bằng tiếng Việt.
 */
export default function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-16 text-center">
      <p className="text-base font-semibold uppercase tracking-wide text-[var(--accent-text)]">
        Lỗi 404
      </p>
      <h1 className="font-display mt-2 text-3xl font-bold text-[var(--foreground)] sm:text-4xl">
        Không tìm thấy trang hoặc công thức
      </h1>
      <p className="mt-3 max-w-xl text-base text-[var(--foreground-muted)]">
        Công thức bạn đang tìm có thể đã được gỡ bỏ hoặc đường dẫn không chính
        xác. Bạn có thể quay về trang chủ hoặc xem toàn bộ công thức hiện có.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-2.5 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          Về trang chủ
        </Link>
        <Link
          href="/cong-thuc"
          className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Xem tất cả công thức
        </Link>
      </div>
    </div>
  );
}
