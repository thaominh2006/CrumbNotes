import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ShareAndPrint } from "@/components/ShareAndPrint";
import { INGREDIENT_GUIDES, getIngredientBySlug } from "@/content/ingredients";
import { buildAbsoluteUrl } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return INGREDIENT_GUIDES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getIngredientBySlug(slug);
  if (!item) return { title: "Không tìm thấy nguyên liệu" };
  return {
    title: item.name,
    description: item.summary,
    alternates: { canonical: buildAbsoluteUrl(`/nguyen-lieu/${item.slug}`) },
  };
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <h2 className="font-display text-xl font-bold text-[var(--foreground)]">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-[var(--foreground)]">
        {items.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Trang chi tiết một nguyên liệu: vai trò, mẹo dùng, cách thay thế, lỗi thường gặp và bảo quản.
 */
export default async function IngredientDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const item = getIngredientBySlug(slug);
  if (!item) notFound();

  const related = INGREDIENT_GUIDES.filter(
    (other) => other.group === item.group && other.slug !== item.slug
  ).slice(0, 3);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Trang chủ", href: "/" },
          { label: "Nguyên liệu", href: "/nguyen-lieu" },
          { label: item.name },
        ]}
      />
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
          {item.group}
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          {item.name}
        </h1>
        <p className="mt-3 text-lg text-[var(--foreground-muted)]">{item.summary}</p>
        <div className="mt-4">
          <ShareAndPrint title={item.name} />
        </div>
      </header>

      <div className="mt-8 space-y-4 text-lg leading-relaxed">
        {item.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <div className="mt-8 space-y-5">
        <ListBlock title="Mẹo sử dụng" items={item.tips} />
        <ListBlock title="Có thể thay bằng gì" items={item.substitutes} />
        <ListBlock title="Lỗi thường gặp" items={item.mistakes} />
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface-muted)] p-5 sm:p-6">
          <h2 className="font-display text-xl font-bold">Bảo quản</h2>
          <p className="mt-3 text-base leading-relaxed">{item.storage}</p>
        </section>
      </div>

      {related.length > 0 ? (
        <section className="no-print mt-10">
          <h2 className="font-display text-xl font-bold">Nguyên liệu cùng nhóm</h2>
          <div className="mt-3 flex flex-wrap gap-3">
            {related.map((other) => (
              <Link
                key={other.slug}
                href={`/nguyen-lieu/${other.slug}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2 font-semibold hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
              >
                {other.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
