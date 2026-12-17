"use client";

import { HeartIcon } from "@/components/Icons";
import { toggleFavorite, useFavorites } from "@/lib/favorites-store";

interface FavoriteButtonProps {
  slug: string;
  title: string;
  variant?: "overlay" | "full";
}

/**
 * Nút lưu hoặc bỏ lưu công thức yêu thích. Dữ liệu lưu trong trình duyệt, không cần tài khoản.
 */
export function FavoriteButton({
  slug,
  title,
  variant = "full",
}: FavoriteButtonProps) {
  const favorites = useFavorites();
  const isFavorite = favorites.includes(slug);
  const label = isFavorite
    ? `Bỏ ${title} khỏi danh sách yêu thích`
    : `Lưu ${title} vào danh sách yêu thích`;

  if (variant === "overlay") {
    return (
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={label}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          toggleFavorite(slug);
        }}
        className={`no-print absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)]/95 shadow-md transition-transform hover:scale-110 ${
          isFavorite ? "text-[var(--art-berry)]" : "text-[var(--foreground)]"
        }`}
      >
        <span key={String(isFavorite)} className={isFavorite ? "pop-in" : ""}>
          <HeartIcon filled={isFavorite} />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={isFavorite}
      aria-label={label}
      onClick={() => toggleFavorite(slug)}
      className={`no-print inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-base font-semibold transition-colors ${
        isFavorite
          ? "border-[var(--art-berry)] bg-[var(--tone-rose)] text-[var(--tone-rose-ink)]"
          : "border-[var(--border-strong)] bg-[var(--surface)] text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
      }`}
    >
      <span key={String(isFavorite)} className={isFavorite ? "pop-in" : ""}>
        <HeartIcon filled={isFavorite} width={20} height={20} />
      </span>
      {isFavorite ? "Đã yêu thích" : "Yêu thích"}
    </button>
  );
}
