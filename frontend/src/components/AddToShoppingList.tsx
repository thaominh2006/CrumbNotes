"use client";

import Link from "next/link";
import { BasketIcon } from "@/components/Icons";
import {
  addRecipeToShopping,
  useShopping,
  type ShoppingRecipe,
} from "@/lib/shopping-store";
import type { RecipeDetail } from "@/lib/types";

interface AddToShoppingListProps {
  recipe: RecipeDetail;
  servings: number;
}

/**
 * Nút thêm nguyên liệu của công thức (theo khẩu phần đang chọn) vào danh sách đi chợ.
 */
export function AddToShoppingList({ recipe, servings }: AddToShoppingListProps) {
  const shopping = useShopping();
  const existing = shopping.recipes.find((item) => item.slug === recipe.slug);
  const isAdded = Boolean(existing);
  const isOutdated = existing !== undefined && existing.servings !== servings;

  function handleAdd() {
    const payload: ShoppingRecipe = {
      slug: recipe.slug,
      title: recipe.title,
      baseServings: recipe.baseServings,
      servings,
      ingredients: recipe.ingredients.map((item) => ({
        name: item.ingredientName,
        amount: item.amount,
        unit: item.unit,
      })),
    };
    addRecipeToShopping(payload);
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleAdd}
        disabled={recipe.ingredients.length === 0}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--surface)] px-4 py-2 text-base font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)] hover:text-[var(--accent-contrast)] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <BasketIcon width={20} height={20} />
        {isAdded
          ? isOutdated
            ? `Cập nhật thành ${servings} khẩu phần`
            : "Đã có trong danh sách đi chợ"
          : `Thêm vào danh sách đi chợ (${servings} khẩu phần)`}
      </button>
      {isAdded ? (
        <Link
          href="/danh-sach-di-cho"
          className="text-base font-semibold text-[var(--accent-text)] underline underline-offset-4"
        >
          Xem danh sách
        </Link>
      ) : null}
    </div>
  );
}
