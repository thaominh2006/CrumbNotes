"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createAdminCategory,
  createAdminRecipe,
  deleteAdminCategory,
  deleteAdminRecipe,
  getAdminIngredients,
  getAdminRecipeById,
  loginAdmin,
  updateAdminCategory,
  updateAdminRecipe,
  updateAdminRecipeStatus,
} from "@/lib/admin-api";
import type {
  AdminActionResult,
  CategoryUpsertPayload,
  RecipeUpsertPayload,
} from "@/lib/admin-types";
import { revalidatePublicSite } from "@/lib/revalidate";
import {
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from "@/lib/session";
import type { Category, RecipeStatus } from "@/lib/types";

async function ensureAuthenticatedOrRedirect(): Promise<void> {
  const token = await getAdminToken();
  if (!token) {
    redirect("/admin/login");
  }
}

async function handleUnauthorizedIfNeeded(status: number): Promise<void> {
  if (status === 401) {
    await clearAdminToken();
    redirect("/admin/login");
  }
}

/**
 * Xử lý đăng nhập quản trị viên, lưu JWT vào cookie HttpOnly và chuyển về trang quản trị.
 */
export async function loginAction(
  _prevState: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!username || !password.trim()) {
    return {
      ok: false,
      message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu",
    };
  }

  const result = await loginAdmin(username, password);
  if (!result.ok) {
    return {
      ok: false,
      message: result.message,
    };
  }

  await setAdminToken(result.data.accessToken, result.data.expiresInSeconds);
  redirect("/admin");
}

/**
 * Đăng xuất tài khoản quản trị bằng cách xóa cookie phiên và quay lại trang đăng nhập.
 */
export async function logoutAction(): Promise<void> {
  await clearAdminToken();
  redirect("/admin/login");
}

/**
 * Lưu công thức mới hoặc cập nhật công thức hiện có, sau đó quay về danh sách quản trị.
 */
export async function saveRecipeAction(
  recipeId: number | null,
  payload: RecipeUpsertPayload
): Promise<AdminActionResult> {
  await ensureAuthenticatedOrRedirect();

  const result =
    recipeId === null
      ? await createAdminRecipe(payload)
      : await updateAdminRecipe(recipeId, payload);

  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite(result.data.slug);
  revalidatePath("/admin");
  redirect(
    recipeId === null ? "/admin?success=created" : "/admin?success=updated"
  );
}

/**
 * Xóa công thức làm bánh theo id.
 */
export async function deleteRecipeAction(
  id: number
): Promise<AdminActionResult> {
  await ensureAuthenticatedOrRedirect();

  const result = await deleteAdminRecipe(id);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite();
  revalidatePath("/admin");
  return {
    ok: true,
    message: "Đã xóa công thức thành công",
  };
}

/**
 * Nhân bản một công thức thành bản nháp mới (tiêu đề thêm "(bản sao)") rồi chuyển đến trang chỉnh sửa bản mới.
 */
export async function duplicateRecipeAction(
  id: number
): Promise<AdminActionResult> {
  await ensureAuthenticatedOrRedirect();

  const source = await getAdminRecipeById(String(id));
  if (!source.ok) {
    await handleUnauthorizedIfNeeded(source.status);
    return { ok: false, message: source.message };
  }

  const recipe = source.data;
  const suffix = " (bản sao)";
  const baseTitle = recipe.title.slice(0, 200 - suffix.length);

  const payload: RecipeUpsertPayload = {
    title: `${baseTitle}${suffix}`,
    slug: null,
    description: recipe.description,
    origin: recipe.origin,
    difficulty: recipe.difficulty,
    prepMinutes: recipe.prepMinutes,
    bakeMinutes: recipe.bakeMinutes,
    baseServings: recipe.baseServings,
    needsOven: recipe.needsOven,
    thumbnailUrl: recipe.thumbnailUrl,
    videoUrl: recipe.videoUrl,
    status: "DRAFT",
    categoryIds: recipe.categoryIds,
    tagNames: recipe.tagNames,
    ingredients: [...recipe.ingredients]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((item) => ({
        ingredientName: item.ingredientName,
        amount: item.amount,
        unit: item.unit,
        note: item.note,
        groupName: item.groupName,
      })),
    steps: [...recipe.steps]
      .sort((a, b) => a.stepOrder - b.stepOrder)
      .map((step) => ({
        content: step.content,
        imageUrl: step.imageUrl,
        videoStartSecond: step.videoStartSecond,
        timerSeconds: step.timerSeconds,
      })),
  };

  const created = await createAdminRecipe(payload);
  if (!created.ok) {
    await handleUnauthorizedIfNeeded(created.status);
    return { ok: false, message: created.message };
  }

  revalidatePath("/admin");
  redirect(`/admin/recipes/${created.data.id}/edit`);
}

/**
 * Đổi trạng thái xuất bản (DRAFT hoặc PUBLISHED) của công thức.
 */
export async function updateRecipeStatusAction(
  id: number,
  status: RecipeStatus
): Promise<AdminActionResult> {
  await ensureAuthenticatedOrRedirect();

  const result = await updateAdminRecipeStatus(id, status);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite(result.data.slug);
  revalidatePath("/admin");
  return {
    ok: true,
    message:
      status === "PUBLISHED"
        ? "Đã đăng công thức lên trang web"
        : "Đã gỡ công thức về bản nháp",
  };
}

/**
 * Tạo mới danh mục công thức.
 */
export async function createCategoryAction(
  payload: CategoryUpsertPayload
): Promise<AdminActionResult<Category>> {
  await ensureAuthenticatedOrRedirect();

  const result = await createAdminCategory(payload);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite();
  revalidatePath("/admin/categories");
  return {
    ok: true,
    data: result.data,
    message: "Đã thêm danh mục mới",
  };
}

/**
 * Cập nhật danh mục công thức theo id.
 */
export async function updateCategoryAction(
  id: number,
  payload: CategoryUpsertPayload
): Promise<AdminActionResult<Category>> {
  await ensureAuthenticatedOrRedirect();

  const result = await updateAdminCategory(id, payload);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite();
  revalidatePath("/admin/categories");
  return {
    ok: true,
    data: result.data,
    message: "Đã cập nhật danh mục",
  };
}

/**
 * Xóa danh mục công thức theo id.
 */
export async function deleteCategoryAction(
  id: number
): Promise<AdminActionResult> {
  await ensureAuthenticatedOrRedirect();

  const result = await deleteAdminCategory(id);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  revalidatePublicSite();
  revalidatePath("/admin/categories");
  return {
    ok: true,
    message: "Đã xóa danh mục",
  };
}

/**
 * Tìm kiếm tối đa 20 tên nguyên liệu gợi ý từ máy chủ cho biểu mẫu công thức.
 */
export async function searchIngredientsAction(
  keyword: string
): Promise<AdminActionResult<string[]>> {
  await ensureAuthenticatedOrRedirect();

  const result = await getAdminIngredients(keyword);
  if (!result.ok) {
    await handleUnauthorizedIfNeeded(result.status);
    return {
      ok: false,
      message: result.message,
    };
  }

  return {
    ok: true,
    data: result.data,
  };
}
