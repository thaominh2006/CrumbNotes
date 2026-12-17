import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { ShoppingListView } from "@/components/ShoppingListView";

export const metadata: Metadata = {
  title: "Danh sách đi chợ",
  description: "Gộp nguyên liệu từ nhiều công thức thành một danh sách đi chợ, có thể in hoặc chép.",
  robots: { index: false, follow: true },
};

/**
 * Trang danh sách đi chợ (dữ liệu lưu trong trình duyệt).
 */
export default function ShoppingListPage() {
  return (
    <>
      <PageHero
        eyebrow="Chuẩn bị nguyên liệu"
        title="Danh sách đi chợ"
        description="Nguyên liệu giống nhau từ các công thức được cộng dồn. Bạn có thể đổi khẩu phần, đánh dấu đã mua và in ra."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <ShoppingListView />
      </div>
    </>
  );
}
