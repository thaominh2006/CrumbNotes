import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ShareAndPrint } from "@/components/ShareAndPrint";
import { TIP_ARTICLES, getTipBySlug } from "@/content/tips";
import { buildAbsoluteUrl } from "@/lib/site";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return TIP_ARTICLES.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getTipBySlug(slug);
  if (!article) return { title: "Không tìm thấy bài viết" };
  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: buildAbsoluteUrl(`/meo-lam-banh/${article.slug}`) },
  };
}

/**
 * Trang bài viết mẹo làm bánh.
 */
export default async function TipDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = getTipBySlug(slug);
  if (!article) notFound();

  const others = TIP_ARTICLES.filter((item) => item.slug !== article.slug).slice(0, 3);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: "Trang chủ", href: "/" },
          { label: "Mẹo làm bánh", href: "/meo-lam-banh" },
          { label: article.title },
        ]}
      />
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-[var(--accent-text)]">
          {article.topic} - {article.readMinutes} phút đọc
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          {article.title}
        </h1>
        <p className="mt-3 text-lg text-[var(--foreground-muted)]">{article.summary}</p>
        <div className="mt-4">
          <ShareAndPrint title={article.title} />
        </div>
      </header>

      <div className="mt-8 space-y-8">
        {article.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-2xl font-bold">{section.heading}</h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-lg leading-relaxed">
                {paragraph}
              </p>
            ))}
            {section.list ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-lg leading-relaxed">
                {section.list.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <section className="no-print mt-12 border-t border-[var(--border)] pt-8">
        <h2 className="font-display text-xl font-bold">Bài viết khác</h2>
        <ul className="mt-3 space-y-2">
          {others.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/meo-lam-banh/${item.slug}`}
                className="inline-flex min-h-[44px] items-center font-semibold text-[var(--accent-text)] hover:underline"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
