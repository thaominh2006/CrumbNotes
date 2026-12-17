import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { buildAbsoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description:
    "Crumb Notes là sổ tay công thức làm bánh tại nhà: định lượng rõ ràng, hướng dẫn từng bước, chế độ nấu ăn và các công cụ giúp bạn chuẩn bị, làm bánh dễ dàng hơn.",
  alternates: { canonical: buildAbsoluteUrl("/gioi-thieu") },
};

const VALUES = [
  {
    title: "Định lượng rõ ràng",
    text: "Mọi nguyên liệu đều có khối lượng hoặc thể tích cụ thể. Khi bạn đổi số khẩu phần, toàn bộ định lượng tự quy đổi theo, không cần tự nhẩm.",
  },
  {
    title: "Từng bước dễ hiểu",
    text: "Mỗi bước được viết ngắn gọn, đủ ý. Những bước cần chờ như ủ bột, làm lạnh hay nướng đều có gợi ý thời gian và có thể hẹn giờ ngay trên trang.",
  },
  {
    title: "Dành cho mọi lứa tuổi",
    text: "Chữ đủ lớn, độ tương phản tốt, bạn có thể tăng cỡ chữ và chọn giao diện sáng hoặc tối. Các nút bấm đủ rộng để dùng thoải mái trên điện thoại.",
  },
  {
    title: "Không cần tài khoản",
    text: "Danh sách yêu thích và danh sách đi chợ được lưu ngay trên thiết bị của bạn. Bạn không phải đăng ký hay để lại thông tin cá nhân.",
  },
];

const FEATURES = [
  {
    title: "Công thức",
    text: "Bánh Việt Nam và bánh quốc tế, lọc được theo danh mục, xuất xứ, độ khó, thời gian thực hiện và việc có cần lò nướng hay không.",
    href: "/cong-thuc",
  },
  {
    title: "Nguyên liệu",
    text: "Giải thích vai trò của từng nguyên liệu, cách chọn, cách thay thế khi thiếu, những lỗi hay gặp và cách bảo quản.",
    href: "/nguyen-lieu",
  },
  {
    title: "Video hướng dẫn",
    text: "Những công thức có video để bạn xem thao tác thực tế rồi làm theo, kèm mốc thời gian cho từng bước khi có.",
    href: "/video",
  },
  {
    title: "Mẹo làm bánh",
    text: "Các bài ngắn về cân đong, làm nóng lò, đánh bông trứng và kem, bảo quản bánh và dụng cụ cơ bản cho người mới.",
    href: "/meo-lam-banh",
  },
];

/**
 * Trang giới thiệu về Crumb Notes.
 */
