# SOBATHEMAT.ID — Master Project Handoff & Blueprint

> **Dokumen tunggal (single source of truth)** untuk melanjutkan proyek **Website CMS Company Profile SobatHemat.id** di perangkat lain. Mencakup PRD lengkap, arsitektur 100% free tier, analisis referensi `about.gitlab.com`, seluruh referensi desain & token Figma, rancangan database, roadmap Agile Sprint 0–6, dan prompt lanjutan siap pakai.

| Metadata | Detail |
|---|---|
| Nama Proyek | Website CMS Company Profile — **SobatHemat.id** |
| Bidang Usaha | Agency IT: Jasa Pembuatan Website, Konsultasi IT, Manajemen Konten Media Sosial |
| Versi Dokumen | 1.0 (Full Project Export — PRD v0.2 + Figma UI/UX v1.0) |
| Tanggal | 11 Desember 2026 |
| Metodologi | SDLC Agile (Scrum ringan, sprint 1 minggu, solo developer) |
| Target Biaya Infrastruktur | **Rp0 / bulan (100% Free Tier)** |
| Referensi Desain | `https://about.gitlab.com/` |
| File Figma Utama | `https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU` (`fileKey: wEGsYtAny1AHNnpuQTvuDU`, Page `0:1`) |

---

## 1. Status Progres Proyek

- [x] **Discovery & PRD v0.2** — Selesai (stack, role, fitur bilingual, CMS, dan roadmap Agile telah disepakati).
- [x] **Analisis Referensi Visual (`about.gitlab.com`)** — Selesai.
- [x] **Desain UI/UX & Design System di Figma** — Selesai (51 Variables, 11 Text Styles, 9 Komponen Reusable, 7 Layar Desktop 1440px, sudah lulus validasi struktur & visual).
- [ ] **Sprint 0: Setup Repo & Fondasi Teknis** — *Langkah berikutnya*.
- [ ] **Sprint 1–6: Implementasi, Integrasi Supabase, Hardening & Go-Live**.

---

## 2. Ringkasan Produk, Tujuan & Persona

### 2.1 Ringkasan
SobatHemat.id membutuhkan website company profile **bilingual (Indonesia default `/`, Inggris `/en/...`)** dengan **CMS bawaan** sehingga Admin dan Editor dapat memperbarui konten halaman, portofolio, tim, testimoni, artikel digital, memoderasi komentar, serta membaca pesan kontak masuk tanpa menyentuh kode.

### 2.2 Metrik Keberhasilan (KPI)
| Tujuan | Metrik (KPI) |
|---|---|
| Kredibilitas & lead masuk | ≥ 10 pesan kontak/WhatsApp per bulan setelah 3 bulan live |
| Performa & SEO | Lighthouse Performance, SEO, Accessibility ≥ 90 (mobile) |
| Kemandirian admin | Edit konten / publish artikel < 5 menit tanpa developer |
| Konsistensi publikasi | ≥ 4 artikel digital terbit per bulan |
| Biaya infrastruktur | Rp0/bulan selama trafik dalam batas free tier |

### 2.3 Persona Pengguna
1. **Pemilik UMKM / Bisnis** — mencari jasa pembuatan website & pengelolaan sosmed yang terjangkau.
2. **Startup / Perusahaan Kecil** — membutuhkan konsultasi IT & bukti portofolio.
3. **Pembaca Artikel** — mencari tips website, cloud gratis, & sosmed (calon lead dari SEO).
4. **Admin SobatHemat** — akses penuh seluruh konten CMS, portofolio, inbox kontak, pengguna, dan pengaturan situs.
5. **Editor SobatHemat** — mengelola artikel digital, kategori/tag, serta moderasi & balas komentar.

