import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { getAdminCategories } from "@/lib/admin-api";
import { getAdminToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản lý danh mục",
};

/**
 * Trang quản trị danh mục công thức làm bánh.
 */
export default async function AdminCategoriesPage() {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }

  const categoriesResult = await getAdminCategories();
  if (!categoriesResult.ok && categoriesResult.status === 401) {
    redirect("/admin/api/session-expired");
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#2a1e17] sm:text-3xl">
          Quản lý danh mục
        </h1>
        <p className="mt-1 text-base text-[#5c4638]">
          Thêm, chỉnh sửa hoặc xóa danh mục phân loại công thức
        </p>
      </div>

      {!categoriesResult.ok ? (
        <ErrorBox
          title="Không thể tải danh sách danh mục"
          message={categoriesResult.message}
          actionHref="/admin"
          actionLabel="Quay lại danh sách công thức"
        />
      ) : (
        <CategoryManager categories={categoriesResult.data} />
      )}
    </div>
  );
}