export default function AboutPage() {
  return (
    <>
      <PageHero
        image={{
          src: "/images/gioi-thieu.webp",
          alt: "Góc tiệm bánh với bánh mì nướng và giá để khay",
        }}
        eyebrow="Về Crumb Notes"
        title="Crumb Notes - sổ tay làm bánh tại nhà"
        description="Nơi gom công thức, nguyên liệu, mẹo và video làm bánh vào cùng một chỗ, viết thật rõ ràng để người mới cũng có thể làm theo ngay từ lần đầu."
      />
      <div className="mx-auto w-full max-w-4xl space-y-12 px-4 py-10">
        <section className="space-y-4 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Vì sao có Crumb Notes</h2>
          <p>
            Làm bánh là một trong những việc nấu nướng cần sự chính xác nhất. Chỉ cần
            thiếu vài chục gram bột, để bơ quá lạnh hay mở lò sai lúc, chiếc bánh có
            thể xẹp, khô hoặc không lên như mong đợi. Nhiều người mới bắt đầu nản lòng
            không phải vì thiếu khéo tay, mà vì công thức thiếu định lượng, bỏ qua
            những chi tiết nhỏ nhưng quan trọng, hoặc không giải thích vì sao phải làm
            như vậy.
          </p>
          <p>
            Crumb Notes ra đời để giải quyết đúng vấn đề đó. Mỗi công thức ở đây được
            trình bày theo một khuôn thống nhất: nguyên liệu có khối lượng cụ thể, các
            bước có thứ tự rõ ràng, thời gian chuẩn bị và nướng được ghi riêng, và có
            ghi chú ở những chỗ dễ nhầm. Trang web dành cho cả người chưa từng nướng
            bánh lẫn người đã quen tay nhưng muốn có một cuốn sổ tay gọn gàng để tra
            cứu.
          </p>
        </section>

        <section className="space-y-4 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Bạn sẽ tìm thấy gì ở đây</h2>
          <p>
            Crumb Notes không chỉ là danh sách công thức. Chúng tôi muốn bạn hiểu mình
            đang làm gì, để lần sau có thể tự điều chỉnh khi lò, dụng cụ hay nguyên
            liệu trong bếp nhà bạn khác đi một chút.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {FEATURES.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className="card-lift rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-base text-[var(--foreground-muted)]">
                  {item.text}
                </p>
                <span className="mt-3 inline-block text-base font-semibold text-[var(--accent-text)]">
                  Xem {item.title.toLowerCase()}
                </span>
              </Link>
            ))}
          </div>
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
                <p className="mt-2 text-base leading-relaxed text-[var(--foreground-muted)]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Những công cụ giúp bạn làm bánh dễ hơn</h2>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <strong>Đổi khẩu phần:</strong> chọn số người ăn, mọi định lượng tự điều
              chỉnh theo.
            </li>
            <li>
              <strong>Chế độ nấu ăn:</strong> hiển thị từng bước bằng chữ lớn trên toàn
              màn hình, giữ màn hình sáng khi bạn đang bận tay, chuyển bước bằng nút
              hoặc phím mũi tên.
            </li>
            <li>
              <strong>Hẹn giờ theo bước:</strong> với những bước cần chờ, bạn bấm hẹn
              giờ ngay tại bước đó và vẫn thấy thời gian còn lại khi chuyển sang bước
              khác.
            </li>
            <li>
              <strong>Yêu thích:</strong> lưu những công thức bạn muốn làm lại để mở
              nhanh lần sau.
            </li>
            <li>
              <strong>Danh sách đi chợ:</strong> chọn nhiều công thức, nguyên liệu
              giống nhau được cộng dồn thành một danh sách, bạn có thể đánh dấu đã mua,
              chép lại hoặc in ra.
            </li>
            <li>
              <strong>In và chia sẻ:</strong> in công thức gọn gàng để dán trong bếp,
              hoặc gửi đường dẫn cho người thân.
            </li>
          </ul>
        </section>

        <section className="space-y-4 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Một vài lời khuyên cho lần làm đầu tiên</h2>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              Đọc hết công thức một lượt trước khi bắt tay vào làm, và chuẩn bị đầy đủ
              nguyên liệu, dụng cụ.
            </li>
            <li>
              Cân nguyên liệu bằng cân điện tử thay vì đong bằng cốc, vì cùng một cốc bột
              có thể nặng nhẹ khác nhau.
            </li>
            <li>
              Mỗi chiếc lò có tính khí riêng. Hãy coi nhiệt độ và thời gian nướng trong
              công thức là điểm xuất phát, theo dõi bánh và điều chỉnh theo lò của bạn.
            </li>
            <li>
              Nếu thiếu nguyên liệu, xem trang Nguyên liệu để biết cách thay thế phù
              hợp trước khi tự ý đổi.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-lg leading-relaxed">
          <h2 className="font-display text-2xl font-bold">Cùng hoàn thiện Crumb Notes</h2>
          <p>
            Crumb Notes vẫn đang được bổ sung thêm công thức, bài viết và video. Nếu bạn
            thấy một công thức chưa rõ, một định lượng có vẻ chưa đúng, hoặc muốn đề
            xuất món bánh mới, hãy cho chúng tôi biết để chỉnh sửa và bổ sung.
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
            <Link
              href="/lien-he"
              className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-6 py-2.5 font-semibold hover:bg-[var(--surface-muted)]"
            >
              Liên hệ
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
