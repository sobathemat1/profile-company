# Alur Proyek & Handoff — Website CMS Company Profile SobatHemat.id

> **Dokumen transisi antar-perangkat** berisi status progres terbaru (hingga selesai **Figma v2 + Sprint 0 + Sprint 1**), arsitektur kode yang sudah dibangun, referensi Figma v2 final, langkah pindah ke laptop lain, roadmap **Sprint 2–6**, dan prompt lanjutan siap pakai.
>
> Dokumen referensi pendamping di repo ini:
> - `PRD-SobatHemat.md` — Product Requirements Document v0.2
> - `SOBATHEMAT-PROJECT-HANDOFF.md` — Blueprint awal & skema lengkap

---

## 1. Status Progres Terkini (12 Desember 2026)

- [x] **Discovery & PRD v0.2** — Selesai.
- [x] **Figma v1** (Page `0:1`) — Selesai (disimpan sebagai arsip pembanding).
- [x] **Figma v2 — GitLab Editorial Redesign** (Page `16:699`) — Selesai & diverifikasi visual:
  - Bebas *AI slop* (memakai plugin `antislop` + `antislop-ui` dari `miqdadbadjuber/anti-slop`).
  - Tipografi final: **`Manrope`** (heading & body) + **`IBM Plex Mono`** (aksen teknis/metrik).
  - Palet final: GitLab Editorial & Pajamas (`#171321`, `#1E1A2B`, `#231E30`, `#FFFFFF`, `#F6F3FE`, `#FBFBFD`, `#7759C2`, `#A989F5`, `#FC6D26`, `#108548`).
  - Logo resmi SobatHemat (`</>` ungu + wordmark) sudah diunduh dari Google Drive dan dialokasikan sesuai kontras di semua 7 layar.
- [x] **Sprint 0 — Fondasi Teknis** — Selesai & lolos `typecheck`, `lint`, `build`.
- [x] **Sprint 1 — Website Publik Bilingual (ID/EN) + Interactive Motion Polish** — Selesai & lolos `typecheck`, `lint`, `build` (22 halaman statis).
- [x] **Sprint 2 — Database & Autentikasi Supabase (`/admin/login`, `/admin`, RBAC)** — Selesai (skema + seed + Auth + `/oauth/consent` + RBAC).
- [x] **Sprint 3 — CMS Konten Halaman Bilingual + Upload WebP + On-Demand ISR** — Selesai (`/admin/konten`, `/admin/portofolio`, bucket `media`, `/api/revalidate`, & koneksi halaman publik).
- [x] **Sprint 4 — CMS Artikel Digital (Tiptap, Kategori/Tag, Draft/Terjadwal/Terbit, SEO)** — Selesai (`/admin/artikel`, Tiptap + WebP + YouTube, Kategori/Tag bilingual, Preview, & koneksi `/artikel` publik).
- [x] **Sprint 5 — Interaksi Pengunjung (Postgres FTS, Komentar + Moderasi, Form Kontak + Turnstile + Inbox)** — Selesai (`/api/articles/search`, `/api/comments`, `/api/contact`, Turnstile + Honeypot + Rate Limit, `/admin/komentar`, & `/admin/inbox`).
- [x] **Sprint 6 — Hardening SEO (`sitemap.xml`, `hreflang`, JSON-LD), Lighthouse ≥ 90, Keep-Alive Cron & Go-Live Vercel** — Selesai (`robots.txt`, `sitemap.xml` bilingual, `hreflang`, JSON-LD `Organization`/`FAQPage`/`Article`, CI & keep-alive cron siap).

---

## 2. Alur Visual & Referensi Figma v2 (Final)

- **File Figma:** `https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU` (`fileKey: wEGsYtAny1AHNnpuQTvuDU`)
- **Page Aktif (v2):** `v2 — GitLab Editorial Redesign` (`node-id=16-699`)

