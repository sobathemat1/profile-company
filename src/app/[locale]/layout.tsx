import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { JsonLd } from "@/components/seo/JsonLd";
import { getSiteUrl } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const typedLocale = locale as Locale;

  const siteUrl = getSiteUrl();
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "SobatHemat.id",
    url: siteUrl,
    logo: `${siteUrl}/logos/logo-horizontal.png`,
    description:
      typedLocale === "id"
        ? "Agency IT: Jasa pembuatan website bilingual dengan CMS, konsultasi IT hemat cloud, dan manajemen konten media sosial."
        : "IT Agency: Bilingual CMS websites, lean cloud IT consulting, and social media content management.",
  };

  return (
    <NextIntlClientProvider messages={messages}>
      <JsonLd data={orgJsonLd} />
      <div className="flex min-h-screen flex-col">
        <Navbar locale={typedLocale} />
        <div className="flex-1">{children}</div>
        <Footer locale={typedLocale} />
        <FloatingWhatsApp locale={typedLocale} />
      </div>
    </NextIntlClientProvider>
  );
}
