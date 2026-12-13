interface MetaChipProps {
  label: string;
  value?: string;
  tone?: "default" | "accent" | "subtle";
}

/**
 * Thẻ hiển thị thông tin tóm tắt như độ khó, xuất xứ hoặc thời gian thực hiện.
 */
export function MetaChip({
  label,
  value,
  tone = "default",
}: MetaChipProps) {
  const toneClasses =
    tone === "accent"
      ? "border-[var(--border-accent)] bg-[var(--surface-muted)] text-[var(--accent-text)]"
      : tone === "subtle"
        ? "border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--foreground-muted)]"
        : "border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${toneClasses}`}
    >
      <span>{label}</span>
      {value ? <strong className="font-semibold">{value}</strong> : null}
    </span>
  );
}
