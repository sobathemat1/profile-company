import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getPublicPortfolios } from "@/lib/public-data";
import { buildAlternates } from "@/lib/seo";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale as Locale;
  return {
    title: lang === "id" ? "Portofolio" : "Portfolio",
    alternates: buildAlternates(lang, "/portofolio"),
  };
}

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const portfolios = await getPublicPortfolios();

  return (
    <main>
      <PortfolioGrid locale={locale as Locale} portfolios={portfolios} />
    </main>
  );
}
