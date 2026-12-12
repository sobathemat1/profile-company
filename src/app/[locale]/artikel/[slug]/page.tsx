import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ARTICLES } from "@/data/site-data";
import {
  getPublicArticleBySlug,
  getPublicComments,
  getRelatedArticles,
} from "@/lib/public-data";
import { renderTiptapContent } from "@/lib/tiptap-renderer";
import { buildAlternates, buildLocalizedPath, getSiteUrl } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ShareButtons } from "@/components/articles/ShareButtons";
import { ArticleCommentsSection } from "@/components/articles/ArticleCommentsSection";

export const revalidate = 3600;
export const dynamicParams = true;

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const art of ARTICLES) {
    params.push({ locale: "id", slug: art.slug.id });
    params.push({ locale: "en", slug: art.slug.en });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale as Locale;
  const article = await getPublicArticleBySlug(lang, slug);
  if (!article) return {};

  return {
    title: article.metaTitle || article.title,
    description: article.metaDescription || article.excerpt,
    alternates: buildAlternates(lang, `/artikel/${slug}`),
    openGraph: {
      title: article.metaTitle || article.title,
      description: article.metaDescription || article.excerpt,
      type: "article",
      images: article.ogImageUrl ? [{ url: article.ogImageUrl }] : undefined,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  const article = await getPublicArticleBySlug(lang, slug);
  if (!article) notFound();

  const [comments, relatedArticles] = await Promise.all([
    getPublicComments(article.id),
    getRelatedArticles(lang, article),
  ]);

  const renderedTiptap = article.content
    ? renderTiptapContent(article.content)
    : null;

  const siteUrl = getSiteUrl();
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription || article.excerpt,
    image: article.ogImageUrl ?? article.thumbnailUrl ?? undefined,
    author: {
      "@type": "Person",
      name: article.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: "SobatHemat.id",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/logos/logo-horizontal.png`,
      },
    },
    mainEntityOfPage: `${siteUrl}${buildLocalizedPath(lang, `/artikel/${slug}`)}`,
  };

  return (
    <main className="bg-sh-white py-16">
      <JsonLd data={articleJsonLd} />
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="space-y-6 lg:col-span-8">
          <Link
            href="/artikel"
            className="inline-block font-mono text-xs text-sh-purple hover:underline"
          >
            ← {lang === "id" ? "Kembali ke Artikel" : "Back to Articles"}
          </Link>

          <div className="font-mono text-xs font-bold text-sh-purple">
            {article.categoryLabel.toUpperCase()} · {article.dateLabel} ·{" "}
            {article.readTimeLabel}
          </div>

          <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-sh-ink sm:text-4xl">
            {article.title}
          </h1>

          <p className="text-sm font-medium text-sh-muted">
            {lang === "id" ? "Ditulis oleh" : "Written by"}{" "}
            <span className="text-sh-ink">{article.authorName}</span> ·{" "}
            {article.authorRole}
          </p>

          {article.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.thumbnailUrl}
              alt={article.title}
              className="w-full max-h-[380px] rounded-lg border border-sh-border object-cover"
            />
          )}

          <div className="space-y-6 border-y border-sh-border py-8">
            {renderedTiptap ? (
              renderedTiptap
            ) : (
              article.fallbackSections?.map((sec) => (
                <section key={sec.heading.id} className="space-y-3">
                  <h2 className="text-xl font-bold tracking-tight text-sh-ink sm:text-2xl">
                    {sec.heading[lang]}
                  </h2>
                  <p className="text-base leading-relaxed text-sh-ink">
                    {sec.body[lang]}
                  </p>
                  {sec.code && (
                    <pre className="overflow-x-auto rounded-md bg-sh-dark p-4 font-mono text-xs text-sh-purple-light">
                      <code>{sec.code}</code>
                    </pre>
                  )}
                </section>
              ))
            )}
          </div>

          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {article.tags.map((t) => (
                <span
                  key={t.slug}
                  className="rounded border border-sh-border bg-sh-pajamas px-2.5 py-1 font-mono text-xs text-sh-muted"
                >
                  #{t.name}
                </span>
              ))}
            </div>
          )}

          {relatedArticles.length > 0 && (
            <section className="space-y-4 pt-2">
              <h2 className="text-xl font-bold tracking-tight text-sh-ink">
                {lang === "id" ? "Artikel Terkait" : "Related Articles"}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/artikel/${rel.slug}`}
                    className="rounded-lg border border-sh-border bg-sh-pajamas p-4 transition-colors hover:border-sh-purple"
                  >
                    <div className="font-mono text-[11px] font-bold text-sh-purple">
                      {rel.categoryLabel.toUpperCase()}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-sh-ink">
                      {rel.title}
                    </h3>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <ArticleCommentsSection
            articleId={article.id}
            locale={lang}
            initialComments={comments}
          />
        </article>

        {/* Right Sidebar: TOC + Share */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6 rounded-lg border border-sh-border bg-sh-pajamas p-6">
            {article.toc.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-sh-ink">
                  {lang === "id" ? "Daftar Isi" : "Table of Contents"}
                </h2>
                <ul className="space-y-2 text-sm text-sh-muted">
                  {article.toc.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-3 border-t border-sh-border pt-5">
              <h2 className="text-sm font-bold text-sh-ink">
                {lang === "id" ? "Bagikan Artikel" : "Share Article"}
              </h2>
              <ShareButtons title={article.title} locale={lang} />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
