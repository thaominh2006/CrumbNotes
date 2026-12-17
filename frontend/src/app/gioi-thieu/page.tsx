import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { buildAbsoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Crumb Notes là nơi tổng hợp công thức làm bánh tại nhà dễ làm theo, dành cho mọi lứa tuổi.",
  alternates: { canonical: buildAbsoluteUrl("/gioi-thieu") },
};

const VALUES = [
  {
    title: "Định lượng rõ ràng",
    text: "Mọi nguyên liệu đều có khối lượng cụ thể và tự quy đổi khi bạn đổi số khẩu phần.",
  },
  {
    title: "Từng bước dễ hiểu",
    text: "Mỗi bước được viết ngắn gọn, có hẹn giờ và chế độ nấu ăn để bạn rảnh tay khi làm bánh.",
  },
  {
    title: "Dành cho mọi lứa tuổi",
    text: "Chữ lớn, tương phản tốt, có thể chỉnh cỡ chữ và giao diện sáng hoặc tối tùy bạn.",
  },
  {
    title: "Không cần tài khoản",
    text: "Danh sách yêu thích và danh sách đi chợ được lưu ngay trên thiết bị của bạn.",
  },
];

/**
 * Trang giới thiệu về Crumb Notes.
 */
export default function AboutPage() {
  return (
    <>
      <PageHero
        image={{ src: "/images/gioi-thieu.webp", alt: "Góc tiệm bánh với bánh mì nướng và giá để khay" }}
        eyebrow="Về chúng tôi"
        title="Crumb Notes - sổ tay làm bánh tại nhà"
        description="Chúng tôi tổng hợp những công thức bánh Việt Nam và quốc tế, viết lại thật rõ ràng để người mới cũng làm được ngay lần đầu."
      />
      <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-10">
        <section className="space-y-4 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Vì sao có Crumb Notes</h2>
          <p>
            Làm bánh đôi khi khiến người mới e ngại vì công thức thiếu định lượng hoặc
            thiếu giải thích. Crumb Notes ra đời để gom công thức, nguyên liệu, mẹo và
            video vào cùng một nơi, trình bày theo cách dễ đọc trên cả điện thoại lẫn
            máy tính.
          </p>
          <p>
            Các công thức được kiểm tra kỹ trước khi đăng. Nếu bạn gặp điểm chưa rõ,
            hãy liên hệ để chúng tôi chỉnh lại.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Điều chúng tôi chú trọng</h2>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {VALUES.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-base text-[var(--foreground-muted)]">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="photo-credits" className="text-sm text-[var(--foreground-muted)]">
          <h2 id="photo-credits" className="font-semibold text-[var(--foreground)]">
            Nguồn ảnh
          </h2>
          <p className="mt-1">
            Ảnh minh họa các trang giới thiệu lấy từ{" "}
            <a
              href="https://www.pexels.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Pexels
            </a>
            : bánh quy và muffin,{" "}
            <a href="https://www.pexels.com/vi-vn/anh/298217/" target="_blank" rel="noopener noreferrer" className="underline">ảnh 298217</a>;
            bánh tart trứng,{" "}
            <a href="https://www.pexels.com/vi-vn/anh/29218690/" target="_blank" rel="noopener noreferrer" className="underline">ảnh 29218690</a>;
            tiệm bánh,{" "}
            <a href="https://www.pexels.com/vi-vn/anh/41507560/" target="_blank" rel="noopener noreferrer" className="underline">ảnh 41507560</a>;
            thợ làm bánh,{" "}
            <a href="https://www.pexels.com/vi-vn/anh/7447291/" target="_blank" rel="noopener noreferrer" className="underline">ảnh 7447291</a>;
            góc tiệm bánh,{" "}
            <a href="https://www.pexels.com/vi-vn/anh/38304574/" target="_blank" rel="noopener noreferrer" className="underline">ảnh 38304574</a>.
          </p>
        </section>

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-6">
          <h2 className="font-display text-xl font-bold">Bắt đầu ngay</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/cong-thuc"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              Xem công thức
            </Link>
            <Link
              href="/meo-lam-banh"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-2.5 font-semibold hover:bg-[var(--surface-muted)]"
            >
              Đọc mẹo làm bánh
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
