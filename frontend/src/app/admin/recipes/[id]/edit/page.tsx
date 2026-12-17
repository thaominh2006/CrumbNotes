import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeForm } from "@/components/admin/RecipeForm";
import {
  getAdminCategories,
  getAdminRecipeById,
  getAdminTags,
} from "@/lib/admin-api";
import { getAdminToken } from "@/lib/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Chỉnh sửa công thức",
};

interface EditRecipePageProps {
  params: Promise<{ id: string }>;
}

/**
 * Trang chỉnh sửa công thức làm bánh theo id trong khu vực quản trị.
 */
export default async function EditRecipePage({ params }: EditRecipePageProps) {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }

  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [recipeResult, categoriesResult, tagsResult] = await Promise.all([
    getAdminRecipeById(id),
    getAdminCategories(),
    getAdminTags(),
  ]);

  if (
    (!recipeResult.ok && recipeResult.status === 401) ||
    (!categoriesResult.ok && categoriesResult.status === 401) ||
    (!tagsResult.ok && tagsResult.status === 401)
  ) {
    redirect("/admin/api/session-expired");
  }

  if (!recipeResult.ok) {
    if (recipeResult.isNotFound) {
      notFound();
    }

    return (
      <div className="mx-auto w-full max-w-4xl px-4 py-10">
        <ErrorBox
          title="Không thể tải công thức"
          message={recipeResult.message}
          actionHref="/admin"
          actionLabel="Quay lại danh sách"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#2a1e17] sm:text-3xl">
            Chỉnh sửa công thức
          </h1>
          <p className="mt-1 text-base text-[#5c4638]">
            {recipeResult.data.title}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/admin/recipes/${recipeResult.data.id}/preview`}
            target="_blank"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#8b3e13] px-4 py-2 text-base font-semibold text-white hover:bg-[#6f300d]"
          >
            Xem trước (bản đã lưu)
          </Link>
          <Link
            href="/admin"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[#cfb89e] bg-white px-4 py-2 text-base font-medium text-[#2a1e17] hover:bg-[#f5ebe0]"
          >
            Quay lại danh sách
          </Link>
        </div>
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
        mode="edit"
        categories={categoriesResult.ok ? categoriesResult.data : []}
        availableTags={tagsResult.ok ? tagsResult.data : []}
        initialRecipe={recipeResult.data}
      />
    </div>
  );
}
