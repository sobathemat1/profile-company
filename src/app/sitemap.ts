import type { MetadataRoute } from "next";
import { getPublicArticles, getPublicPortfolios } from "@/lib/public-data";
import { buildLocalizedPath, getSiteUrl } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticPaths = ["/", "/about", "/portofolio", "/artikel"];
  const entries: MetadataRoute.Sitemap = [];

  for (const path of staticPaths) {
    const idUrl = `${siteUrl}${buildLocalizedPath("id", path)}`;
    const enUrl = `${siteUrl}${buildLocalizedPath("en", path)}`;
    const priority = path === "/" ? 1.0 : 0.8;

    entries.push(
      {
        url: idUrl,
        lastModified: now,
        changeFrequency: "weekly",
        priority,
        alternates: { languages: { id: idUrl, en: enUrl } },
      },
      {
        url: enUrl,
        lastModified: now,
        changeFrequency: "weekly",
        priority,
        alternates: { languages: { id: idUrl, en: enUrl } },
      }
    );
  }

  const [portfolios, idArticles, enArticles] = await Promise.all([
    getPublicPortfolios(),
    getPublicArticles("id"),
    getPublicArticles("en"),
  ]);

  for (const p of portfolios) {
    const idUrl = `${siteUrl}${buildLocalizedPath("id", `/portofolio/${p.slug}`)}`;
    const enUrl = `${siteUrl}${buildLocalizedPath("en", `/portofolio/${p.slug}`)}`;
    entries.push(
      {
        url: idUrl,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: { id: idUrl, en: enUrl } },
      },
      {
        url: enUrl,
        lastModified: now,
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: { languages: { id: idUrl, en: enUrl } },
      }
    );
  }

  for (const art of idArticles.articles) {
    const enMatch = enArticles.articles.find((e) => e.id === art.id);
    const idUrl = `${siteUrl}${buildLocalizedPath("id", `/artikel/${art.slug}`)}`;
    const enUrl = enMatch
      ? `${siteUrl}${buildLocalizedPath("en", `/artikel/${enMatch.slug}`)}`
      : undefined;

    entries.push({
      url: idUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
      alternates: enUrl ? { languages: { id: idUrl, en: enUrl } } : undefined,
    });
  }

  for (const art of enArticles.articles) {
    const idMatch = idArticles.articles.find((i) => i.id === art.id);
    const enUrl = `${siteUrl}${buildLocalizedPath("en", `/artikel/${art.slug}`)}`;
    const idUrl = idMatch
      ? `${siteUrl}${buildLocalizedPath("id", `/artikel/${idMatch.slug}`)}`
      : undefined;

    entries.push({
      url: enUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
      alternates: idUrl ? { languages: { id: idUrl, en: enUrl } } : undefined,
    });
  }

  return entries;
}
