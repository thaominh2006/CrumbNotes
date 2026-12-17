import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { buildAbsoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: "Gửi góp ý, báo lỗi công thức hoặc đề xuất món bánh mới cho Crumb Notes.",
  alternates: { canonical: buildAbsoluteUrl("/lien-he") },
};

/**
 * Trang liên hệ. Email lấy từ biến môi trường NEXT_PUBLIC_CONTACT_EMAIL, nếu chưa cấu hình thì không hiển thị địa chỉ.
 */
export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

  return (
    <>
      <PageHero
        eyebrow="Liên hệ"
        title="Chúng tôi luôn muốn nghe từ bạn"
        description="Góp ý, báo lỗi công thức hoặc đề xuất món bánh bạn muốn xem."
      />
      <div className="mx-auto w-full max-w-3xl space-y-8 px-4 py-10">
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="font-display text-xl font-bold">Gửi thư cho chúng tôi</h2>
          {email ? (
            <p className="mt-3 text-lg">
              Email:{" "}
              <a
                href={`mailto:${email}`}
                className="font-semibold text-[var(--accent-text)] underline"
              >
                {email}
              </a>
            </p>
          ) : (
            <p className="mt-3 text-base text-[var(--foreground-muted)]">
              Kênh liên hệ đang được cập nhật. Bạn vui lòng quay lại sau.
            </p>
          )}
        </section>

        <section className="space-y-3 text-base leading-relaxed">
          <h2 className="font-display text-xl font-bold">Khi báo lỗi, hãy cho chúng tôi biết</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Tên công thức hoặc đường dẫn trang bạn đang xem.</li>
            <li>Bước hoặc nguyên liệu bạn thấy chưa đúng.</li>
            <li>Thiết bị và trình duyệt bạn dùng, nếu là lỗi hiển thị.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
