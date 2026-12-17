"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { PrintIcon } from "@/components/Icons";
import {
  clearShopping,
  ingredientKey,
  removeRecipeFromShopping,
  setRecipeServings,
  toggleChecked,
  useShopping,
} from "@/lib/shopping-store";
import { UNIT_LABELS, formatScaledAmount } from "@/lib/labels";
import type { IngredientUnit } from "@/lib/types";

interface Row {
  key: string;
  name: string;
  unit: IngredientUnit;
  amount: number;
}

const BTN =
  "no-print inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)]";

/**
 * Danh sách đi chợ: gộp nguyên liệu trùng tên và đơn vị từ nhiều công thức, quy đổi theo khẩu phần.
 */
export function ShoppingListView() {
  const { recipes, checked } = useShopping();
  const [copyStatus, setCopyStatus] = useState("");

  const rows = useMemo<Row[]>(() => {
    const map = new Map<string, Row>();
    for (const recipe of recipes) {
      const factor = recipe.servings / recipe.baseServings;
      for (const item of recipe.ingredients) {
        const key = ingredientKey(item.name, item.unit);
        const existing = map.get(key);
        const amount = item.amount * factor;
        if (existing) existing.amount += amount;
        else map.set(key, { key, name: item.name, unit: item.unit, amount });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name, "vi"));
  }, [recipes]);

  function rowText(row: Row): string {
    return `${formatScaledAmount(row.amount, 1, 1)} ${UNIT_LABELS[row.unit]} ${row.name}`;
  }

  async function copyAsText() {
    const text = rows.map((row) => `- ${rowText(row)}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Đã chép danh sách.");
    } catch {
      setCopyStatus("Không chép được, hãy thử in danh sách.");
    }
    window.setTimeout(() => setCopyStatus(""), 3000);
  }

  if (recipes.length === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <p className="text-lg text-[var(--foreground-muted)]">
          Danh sách đi chợ đang trống. Mở một công thức và bấm &quot;Thêm vào danh sách đi chợ&quot;.
        </p>
        <Link
          href="/cong-thuc"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-[var(--accent)] px-6 py-2.5 font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
        >
          Xem công thức
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]">
      <section aria-labelledby="shopping-items">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="shopping-items" className="font-display text-2xl font-bold">
            Cần mua ({rows.length} loại)
          </h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={copyAsText} className={BTN}>
              Chép danh sách
            </button>
            <button type="button" onClick={() => window.print()} className={BTN}>
              <PrintIcon /> In
            </button>
          </div>
        </div>
        <p role="status" className="no-print mt-2 min-h-6 text-sm text-[var(--foreground-muted)]">
          {copyStatus}
        </p>
        <ul className="mt-2 divide-y divide-[var(--divider-soft)] rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
          {rows.map((row) => {
            const done = checked.includes(row.key);
            return (
              <li key={row.key}>
                <label className="flex min-h-[52px] cursor-pointer items-center gap-3 px-4 py-2">
                  <input
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleChecked(row.key)}
                    className="h-5 w-5 accent-[var(--accent)]"
                  />
                  <span className={done ? "text-[var(--foreground-muted)] line-through" : ""}>
                    <strong className="font-semibold">
                      {formatScaledAmount(row.amount, 1, 1)} {UNIT_LABELS[row.unit]}
                    </strong>{" "}
                    {row.name}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>

      <aside aria-labelledby="shopping-recipes" className="no-print">
        <h2 id="shopping-recipes" className="font-display text-2xl font-bold">
          Công thức đã chọn
        </h2>
        <ul className="mt-3 space-y-3">
          {recipes.map((recipe) => (
            <li
              key={recipe.slug}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <Link
                href={`/cong-thuc/${recipe.slug}`}
                className="font-semibold text-[var(--accent-text)] hover:underline"
              >
                {recipe.title}
              </Link>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Giảm khẩu phần ${recipe.title}`}
                  onClick={() => setRecipeServings(recipe.slug, recipe.servings - 1)}
                  className="h-11 w-11 rounded-lg border border-[var(--border-strong)] text-lg font-bold"
                >
                  -
                </button>
                <span className="min-w-[6rem] text-center text-base" aria-live="polite">
                  {recipe.servings} khẩu phần
                </span>
                <button
                  type="button"
                  aria-label={`Tăng khẩu phần ${recipe.title}`}
                  onClick={() => setRecipeServings(recipe.slug, recipe.servings + 1)}
                  className="h-11 w-11 rounded-lg border border-[var(--border-strong)] text-lg font-bold"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={() => removeRecipeFromShopping(recipe.slug)}
                className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--foreground-muted)] underline"
              >
                Bỏ khỏi danh sách
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Xóa toàn bộ danh sách đi chợ?")) clearShopping();
          }}
          className={`${BTN} mt-4`}
        >
          Xóa tất cả
        </button>
      </aside>
    </div>
  );
}