### 2.4 Ruang Lingkup
- **In Scope:** Website publik bilingual (Landing, About, Portofolio, Artikel + Search + Filter + Komentar), form kontak ke database + WhatsApp, Dashboard CMS Admin & Editor (login Email + Google OAuth), deploy otomatis gratis.
- **Out of Scope (MVP):** Payment gateway / order online, portal klien/member, aplikasi mobile native, notifikasi email otomatis (fase 2 via Resend free tier), custom domain berbayar (bisa disambungkan nanti).

---

## 3. Kebutuhan Fungsional Lengkap

### 3.1 Internasionalisasi (i18n)
- Bahasa default **Indonesia** di root (`/`), **Inggris** di `/en/...` menggunakan `next-intl`.
- Language switcher `ID | EN` di navbar mempertahankan halaman yang sama saat berpindah bahasa.
- Seluruh konten CMS (halaman, layanan, testimoni, tim, portofolio, FAQ, artikel) memiliki tab input **ID** dan **EN**.
- Jika versi EN belum diisi: fallback ke ID atau sembunyikan (dapat dikonfigurasi) + indikator *"EN belum diisi"* di dashboard.
- Tag `hreflang`, `sitemap.xml` per bahasa, dan slug artikel per bahasa.

### 3.2 Website Publik
1. **Landing Page (`/`, `/en`)**:
   - Announcement strip + Sticky Navbar (Logo, Beranda, Layanan, Portofolio, About, Artikel, Kontak, `ID | EN`, CTA).
   - Hero section (Headline, Subheadline, CTA primer & sekunder, visual/mockup kontrol performa) + **Client Logo Strip** monokrom.
   - 3 Pilar Layanan (Pembuatan Website, Konsultasi IT, Manajemen Konten Sosmed).
   - Bento Statistik Pencapaian (angka besar monospace).
   - Portofolio Unggulan (3–6 proyek terpilih).
   - Testimoni Pelanggan (kutipan editorial `//` + kartu testimoni).
   - 3 Artikel Digital Terbaru.
   - FAQ Accordion.
   - Section Kontak (info WA/email/alamat/sosmed + Form Kontak ke DB + Cloudflare Turnstile + tombol WhatsApp).
   - Pre-Footer CTA Banner + Footer 5 kolom + Floating WhatsApp.
2. **Halaman About (`/about`)**:
   - Cerita perusahaan, Visi, Misi, 4 Nilai Kerja.
   - Grid Anggota Tim (foto, nama, jabatan, bio, link sosmed; urutan diatur admin).
3. **Halaman Portofolio (`/portofolio`, `/portofolio/[slug]`)**:
   - Filter per jenis layanan, Studi Kasus Unggulan (Tantangan, Solusi, Hasil, link live), grid seluruh proyek.
4. **Halaman Artikel (`/artikel`, `/artikel/[slug]`)**:
   - Daftar artikel + paginasi, filter kategori & tag, **Postgres Full-Text Search**.
   - Detail artikel: rich text, Daftar Isi (TOC), estimasi waktu baca, tombol share (WA, LinkedIn, X, FB, Salin Link), artikel terkait.
   - **Komentar Pembaca**: input Nama + Email (privat, tidak tampil publik) + Komentar + Turnstile; tampil setelah di-approve; balasan staf ditandai badge `TIM SOBATHEMAT`.

### 3.3 Dashboard Admin CMS (`/admin` & `/admin/login`)
- **Autentikasi (`/admin/login`)**: Email + Password dan **Google OAuth** (Supabase Auth). Tidak ada registrasi publik — hanya akun undangan Admin. Reset password via email. Proteksi via Next.js Middleware + Supabase RLS.
- **Matriks Hak Akses (RBAC)**:

