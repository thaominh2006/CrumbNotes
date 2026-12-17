/**
 * Trạng thái đang tải cho tuyến danh sách công thức.
 */
export default function RecipesLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải danh sách công thức"
      className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:py-10"
    >
      <div className="space-y-2">
        <div className="h-9 w-64 rounded-xl bg-[var(--skeleton-strong)]" />
        <div className="h-5 w-96 max-w-full rounded-lg bg-[var(--skeleton-soft)]" />
      </div>

      <div className="h-48 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5" />

      <p className="text-base font-medium text-[var(--foreground-muted)]">
        Đang tải danh sách công thức...
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
          >
            <div className="aspect-[16/10] w-full bg-[var(--skeleton-soft)]" />
            <div className="space-y-3 p-5">
              <div className="h-6 w-3/4 rounded-lg bg-[var(--skeleton-strong)]" />
              <div className="h-4 w-full rounded-lg bg-[var(--skeleton-soft)]" />
              <div className="h-4 w-2/3 rounded-lg bg-[var(--skeleton-soft)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
