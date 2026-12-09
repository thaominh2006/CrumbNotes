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
      ? "border-[#d8b496] bg-[#f5ebe0] text-[#6f300d]"
      : tone === "subtle"
        ? "border-[#e4d4c2] bg-[#fdf8f2] text-[#5c4638]"
        : "border-[#e4d4c2] bg-white text-[#2a1e17]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${toneClasses}`}
    >
      <span>{label}</span>
      {value ? <strong className="font-semibold">{value}</strong> : null}
    </span>
  );
}
