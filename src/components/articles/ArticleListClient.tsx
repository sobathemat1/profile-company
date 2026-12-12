"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PublicArticle } from "@/lib/public-data";

export function ArticleListClient({
  locale,
  articles,
  categories,
  tags,
}: {
  locale: Locale;
  articles: PublicArticle[];
  categories: { slug: string; label: string }[];
  tags: { slug: string; label: string }[];
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<string>("all");
  const [activeTag, setActiveTag] = useState<string>("all");
  const [ftsIds, setFtsIds] = useState<string[] | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (!q) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/articles/search?q=${encodeURIComponent(q)}&locale=${locale}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const json = (await res.json()) as { articleIds: string[] | null };
          setFtsIds(json.articleIds);
        }
      } catch {
        // Fallback to client substring matching
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, locale]);

  const filtered = articles.filter((art) => {
    const matchCat = cat === "all" || art.categorySlug === cat;
    const matchTag =
      activeTag === "all" || art.tags.some((t) => t.slug === activeTag);
    const q = query.trim().toLowerCase();
    const matchSubstring =
      !q ||
      art.title.toLowerCase().includes(q) ||
      art.excerpt.toLowerCase().includes(q);
    const matchQuery =
      !q ||
      (ftsIds !== null ? ftsIds.includes(art.id) || matchSubstring : matchSubstring);
    return matchCat && matchTag && matchQuery;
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
                onChange={(e) => {
                  const val = e.target.value;
                  setQuery(val);
                  if (!val.trim()) setFtsIds(null);
                }}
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
              <button
                type="button"
                onClick={() => setCat("all")}
                className={`h-11 rounded px-4 text-sm font-semibold transition-colors ${
                  cat === "all"
                    ? "bg-sh-white text-sh-ink"
                    : "border border-sh-dark-border bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                }`}
              >
                {locale === "id" ? "Semua" : "All"}
              </button>
              {categories.map((c) => {
                const active = cat === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCat(c.slug)}
                    className={`h-11 rounded px-4 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-sh-white text-sh-ink"
                        : "border border-sh-dark-border bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                    }`}
                  >
                    {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-[11px] uppercase tracking-wider text-sh-light-muted">
                Tag:
              </span>
              <button
                type="button"
                onClick={() => setActiveTag("all")}
                className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                  activeTag === "all"
                    ? "bg-sh-purple text-sh-white"
                    : "bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                }`}
              >
                {locale === "id" ? "Semua" : "All"}
              </button>
              {tags.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  onClick={() => setActiveTag(t.slug)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition-colors ${
                    activeTag === t.slug
                      ? "bg-sh-purple text-sh-white"
                      : "bg-sh-dark-elevated text-sh-light-muted hover:text-sh-white"
                  }`}
                >
                  #{t.label}
                </button>
              ))}
            </div>
          )}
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
                key={art.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-sh-border bg-sh-pajamas p-6 transition-colors hover:border-sh-purple md:flex-row md:items-center"
              >
                <div className="flex flex-col sm:flex-row gap-4 max-w-3xl">
                  {art.thumbnailUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={art.thumbnailUrl}
                      alt={art.title}
                      className="h-24 w-36 rounded object-cover border border-sh-border shrink-0"
                    />
                  )}
                  <div className="space-y-2">
                    <div className="font-mono text-xs font-bold text-sh-purple">
                      {art.categoryLabel.toUpperCase()} · {art.dateLabel} ·{" "}
                      {art.readTimeLabel}
                    </div>
                    <h2 className="text-xl font-bold tracking-tight text-sh-ink">
                      <Link
                        href={`/artikel/${art.slug}`}
                        className="hover:text-sh-purple"
                      >
                        {art.title}
                      </Link>
                    </h2>
                    <p className="text-sm leading-relaxed text-sh-muted">
                      {art.excerpt}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/artikel/${art.slug}`}
                  className="shrink-0 text-sm font-semibold text-sh-orange hover:underline"
                >
                  {locale === "id" ? "Baca Artikel →" : "Read Article →"}
                </Link>
              </article>
            ))
          )}
        </div>
      </section>
    </>
  );
}
