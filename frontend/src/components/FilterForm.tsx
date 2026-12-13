import Link from "next/link";
import type { Category, RecipeSearchQuery } from "@/lib/types";

interface FilterFormProps {
  categories: Category[];
  initialValues: RecipeSearchQuery;
}

const MAX_MINUTES_OPTIONS = [
  { value: "15", label: "Tối đa 15 phút" },
  { value: "30", label: "Tối đa 30 phút" },
  { value: "60", label: "Tối đa 60 phút" },
  { value: "120", label: "Tối đa 120 phút" },
];

/**
 * Biểu mẫu lọc công thức dùng phương thức GET để URL có thể chia sẻ và tải từ máy chủ.
 */
export function FilterForm({ categories, initialValues }: FilterFormProps) {
  const formKey = [
    initialValues.keyword ?? "",
    initialValues.category ?? "",
    initialValues.origin ?? "",
    initialValues.difficulty ?? "",
    initialValues.maxMinutes ?? "",
    initialValues.needsOven ?? "",
  ].join("|");

  return (
    <form
      key={formKey}
      method="get"
      action="/cong-thuc"
      aria-label="Bộ lọc tìm kiếm công thức"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="filter-keyword"
            className="mb-1.5 block text-base font-semibold text-[var(--foreground)]"
          >
            Từ khóa
          </label>
          <input
            id="filter-keyword"
            name="keyword"
            type="search"
            defaultValue={initialValues.keyword ?? ""}
            placeholder="Ví dụ: bánh mì, tiramisu..."
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base text-[var(--foreground)] placeholder:text-[var(--foreground-placeholder)]"
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-base font-semibold text-[var(--foreground)]"
          >
            Danh mục
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={initialValues.category ?? ""}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base text-[var(--foreground)]"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-origin"
            className="mb-1.5 block text-base font-semibold text-[var(--foreground)]"
          >
            Nguồn gốc
          </label>
          <select
            id="filter-origin"
            name="origin"
            defaultValue={initialValues.origin ?? ""}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base text-[var(--foreground)]"
          >
            <option value="">Tất cả nguồn gốc</option>
            <option value="VIET_NAM">Việt Nam</option>
            <option value="QUOC_TE">Quốc tế</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-difficulty"
            className="mb-1.5 block text-base font-semibold text-[var(--foreground)]"
          >
            Độ khó
          </label>
          <select
            id="filter-difficulty"
            name="difficulty"
            defaultValue={initialValues.difficulty ?? ""}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base text-[var(--foreground)]"
          >
            <option value="">Tất cả độ khó</option>
            <option value="EASY">Dễ</option>
            <option value="MEDIUM">Trung bình</option>
            <option value="HARD">Khó</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-max-minutes"
            className="mb-1.5 block text-base font-semibold text-[var(--foreground)]"
          >
            Thời gian tối đa
          </label>
          <select
            id="filter-max-minutes"
            name="maxMinutes"
            defaultValue={initialValues.maxMinutes ?? ""}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base text-[var(--foreground)]"
          >
            <option value="">Mọi thời gian</option>
            {MAX_MINUTES_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <label
            htmlFor="filter-no-oven"
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 py-2 text-base font-medium text-[var(--foreground)]"
          >
            <input
              id="filter-no-oven"
              name="needsOven"
              type="checkbox"
              value="false"
              defaultChecked={initialValues.needsOven === "false"}
              className="h-5 w-5 accent-[var(--accent)]"
            />
            <span>Không cần lò nướng</span>
          </label>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--accent)] px-6 py-2.5 text-base font-semibold text-[var(--accent-contrast)] transition-colors hover:bg-[var(--accent-hover)]"
        >
          Tìm và lọc công thức
        </button>
        <Link
          href="/cong-thuc"
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 text-base font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
        >
          Xóa bộ lọc
        </Link>
      </div>
    </form>
  );
}
