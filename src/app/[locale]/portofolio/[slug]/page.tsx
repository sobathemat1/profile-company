import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Check, ExternalLink } from "lucide-react";
import { PORTFOLIOS } from "@/data/site-data";
import { getPublicPortfolioBySlug } from "@/lib/public-data";
import { buildAlternates } from "@/lib/seo";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

export const revalidate = 3600;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const lang = locale as Locale;
  const item = await getPublicPortfolioBySlug(slug);
  if (!item) return {};
  return {
    title: item.title[lang],
    description: item.summary[lang],
    alternates: buildAlternates(lang, `/portofolio/${slug}`),
  };
}

export function generateStaticParams() {
  return PORTFOLIOS.map((p) => ({ slug: p.slug }));
}

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  const item = await getPublicPortfolioBySlug(slug);
  if (!item) notFound();

  return (
    <main>
      <section className="bg-sh-dark py-16 text-sh-white">
        <div className="mx-auto max-w-4xl space-y-5 px-6">
          <Link
            href="/portofolio"
            className="inline-block font-mono text-xs text-sh-purple-light hover:underline"
          >
            ← {lang === "id" ? "Kembali ke Portofolio" : "Back to Portfolio"}
          </Link>
          <div className="font-mono text-xs font-bold text-sh-purple-light">
            {item.categoryLabel[lang].toUpperCase()} · {item.client}
          </div>
          <h1 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
            {item.title[lang]}
          </h1>
          <div className="inline-block rounded bg-sh-dark-elevated px-3.5 py-2 font-mono text-sm font-bold text-sh-emerald-light">
            {item.metric[lang]}
          </div>
        </div>
      </section>

      <section className="bg-sh-white py-16">
        <div className="mx-auto max-w-4xl space-y-10 px-6">
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3 rounded-lg border border-sh-border bg-sh-pajamas p-6">
              <h2 className="text-lg font-bold text-sh-ink">
                {lang === "id" ? "Tantangan" : "Challenge"}
              </h2>
              <p className="text-sm leading-relaxed text-sh-muted">
                {item.challenge[lang]}
              </p>
            </div>
            <div className="space-y-3 rounded-lg border border-sh-border bg-sh-lavender p-6">
              <h2 className="text-lg font-bold text-sh-ink">
                {lang === "id" ? "Solusi" : "Solution"}
              </h2>
              <p className="text-sm leading-relaxed text-sh-ink">
                {item.solution[lang]}
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-sh-border bg-sh-white p-7">
            <h2 className="text-xl font-bold text-sh-ink">
              {lang === "id" ? "Hasil Terukur" : "Measured Results"}
            </h2>
            <ul className="space-y-2.5">
              {item.results[lang].map((res) => (
                <li
                  key={res}
                  className="flex items-start gap-2.5 text-sm text-sh-ink"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sh-emerald" />
                  <span>{res}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/#kontak"
              className="inline-flex h-11 items-center justify-center rounded bg-sh-dark px-5 text-sm font-semibold text-sh-white hover:bg-sh-purple"
            >
              {lang === "id"
                ? "Diskusikan Proyek Serupa"
                : "Discuss a Similar Project"}
            </Link>
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded border border-sh-border-strong bg-sh-white px-5 text-sm font-semibold text-sh-ink hover:border-sh-purple"
              >
                <span>{lang === "id" ? "Kunjungi Proyek" : "Visit Live Site"}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
