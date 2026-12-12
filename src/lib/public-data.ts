import { createClient } from "@supabase/supabase-js";
import {
  FAQS,
  PORTFOLIOS,
  SERVICES,
  STATS,
  TEAM_MEMBERS,
  WHATSAPP_NUMBER,
  type LocalizedText,
  type PortfolioItem,
  type ServiceItem,
} from "@/data/site-data";

function getAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project-id")) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function pickPair(
  val: unknown,
  fallback: LocalizedText
): LocalizedText {
  if (val && typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const id = typeof obj.id === "string" && obj.id ? obj.id : fallback.id;
    const en = typeof obj.en === "string" && obj.en ? obj.en : id;
    return { id, en };
  }
  return fallback;
}

const CATEGORY_LABELS: Record<PortfolioItem["category"], LocalizedText> = {
  website: { id: "Pembuatan Website", en: "Web Development" },
  consulting: { id: "Konsultasi IT", en: "IT Consulting" },
  social_media: { id: "Manajemen Sosmed", en: "Social Media" },
};

export async function getPublicPortfolios(): Promise<PortfolioItem[]> {
  const supabase = getAnonClient();
  if (!supabase) return PORTFOLIOS;

  const { data, error } = await supabase
    .from("portfolios")
    .select("*, portfolio_images(image_url, sort_order)")
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return PORTFOLIOS;
  }

  return data.map((row) => {
    const cat = (row.service_category ?? "website") as PortfolioItem["category"];
    const fallback = PORTFOLIOS.find((p) => p.slug === row.slug) ?? PORTFOLIOS[0];
    const content = (row.content ?? {}) as {
      challenge?: LocalizedText;
      solution?: LocalizedText;
      results?: { id?: string[]; en?: string[] };
    };

    return {
      slug: row.slug,
      client: row.client_name,
      category: cat,
      categoryLabel: CATEGORY_LABELS[cat],
      title: pickPair(row.title, fallback.title),
      summary: pickPair(row.summary, fallback.summary),
      metric: pickPair(row.outcome, fallback.metric),
      diagramLabel: fallback.diagramLabel,
      featured: Boolean(row.is_featured),
      challenge: pickPair(content.challenge, fallback.challenge),
      solution: pickPair(content.solution, fallback.solution),
      results: {
        id:
          Array.isArray(content.results?.id) && content.results.id.length > 0
            ? content.results.id
            : fallback.results.id,
        en:
          Array.isArray(content.results?.en) && content.results.en.length > 0
            ? content.results.en
            : fallback.results.en,
      },
      liveUrl: row.live_url ?? undefined,
    };
  });
}

