import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ARTICLES } from "@/data/site-data";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { ShareButtons } from "@/components/articles/ShareButtons";

export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const art of ARTICLES) {
    params.push({ locale: "id", slug: art.slug.id });
    params.push({ locale: "en", slug: art.slug.en });
  }
  return params;
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const lang = locale as Locale;

  const article = ARTICLES.find(
    (a) => a.slug.id === slug || a.slug.en === slug
  );
  if (!article) notFound();

  return (
    <main className="bg-sh-white py-16">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-12">
        {/* Main Article Column */}
        <article className="space-y-6 lg:col-span-8">
          <Link
            href="/artikel"
            className="inline-block font-mono text-xs text-sh-purple hover:underline"
          >
            ← {lang === "id" ? "Kembali ke Artikel" : "Back to Articles"}
          </Link>

          <div className="font-mono text-xs font-bold text-sh-purple">
            {article.categoryLabel[lang].toUpperCase()} · {article.date[lang]} ·{" "}
            {article.readTime[lang]}
          </div>

          <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-sh-ink sm:text-4xl">
            {article.title[lang]}
          </h1>

          <p className="text-sm font-medium text-sh-muted">
            {lang === "id" ? "Ditulis oleh" : "Written by"}{" "}
            <span className="text-sh-ink">{article.author.name}</span> ·{" "}
            {article.author.role}
          </p>

          <div className="space-y-8 border-y border-sh-border py-8">
            {article.sections.map((sec) => (
              <section key={sec.heading.id} className="space-y-3">
                <h2 className="text-xl font-bold tracking-tight text-sh-ink sm:text-2xl">
                  {sec.heading[lang]}
                </h2>
                <p className="text-base leading-relaxed text-sh-ink">
                  {sec.body[lang]}
                </p>
                {sec.code && (
                  <pre className="overflow-x-auto rounded-md bg-sh-dark p-4 font-mono text-xs text-sh-purple-light">
                    <code>{sec.code}</code>
                  </pre>
                )}
              </section>
            ))}
          </div>

          {/* Comments Preview */}
          <section className="space-y-4 pt-2">
            <h2 className="text-xl font-bold tracking-tight text-sh-ink">
              {lang === "id" ? "Komentar Pembaca (2)" : "Reader Comments (2)"}
            </h2>

            <div className="rounded-md border border-sh-border bg-sh-pajamas p-5">
              <div className="text-sm font-semibold text-sh-ink">
                Budi Santoso ·{" "}
                <span className="font-normal text-sh-muted">11 Des 2026</span>
              </div>
              <p className="mt-1.5 text-sm text-sh-muted">
                {lang === "id"
                  ? "Apakah ISR di Vercel Hobby aman untuk trafik 10.000 pengunjung/bulan?"
                  : "Is ISR on Vercel Hobby reliable for 10,000 monthly visitors?"}
              </p>
            </div>

            <div className="rounded-md border border-sh-purple bg-sh-lavender p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-sh-ink">
                  Angger Pratama
                </span>
                <span className="rounded bg-sh-purple px-2 py-0.5 font-mono text-[10px] font-bold text-sh-white">
                  TIM SOBATHEMAT
                </span>
              </div>
              <p className="mt-1.5 text-sm text-sh-ink">
                {lang === "id"
                  ? "Sangat aman, Pak Budi. Halaman publik di-cache di CDN sehingga kuota fungsi serverless hampir tidak terpakai."
                  : "Yes—public pages are cached at the CDN edge, keeping serverless invocation usage minimal."}
              </p>
            </div>
          </section>
        </article>

        {/* Right Sidebar: TOC + Share */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-6 rounded-lg border border-sh-border bg-sh-pajamas p-6">
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-sh-ink">
                {lang === "id" ? "Daftar Isi" : "Table of Contents"}
              </h2>
              <ul className="space-y-2 text-sm text-sh-muted">
                {article.toc[lang].map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-3 border-t border-sh-border pt-5">
              <h2 className="text-sm font-bold text-sh-ink">
                {lang === "id" ? "Bagikan Artikel" : "Share Article"}
              </h2>
              <ShareButtons title={article.title[lang]} locale={lang} />
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
