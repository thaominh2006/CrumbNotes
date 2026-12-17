import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { INGREDIENT_GROUPS, INGREDIENT_GUIDES } from "@/content/ingredients";
import { buildAbsoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Nguyên liệu làm bánh",
  description:
    "Hiểu rõ từng nguyên liệu làm bánh: bột, bơ, trứng, đường, men nở, gelatin... cách chọn, thay thế và bảo quản.",
  alternates: { canonical: buildAbsoluteUrl("/nguyen-lieu") },
};

/**
 * Trang tổng hợp các nguyên liệu làm bánh, nhóm theo chức năng.
 */
export default function IngredientsPage() {
  return (
    <>
      <PageHero
        image={{ src: "/images/nguyen-lieu.webp", alt: "Hai chiếc bánh tart trứng nướng vàng trên mặt bàn trắng" }}
        eyebrow="Cẩm nang nguyên liệu"
        title="Hiểu nguyên liệu để làm bánh chắc tay hơn"
        description="Mỗi nguyên liệu đều có vai trò riêng. Biết cách chọn, thay thế và bảo quản sẽ giúp bánh của bạn ổn định hơn từ lần làm đầu tiên."
      />
      <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10">
        {INGREDIENT_GROUPS.map((group) => {
          const items = INGREDIENT_GUIDES.filter((item) => item.group === group);
          if (items.length === 0) return null;
          return (
            <section key={group} aria-labelledby={`group-${group}`}>
              <h2
                id={`group-${group}`}
                className="font-display text-2xl font-bold text-[var(--foreground)]"
              >
                {group}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                  <Reveal key={item.slug} delayMs={index * 60}>
                    <Link
                      href={`/nguyen-lieu/${item.slug}`}
                      className="card-lift flex h-full flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
                    >
                      <h3 className="font-display text-xl font-semibold text-[var(--foreground)]">
                        {item.name}
                      </h3>
                      <p className="mt-2 flex-1 text-base leading-relaxed text-[var(--foreground-muted)]">
                        {item.summary}
                      </p>
                      <span className="mt-4 text-base font-semibold text-[var(--accent-text)]">
                        Xem chi tiết
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