export async function getPublicPortfolioBySlug(
  slug: string
): Promise<PortfolioItem | null> {
  const all = await getPublicPortfolios();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getPublicHomeData() {
  const supabase = getAnonClient();
  const defaultHero = {
    headline: {
      id: "Bangun Web & Konten Digital Lebih Cepat, Biaya Tetap Terkendali.",
      en: "Build Faster Websites & Digital Content Without Bloated Costs.",
    },
    subheadline: {
      id: "Kami membantu UMKM dan startup membangun website berkecepatan tinggi, arsitektur cloud hemat biaya, serta mesin konten media sosial yang terukur.",
      en: "We help SMBs and startups ship high-speed websites, lean cloud architectures, and measurable social media content engines.",
    },
    cta_primary: {
      id: "Mulai Konsultasi Gratis →",
      en: "Start Free Consultation →",
    },
    cta_primary_url: "/#kontak",
    cta_secondary: {
      id: "Lihat Studi Kasus",
      en: "View Case Studies",
    },
    cta_secondary_url: "/portofolio",
  };

  if (!supabase) {
    return {
      hero: defaultHero,
      whatsapp: WHATSAPP_NUMBER,
      services: SERVICES,
      stats: STATS,
      portfolios: PORTFOLIOS,
      testimonial: null as null | {
        name: string;
        position: string;
        quote: LocalizedText;
      },
      faqs: FAQS,
      clientLogos: [] as { id: string; name: string; logo_url: string }[],
    };
  }

  const [
    settingsRes,
    servicesRes,
    statsRes,
    testimonialsRes,
    faqsRes,
    logosRes,
    portfolios,
  ] = await Promise.all([
    supabase.from("site_settings").select("key, value").in("key", ["hero", "contact"]),
    supabase.from("services").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("stats").select("*").order("sort_order"),
    supabase.from("testimonials").select("*").eq("is_visible", true).order("sort_order").limit(1),
    supabase.from("faqs").select("*").eq("is_visible", true).order("sort_order"),
    supabase.from("client_logos").select("id, name, logo_url").order("sort_order"),
    getPublicPortfolios(),
  ]);

  const settingsMap = new Map(
    (settingsRes.data ?? []).map((r) => [r.key, r.value as Record<string, unknown>])
  );
  const heroRaw = settingsMap.get("hero");
  const contactRaw = settingsMap.get("contact");

  const hero = {
    headline: pickPair(heroRaw?.headline, defaultHero.headline),
    subheadline: pickPair(heroRaw?.subheadline, defaultHero.subheadline),
    cta_primary: pickPair(heroRaw?.cta_primary, defaultHero.cta_primary),
    cta_primary_url:
      typeof heroRaw?.cta_primary_url === "string" && heroRaw.cta_primary_url
        ? heroRaw.cta_primary_url
        : defaultHero.cta_primary_url,
    cta_secondary: pickPair(heroRaw?.cta_secondary, defaultHero.cta_secondary),
    cta_secondary_url:
      typeof heroRaw?.cta_secondary_url === "string" && heroRaw.cta_secondary_url
        ? heroRaw.cta_secondary_url
        : defaultHero.cta_secondary_url,
  };

  const whatsapp =
    typeof contactRaw?.whatsapp === "string" && contactRaw.whatsapp
      ? contactRaw.whatsapp
      : WHATSAPP_NUMBER;

  const services: ServiceItem[] =
    servicesRes.data && servicesRes.data.length > 0
      ? servicesRes.data.map((row, idx) => {
          const fb = SERVICES[idx] ?? SERVICES[0];
          const deliv = (row.deliverables ?? {}) as { id?: string[]; en?: string[] };
          return {
            ...fb,
            id: row.id,
            number: String(idx + 1).padStart(2, "0"),
            title: pickPair(row.title, fb.title),
            shortDesc: pickPair(row.description, fb.shortDesc),
            fullDesc: pickPair(row.description, fb.fullDesc),
            deliverables: {
              id: Array.isArray(deliv.id) && deliv.id.length > 0 ? deliv.id : fb.deliverables.id,
              en: Array.isArray(deliv.en) && deliv.en.length > 0 ? deliv.en : fb.deliverables.en,
            },
          };
        })
      : SERVICES;

  const stats =
    statsRes.data && statsRes.data.length > 0
      ? statsRes.data.map((row, idx) => {
          const fb = STATS[idx] ?? STATS[0];
          return {
            metric: row.metric,
            label: pickPair(row.tag, fb.label),
            caption: pickPair(row.caption, fb.caption),
          };
        })
      : STATS;

  const faqs =
    faqsRes.data && faqsRes.data.length > 0
      ? faqsRes.data.map((row, idx) => {
          const fb = FAQS[idx] ?? FAQS[0];
          return {
            question: pickPair(row.question, fb.question),
            answer: pickPair(row.answer, fb.answer),
          };
        })
      : FAQS;

  const firstTesti = testimonialsRes.data?.[0];
  const testimonial = firstTesti
    ? {
        name: firstTesti.name as string,
        position: firstTesti.position as string,
        quote: pickPair(firstTesti.quote, { id: "", en: "" }),
      }
    : null;

  return {
    hero,
    whatsapp,
    services,
    stats,
    portfolios,
    testimonial,
    faqs,
    clientLogos: (logosRes.data ?? []) as { id: string; name: string; logo_url: string }[],
  };
}

export async function getPublicAboutData() {
  const supabase = getAnonClient();
  const defaultAbout = {
    story: {
      id: "Sejak 2023, kami menggabungkan arsitektur web modern (Next.js + Supabase) dengan workflow konten media sosial yang terstruktur. Hasilnya: klien mendapatkan sistem yang cepat, aman, mudah dikelola lewat CMS sendiri, tanpa biaya infrastruktur berlebih.",
      en: "Since 2023, we have paired modern web architecture (Next.js + Supabase) with structured social media workflows so clients get fast, secure, self-managed systems without unnecessary cloud overhead.",
    },
    vision: {
      id: "Menjadi mitra digital paling efisien bagi bisnis bertumbuh di Indonesia.",
      en: "To be the most cost-efficient digital engineering partner for growing businesses.",
    },
    mission: {
      id: "Membangun fondasi web & konten yang mandiri dikelola pemilik bisnis dalam hitungan menit.",
      en: "To ship web and content foundations that business owners can manage independently in minutes.",
    },
  };

  if (!supabase) {
    return {
      about: defaultAbout,
      team: TEAM_MEMBERS.map((m) => ({ ...m, photoUrl: null as string | null })),
    };
  }

  const [aboutRes, teamRes] = await Promise.all([
    supabase.from("site_settings").select("value").eq("key", "about").maybeSingle(),
    supabase.from("team_members").select("*").order("sort_order"),
  ]);

  const rawAbout = (aboutRes.data?.value ?? {}) as Record<string, unknown>;
  const about = {
    story: pickPair(rawAbout.story, defaultAbout.story),
    vision: pickPair(rawAbout.vision, defaultAbout.vision),
    mission: pickPair(rawAbout.mission, defaultAbout.mission),
  };

  const team =
    teamRes.data && teamRes.data.length > 0
      ? teamRes.data.map((row, idx) => {
          const fb = TEAM_MEMBERS[idx] ?? TEAM_MEMBERS[0];
          const initials = String(row.name ?? "SH")
            .split(/\s+/)
            .slice(0, 2)
            .map((w: string) => w[0]?.toUpperCase() ?? "")
            .join("");
          return {
            name: row.name as string,
            role: pickPair(row.role, fb.role),
            bio: pickPair(row.bio, fb.bio),
            initials: initials || "SH",
            photoUrl: (row.photo_url as string | null) ?? null,
          };
        })
      : TEAM_MEMBERS.map((m) => ({ ...m, photoUrl: null as string | null }));

  return { about, team };
}

import { ARTICLES, type ArticleItem } from "@/data/site-data";
import {
  estimateReadMinutes,
  extractTocFromTiptap,
  type TiptapNode,
} from "@/lib/tiptap-renderer";

export type PublicArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  thumbnailUrl: string | null;
  dateLabel: string;
  readTimeLabel: string;
  categorySlug: string;
  categoryLabel: string;
  tags: { slug: string; name: string }[];
  authorName: string;
  authorRole: string;
  content: TiptapNode | null;
  fallbackSections?: ArticleItem["sections"];
  toc: string[];
  metaTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
};

