import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { ArticleListClient } from "@/components/articles/ArticleListClient";

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main>
      <ArticleListClient locale={locale as Locale} />
    </main>
  );
}
