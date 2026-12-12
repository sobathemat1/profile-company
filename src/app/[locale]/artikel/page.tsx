import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPublicArticles } from "@/lib/public-data";
import { buildAlternates } from "@/lib/seo";
import { ArticleListClient } from "@/components/articles/ArticleListClient";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale as Locale;
  return {
    title: lang === "id" ? "Artikel Digital" : "Digital Articles",
    alternates: buildAlternates(lang, "/artikel"),
  };
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  const { articles, categories, tags } = await getPublicArticles(lang);

  return (
    <main>
      <ArticleListClient
        locale={lang}
        articles={articles}
        categories={categories}
        tags={tags}
      />
    </main>
  );
}
