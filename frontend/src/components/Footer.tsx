import Link from "next/link";

/**
 * Chân trang dùng chung hiển thị thông tin thương hiệu và liên kết nhanh.
 */
export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#e4d4c2] bg-[#f5ebe0]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-bold text-[#2a1e17]">Crumb Notes</p>
          <p className="text-base text-[#5c4638]">
            Công thức làm bánh dễ làm theo
          </p>
        </div>

        <nav aria-label="Điều hướng chân trang" className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-base font-medium text-[#2a1e17] underline-offset-4 hover:text-[#8b3e13] hover:underline"
          >
            Trang chủ
          </Link>
          <Link
            href="/cong-thuc"
            className="inline-flex min-h-[44px] items-center rounded-lg px-3 py-2 text-base font-medium text-[#2a1e17] underline-offset-4 hover:text-[#8b3e13] hover:underline"
          >
            Tất cả công thức
          </Link>
        </nav>
      </div>
    </footer>
  );
}
