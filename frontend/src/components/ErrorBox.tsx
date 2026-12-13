import Link from "next/link";

interface ErrorBoxProps {
  title?: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

/**
 * Khung thông báo lỗi thân thiện khi không thể tải dữ liệu hoặc tham số không hợp lệ.
 */
export function ErrorBox({
  title = "Có lỗi xảy ra",
  message,
  actionHref,
  actionLabel,
}: ErrorBoxProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[var(--danger-border)] bg-[var(--danger-bg)] p-6 text-[var(--danger-text)]"
    >
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-base leading-relaxed">{message}</p>
      {actionHref && actionLabel ? (
        <div className="mt-4">
          <Link
            href={actionHref}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-5 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            {actionLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
