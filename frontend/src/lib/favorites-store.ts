"use client";

import { createLocalStore } from "@/lib/local-store";

const MAX_FAVORITES = 50;
const EMPTY: string[] = [];

const store = createLocalStore<string[]>("cn_favorites", EMPTY, (raw) =>
  Array.isArray(raw)
    ? raw.filter((item): item is string => typeof item === "string").slice(0, MAX_FAVORITES)
    : EMPTY
);

/**
 * Hook trả về danh sách slug công thức yêu thích (mới nhất ở đầu).
 */
export function useFavorites(): string[] {
  return store.useStore();
}

/**
 * Thêm hoặc bỏ một công thức khỏi danh sách yêu thích.
 */
export function toggleFavorite(slug: string): void {
  store.update((current) =>
    current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [slug, ...current].slice(0, MAX_FAVORITES)
  );
}

export function removeFavorite(slug: string): void {
  store.update((current) => current.filter((item) => item !== slug));
}
