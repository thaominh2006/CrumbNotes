import Link from "next/link";

/**
 * Thanh đầu trang dùng chung chứa tên thương hiệu và điều hướng chính.
 */
export function Header() {
  return (
    <header className="border-b border-[#e4d4c2] bg-white/95">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-2 py-1 text-xl font-bold tracking-tight text-[#2a1e17] hover:text-[#8b3e13]"
        >
          <span
            aria-hidden="true"
            className="inline-block h-4 w-4 rounded-full border-2 border-[#8b3e13] bg-[#e9b88a]"
          />
          <span>Crumb Notes</span>
        </Link>

        <nav aria-label="Điều hướng chính" className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-base font-medium text-[#2a1e17] transition-colors hover:bg-[#f5ebe0] hover:text-[#8b3e13]"
          >
            Trang chủ
          </Link>
          <Link
            href="/cong-thuc"
            className="inline-flex min-h-[44px] items-center rounded-lg bg-[#8b3e13] px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-[#6f300d]"
          >
            Công thức
          </Link>
        </nav>
      </div>
    </header>
  );
}