| Modul | Admin | Editor |
|---|:-:|:-:|
| Konten halaman (hero, about, layanan, statistik, FAQ, kontak) | ✅ | ❌ |
| Testimoni, logo klien, anggota tim, portofolio | ✅ | ❌ |
| Artikel (CRUD, Tiptap, Draft/Terjadwal/Terbit, SEO, Preview) | ✅ | ✅ |
| Kategori & Tag (bilingual) | ✅ | ✅ |
| Moderasi & Balas Komentar (Menunggu / Disetujui / Spam) | ✅ | ✅ |
| Inbox Pesan Kontak (Baru / Dibaca / Ditindaklanjuti + Balas WA) | ✅ | ❌ |
| Manajemen Pengguna (Undang, Ubah Role, Nonaktifkan) & Pengaturan Situs | ✅ | ❌ |

- **Editor Artikel**: **Tiptap** (H1–H3, Bold/Italic, List, Link, Upload Gambar WebP ke Supabase Storage, Quote, Code Block, Embed YouTube), status **Draft / Terjadwal (`published_at`) / Terbit**, isian SEO (`meta_title`, `meta_description`, `og_image`), preview sebelum terbit.

---

## 4. Tech Stack, Arsitektur & Database (100% Free Tier)

### 4.1 Tech Stack
| Layer | Teknologi | Batas Free Tier |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Open source (satu repo publik & admin) |
| Styling & UI | **Tailwind CSS + shadcn/ui** | Open source |
| i18n | **next-intl** | Open source |
| Rich Text Editor | **Tiptap** (core) | Open source |
| Validasi & Form | **Zod + React Hook Form** | Open source |
| Database & Search | **Supabase Postgres** (Full-Text Search + RLS) | 500 MB database |
| Auth | **Supabase Auth** (Email/Password + Google OAuth) | 50.000 MAU |
| Storage | **Supabase Storage** (kompresi WebP di client) | 1 GB storage |
| Anti-Spam | **Cloudflare Turnstile** + Honeypot + Rate Limit | Gratis |
| Hosting | **Vercel Hobby** (subdomain `sobathemat.vercel.app`) | Auto-deploy GitHub, SSL gratis |
| CI & Keep-Alive | **GitHub Actions** | Lint/build PR + cron ping Supabase |
| Analytics | **Vercel Web Analytics** | Free Hobby quota |

> **Catatan Risiko Free Tier & Mitigasi:**
> 1. **Supabase Free Auto-Pause (±7 hari idle):** Mitigasi dengan **GitHub Actions Cron** tiap 3 hari sekali menjalankan query ringan (`SELECT 1`) ke endpoint/DB.
> 2. **ToS Vercel Hobby (non-komersial):** Tetap digunakan untuk MVP; arsitektur Next.js dibuat portabel agar mudah migrasi ke **Cloudflare Pages** (free tier mengizinkan komersial) atau upgrade Pro bila diperlukan.

### 4.2 Diagram Arsitektur
```mermaid
flowchart LR
  V["Pengunjung"] --> N["Next.js di Vercel (ISR)"]
  A["Admin / Editor"] --> N
  N -->|"Query + RLS"| DB["Supabase Postgres"]
  N -->|"Email / Google OAuth"| AU["Supabase Auth"]
  N -->|"Upload WebP"| ST["Supabase Storage"]
  N -->|"Verifikasi Anti-Spam"| TS["Cloudflare Turnstile"]
  G["GitHub"] -->|"Auto Deploy"| N
  GA["GitHub Actions Cron"] -->|"Keep-Alive Ping"| DB
```

### 4.3 Skema Database (Supabase Postgres)
Strategi bilingual: tabel artikel menggunakan `article_translations` (`locale`: `'id' | 'en'`), sedangkan tabel konten halaman memakai kolom `jsonb` berformat `{ "id": "...", "en": "..." }`.

