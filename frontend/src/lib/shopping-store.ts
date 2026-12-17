"use client";

import { createLocalStore } from "@/lib/local-store";
import type { IngredientUnit } from "@/lib/types";

export interface ShoppingIngredient {
  name: string;
  amount: number;
  unit: IngredientUnit;
}

export interface ShoppingRecipe {
  slug: string;
  title: string;
  baseServings: number;
  servings: number;
  ingredients: ShoppingIngredient[];
}

export interface ShoppingState {
  recipes: ShoppingRecipe[];
  checked: string[];
}

const MAX_RECIPES = 30;
const EMPTY: ShoppingState = { recipes: [], checked: [] };

function isIngredient(value: unknown): value is ShoppingIngredient {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.name === "string" &&
    typeof item.amount === "number" &&
    typeof item.unit === "string"
  );
}

function isRecipe(value: unknown): value is ShoppingRecipe {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.slug === "string" &&
    typeof item.title === "string" &&
    typeof item.baseServings === "number" &&
    typeof item.servings === "number" &&
    Array.isArray(item.ingredients) &&
    item.ingredients.every(isIngredient)
  );
}

const store = createLocalStore<ShoppingState>("cn_shopping", EMPTY, (raw) => {
  if (typeof raw !== "object" || raw === null) return EMPTY;
  const data = raw as Record<string, unknown>;
  const recipes = Array.isArray(data.recipes)
    ? data.recipes.filter(isRecipe).slice(0, MAX_RECIPES)
    : [];
  const checked = Array.isArray(data.checked)
    ? data.checked.filter((item): item is string => typeof item === "string")
    : [];
  return { recipes, checked };
});

/**
 * Hook trả về trạng thái danh sách đi chợ gồm các công thức đã thêm và các mục đã đánh dấu.
 */
export function useShopping(): ShoppingState {
  return store.useStore();
}

/**
 * Tạo khóa gộp cho một nguyên liệu: cùng tên và cùng đơn vị sẽ được cộng dồn.
 */
export function ingredientKey(name: string, unit: IngredientUnit): string {
  return `${name.trim().toLowerCase()}|${unit}`;
}

/**
 * Thêm công thức (hoặc cập nhật khẩu phần nếu đã có) vào danh sách đi chợ.
 */
export function addRecipeToShopping(recipe: ShoppingRecipe): void {
  store.update((current) => {
    const others = current.recipes.filter((item) => item.slug !== recipe.slug);
    return {
      ...current,
      recipes: [recipe, ...others].slice(0, MAX_RECIPES),
    };
  });
}

export function removeRecipeFromShopping(slug: string): void {
  store.update((current) => ({
    ...current,
    recipes: current.recipes.filter((item) => item.slug !== slug),
  }));
}

export function setRecipeServings(slug: string, servings: number): void {
  const safe = Math.min(50, Math.max(1, Math.round(servings)));
  store.update((current) => ({
    ...current,
    recipes: current.recipes.map((item) =>
      item.slug === slug ? { ...item, servings: safe } : item
    ),
  }));
}

export function toggleChecked(key: string): void {
  store.update((current) => ({
    ...current,
    checked: current.checked.includes(key)
      ? current.checked.filter((item) => item !== key)
      : [...current.checked, key],
  }));
}

export function clearShopping(): void {
  store.write(EMPTY);
}