| Layar | Node ID | Link Langsung | Catatan Penting |
|---|---|---|---|
| `00 — Design System v2` | `16:700` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=16-700 | Palet, `Manrope` + `IBM Plex Mono`, & alokasi 3 varian logo |
| `01 — Landing Page v2 (/)` | `19:699` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=19-699 | Hero subtle purple spotlight (`19:724`), Pipeline interaktif, Tab Layanan, Portofolio 1+2, Form Kontak (`19:946`: `#171321` solid + WA outline `#108548`) |
| `02 — Halaman About v2` | `20:699` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=20-699 | Cerita, Visi/Misi, 4 Prinsip Kerja, Tim |
| `03 — Halaman Portofolio v2` | `20:786` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=20-786 | Filter kategori + daftar studi kasus dengan box dampak |
| `04 — Halaman Artikel v2` | `20:864` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=20-864 | Search bar + filter kategori + daftar artikel |
| `05 — Detail Artikel & Komentar v2` | `20:941` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=20-941 | Kolom baca editorial + sidebar TOC & Share + komentar ber-badge `TIM SOBATHEMAT` |
| `06 — Admin CMS Dashboard v2` | `20:981` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=20-981 | Gaya GitLab Pajamas: antrean Inbox Kontak, Moderasi Komentar, & Status Kelengkapan `ID / EN` |
| `07 — Admin & Editor Login v2` | `39:726` | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU/Untitled?node-id=39-726 | Centered card `440px` di atas `#FBFBFD`, logo horizontal resmi, label di atas input, tombol full-width + Google OAuth |

---

## 3. Struktur Kode Saat Ini (Sprint 0 + Sprint 1)

Project berjalan di **root folder** menggunakan **Next.js 16.5.1 (App Router + Turbopack)**, **TypeScript strict**, **Tailwind CSS v4**, dan **`next-intl`** (`/` default Indonesia, `/en/...` Inggris).

```text
.
├── .github/workflows/
│   ├── ci.yml                              # Lint, typecheck, build otomatis per PR/push
│   └── supabase-keepalive.yml              # Cron tiap 3 hari ping /api/health
├── assets/logos/                           # File asli dari Google Drive + mark-transparan.png
├── public/logos/                           # Aset web: logo-mark.png, logo-horizontal.png, logo-stacked.png, dll.
├── supabase/migrations/
│   └── 0001_initial_schema.sql             # 17 tabel + Postgres FTS + RLS RBAC + view public_comments
├── src/
│   ├── app/
│   │   ├── globals.css                     # Design tokens v2 + motion primitives (prefers-reduced-motion)
│   │   ├── layout.tsx                      # Root layout + Google Fonts (Manrope & IBM Plex Mono)
│   │   ├── api/health/route.ts             # Endpoint health check / keep-alive
│   │   └── [locale]/
│   │       ├── layout.tsx                  # NextIntlClientProvider + Navbar + Footer + FloatingWhatsApp
│   │       ├── page.tsx                    # Landing Page v2
│   │       ├── about/page.tsx              # Halaman About v2
│   │       ├── portofolio/page.tsx & [slug]/page.tsx
│   │       └── artikel/page.tsx & [slug]/page.tsx
│   ├── components/
│   │   ├── home/
│   │   │   ├── HeroPipeline.tsx            # Interactive 4-stage delivery pipeline
│   │   │   ├── ServicesShowcase.tsx        # Interactive 3-pillar tabbed showcase
│   │   │   └── FaqContactSection.tsx       # Smooth CSS grid accordion + Contact Form
│   │   ├── portfolio/PortfolioGrid.tsx     # Filterable portfolio list
│   │   ├── articles/
│   │   │   ├── ArticleListClient.tsx       # Live search + category filter
│   │   │   └── ShareButtons.tsx            # WA, LinkedIn, Copy Link
│   │   ├── layout/
│   │   │   ├── Navbar.tsx                  # Sticky dark nav + ID|EN switcher + mobile drawer
│   │   │   ├── Footer.tsx
│   │   │   └── FloatingWhatsApp.tsx
│   │   └── ui/Reveal.tsx                   # Lightweight IntersectionObserver scroll reveal
│   ├── data/site-data.ts                   # Data dummy bilingual sementara (akan diganti Supabase di Sprint 2–4)
│   ├── i18n/                               # routing.ts, request.ts, navigation.ts
│   ├── lib/supabase/                       # client.ts (browser) & server.ts (RSC/Route Handler)
│   ├── messages/                           # id.json & en.json
│   └── middleware.ts                       # next-intl middleware (exclude /admin & /api)
├── .env.example
├── components.json                         # Konfigurasi shadcn/ui
├── eslint.config.mjs                       # ESLint 9 flat config (next/core-web-vitals + typescript)
└── next.config.ts
```

