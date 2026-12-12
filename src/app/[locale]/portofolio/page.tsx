import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { PortfolioGrid } from "@/components/portfolio/PortfolioGrid";

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <main>
      <PortfolioGrid locale={locale as Locale} />
    </main>
  );
}
