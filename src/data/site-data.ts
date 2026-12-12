export type LocalizedText = {
  id: string;
  en: string;
};

export type ServiceItem = {
  id: string;
  number: string;
  title: LocalizedText;
  shortDesc: LocalizedText;
  fullDesc: LocalizedText;
  stackLabel: LocalizedText;
  timeline: LocalizedText;
  hostingCost: LocalizedText;
  wireframeTitle: string;
  wireframeBadge: string;
  ctaLabel: LocalizedText;
  deliverables: { id: string[]; en: string[] };
};

export type PortfolioItem = {
  slug: string;
  client: string;
  category: "website" | "consulting" | "social_media";
  categoryLabel: LocalizedText;
  title: LocalizedText;
  summary: LocalizedText;
  metric: LocalizedText;
  diagramLabel: string;
  featured: boolean;
  challenge: LocalizedText;
  solution: LocalizedText;
  results: { id: string[]; en: string[] };
  liveUrl?: string;
};

export type ArticleItem = {
  slug: { id: string; en: string };
  category: "web-dev" | "cloud-infra" | "social-media";
  categoryLabel: LocalizedText;
  date: LocalizedText;
  readTime: LocalizedText;
  author: { name: string; role: string };
  title: LocalizedText;
  excerpt: LocalizedText;
  toc: { id: string[]; en: string[] };
  sections: {
    heading: LocalizedText;
    body: LocalizedText;
    code?: string;
  }[];
};

export const WHATSAPP_NUMBER = "6281234567890";