- `profiles` (`id uuid PK`, `full_name`, `avatar_url`, `role text CHECK ('admin','editor')`, `is_active bool`)
- `site_settings` (`key text PK`, `value jsonb`) — menyimpan `hero`, `about`, `contact`, `seo_default`, `socials`
- `services` (`id uuid`, `title jsonb`, `description jsonb`, `deliverables jsonb`, `icon text`, `sort_order int`, `is_active bool`)
- `stats` (`id uuid`, `tag jsonb`, `metric text`, `caption jsonb`, `sort_order int`)
- `testimonials` (`id uuid`, `name`, `position`, `photo_url`, `quote jsonb`, `rating int`, `sort_order int`, `is_visible bool`)
- `client_logos` (`id uuid`, `name`, `logo_url`, `website_url`, `sort_order int`)
- `faqs` (`id uuid`, `question jsonb`, `answer jsonb`, `sort_order int`, `is_visible bool`)
- `team_members` (`id uuid`, `name`, `role jsonb`, `bio jsonb`, `photo_url`, `socials jsonb`, `sort_order int`)
- `portfolios` (`id uuid`, `slug`, `client_name`, `service_category`, `outcome jsonb`, `title jsonb`, `summary jsonb`, `content jsonb`, `live_url`, `is_featured bool`, `sort_order int`)
- `portfolio_images` (`id uuid`, `portfolio_id uuid FK`, `image_url`, `sort_order int`)
- `categories` (`id uuid`, `name jsonb`, `slug jsonb`)
- `tags` (`id uuid`, `name jsonb`, `slug jsonb`)
- `articles` (`id uuid`, `author_id uuid FK`, `category_id uuid FK`, `thumbnail_url`, `status text CHECK ('draft','scheduled','published')`, `published_at timestamptz`)
- `article_translations` (`article_id uuid FK`, `locale text`, `title`, `slug`, `excerpt`, `content jsonb`, `meta_title`, `meta_description`, `og_image_url`, UNIQUE `(locale, slug)`)
- `article_tags` (`article_id uuid FK`, `tag_id uuid FK`)
- `comments` (`id uuid`, `article_id uuid FK`, `parent_id uuid FK nullable`, `name`, `email`, `body text`, `status text CHECK ('pending','approved','spam')`, `is_staff_reply bool`, `created_at`)
- `contact_messages` (`id uuid`, `name`, `email`, `phone`, `service`, `message`, `status text CHECK ('new','read','followed_up')`, `created_at`)

### 4.4 Struktur Folder Next.js yang Disarankan
```text
src/
├── app/
│   ├── [locale]/                 # Website publik bilingual (id default, /en)
│   │   ├── page.tsx              # Landing Page (ISR)
│   │   ├── about/page.tsx
│   │   ├── portofolio/page.tsx & [slug]/page.tsx
│   │   └── artikel/page.tsx & [slug]/page.tsx
│   ├── admin/                    # Dashboard CMS (dilindungi middleware)
│   │   ├── login/page.tsx
│   │   ├── page.tsx              # Overview KPI
│   │   ├── konten/               # Hero, Layanan, Statistik, Testimoni, About, Tim, FAQ, Kontak
│   │   ├── portofolio/
│   │   ├── artikel/              # List & Editor Tiptap Bilingual
│   │   ├── komentar/             # Moderasi
│   │   ├── inbox/                # Pesan Kontak
│   │   └── pengguna/             # RBAC Admin/Editor
│   └── api/
│       ├── contact/route.ts      # Turnstile + Zod + Supabase insert
│       ├── comments/route.ts     # Turnstile + Zod + pending insert
│       └── revalidate/route.ts   # On-demand ISR revalidation
├── components/                   # UI publik, shadcn/ui, Tiptap editor
├── lib/                          # supabase/client.ts, supabase/server.ts, i18n, validations
└── messages/                     # id.json & en.json (string UI statis)
```

---

## 5. Referensi Desain Visual (`about.gitlab.com`) & Aset Figma

