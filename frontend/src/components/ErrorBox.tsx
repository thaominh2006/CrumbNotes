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
      className="rounded-2xl border border-[#d69e8e] bg-[#fff5f2] p-6 text-[#5f1d10]"
    >
      <h2 className="text-xl font-bold">{title}</h2>
      <p className="mt-2 text-base leading-relaxed">{message}</p>
      {actionHref && actionLabel ? (
        <div className="mt-4">
          <Link
            href={actionHref}
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
          >
            {actionLabel}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
