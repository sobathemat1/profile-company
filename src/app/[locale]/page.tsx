import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getPublicArticles, getPublicHomeData } from "@/lib/public-data";
import { buildAlternates } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { ServicesShowcase } from "@/components/home/ServicesShowcase";
import { FaqContactSection } from "@/components/home/FaqContactSection";
import { HeroPipeline } from "@/components/home/HeroPipeline";
import { Reveal } from "@/components/ui/Reveal";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const lang = locale as Locale;
  return {
    alternates: buildAlternates(lang, "/"),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  const [
    {
      hero,
      whatsapp,
      services,
      stats,
      portfolios,
      testimonial,
      faqs,
      clientLogos,
    },
    { articles },
  ] = await Promise.all([getPublicHomeData(), getPublicArticles(lang)]);

  const featuredPortfolios = portfolios.filter((p) => p.featured);
  const displayPortfolios =
    featuredPortfolios.length > 0 ? featuredPortfolios : portfolios;
  const leadCase = displayPortfolios[0];
  const secondaryCases = displayPortfolios.slice(1, 3);
  const leadArticle = articles[0];
  const compactArticles = articles.slice(1, 3);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question[lang],
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer[lang],
      },
    })),
  };

  return (
    <main>
      <JsonLd data={faqJsonLd} />
      {/* Announcement Strip */}
      <div className="border-b border-sh-dark-border bg-sh-dark-elevated px-6 py-2.5 text-center text-xs text-sh-white sm:text-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5">
          <span className="rounded bg-sh-purple px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-sh-white">
            {lang === "id" ? "BARU" : "NEW"}
          </span>
          <span>
            {lang === "id"
              ? "Audit Performa Website & Strategi Cloud Gratis untuk UMKM — Slot Terbatas"
              : "Free Website Performance & Lean Cloud Audit for SMBs — Limited Slots"}
          </span>
          <Link
            href="/#kontak"
            className="font-semibold text-sh-purple-light underline-offset-4 hover:underline"
          >
            {lang === "id" ? "Ajukan Audit" : "Request Audit"}
          </Link>
        </div>
      </div>

      {/* Section 1: Hero (Asymmetric 55/45 + Subtle Purple Spotlight + Delivery Pipeline) */}
      <section
        className="bg-sh-dark py-20 text-sh-white lg:py-24"
        style={{
          backgroundImage:
            "radial-gradient(45% 70% at 72% 45%, rgba(119, 89, 194, 0.24) 0%, rgba(119, 89, 194, 0.08) 55%, rgba(23, 19, 33, 0) 100%)",
        }}
      >
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
              {hero.headline[lang]}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-sh-light-muted sm:text-lg">
              {hero.subheadline[lang]}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-1">
              <Link
                href={hero.cta_primary_url}
                className="inline-flex h-12 items-center justify-center rounded bg-sh-white px-6 text-sm font-semibold text-sh-ink transition-colors hover:bg-sh-lavender"
              >
                {hero.cta_primary[lang]}
              </Link>
              <Link
                href={hero.cta_secondary_url}
                className="inline-flex h-12 items-center justify-center rounded border border-sh-dark-border bg-sh-dark-elevated px-6 text-sm font-semibold text-sh-white transition-colors hover:border-sh-purple"
              >
                {hero.cta_secondary[lang]}
              </Link>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs font-medium text-sh-light-muted sm:text-sm">
              <span>Lighthouse &gt;= 90</span>
              <span>·</span>
              <span>CMS Bilingual ID/EN</span>
              <span>·</span>
              <span>Free-Tier Ready</span>
            </div>
          </div>

          {/* Right: Interactive Delivery Pipeline Card */}
          <HeroPipeline locale={lang} />
        </div>
      </section>

      {/* Client Logos Strip (when populated in CMS) */}
      {clientLogos.length > 0 && (
        <section className="border-b border-sh-border bg-sh-white py-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-8 px-6">
            {clientLogos.map((logo) => (
              <div key={logo.id} className="h-8 opacity-75 grayscale hover:opacity-100 hover:grayscale-0 transition">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logo.logo_url} alt={logo.name} className="h-full w-auto object-contain" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 2: Interactive Tabbed Services Showcase */}
      <Reveal>
        <ServicesShowcase locale={lang} services={services} />
      </Reveal>

      {/* Section 3: Hairline Stats Strip */}
      <section className="bg-sh-dark py-20 text-sh-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <h2 className="max-w-lg text-2xl font-bold leading-[1.15] tracking-tight sm:text-3xl">
              {lang === "id"
                ? "Dirancang untuk Performa Tinggi & Efisiensi Biaya"
                : "Engineered for Speed and Cost Efficiency"}
            </h2>
            <span className="font-mono text-xs text-sh-light-muted">
              {lang === "id"
                ? "Metrik rata-rata klien 2024–2026"
                : "Average client metrics 2024–2026"}
            </span>
          </div>

          <div className="mt-10 grid divide-y divide-sh-dark-border overflow-hidden rounded-lg border border-sh-dark-border bg-sh-dark-elevated sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.metric} className="space-y-2 p-7">
                <div className="font-mono text-4xl font-bold tracking-tight text-sh-purple-light">
                  {s.metric}
                </div>
                <div className="text-sm font-semibold text-sh-white">
                  {s.label[lang]}
                </div>
                <p className="text-xs leading-relaxed text-sh-light-muted">
                  {s.caption[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Asymmetric 1+2 Portfolio Showcase */}
      <section id="portofolio" className="bg-sh-lavender py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="max-w-xl text-3xl font-bold leading-[1.12] tracking-tight text-sh-ink sm:text-4xl">
              {lang === "id"
                ? "Karya Nyata yang Membantu Klien Bertumbuh"
                : "Real Work Helping Clients Grow"}
            </h2>
            <Link
              href="/portofolio"
              className="inline-flex h-11 items-center justify-center rounded border border-sh-border-strong bg-sh-white px-5 text-sm font-semibold text-sh-ink transition-colors hover:border-sh-purple"
            >
              {lang === "id" ? "Lihat Semua Portofolio" : "View All Portfolio"}
            </Link>
          </div>

          {/* Lead Case Study */}
          <Reveal className="mt-10">
            <div className="grid items-center gap-8 rounded-lg border border-sh-border bg-sh-white p-7 transition-all duration-200 hover:border-sh-purple/60 hover:shadow-sm lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="font-mono text-xs font-bold text-sh-purple">
                {leadCase.categoryLabel[lang].toUpperCase()} · {leadCase.client}
              </div>
              <h3 className="text-2xl font-bold leading-snug tracking-tight text-sh-ink">
                {leadCase.title[lang]}
              </h3>
              <p className="text-sm leading-relaxed text-sh-muted sm:text-base">
                {leadCase.summary[lang]}
              </p>
              <div className="inline-block rounded bg-sh-lavender px-3 py-1.5 font-mono text-xs font-bold text-sh-emerald">
                {leadCase.metric[lang]}
              </div>
              <div>
                <Link
                  href={`/portofolio/${leadCase.slug}`}
                  className="text-sm font-semibold text-sh-orange hover:underline"
                >
                  {lang === "id" ? "Baca Studi Kasus →" : "Read Case Study →"}
                </Link>
              </div>
            </div>

            {/* Browser Wireframe Mockup */}
            <div className="rounded-lg bg-sh-dark p-4 text-sh-white lg:col-span-6">
              <div className="flex items-center justify-between border-b border-sh-dark-border pb-2.5 font-mono text-[11px]">
                <span className="text-sh-light-muted">kopinusa.co.id / en</span>
                <span className="font-bold text-sh-emerald-light">
                  LCP 1.1s · 99/100
                </span>
              </div>
              <div className="mt-3 rounded bg-sh-dark-elevated p-4">
                <div className="text-sm font-bold text-sh-white">
                  Specialty Indonesian Coffee Export
                </div>
                <div className="mt-1 text-xs text-sh-light-muted">
                  Interactive B2B Quote & Bilingual Catalog
                </div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2.5">
                {[
                  ["Arabica Gayo", "MOQ 50kg"],
                  ["Robusta Lampung", "FOB Ready"],
                  ["Custom Roast", "OEM Pack"],
                ].map(([prod, tag]) => (
                  <div
                    key={prod}
                    className="rounded bg-sh-dark-subtle p-2.5 text-xs"
                  >
                    <div className="font-semibold text-sh-white">{prod}</div>
                    <div className="mt-1 font-mono text-[10px] text-sh-purple-light">
                      {tag}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </Reveal>

          {/* 2 Secondary Case Studies */}
          <Reveal delayMs={80} className="mt-6 grid gap-6 md:grid-cols-2">
            {secondaryCases.map((item) => (
              <div
                key={item.slug}
                className="flex flex-col justify-between gap-4 rounded-lg border border-sh-border bg-sh-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-sh-purple/60 hover:shadow-sm"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-sh-dark px-4 py-3 font-mono text-xs">
                    <span className="text-sh-light-muted">
                      {item.diagramLabel}
                    </span>
                    <span className="font-bold text-sh-emerald-light">
                      {item.metric[lang]}
                    </span>
                  </div>
                  <div className="font-mono text-xs font-bold text-sh-purple">
                    {item.categoryLabel[lang].toUpperCase()} · {item.client}
                  </div>
                  <h3 className="text-xl font-bold tracking-tight text-sh-ink">
                    {item.title[lang]}
                  </h3>
                  <p className="text-sm leading-relaxed text-sh-muted">
                    {item.summary[lang]}
                  </p>
                </div>
                <Link
                  href={`/portofolio/${item.slug}`}
                  className="text-sm font-semibold text-sh-orange hover:underline"
                >
                  {lang === "id" ? "Baca Studi Kasus →" : "Read Case Study →"}
                </Link>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Section 5: Editorial Customer Spotlight */}
      <section className="bg-sh-dark py-20 text-sh-white">
        <div className="mx-auto max-w-6xl space-y-8 px-6">
          <h2 className="text-3xl font-bold tracking-tight">
            {lang === "id"
              ? "Apa Kata Pemilik Bisnis & Tim Teknologi"
              : "What Business Owners & Tech Teams Say"}
          </h2>
          <blockquote className="rounded-lg border border-sh-dark-border bg-sh-dark-elevated p-8 sm:p-10">
            <p className="text-lg font-medium leading-relaxed text-sh-white sm:text-2xl">
              {testimonial
                ? `“${testimonial.quote[lang]}”`
                : lang === "id"
                  ? "“SobatHemat tidak cuma bikin website kami jauh lebih cepat, tapi juga mengajari tim kami mengelola konten & artikel sendiri lewat CMS. Biaya server turun drastis, dan inquiry klien B2B naik hampir 2x lipat.”"
                  : "“SobatHemat didn't just make our website dramatically faster—they enabled our team to manage pages and articles ourselves in the CMS. Server bills dropped sharply, and B2B inquiries nearly doubled.”"}
            </p>
            <footer className="mt-5 text-sm font-semibold text-sh-purple-light">
              {testimonial
                ? `${testimonial.name} — ${testimonial.position}`
                : "Rivan Saputra — Founder & CEO, Kopinusa Roastery"}
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Section 6: Latest Articles (1 Lead + 2 Compact) */}
      <section className="bg-sh-white py-24">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <h2 className="max-w-xl text-3xl font-bold leading-[1.15] tracking-tight text-sh-ink">
              {lang === "id"
                ? "Wawasan Website, Cloud Hemat & Media Sosial"
                : "Insights on Web Performance, Lean Cloud & Content"}
            </h2>
            <Link
              href="/artikel"
              className="inline-flex h-11 items-center justify-center rounded border border-sh-border-strong bg-sh-white px-5 text-sm font-semibold text-sh-ink transition-colors hover:border-sh-purple"
            >
              {lang === "id" ? "Lihat Semua Artikel" : "View All Articles"}
            </Link>
          </div>

          <Reveal className="mt-10 grid gap-6 lg:grid-cols-12">
            {leadArticle && (
              <article className="flex flex-col justify-between gap-4 rounded-lg border border-sh-border bg-sh-lavender p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-sh-purple/60 lg:col-span-6">
                <div className="space-y-3">
                  <div className="font-mono text-xs font-bold text-sh-purple">
                    {leadArticle.categoryLabel.toUpperCase()} ·{" "}
                    {leadArticle.dateLabel} · {leadArticle.readTimeLabel}
                  </div>
                  <h3 className="text-2xl font-bold leading-snug tracking-tight text-sh-ink">
                    {leadArticle.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-sh-muted sm:text-base">
                    {leadArticle.excerpt}
                  </p>
                </div>
                <Link
                  href={`/artikel/${leadArticle.slug}`}
                  className="text-sm font-semibold text-sh-orange hover:underline"
                >
                  {lang === "id" ? "Baca Artikel →" : "Read Article →"}
                </Link>
              </article>
            )}

            <div className="flex flex-col gap-4 lg:col-span-6">
              {compactArticles.map((art) => (
                <article
                  key={art.id}
                  className="flex flex-1 flex-col justify-between gap-3 rounded-lg border border-sh-border bg-sh-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-sh-purple/60"
                >
                  <div className="space-y-2">
                    <div className="font-mono text-xs font-bold text-sh-purple">
                      {art.categoryLabel.toUpperCase()} · {art.dateLabel}{" "}
                      · {art.readTimeLabel}
                    </div>
                    <h3 className="text-lg font-bold leading-snug text-sh-ink">
                      {art.title}
                    </h3>
                  </div>
                  <Link
                    href={`/artikel/${art.slug}`}
                    className="text-sm font-semibold text-sh-orange hover:underline"
                  >
                    {lang === "id" ? "Baca Selengkapnya →" : "Read More →"}
                  </Link>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 7: FAQ Accordion + Contact Form */}
      <FaqContactSection locale={lang} faqs={faqs} whatsappNumber={whatsapp} />

      {/* Section 8: Pre-Footer CTA */}
      <section className="border-t border-sh-purple/50 bg-sh-dark-elevated py-20 text-center text-sh-white">
        <div className="mx-auto max-w-3xl space-y-5 px-6">
          <h2 className="text-3xl font-bold leading-[1.15] tracking-tight sm:text-4xl">
            {lang === "id"
              ? "Siap Punya Website Cepat & Konten Sosmed yang Menghasilkan?"
              : "Ready for a Fast Website & Content That Converts?"}
          </h2>
          <p className="text-base text-sh-light-muted">
            {lang === "id"
              ? "Jadwalkan konsultasi gratis 30 menit bersama tim teknis & konten kami."
              : "Book a free 30-minute consultation with our engineering and content team."}
          </p>
          <div className="pt-2">
            <Link
              href="/#kontak"
              className="inline-flex h-12 items-center justify-center rounded bg-sh-white px-6 text-sm font-semibold text-sh-ink transition-colors hover:bg-sh-lavender"
            >
              {lang === "id"
                ? "Jadwalkan Konsultasi Gratis"
                : "Schedule Free Consultation"}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