### 5.1 Karakter Visual yang Diterapkan
- **Ritme Kontras Tinggi Gelap ↔ Terang:** Hero + Logo Strip (`#171321`) → Layanan (`#FCFBFC`) → Statistik (`#18171D`) → Portofolio (`#F3F1F7`) → Testimoni (`#171321`) → Artikel (`#FCFBFC`) → FAQ (`#F3F1F7`) → Kontak (`#FCFBFC`) → Pre-Footer Gradient → Footer (`#171321`).
- **Editorial-Technical Detail:** Sudut tajam-presisi (`4px` tombol, `8px` kartu), border `1px` kontras bersih tanpa drop-shadow berat, label eyebrow monospace dalam kurung siku (`[ WEB DEVELOPMENT ]`, `// PORTOFOLIO UNGGULAN`), angka indeks/metrik monospace besar.

### 5.2 Design Tokens & Palet Warna (Sudah Ada di Figma Variables)
| Token | HEX | CSS Variable | Penggunaan |
|---|---|---|---|
| Dark Canvas | `#171321` | `var(--sh-neutral-950)` | Hero, Testimoni, Footer, Admin Sidebar |
| Dark Subtle | `#18171D` | `var(--sh-neutral-900)` | Section Statistik, Teks utama mode terang |
| Dark Surface | `#24212E` | `var(--sh-neutral-850)` | Kartu di atas latar gelap |
| Dark Border | `#3D384D` | `var(--sh-neutral-700)` | Border 1px mode gelap |
| Light Canvas | `#FCFBFC` | `var(--sh-neutral-50)` | Background utama mode terang |
| Light Subtle | `#F3F1F7` | `var(--sh-neutral-100)` | Background section selang-seling & Admin workspace |
| Light Surface | `#FFFFFF` | `var(--sh-white)` | Kartu & form mode terang |
| Light Border | `#E6E4EC` | `var(--sh-neutral-200)` | Border 1px mode terang |
| Flame Orange | `#FC6D26` | `var(--sh-orange-500)` | Brand primary, CTA utama, aksen aktif |
| Tech Violet | `#7759C2` / `#A989F5` | `var(--sh-purple-500)` | Brand secondary, IT consulting, badge |
| Hemat Emerald | `#10B981` | `var(--sh-emerald-500)` | Aksen "Hemat", WhatsApp CTA, status online/approve |
| Accent Magenta | `#E53C97` | `var(--sh-magenta-500)` | Pita gradien announcement & pre-footer |

**Font Pair:** `Plus Jakarta Sans` (Regular, Medium, SemiBold, Bold, ExtraBold) + `JetBrains Mono` (Regular, Medium, Bold).

### 5.3 Peta Node ID & Link Figma (`fileKey: wEGsYtAny1AHNnpuQTvuDU`, Page `0:1`)
| Nama Frame / Section | Node ID | Dimensi | Link Langsung |
|---|---|---|---|
| `00A — Brand & Design System` | `5:211` | 1440 × 672 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=5-211 |
| `00B — Reusable UI Components` | `5:68` | 1620 × 1540 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=5-68 |
| `01 — Landing Page (/)` | `6:73` | 1440 × 6824 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=6-73 |
| `02 — Halaman About (/about)` | `8:234` | 1440 × 2436 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=8-234 |
| `03 — Halaman Portofolio (/portofolio)` | `8:389` | 1440 × 2200 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=8-389 |
| `04 — Halaman Artikel (/artikel)` | `9:444` | 1440 × 1875 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=9-444 |
| `05 — Detail Artikel & Komentar` | `9:632` | 1440 × 2692 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=9-632 |
| `06 — Admin CMS Dashboard (/admin)` | `10:677` | 1440 × 1280 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=10-677 |
| `07 — Admin & Editor Login` | `10:841` | 1440 × 860 | https://www.figma.com/design/wEGsYtAny1AHNnpuQTvuDU?node-id=10-841 |

