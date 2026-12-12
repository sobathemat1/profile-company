import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL || "https://sobathemat.vercel.app"
  ).replace(/\/$/, "");
}

export function buildLocalizedPath(locale: Locale, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (locale === "id") return normalized;
  return normalized === "/" ? "/en" : `/en${normalized}`;
}

export function buildAlternates(
  locale: Locale,
  idPath: string,
  enPath = idPath
): Metadata["alternates"] {
  const siteUrl = getSiteUrl();
  const idUrl = `${siteUrl}${buildLocalizedPath("id", idPath)}`;
  const enUrl = `${siteUrl}${buildLocalizedPath("en", enPath)}`;

  return {
    canonical: locale === "id" ? idUrl : enUrl,
    languages: {
      id: idUrl,
      en: enUrl,
      "x-default": idUrl,
    },
  };
}
