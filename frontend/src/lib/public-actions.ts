"use server";

import { getRecipes } from "@/lib/api";
import type { RecipeSummary } from "@/lib/types";

/**
 * Lấy thông tin tóm tắt các công thức theo danh sách slug (dùng cho trang Yêu thích).
 * Chỉ nhận chuỗi hợp lệ, tối đa 50 phần tử.
 */
export async function fetchRecipesBySlugs(
  slugs: string[]
): Promise<{ ok: true; recipes: RecipeSummary[] } | { ok: false; message: string }> {
  const clean = Array.from(
    new Set(
      (Array.isArray(slugs) ? slugs : []).filter(
        (item): item is string =>
          typeof item === "string" && /^[a-z0-9-]{1,200}$/.test(item)
      )
    )
  ).slice(0, 50);

  if (clean.length === 0) {
    return { ok: true, recipes: [] };
  }

  const result = await getRecipes({ slugs: clean, page: "0", size: "50" });
  if (!result.ok) {
    return { ok: false, message: result.message };
  }

  const order = new Map(clean.map((slug, index) => [slug, index]));
  const recipes = [...result.data.content].sort(
    (a, b) => (order.get(a.slug) ?? 0) - (order.get(b.slug) ?? 0)
  );
  return { ok: true, recipes };
}