**Main Component IDs (untuk update cepat di Figma):**
- `Brand / Logo` (`5:87` — Dark `5:69`, Light `5:78`)
- `UI / Button` (`5:98` — Primary Orange `5:88`, Primary Dark `5:90`, Outline Dark `5:92`, Outline Light `5:94`, WhatsApp `5:96`; prop `Label#5:0`)
- `UI / Eyebrow Tag` (`5:105` — Dark `5:99`, Light `5:102`; prop `Tag#5:6`)
- `Navigation / Navbar` (`5:162` — Dark `5:106`, Light `5:134`)
- `Navigation / Footer` (`5:163`)
- `Card / Service` (`6:38`), `Card / Stat` (`6:48`), `Card / Portfolio` (`6:53`), `Card / Article` (`6:63`)

---

## 6. SDLC Agile — Roadmap Sprint (7 Minggu, Solo Developer)

- **Ritual:** Sprint 1 minggu (Senin Planning → Daily log → Jumat Demo Vercel Preview & Retro).
- **Branching:** `main` (production) ← `feat/*` via Pull Request (otomatis Vercel Preview).
- **Definition of Done:** sesuai acceptance criteria, responsif mobile–desktop, bilingual ID/EN, lolos lint/typecheck/build, ter-deploy di preview.

| Sprint | Fokus | Deliverable Utama |
|---|---|---|
| **Sprint 0** | Fondasi Teknis | Init Next.js + Tailwind + shadcn/ui + `next-intl`, repo GitHub + CI Actions, project Supabase + Vercel |
| **Sprint 1** | Website Publik (UI Statis) | Layout, Navbar/Footer, switcher `ID\|EN`, Landing Page (11 section), About, Portofolio (data dummy) |
| **Sprint 2** | Database & Auth | Migrasi SQL + RLS Supabase, seed data, Login Email & Google OAuth, Middleware RBAC Admin/Editor, layout Admin |
| **Sprint 3** | CMS Konten Halaman | CRUD bilingual Hero, Layanan, Statistik, Testimoni, Logo Klien, FAQ, Kontak, About, Tim, Portofolio + Upload WebP + ISR |
| **Sprint 4** | CMS Artikel Digital | CRUD Artikel bilingual dengan **Tiptap**, Kategori/Tag, Draft/Terjadwal/Terbit, SEO Meta, Preview, halaman `/artikel` dinamis |
| **Sprint 5** | Interaksi Pengunjung | Postgres Full-Text Search, Artikel Terkait, Share, Komentar + Moderasi, Form Kontak + Inbox, Turnstile, KPI Overview |
| **Sprint 6** | Hardening & Launch | Sitemap per bahasa, `hreflang`, JSON-LD (`Organization`, `Article`, `FAQPage`), optimasi LCP/Lighthouse ≥ 90, cron keep-alive, Go-Live |

---

## 7. Data yang Masih Perlu Disiapkan User (Open Questions)

1. Aset brand final (file logo SVG/PNG asli + kode warna HEX jika ingin mengganti palet default di Figma `Primitives`).
2. Nomor WhatsApp resmi, email bisnis, alamat studio, dan akun media sosial resmi.
3. Data awal anggota tim, testimoni asli, portofolio, dan logo klien (atau sementara gunakan placeholder dari Figma).
4. Penanggung jawab terjemahan konten ke bahasa Inggris (EN).

---

## 8. Prompt Lanjutan (Copy-Paste di Laptop Lain)

Saat ingin melanjutkan proyek di laptop satunya, buka folder yang berisi file ini lalu tempel prompt berikut ke AI agent:

```text
Baca file SOBATHEMAT-PROJECT-HANDOFF.md sebagai konteks penuh proyek Website CMS Company Profile SobatHemat.id.
PRD v0.2 dan seluruh desain UI/UX di Figma (fileKey: wEGsYtAny1AHNnpuQTvuDU) sudah selesai.
Sekarang kita masuk ke Sprint 0: bantu saya inisialisasi project Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui, next-intl) sesuai design tokens dan struktur folder di dokumen handoff, lalu siapkan skema SQL + RLS untuk Supabase.
```