export function getWhatsAppUrl(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const SERVICES: ServiceItem[] = [
  {
    id: "website",
    number: "01",
    title: {
      id: "Pembuatan Website & CMS",
      en: "Website & Bilingual CMS",
    },
    shortDesc: {
      id: "Company profile, landing page, & CMS bilingual yang mudah dikelola tanpa coding.",
      en: "Company profiles, landing pages, and bilingual CMS you can edit without touching code.",
    },
    fullDesc: {
      id: "Dibangun dengan Next.js App Router, Tailwind CSS, dan Supabase sehingga tim Anda bisa mengedit teks, portofolio, hingga artikel SEO dalam hitungan menit.",
      en: "Built on Next.js App Router, Tailwind CSS, and Supabase so your team can update pages, portfolios, and SEO articles in minutes.",
    },
    stackLabel: { id: "Next.js + Supabase", en: "Next.js + Supabase" },
    timeline: { id: "2–4 Minggu", en: "2–4 Weeks" },
    hostingCost: { id: "Rp0 (Free-Tier Ready)", en: "$0 (Free-Tier Ready)" },
    wireframeTitle: "CMS / Editor Artikel Bilingual",
    wireframeBadge: "ID · EN  |  LCP 1.2s",
    ctaLabel: { id: "Pelajari Layanan Website", en: "Explore Web Services" },
    deliverables: {
      id: [
        "Desain responsif mobile-first (Lighthouse >= 90)",
        "Dashboard CMS Admin & Editor (bilingual ID & EN)",
        "Setup SEO teknis, sitemap, dan formulir kontak anti-spam",
      ],
      en: [
        "Mobile-first responsive design (Lighthouse >= 90)",
        "Admin & Editor CMS dashboard (bilingual ID & EN)",
        "Technical SEO, sitemap, and Turnstile anti-spam forms",
      ],
    },
  },
  {
    id: "consulting",
    number: "02",
    title: {
      id: "Konsultasi IT & Cloud Hemat",
      en: "IT Consulting & Lean Cloud",
    },
    shortDesc: {
      id: "Audit performa, migrasi arsitektur serverless, dan optimasi biaya infrastruktur.",
      en: "Performance audits, serverless migrations, and cloud cost optimization.",
    },
    fullDesc: {
      id: "Kami membedah bottleneck aplikasi dan tagihan cloud Anda, lalu merancang migrasi ke arsitektur modern yang lebih cepat dan memangkas biaya server bulanan hingga 65%.",
      en: "We audit application bottlenecks and monthly cloud bills, then guide migrations to modern serverless stacks that cut infrastructure spend by up to 65%.",
    },
    stackLabel: { id: "Postgres + Edge CDN", en: "Postgres + Edge CDN" },
    timeline: { id: "1–2 Minggu", en: "1–2 Weeks" },
    hostingCost: { id: "Hemat hingga 65%", en: "Save up to 65%" },
    wireframeTitle: "AUDIT / Serverless Cost & Latency",
    wireframeBadge: "ZERO DOWNTIME",
    ctaLabel: { id: "Diskusi Audit IT", en: "Book an IT Audit" },
    deliverables: {
      id: [
        "Audit Core Web Vitals, query database, & keamanan RLS",
        "Blueprint migrasi arsitektur hemat biaya",
        "Pendampingan implementasi bersama tim internal Anda",
      ],
      en: [
        "Core Web Vitals, Postgres query, and RLS security audit",
        "Cost-optimized architecture migration blueprint",
        "Hands-on implementation pairing with your team",
      ],
    },
  },
  {
    id: "social",
    number: "03",
    title: {
      id: "Manajemen Konten Sosmed",
      en: "Social Media Content Management",
    },
    shortDesc: {
      id: "Riset topik, kalender editorial, produksi desain carousel/reels, & analitik.",
      en: "Topic research, editorial calendars, carousel/reels production, and analytics.",
    },
    fullDesc: {
      id: "Konten edukatif yang konsisten dan terhubung langsung ke funnel WhatsApp & website Anda. Tidak sekadar mengejar likes, tapi mendorong inquiry bisnis nyata.",
      en: "Consistent educational content wired directly into your website and WhatsApp inquiry funnel—focused on real leads, not vanity likes.",
    },
    stackLabel: { id: "24 Konten / Bulan", en: "24 Posts / Month" },
    timeline: { id: "Retainer Bulanan", en: "Monthly Retainer" },
    hostingCost: { id: "Laporan Terukur", en: "Monthly Reporting" },
    wireframeTitle: "CONTENT / 90-Day Editorial Matrix",
    wireframeBadge: "IG · LINKEDIN · TIKTOK",
    ctaLabel: { id: "Lihat Paket Konten", en: "Explore Content Plans" },
    deliverables: {
      id: [
        "Kalender editorial & riset kata kunci bulanan",
        "Desain carousel, naskah reels, dan copywriting brand",
        "Laporan performa jangkauan organik & konversi WA",
      ],
      en: [
        "Monthly editorial calendar and topic research",
        "Carousel design, short-form scripts, and brand copy",
        "Monthly organic reach and WhatsApp conversion report",
      ],
    },
  },
];

export const STATS = [
  {
    metric: "54+",
    label: { id: "Proyek Rilis", en: "Projects Shipped" },
    caption: {
      id: "Website & audit sistem untuk UMKM dan startup",
      en: "Websites and technical audits for SMBs and startups",
    },
  },
  {
    metric: "98%",
    label: { id: "Klien Puas", en: "Client Satisfaction" },
    caption: {
      id: "Performa diukur dari kecepatan & konversi nyata",
      en: "Measured by real load speed and lead conversion",
    },
  },
  {
    metric: "<1.8s",
    label: { id: "Rata-rata LCP", en: "Average LCP" },
    caption: {
      id: "Optimasi Core Web Vitals & ISR siap SEO",
      en: "Core Web Vitals tuned with ISR for search engines",
    },
  },
  {
    metric: "65%",
    label: { id: "Efisiensi Cloud", en: "Cloud Savings" },
    caption: {
      id: "Penghematan biaya server dengan arsitektur modern",
      en: "Lower server bills through lean serverless design",
    },
  },
];

export const PORTFOLIOS: PortfolioItem[] = [
  {
    slug: "kopinusa-roastery-b2b",
    client: "KOPINUSA ROASTERY",
    category: "website",
    categoryLabel: { id: "Pembuatan Website", en: "Web Development" },
    title: {
      id: "Website Company Profile & Katalog B2B Bilingual",
      en: "Bilingual B2B Company Profile & Coffee Export Catalog",
    },
    summary: {
      id: "Migrasi dari web lambat ke Next.js ISR + CMS Admin. Skor Lighthouse naik dari 48 ke 99 dalam 3 minggu dan mempermudah buyer internasional meminta penawaran.",
      en: "Migrated a slow legacy site to Next.js ISR + custom CMS. Lighthouse jumped from 48 to 99 in 3 weeks, streamlining international B2B quote requests.",
    },
    metric: { id: "+185% Lead Masuk", en: "+185% Inbound Leads" },
    diagramLabel: "kopinusa.co.id / en · LCP 1.1s · 99/100",
    featured: true,
    challenge: {
      id: "Website lama berbasis builder berat memakan waktu muat >6 detik di seluler dan tidak memiliki versi bahasa Inggris untuk buyer ekspor.",
      en: "The legacy site took over 6 seconds to load on mobile and lacked an English catalog for international wholesale buyers.",
    },
    solution: {
      id: "Dibangun ulang menggunakan Next.js App Router dengan routing bilingual ID/EN, katalog produk dinamis dari Supabase, dan panel admin yang bisa dikelola tim sales sendiri.",
      en: "Rebuilt on Next.js App Router with native ID/EN routing, a Supabase-backed product catalog, and an admin CMS managed directly by the sales team.",
    },
    results: {
      id: [
        "Skor Lighthouse Performance naik dari 48 menjadi 99 di mobile",
        "Inquiry buyer B2B via form & WhatsApp meningkat 185% dalam 60 hari",
        "Biaya server bulanan turun dari Rp850rb menjadi Rp0 di free tier",
      ],
      en: [
        "Mobile Lighthouse Performance jumped from 48 to 99",
        "B2B quote inquiries grew 185% within 60 days",
        "Monthly hosting dropped to $0 on serverless free tier",
      ],
    },
    liveUrl: "https://sobathemat.vercel.app",
  },
  {
    slug: "logifast-serverless-audit",
    client: "LOGIFAST INDONESIA",
    category: "consulting",
    categoryLabel: { id: "Konsultasi IT", en: "IT Consulting" },
    title: {
      id: "Audit Cloud & Optimasi Arsitektur Serverless",
      en: "Cloud Audit & Serverless Architecture Optimization",
    },
    summary: {
      id: "Restrukturisasi database Postgres & migrasi beban kerja serverless tanpa downtime operasional.",
      en: "Postgres indexing overhaul and zero-downtime migration to edge serverless workloads.",
    },
    metric: { id: "Hemat Rp 42 Jt/thn", en: "Saved $2.8k/year" },
    diagramLabel: "Edge CDN → Next.js ISR → Supabase RLS",
    featured: true,
    challenge: {
      id: "Instance VM yang selalu menyala 24/7 membuat tagihan cloud membengkak meski trafik hanya ramai di jam kerja.",
      en: "Always-on virtual machines inflated cloud bills despite traffic peaking only during business hours.",
    },
    solution: {
      id: "Audit query lambat, penambahan indeks komposit Postgres, serta pemindahan endpoint statis dan caching ke edge.",
      en: "Audited slow SQL queries, added composite Postgres indexes, and moved static workloads to edge caching.",
    },
    results: {
      id: [
        "Penghematan biaya infrastruktur Rp 42 juta per tahun",
        "Waktu respons API p95 turun dari 1.4 detik menjadi 210ms",
        "Zero downtime selama proses cutover produksi",
      ],
      en: [
        "Reduced annual cloud spend by $2,800",
        "API p95 latency dropped from 1.4s to 210ms",
        "Zero downtime during production cutover",
      ],
    },
  },
  {
    slug: "kliniksehat-content-engine",
    client: "KLINIKSEHAT+",
    category: "social_media",
    categoryLabel: { id: "Manajemen Sosmed", en: "Social Media" },
    title: {
      id: "Strategi Konten Edukasi Reels & Carousel 90 Hari",
      en: "90-Day Educational Reels & Carousel Content Engine",
    },
    summary: {
      id: "Produksi 24 konten/bulan yang konsisten meningkatkan booking konsultasi via WhatsApp hingga 3x.",
      en: "24 structured educational posts per month that tripled direct WhatsApp consultation bookings.",
    },
    metric: { id: "+310% Organic Reach", en: "+310% Organic Reach" },
    diagramLabel: "24 Konten/bln · 3x Booking WA",
    featured: true,
    challenge: {
      id: "Akun Instagram klinik sebelumnya hanya berisi promo diskon tanpa edukasi pasien, sehingga jangkauan organik stagnan.",
      en: "The clinic's social feed only posted generic discounts, leading to flat organic reach and low trust.",
    },
    solution: {
      id: "Menyusun 3 pilar edukasi kesehatan mingguan, template visual bersih, serta CTA konsultasi WhatsApp yang terukur.",
      en: "Built a 3-pillar medical education calendar, clean visual templates, and trackable WhatsApp booking CTAs.",
    },
    results: {
      id: [
        "Jangkauan organik meningkat +310% dalam 90 hari",
        "Booking konsultasi pasien via WhatsApp naik 3x lipat",
        "Konsistensi publikasi 100% tepat jadwal setiap minggu",
      ],
      en: [
        "Organic reach increased +310% in 90 days",
        "Direct WhatsApp bookings tripled",
        "100% on-schedule publishing cadence every week",
      ],
    },
  },
];

export const ARTICLES: ArticleItem[] = [
  {
    slug: {
      id: "website-company-profile-cepat-seo-2027",
      en: "fast-seo-company-profile-website-2027",
    },
    category: "web-dev",
    categoryLabel: { id: "Web Dev", en: "Web Dev" },
    date: { id: "10 Des 2026", en: "Dec 10, 2026" },
    readTime: { id: "6 menit baca", en: "6 min read" },
    author: { name: "Angger Pratama", role: "Full-Stack Architect" },
    title: {
      id: "Tips Membuat Website Company Profile Cepat & Terindeks di Google (2027)",
      en: "How to Build a Fast, Search-Indexed Company Profile Website (2027)",
    },
    excerpt: {
      id: "Panduan praktis optimasi Core Web Vitals, struktur heading, serta penggunaan ISR agar halaman bisnis selalu cepat dan ramah mesin pencari.",
      en: "A practical guide to Core Web Vitals, semantic headings, and ISR so your business site loads fast and ranks cleanly.",
    },
    toc: {
      id: [
        "1. Mengapa Kecepatan Menentukan Konversi B2B",
        "2. Setup Next.js ISR + Supabase",
        "3. Checklist SEO & hreflang Bilingual",
      ],
      en: [
        "1. Why Speed Drives B2B Conversion",
        "2. Next.js ISR + Supabase Architecture",
        "3. Bilingual SEO & hreflang Checklist",
      ],
    },
    sections: [
      {
        heading: {
          id: "1. Mengapa Kecepatan Menentukan Konversi B2B",
          en: "1. Why Speed Drives B2B Conversion",
        },
        body: {
          id: "Sebagian besar website company profile UMKM gagal mendapatkan lead bukan karena desainnya buruk, melainkan karena waktu muat (LCP) lebih dari 4 detik di jaringan seluler. Dengan Next.js App Router dan Incremental Static Regeneration (ISR), halaman statis disajikan langsung dari edge CDN.",
          en: "Most SMB company websites lose leads not because of weak branding, but because mobile LCP exceeds 4 seconds. With Next.js App Router and Incremental Static Regeneration (ISR), pages are served directly from edge CDNs.",
        },
        code: "export const revalidate = 3600; // On-demand ISR via /api/revalidate",
      },
      {
        heading: {
          id: "2. Setup Next.js ISR + Supabase",
          en: "2. Next.js ISR + Supabase Architecture",
        },
        body: {
          id: "Simpan konten di Supabase Postgres dan panggil revalidatePath setiap kali Admin menekan tombol Simpan di CMS. Pengunjung selalu mendapat HTML instan tanpa membebani kuota database.",
          en: "Store content in Supabase Postgres and trigger revalidatePath whenever an admin saves in the CMS. Visitors get instant HTML while database load stays minimal.",
        },
      },
    ],
  },
  {
    slug: {
      id: "checklist-database-cloud-gratis-umkm",
      en: "free-tier-database-cloud-checklist-smb",
    },
    category: "cloud-infra",
    categoryLabel: { id: "Cloud & Infra", en: "Cloud & Infra" },
    date: { id: "04 Des 2026", en: "Dec 04, 2026" },
    readTime: { id: "5 menit baca", en: "5 min read" },
    author: { name: "Angger Pratama", role: "Full-Stack Architect" },
    title: {
      id: "Checklist Database & Cloud Gratis untuk UMKM Tanpa Downtime",
      en: "Zero-Downtime Free-Tier Database & Cloud Checklist for SMBs",
    },
    excerpt: {
      id: "Strategi menjaga Supabase dan Vercel free tier tetap responsif, aman dengan RLS, dan bebas auto-pause untuk trafik bisnis harian.",
      en: "How to keep Supabase and Vercel free tiers fast, RLS-hardened, and immune to idle auto-pause.",
    },
    toc: {
      id: [
        "1. Mitigasi Auto-Pause Supabase Free Tier",
        "2. Kompresi Gambar WebP Sebelum Upload",
      ],
      en: [
        "1. Preventing Supabase Free-Tier Auto-Pause",
        "2. Client-Side WebP Compression Before Upload",
      ],
    },
    sections: [
      {
        heading: {
          id: "1. Mitigasi Auto-Pause Supabase Free Tier",
          en: "1. Preventing Supabase Free-Tier Auto-Pause",
        },
        body: {
          id: "Project Supabase free tier dapat otomatis pause jika tidak ada aktivitas selama 7 hari. Gunakan GitHub Actions cron tiap 3 hari untuk memanggil endpoint /api/health yang menjalankan query ringan.",
          en: "Free Supabase projects pause after 7 days of inactivity. Schedule a GitHub Actions cron job every 3 days to ping /api/health with a lightweight query.",
        },
        code: "schedule:\n  - cron: '0 2 */3 * *' # Every 3 days",
      },
    ],
  },
  {
    slug: {
      id: "formula-konten-carousel-reels-b2b",
      en: "b2b-carousel-reels-content-formula",
    },
    category: "social-media",
    categoryLabel: { id: "Sosial Media", en: "Social Media" },
    date: { id: "28 Nov 2026", en: "Nov 28, 2026" },
    readTime: { id: "4 menit baca", en: "4 min read" },
    author: { name: "Nadia Kusuma", role: "Content & Social Strategist" },
    title: {
      id: "Formula Konten Carousel & Reels B2B yang Mengubah Follower Jadi Lead",
      en: "The B2B Carousel & Reels Formula That Turns Followers into Leads",
    },
    excerpt: {
      id: "Kerangka hook, studi kasus singkat, dan CTA WhatsApp yang terbukti meningkatkan konversi organik tanpa iklan berbayar.",
      en: "A practical framework of hooks, concise case studies, and WhatsApp CTAs that drive organic inquiries.",
    },
    toc: {
      id: ["1. Struktur Slide 1–6", "2. Mengarahkan Audiens ke WhatsApp"],
      en: ["1. Slide 1–6 Narrative Structure", "2. Routing Readers to WhatsApp"],
    },
    sections: [
      {
        heading: {
          id: "1. Struktur Slide 1–6",
          en: "1. Slide 1–6 Narrative Structure",
        },
        body: {
          id: "Mulai dari satu masalah konkret yang dialami calon klien, tunjukkan angka sebelum-sesudah, lalu tutup dengan satu ajakan diskusi yang spesifik.",
          en: "Lead with one concrete client bottleneck, show measurable before-and-after numbers, and close with a single clear call to action.",
        },
      },
    ],
  },
];

export const FAQS = [
  {
    question: {
      id: "Apakah website sudah punya panel admin untuk edit konten sendiri?",
      en: "Does the website include an admin panel to edit content ourselves?",
    },
    answer: {
      id: "Ya. Setiap website dilengkapi CMS bawaan untuk mengedit teks, gambar, portofolio, dan artikel dalam bahasa Indonesia & Inggris tanpa coding.",
      en: "Yes. Every build ships with a built-in bilingual CMS so you can edit pages, portfolios, and articles in Indonesian and English without touching code.",
    },
  },
  {
    question: {
      id: "Bagaimana jika saya belum punya domain, server, atau desain?",
      en: "What if we don't have a domain, server, or UI design yet?",
    },
    answer: {
      id: "Kami bantu siapkan semuanya mulai dari riset struktur, desain UI/UX di Figma, setup arsitektur cloud free-tier, hingga penyambungan domain.",
      en: "We handle everything end-to-end: structure planning, Figma UI/UX design, free-tier cloud setup, and custom domain configuration.",
    },
  },
  {
    question: {
      id: "Berapa lama proses pengerjaan website company profile?",
      en: "How long does it take to build a company profile website?",
    },
    answer: {
      id: "Rata-rata 2–4 minggu dengan metode Agile mingguan, termasuk preview link yang bisa Anda pantau dan pelatihan penggunaan CMS.",
      en: "Typically 2–4 weeks in weekly Agile sprints, complete with live preview URLs and CMS onboarding.",
    },
  },
  {
    question: {
      id: "Apakah konten bisa dikelola dalam dua bahasa (ID & EN)?",
      en: "Can all content be managed in both Indonesian and English?",
    },
    answer: {
      id: "Ya. Seluruh modul CMS mendukung input terpisah untuk Bahasa Indonesia dan Bahasa Inggris, lengkap dengan indikator kelengkapan terjemahan.",
      en: "Yes. Every CMS module supports separate ID and EN fields with translation completeness indicators.",
    },
  },
];

export const TEAM_MEMBERS = [
  {
    name: "Angger Pratama",
    role: { id: "Founder & Full-Stack Architect", en: "Founder & Full-Stack Architect" },
    bio: {
      id: "Fokus pada arsitektur Next.js, Supabase RLS, dan optimasi performa web.",
      en: "Focused on Next.js architecture, Supabase RLS security, and web performance.",
    },
    initials: "AP",
  },
  {
    name: "Nadia Kusuma",
    role: { id: "Content & Social Strategist", en: "Content & Social Strategist" },
    bio: {
      id: "Merancang kalender editorial B2B dan kampanye organik berbasis data.",
      en: "Designs B2B editorial calendars and data-backed organic content campaigns.",
    },
    initials: "NK",
  },
  {
    name: "Dimas Wijaya",
    role: { id: "UI/UX & Frontend Engineer", en: "UI/UX & Frontend Engineer" },
    bio: {
      id: "Membangun antarmuka aksesibel, desain sistem, dan pengalaman responsif.",
      en: "Crafts accessible interfaces, design systems, and responsive frontends.",
    },
    initials: "DW",
  },
];
