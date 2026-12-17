"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BasketIcon, CloseIcon, HeartIcon, MenuIcon } from "@/components/Icons";
import { ReadingPreferences } from "@/components/ReadingPreferences";
import { useFavorites } from "@/lib/favorites-store";
import { MAIN_NAV } from "@/lib/nav";
import { useShopping } from "@/lib/shopping-store";

function isActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  const cleanHref = href.split("?")[0];
  return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
}

function CountBadge({ count }: { count: number }) {
  if (count <= 0) {
    return null;
  }
  return (
    <span
      key={count}
      className="pop-in absolute -right-1 -top-1 inline-flex min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1.5 text-xs font-bold leading-5 text-[var(--accent-contrast)]"
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * Thanh đầu trang cố định: thương hiệu, điều hướng chính, yêu thích, danh sách đi chợ,
 * tùy chỉnh hiển thị và menu thu gọn cho màn hình nhỏ.
 */
export function Header() {
  const pathname = usePathname();
  const favorites = useFavorites();
  const shopping = useShopping();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const menuOpen = menuOpenPath === pathname;

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpenPath(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const iconLinkClass =
    "relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--accent-text)]";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-1 py-1 font-display text-xl font-bold tracking-tight text-[var(--foreground)] hover:text-[var(--accent-text)]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 rounded-full border-2 border-[var(--accent)] bg-[var(--placeholder-via)]"
          />
          <span>Crumb Notes</span>
        </Link>

        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 lg:flex"
        >
          {MAIN_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center rounded-xl px-3.5 py-2 text-base font-medium transition-colors ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                    : "text-[var(--foreground)] hover:bg-[var(--surface-muted)] hover:text-[var(--accent-text)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <Link
            href="/yeu-thich"
            aria-label={`Công thức yêu thích, ${favorites.length} món`}
            className={iconLinkClass}
          >
            <HeartIcon filled={favorites.length > 0} />
            <CountBadge count={favorites.length} />
          </Link>
          <Link
            href="/danh-sach-di-cho"
            aria-label={`Danh sách đi chợ, ${shopping.recipes.length} công thức`}
            className={iconLinkClass}
          >
            <BasketIcon />
            <CountBadge count={shopping.recipes.length} />
          </Link>
          <ReadingPreferences />
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMenuOpenPath(menuOpen ? null : pathname)}
            className={`${iconLinkClass} lg:hidden`}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-menu"
          aria-label="Menu di động"
          className="page-enter border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 lg:hidden"
        >
          <form
            method="get"
            action="/cong-thuc"
            role="search"
            className="mb-3 flex gap-2"
          >
            <label htmlFor="mobile-search" className="sr-only">
              Tìm công thức
            </label>
            <input
              id="mobile-search"
              name="keyword"
              type="search"
              placeholder="Tìm công thức..."
              className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-base text-[var(--foreground)] placeholder:text-[var(--foreground-placeholder)]"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[var(--accent)] px-4 text-base font-semibold text-[var(--accent-contrast)]"
            >
              Tìm
            </button>
          </form>
          <ul className="grid gap-1">
            {MAIN_NAV.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[48px] items-center rounded-xl px-4 text-lg font-medium ${
                      active
                        ? "bg-[var(--accent)] text-[var(--accent-contrast)]"
                        : "text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
