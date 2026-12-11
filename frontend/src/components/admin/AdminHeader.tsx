import Link from "next/link";
import { logoutAction } from "@/lib/admin-actions";

interface AdminHeaderProps {
  isAuthenticated: boolean;
}

/**
 * Thanh đầu trang riêng cho khu vực quản trị Crumb Notes.
 */
export function AdminHeader({ isAuthenticated }: AdminHeaderProps) {
  return (
    <header className="border-b border-[#e4d4c2] bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href={isAuthenticated ? "/admin" : "/admin/login"}
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 py-1 text-xl font-bold tracking-tight text-[#2a1e17] hover:text-[#8b3e13]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 rounded-full border-2 border-[#8b3e13] bg-[#e9b88a]"
          />
          <span>Crumb Notes - Quản trị</span>
        </Link>

        <nav
          aria-label="Điều hướng quản trị"
          className="flex flex-wrap items-center gap-2"
        >
          {isAuthenticated ? (
            <>
              <Link
                href="/admin"
                className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] hover:text-[#8b3e13]"
              >
                Công thức
              </Link>
              <Link
                href="/admin/categories"
                className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] hover:text-[#8b3e13]"
              >
                Danh mục
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0]"
              >
                Xem trang web
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#8b3e13] px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
                >
                  Đăng xuất
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-[#fdf8f2] px-3.5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0]"
            >
              Xem trang web
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
