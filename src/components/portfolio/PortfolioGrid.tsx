"use client";

import { useState } from "react";
import { PORTFOLIOS, type PortfolioItem } from "@/data/site-data";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type FilterValue = "all" | PortfolioItem["category"];

const FILTERS: { value: FilterValue; label: { id: string; en: string } }[] = [
  { value: "all", label: { id: "Semua Proyek", en: "All Projects" } },
  { value: "website", label: { id: "Pembuatan Website", en: "Web Development" } },
  { value: "consulting", label: { id: "Konsultasi IT", en: "IT Consulting" } },
  { value: "social_media", label: { id: "Manajemen Sosmed", en: "Social Media" } },
];

export function PortfolioGrid({
  locale,
  portfolios = PORTFOLIOS,
}: {
  locale: Locale;
  portfolios?: PortfolioItem[];
}) {
  const [filter, setFilter] = useState<FilterValue>("all");

  const visible =
    filter === "all"
      ? portfolios
      : portfolios.filter((p) => p.category === filter);

  return (
    <>
      <section className="bg-sh-dark py-20 text-sh-white">
        <div className="mx-auto max-w-6xl space-y-5 px-6">
          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
            {locale === "id"
              ? "Studi Kasus & Hasil Terukur"
              : "Case Studies & Measured Outcomes"}
          </h1>
          <p className="max-w-2xl text-base text-sh-light-muted sm:text-lg">
            {locale === "id"
              ? "Dokumentasi proyek website, audit arsitektur cloud, dan kampanye konten yang telah kami kerjakan."
              : "Selected websites, serverless cloud audits, and organic content campaigns we have shipped."}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-3">
            {FILTERS.map((f) => {
              const active = filter === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => setFilter(f.value)}
                  className={`h-10 rounded px-4 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-sh-white text-sh-ink"
                      : "border border-sh-dark-border bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                  }`}
                >
                  {f.label[locale]}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-sh-lavender py-20">
        <div className="mx-auto max-w-6xl space-y-5 px-6">
          {visible.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col justify-between gap-6 rounded-lg border border-sh-border bg-sh-white p-7 md:flex-row md:items-center"
            >
              <div className="max-w-2xl space-y-2.5">
                <div className="font-mono text-xs font-bold text-sh-purple">
                  {item.categoryLabel[locale]} · {item.client}
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-sh-ink">
                  {item.title[locale]}
                </h2>
                <p className="text-sm leading-relaxed text-sh-muted sm:text-base">
                  {item.summary[locale]}
                </p>
              </div>

              <div className="flex shrink-0 flex-col justify-between gap-2 rounded-md border border-sh-border bg-sh-pajamas p-5 md:min-w-[230px]">
                <div className="text-xs font-medium text-sh-muted">
                  {locale === "id" ? "Dampak Utama" : "Key Outcome"}
                </div>
                <div className="font-mono text-base font-bold text-sh-emerald">
                  {item.metric[locale]}
                </div>
                <Link
                  href={`/portofolio/${item.slug}`}
                  className="pt-1 text-sm font-semibold text-sh-orange hover:underline"
                >
                  {locale === "id" ? "Baca Studi Kasus →" : "Read Case Study →"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
