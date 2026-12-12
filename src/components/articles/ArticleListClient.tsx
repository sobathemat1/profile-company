"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { ARTICLES, type ArticleItem } from "@/data/site-data";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

type CatFilter = "all" | ArticleItem["category"];

const CATEGORIES: { value: CatFilter; label: { id: string; en: string } }[] = [
  { value: "all", label: { id: "Semua", en: "All" } },
  { value: "web-dev", label: { id: "Web Dev", en: "Web Dev" } },
  { value: "cloud-infra", label: { id: "Cloud & Infra", en: "Cloud & Infra" } },
  { value: "social-media", label: { id: "Sosial Media", en: "Social Media" } },
];

export function ArticleListClient({ locale }: { locale: Locale }) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CatFilter>("all");

  const filtered = ARTICLES.filter((art) => {
    const matchCat = cat === "all" || art.category === cat;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      art.title[locale].toLowerCase().includes(q) ||
      art.excerpt[locale].toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <>
      <section className="bg-sh-dark py-20 text-sh-white">
        <div className="mx-auto max-w-6xl space-y-5 px-6">
          <h1 className="text-4xl font-bold leading-[1.12] tracking-tight sm:text-5xl">
            {locale === "id"
              ? "Artikel & Panduan Teknis"
              : "Articles & Technical Guides"}
          </h1>
          <p className="max-w-2xl text-base text-sh-light-muted sm:text-lg">
            {locale === "id"
              ? "Catatan praktis seputar pengembangan web Next.js, arsitektur cloud hemat biaya, dan strategi konten."
              : "Practical notes on Next.js web engineering, lean cloud architectures, and B2B content strategy."}
          </p>

          <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-sm">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-sh-light-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  locale === "id" ? "Cari artikel..." : "Search articles..."
                }
                aria-label={
                  locale === "id" ? "Cari artikel" : "Search articles"
                }
                className="h-11 w-full rounded border border-sh-dark-border bg-sh-dark-elevated pr-4 pl-10 text-sm text-sh-white placeholder:text-sh-light-muted focus:border-sh-purple focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => {
                const active = cat === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCat(c.value)}
                    className={`h-11 rounded px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-sh-white text-sh-ink"
                        : "border border-sh-dark-border bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                    }`}
                  >
                    {c.label[locale]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-sh-white py-20">
        <div className="mx-auto max-w-6xl space-y-4 px-6">
          {filtered.length === 0 ? (
            <div className="rounded-lg border border-sh-border bg-sh-pajamas p-8 text-center text-sm text-sh-muted">
              {locale === "id"
                ? "Tidak ada artikel yang cocok dengan kata kunci tersebut."
                : "No articles match your search criteria."}
            </div>
          ) : (
            filtered.map((art) => (
              <article
                key={art.slug.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-sh-border bg-sh-pajamas p-6 transition-colors hover:border-sh-purple md:flex-row md:items-center"
              >
                <div className="max-w-3xl space-y-2">
                  <div className="font-mono text-xs font-bold text-sh-purple">
                    {art.categoryLabel[locale]} · {art.date[locale]} ·{" "}
                    {art.readTime[locale]}
                  </div>
                  <h2 className="text-xl font-bold tracking-tight text-sh-ink">
                    <Link
                      href={`/artikel/${art.slug[locale]}`}
                      className="hover:text-sh-purple"
                    >
                      {art.title[locale]}
                    </Link>
                  </h2>
                  <p className="text-sm leading-relaxed text-sh-muted">
                    {art.excerpt[locale]}
                  </p>
                </div>

                <Link
                  href={`/artikel/${art.slug[locale]}`}
                  className="shrink-0 text-sm font-semibold text-sh-orange hover:underline"
                >
                  {locale === "id" ? "Baca →" : "Read →"}
                </Link>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
