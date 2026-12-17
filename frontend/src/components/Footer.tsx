import Link from "next/link";
import { FOOTER_ABOUT, FOOTER_EXPLORE, FOOTER_LEARN } from "@/lib/nav";
import type { NavItem } from "@/lib/nav";

function LinkColumn({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="font-display text-lg font-bold text-[var(--foreground)]">
        {title}
      </h2>
      <ul className="mt-3 space-y-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="inline-flex min-h-[40px] items-center text-base text-[var(--foreground-muted)] underline-offset-4 transition-colors hover:text-[var(--accent-text)] hover:underline"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Chân trang dùng chung: giới thiệu ngắn, các nhóm liên kết và dòng bản quyền.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print mt-20 border-t border-[var(--border)] bg-[var(--surface-muted)]">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="font-display text-2xl font-bold text-[var(--foreground)]">
            Crumb Notes
          </p>
          <p className="mt-3 max-w-xs text-base leading-relaxed text-[var(--foreground-muted)]">
            Công thức làm bánh dễ làm theo, định lượng rõ ràng, có hẹn giờ và
            chế độ nấu từng bước cho cả người mới bắt đầu.
          </p>
        </div>
        <LinkColumn title="Khám phá" items={FOOTER_EXPLORE} />
        <LinkColumn title="Học làm bánh" items={FOOTER_LEARN} />
        <LinkColumn title="Về Crumb Notes" items={FOOTER_ABOUT} />
      </div>
      <div className="border-t border-[var(--border)]">
        <p className="mx-auto w-full max-w-6xl px-4 py-5 text-sm text-[var(--foreground-muted)]">
          &copy; {year} Crumb Notes. Công thức được chia sẻ để bạn thử và điều
          chỉnh theo lò nướng của mình.
        </p>
      </div>
    </footer>
  );
}
