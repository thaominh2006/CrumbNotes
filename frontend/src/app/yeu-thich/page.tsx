import type { Metadata } from "next";
import { FavoritesView } from "@/components/FavoritesView";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Công thức yêu thích",
  description: "Những công thức bạn đã lưu, được lưu ngay trên thiết bị của bạn.",
  robots: { index: false, follow: true },
};

/**
 * Trang công thức yêu thích (dữ liệu nằm trong trình duyệt của người dùng).
 */
export default function FavoritesPage() {
  return (
    <>
      <PageHero
        eyebrow="Của riêng bạn"
        title="Công thức yêu thích"
        description="Danh sách được lưu trên thiết bị này, không cần tài khoản. Xóa dữ liệu trình duyệt sẽ làm mất danh sách."
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-10">
        <FavoritesView />
      </div>
    </>
  );
}