function formatArticleDate(iso: string | null, locale: "id" | "en"): string {
  if (!iso) return locale === "id" ? "Terbaru" : "Latest";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale === "id" ? "id-ID" : "en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function mapFallbackArticle(art: ArticleItem, locale: "id" | "en"): PublicArticle {
  return {
    id: art.slug[locale],
    slug: art.slug[locale],
    title: art.title[locale],
    excerpt: art.excerpt[locale],
    thumbnailUrl: null,
    dateLabel: art.date[locale],
    readTimeLabel: art.readTime[locale],
    categorySlug: art.category,
    categoryLabel: art.categoryLabel[locale],
    tags: [],
    authorName: art.author.name,
    authorRole: art.author.role,
    content: null,
    fallbackSections: art.sections,
    toc: art.toc[locale],
    metaTitle: art.title[locale],
    metaDescription: art.excerpt[locale],
    ogImageUrl: null,
  };
}

export async function getPublicArticles(locale: "id" | "en"): Promise<{
  articles: PublicArticle[];
  categories: { slug: string; label: string }[];
  tags: { slug: string; label: string }[];
}> {
  const supabase = getAnonClient();
  const fallbackList = ARTICLES.map((a) => mapFallbackArticle(a, locale));
  const fallbackCats = [
    { slug: "web-dev", label: "Web Dev" },
    { slug: "cloud-infra", label: "Cloud & Infra" },
    {
      slug: "social-media",
      label: locale === "id" ? "Sosial Media" : "Social Media",
    },
  ];

  if (!supabase) {
    return { articles: fallbackList, categories: fallbackCats, tags: [] };
  }

  const nowIso = new Date().toISOString();
  const [articlesRes, catsRes, tagsRes] = await Promise.all([
    supabase
      .from("articles")
      .select(
        "id, thumbnail_url, published_at, category_id, profiles(full_name, role), categories(name, slug), article_translations(*), article_tags(tags(name, slug))"
      )
      .eq("status", "published")
      .or(`published_at.is.null,published_at.lte.${nowIso}`)
      .order("published_at", { ascending: false }),
    supabase.from("categories").select("name, slug"),
    supabase.from("tags").select("name, slug"),
  ]);

  if (articlesRes.error || !articlesRes.data) {
    return { articles: fallbackList, categories: fallbackCats, tags: [] };
  }

  const mapped: PublicArticle[] = [];
  for (const row of articlesRes.data) {
    const translations = (row.article_translations ?? []) as {
      locale: "id" | "en";
      title: string;
      slug: string;
      excerpt: string;
      content: TiptapNode;
      meta_title: string | null;
      meta_description: string | null;
      og_image_url: string | null;
    }[];

    const tr =
      translations.find((t) => t.locale === locale) ??
      (locale === "en" ? translations.find((t) => t.locale === "id") : undefined);

    if (!tr) continue;

    const catObj = row.categories as unknown as {
      name?: LocalizedText;
      slug?: LocalizedText;
    } | null;
    const authorObj = row.profiles as unknown as {
      full_name?: string;
      role?: string;
    } | null;
    const tagList = ((row.article_tags ?? []) as unknown as {
      tags?: { name?: LocalizedText; slug?: LocalizedText } | null;
    }[])
      .map((at) => at.tags)
      .filter((t): t is { name?: LocalizedText; slug?: LocalizedText } => Boolean(t))
      .map((t) => ({
        slug: t.slug?.[locale] ?? t.slug?.id ?? "",
        name: t.name?.[locale] ?? t.name?.id ?? "",
      }))
      .filter((t) => Boolean(t.slug && t.name));

    const mins = estimateReadMinutes(tr.content);
    mapped.push({
      id: row.id,
      slug: tr.slug,
      title: tr.title,
      excerpt: tr.excerpt,
      thumbnailUrl: row.thumbnail_url,
      dateLabel: formatArticleDate(row.published_at, locale),
      readTimeLabel:
        locale === "id" ? `${mins} menit baca` : `${mins} min read`,
      categorySlug: catObj?.slug?.[locale] ?? catObj?.slug?.id ?? "umum",
      categoryLabel: catObj?.name?.[locale] ?? catObj?.name?.id ?? "Artikel",
      tags: tagList,
      authorName: authorObj?.full_name ?? "Tim SobatHemat",
      authorRole:
        authorObj?.role === "admin" ? "Editorial Lead" : "Content Strategist",
      content: tr.content,
      toc: extractTocFromTiptap(tr.content),
      metaTitle: tr.meta_title,
      metaDescription: tr.meta_description,
      ogImageUrl: tr.og_image_url ?? row.thumbnail_url,
    });
  }

  const categories =
    catsRes.data && catsRes.data.length > 0
      ? catsRes.data.map((c) => {
          const name = c.name as LocalizedText;
          const slug = c.slug as LocalizedText;
          return {
            slug: slug[locale] ?? slug.id,
            label: name[locale] ?? name.id,
          };
        })
      : fallbackCats;

  const tags =
    tagsRes.data?.map((t) => {
      const name = t.name as LocalizedText;
      const slug = t.slug as LocalizedText;
      return {
        slug: slug[locale] ?? slug.id,
        label: name[locale] ?? name.id,
      };
    }) ?? [];

  return {
    articles: mapped.length > 0 ? mapped : fallbackList,
    categories,
    tags,
  };
}

export async function getPublicArticleBySlug(
  locale: "id" | "en",
  slug: string
): Promise<PublicArticle | null> {
  const { articles } = await getPublicArticles(locale);
  return articles.find((a) => a.slug === slug) ?? null;
}

export type PublicComment = {
  id: string;
  article_id: string;
  parent_id: string | null;
  name: string;
  body: string;
  is_staff_reply: boolean;
  created_at: string;
};

export async function getPublicComments(
  articleId: string
): Promise<PublicComment[]> {
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      articleId
    );
  if (!isUuid) return [];

  const supabase = getAnonClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("public_comments")
    .select("*")
    .eq("article_id", articleId)
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as PublicComment[];
}

export async function getRelatedArticles(
  locale: "id" | "en",
  current: PublicArticle
): Promise<PublicArticle[]> {
  const { articles } = await getPublicArticles(locale);
  const others = articles.filter((a) => a.id !== current.id);
  const currentTags = new Set(current.tags.map((t) => t.slug));

  const scored = others.map((art) => {
    let score = 0;
    if (art.categorySlug === current.categorySlug) score += 2;
    for (const t of art.tags) {
      if (currentTags.has(t.slug)) score += 1;
    }
    return { art, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 3).map((s) => s.art);
}
