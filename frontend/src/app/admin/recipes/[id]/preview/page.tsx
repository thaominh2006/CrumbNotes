import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ErrorBox } from "@/components/ErrorBox";
import { RecipeDetailView } from "@/components/RecipeDetailView";
import { getAdminCategories, getAdminRecipeById } from "@/lib/admin-api";
import { STATUS_LABELS } from "@/lib/labels";
import { getAdminToken } from "@/lib/session";
import type { RecipeDetail } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Xem trước công thức",
  robots: { index: false, follow: false },
};

interface PreviewPageProps {
  params: Promise<{ id: string }>;
}

/**
 * Trang xem trước công thức (kể cả bản nháp) đúng như giao diện công khai, chỉ quản trị viên truy cập được.
 */
export default async function PreviewRecipePage({ params }: PreviewPageProps) {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }

  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const [recipeResult, categoriesResult] = await Promise.all([
    getAdminRecipeById(id),
    getAdminCategories(),
  ]);

  if (
    (!recipeResult.ok && recipeResult.status === 401) ||
    (!categoriesResult.ok && categoriesResult.status === 401)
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
          title="Không thể tải công thức để xem trước"
          message={recipeResult.message}
          actionHref="/admin"
          actionLabel="Quay lại danh sách"
        />
      </div>
    );
  }

  const admin = recipeResult.data;
  const allCategories = categoriesResult.ok ? categoriesResult.data : [];

  const recipe: RecipeDetail = {
    id: admin.id,
    title: admin.title,
    slug: admin.slug,
    description: admin.description,
    thumbnailUrl: admin.thumbnailUrl,
    videoUrl: admin.videoUrl,
    origin: admin.origin,
    difficulty: admin.difficulty,
    prepMinutes: admin.prepMinutes,
    bakeMinutes: admin.bakeMinutes,
    totalMinutes: admin.totalMinutes,
    baseServings: admin.baseServings,
    needsOven: admin.needsOven,
    categories: allCategories.filter((category) =>
      admin.categoryIds.includes(category.id)
    ),
    tagNames: admin.tagNames,
    ingredients: [...admin.ingredients]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        ingredientName: item.ingredientName,
        amount: item.amount,
        unit: item.unit,
        note: item.note,
        groupName: item.groupName,
      })),
    steps: [...admin.steps]
      .sort((a, b) => a.stepOrder - b.stepOrder)
      .map((step) => ({
        stepOrder: step.stepOrder,
        content: step.content,
        imageUrl: step.imageUrl,
        videoStartSecond: step.videoStartSecond,
        timerSeconds: step.timerSeconds,
      })),
  };

  return (
    <div>
      <div
        role="status"
        className="sticky top-0 z-40 border-b border-[#d9b98f] bg-[#fff4de] px-4 py-3 text-[#4a2c0a]"
      >
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <p className="text-base font-semibold">
            Bản xem trước ({STATUS_LABELS[admin.status]}). Chỉ quản trị viên
            nhìn thấy trang này và nó phản ánh dữ liệu đã lưu.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/admin/recipes/${admin.id}/edit`}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#8b3e13] px-4 py-2 text-sm font-semibold text-white hover:bg-[#6f300d]"
            >
              Về trang chỉnh sửa
            </Link>
            <Link
              href="/admin"
              className="inline-flex min-h-[44px] items-center rounded-lg border border-[#cfb89e] bg-white px-4 py-2 text-sm font-semibold text-[#2a1e17] hover:bg-[#f5ebe0]"
            >
              Danh sách
            </Link>
          </div>
        </div>
      </div>
      <RecipeDetailView recipe={recipe} related={[]} />
    </div>
  );
}
