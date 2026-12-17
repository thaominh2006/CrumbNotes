"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RecipeCard } from "@/components/RecipeCard";
import { useFavorites } from "@/lib/favorites-store";
import { fetchRecipesBySlugs } from "@/lib/public-actions";
import type { RecipeSummary } from "@/lib/types";

/**
 * Danh sách công thức yêu thích của người dùng, lấy slug từ trình duyệt rồi tải thông tin từ máy chủ.
 */
export function FavoritesView() {
  const favorites = useFavorites();
  const key = favorites.join(",");
  const [state, setState] = useState<{
    key: string;
    recipes: RecipeSummary[];
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (favorites.length === 0) return;
    let cancelled = false;
    fetchRecipesBySlugs(favorites)
      .then((result) => {
        if (cancelled) return;
        setState(
          result.ok
            ? { key, recipes: result.recipes, error: null }
            : { key, recipes: [], error: result.message }
        );
      })
      .catch(() => {
        if (!cancelled)
          setState({ key, recipes: [], error: "Không thể tải danh sách yêu thích." });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (favorites.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-lg text-[var(--foreground-muted)]">
          Bạn chưa lưu công thức nào. Bấm biểu tượng trái tim trên mỗi công thức để lưu lại.
        </p>
        <Link
          href="/cong-thuc"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
        >
          Khám phá công thức
        </Link>
      </div>
    );
  }

  if (!state || state.key !== key) {
    return (
      <p role="status" className="text-base text-[var(--foreground-muted)]">
        Đang tải công thức yêu thích...
      </p>
    );
  }

  if (state.error) {
    return (
      <p role="alert" className="rounded-xl border border-[var(--border-strong)] p-4">
        {state.error}
      </p>
    );
  }

  const visible = state.recipes.filter((recipe) => favorites.includes(recipe.slug));

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {visible.map((recipe) => (
        <RecipeCard key={recipe.id} recipe={recipe} headingLevel="h2" />
      ))}
    </div>
  );
}
