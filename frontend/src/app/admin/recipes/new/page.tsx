import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeForm } from "@/components/admin/RecipeForm";
import { getAdminCategories, getAdminTags } from "@/lib/admin-api";
import { getAdminToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thêm công thức mới",
};

/**
 * Trang tạo mới công thức làm bánh trong khu vực quản trị.
 */
export default async function NewRecipePage() {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }

  const [categoriesResult, tagsResult] = await Promise.all([
    getAdminCategories(),
    getAdminTags(),
  ]);

  if (
    (!categoriesResult.ok && categoriesResult.status === 401) ||
    (!tagsResult.ok && tagsResult.status === 401)
  ) {
    redirect("/admin/api/session-expired");
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2a1e17] sm:text-3xl">
            Thêm công thức mới
          </h1>
          <p className="mt-1 text-base text-[#5c4638]">
            Điền đầy đủ thông tin công thức, nguyên liệu và các bước thực hiện
          </p>
        </div>

        <Link
          href="/admin"
          className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-4 py-2 text-base font-medium text-[#2a1e17] hover:bg-[#f5ebe0]"
        >
          Quay lại danh sách
        </Link>
      </div>

      {!categoriesResult.ok ? (
        <ErrorBox
          title="Không thể tải danh mục"
          message={categoriesResult.message}
        />
      ) : null}

      {!tagsResult.ok ? (
        <ErrorBox title="Không thể tải danh sách thẻ" message={tagsResult.message} />
      ) : null}

      <RecipeForm
        mode="create"
        categories={categoriesResult.ok ? categoriesResult.data : []}
        availableTags={tagsResult.ok ? tagsResult.data : []}
      />
    </div>
  );
}