---

## 4. Cara Pindah ke Laptop Satunya

### Opsi A — Via GitHub (Paling Rapi & Direkomendasikan)
Di **laptop lama** (folder ini):
```bash
git add .
git commit -m "chore: complete Sprint 0 & Sprint 1 (Figma v2 public site + Supabase schema)"
# Buat repo kosong di GitHub, lalu:
git remote add origin https://github.com/<username>/<nama-repo>.git
git push -u origin main
```

Di **laptop baru**:
```bash
git clone https://github.com/<username>/<nama-repo>.git
cd <nama-repo>
npm install
cp .env.example .env.local
npm run dev
```

### Opsi B — Copy Folder Langsung (Flashdisk / Cloud)
- Copy seluruh folder proyek **kecuali** `node_modules/` dan `.next/`.
- Di laptop baru jalankan `npm install` lalu `npm run dev`.

### Plugin Tambahan di Antigravity (Opsional di Laptop Baru)
Jika ingin plugin `antislop` juga terpasang di laptop baru:
```bash
agy plugin install https://github.com/miqdadbadjuber/anti-slop
```

### Perintah Verifikasi Cepat
```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint .
npm run build       # next build (harus 0 error)
npm run dev         # preview lokal di http://localhost:3000 & /en
```

---

## 5. Rencana Lanjutan (Sprint 2 → Sprint 6)

| Sprint | Fokus Utama | Deliverable |
|---|---|---|
| **Sprint 2 (Next)** | Database & Auth Supabase | Jalankan `0001_initial_schema.sql` di Supabase, buat seed data awal, bangun `/admin/login` (centered card `39:726`), `/admin` Pajamas Dashboard (`20:981`), login Email + Google OAuth, dan middleware proteksi RBAC (`admin` vs `editor`). |
| **Sprint 3** | CMS Konten Halaman | CRUD bilingual Hero, Layanan, Statistik, Testimoni, Logo Klien, FAQ, Kontak, About, Tim, Portofolio + upload gambar WebP ke Supabase Storage + `/api/revalidate` (On-Demand ISR). |
| **Sprint 4** | CMS Artikel Digital | CRUD Artikel bilingual dengan **Tiptap**, Kategori & Tag, status Draft/Terjadwal/Terbit, SEO meta, Preview, hubungkan `/artikel` ke Supabase. |
| **Sprint 5** | Interaksi Pengunjung | Postgres Full-Text Search, artikel terkait, submit komentar + Cloudflare Turnstile + moderasi/balas di Admin, submit form kontak + inbox Admin. |
| **Sprint 6** | Hardening & Launch | `sitemap.xml` bilingual, `robots.txt`, `hreflang`, JSON-LD (`Organization`, `Article`, `FAQPage`), audit Lighthouse ≥ 90, aktifkan cron keep-alive & deploy produksi di Vercel. |

---

## 6. Prompt Lanjutan untuk AI Agent di Laptop Baru

Saat sudah membuka folder proyek ini di laptop satunya, copy-paste prompt berikut:

```text
Baca file ALUR-PROYEK-SOBATHEMAT.md, PRD-SobatHemat.md, dan SOBATHEMAT-PROJECT-HANDOFF.md sebagai konteks penuh proyek Website CMS Company Profile SobatHemat.id.
Desain Figma v2 (fileKey: wEGsYtAny1AHNnpuQTvuDU, page 16:699), Sprint 0, dan Sprint 1 (website publik bilingual ID/EN + motion polish) sudah selesai dan lolos build.
Sekarang kita masuk ke Sprint 2: bantu saya membangun halaman /admin/login (sesuai Figma v2 node 39:726), layout & overview /admin (sesuai Figma v2 node 20:981), integrasi Supabase Auth (Email + Google OAuth), middleware proteksi RBAC Admin/Editor, serta script seed data awal untuk Supabase.
```
