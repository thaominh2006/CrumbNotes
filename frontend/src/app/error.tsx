"use client";

import Link from "next/link";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Ranh giới xử lý lỗi không mong muốn ở cấp ứng dụng.
 */
export default function ErrorPage({ reset }: GlobalErrorProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16">
      <div
        role="alert"
        className="rounded-3xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-8 text-[var(--danger-text)]"
      >
        <h1 className="text-2xl font-bold sm:text-3xl">
          Đã xảy ra sự cố khi tải trang
        </h1>
        <p className="mt-3 text-base leading-relaxed">
          Hệ thống gặp lỗi bất ngờ trong quá trình xử lý yêu cầu. Bạn có thể thử
          tải lại trang hoặc quay về trang chủ.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Thử lại
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-2.5 text-base font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
}
