# Product Requirements Document (PRD)
## Website CMS Company Profile — SobatHemat.id

| Item | Detail |
|---|---|
| Versi | 0.2 |
| Tanggal | 11 Desember 2026 |
| Status | Draft — siap direview |
| Metodologi | SDLC Agile (Scrum, sprint 1 minggu, solo developer) |
| Referensi desain | https://about.gitlab.com/ |
| Bahasa | Bilingual — Indonesia (default) & Inggris |

---

## 1. Ringkasan Produk

SobatHemat.id adalah agency IT yang menyediakan **jasa pembuatan website**, **konsultasi IT**, dan **manajemen konten media sosial**. Produk ini adalah website company profile bilingual dengan CMS bawaan. Admin dan editor bisa mengubah isi halaman, mengelola portofolio, menerbitkan artikel digital, memoderasi komentar, dan membaca pesan masuk tanpa menyentuh kode.

**Prinsip utama:** seluruh stack dan infrastruktur berjalan di **free tier** (biaya Rp0).

## 2. Latar Belakang & Masalah

- Calon klien butuh tempat kredibel untuk mengenal layanan, tim, dan bukti kerja SobatHemat.
- Konten (layanan, testimoni, tim, portofolio, artikel) sering berubah; mengedit kode setiap kali tidak efisien.
- Artikel digital diperlukan untuk SEO dan membangun otoritas di bidang IT & digital marketing, baik untuk pasar lokal maupun internasional.

## 3. Tujuan & Metrik Keberhasilan

| Tujuan | Metrik (KPI) |
|---|---|
| Meningkatkan kredibilitas & lead | ≥ 10 pesan kontak/WhatsApp per bulan setelah 3 bulan live |
| Website cepat & SEO-friendly | Lighthouse Performance, SEO, Accessibility ≥ 90 (mobile) |
| Admin mandiri mengelola konten | Mengubah konten/menerbitkan artikel < 5 menit tanpa developer |
| Konsistensi publikasi | ≥ 4 artikel terbit per bulan |
| Biaya infrastruktur nol | Rp0/bulan selama trafik di bawah batas free tier |

## 4. Target Pengguna (Persona)

| Persona | Kebutuhan |
|---|---|
| Pemilik UMKM / bisnis | Jasa website & pengelolaan sosmed yang terjangkau |
| Startup / perusahaan kecil | Konsultasi IT dan bukti portofolio |
| Pembaca artikel | Tips digital, website, sosial media (calon lead dari SEO) |
| **Admin** SobatHemat | Mengelola seluruh konten, pengguna, pesan, dan pengaturan |
| **Editor** SobatHemat | Menulis artikel, kelola kategori/tag, moderasi komentar |

## 5. Ruang Lingkup

### 5.1 In Scope
- Website publik bilingual: Landing, About, Portofolio, Artikel (daftar, detail, kategori/tag, pencarian).
- Komentar artikel dengan moderasi.
- Form kontak tersimpan ke database + tombol WhatsApp.
- Dashboard admin: autentikasi (email + Google), role Admin & Editor, CMS seluruh konten.
- Deploy otomatis di free tier.

### 5.2 Out of Scope
- Sistem pembayaran / pemesanan online.
- Portal klien / area member.
- Aplikasi mobile native.
- Notifikasi email otomatis (bisa ditambah di fase berikutnya, mis. Resend free tier).
- Custom domain berbayar (bisa ditambahkan nanti).

## 6. Kebutuhan Fungsional

### 6.1 Internasionalisasi (i18n)

| ID | Kebutuhan |
|---|---|
| I1 | Bahasa default **Indonesia** di URL root (`/`), Inggris di prefix **`/en/...`** |
| I2 | Language switcher di navbar; mempertahankan halaman yang sama saat ganti bahasa |
| I3 | Semua konten (halaman, layanan, testimoni, tim, portofolio, FAQ, artikel) punya versi **ID dan EN** |
| I4 | Jika terjemahan EN belum diisi, tampilkan fallback ke ID atau sembunyikan item (dapat dikonfigurasi) |
| I5 | Tag `hreflang`, sitemap per bahasa, dan slug artikel per bahasa |

### 6.2 Website Publik

#### F1 — Landing Page (`/`, `/en`)
Struktur terinspirasi about.gitlab.com (hero tegas, CTA jelas, section bertingkat, social proof):

| ID | Section | Kebutuhan |
|---|---|---|
| F1.1 | Navbar | Logo, menu (Beranda, Layanan, Portofolio, About, Artikel, Kontak), language switcher, tombol CTA; sticky & responsif |
| F1.2 | Hero | Headline, subheadline, CTA primer (mis. "Konsultasi Gratis") & sekunder (mis. "Lihat Layanan"), visual |
| F1.3 | Logo Klien | Strip logo klien/partner (social proof ala GitLab) |
| F1.4 | Layanan | Kartu: Pembuatan Website, Konsultasi IT, Manajemen Konten Sosmed — ikon, judul, deskripsi, link |
| F1.5 | Statistik | Angka pencapaian (jumlah klien, proyek, tahun pengalaman, dll.) |
| F1.6 | Portofolio Unggulan | 3–6 proyek pilihan dengan link ke halaman portofolio |
| F1.7 | Testimoni | Nama, jabatan/perusahaan, foto, kutipan, rating opsional; carousel/grid |
| F1.8 | Artikel Terbaru | 3 artikel terbaru |
| F1.9 | FAQ | Accordion pertanyaan umum |
| F1.10 | Kontak | Info kontak (email, WhatsApp, alamat, sosmed), form kontak, tombol WhatsApp |
| F1.11 | CTA Banner & Footer | Ajakan bertindak, link navigasi, sosmed, copyright |
| F1.12 | Floating WhatsApp | Tombol WhatsApp melayang di semua halaman publik |

#### F2 — Halaman About (`/about`)
| ID | Kebutuhan |
|---|---|
| F2.1 | Profil perusahaan: cerita, visi, misi, nilai-nilai |
| F2.2 | Anggota tim: foto, nama, jabatan, bio singkat, link sosmed |
| F2.3 | Urutan tampil anggota tim diatur admin |

#### F3 — Portofolio (`/portofolio`, `/portofolio/[slug]`)
| ID | Kebutuhan |
|---|---|
| F3.1 | Daftar proyek dengan filter berdasarkan jenis layanan |
| F3.2 | Detail studi kasus: klien, layanan, tantangan, solusi, hasil, galeri gambar, link proyek live |
| F3.3 | Tandai proyek sebagai "unggulan" untuk ditampilkan di landing page |

#### F4 — Artikel (`/artikel`, `/artikel/[slug]`)
| ID | Kebutuhan |
|---|---|
| F4.1 | Daftar artikel terbit: thumbnail, judul, ringkasan, tanggal, penulis, kategori; paginasi |
| F4.2 | Filter berdasarkan **kategori** dan **tag** (`/artikel/kategori/[slug]`, `/artikel/tag/[slug]`) |
| F4.3 | **Pencarian** artikel (Postgres full-text search) |
| F4.4 | Detail artikel: konten rich text, gambar, penulis, tanggal, estimasi waktu baca, daftar isi opsional |
| F4.5 | **Tombol share** (WhatsApp, Facebook, X, LinkedIn, salin link) |
| F4.6 | **Artikel terkait** berdasarkan kategori/tag yang sama |
| F4.7 | **Komentar**: pembaca isi nama + email + komentar; tampil setelah di-approve; balasan dari Admin/Editor ditandai |
| F4.8 | Anti-spam komentar: honeypot + rate limit + Cloudflare Turnstile (gratis) |
| F4.9 | Meta SEO, Open Graph, dan structured data `Article` per artikel |

### 6.3 Dashboard Admin (`/admin`)

#### F5 — Autentikasi & Otorisasi
| ID | Kebutuhan |
|---|---|
| F5.1 | Login **email + password** dan **Google OAuth** (Supabase Auth) |
| F5.2 | Tanpa registrasi publik — hanya akun yang diundang Admin |
| F5.3 | Reset password via email |
| F5.4 | Proteksi route via middleware Next.js + Row Level Security (RLS) |

**Matriks hak akses:**

| Modul | Admin | Editor |
|---|:-:|:-:|
| Konten halaman (hero, about, layanan, statistik, FAQ, kontak) | ✅ | ❌ |
| Testimoni, logo klien, tim, portofolio | ✅ | ❌ |
| Artikel (CRUD, publish, jadwal) | ✅ | ✅ |
| Kategori & tag | ✅ | ✅ |
| Moderasi & balas komentar | ✅ | ✅ |
| Pesan kontak (inbox) | ✅ | ❌ |
| Manajemen pengguna & pengaturan situs | ✅ | ❌ |

#### F6 — Dashboard Overview
| ID | Kebutuhan |
|---|---|
| F6.1 | Ringkasan: jumlah artikel (draft/terbit/terjadwal), komentar menunggu moderasi, pesan belum dibaca |

#### F7 — Manajemen Konten Halaman (Admin)
Semua form konten memiliki tab **ID / EN**.

| ID | Kebutuhan |
|---|---|
| F7.1 | Edit Hero (headline, subheadline, teks & link CTA, gambar) |
| F7.2 | CRUD Layanan (ikon, judul, deskripsi, urutan, aktif/nonaktif) |
| F7.3 | CRUD Statistik (label, angka, urutan) |
| F7.4 | CRUD Testimoni (nama, jabatan, foto, kutipan, rating, urutan, tampil/sembunyi) |
| F7.5 | CRUD Logo Klien (nama, logo, link, urutan) |
| F7.6 | CRUD FAQ (pertanyaan, jawaban, urutan) |
| F7.7 | Edit Info Kontak, nomor WhatsApp, template pesan WhatsApp, link sosial media |
| F7.8 | Edit konten About (cerita, visi, misi, nilai) |
| F7.9 | CRUD Anggota Tim (foto, nama, jabatan, bio, sosmed, urutan) |
| F7.10 | CRUD Portofolio (judul, slug, klien, layanan, isi studi kasus, galeri, link, unggulan) |
| F7.11 | Upload gambar ke Supabase Storage (validasi tipe & ukuran, kompresi ke WebP di sisi klien) |
| F7.12 | Drag-and-drop untuk mengatur urutan item |

#### F8 — Manajemen Artikel (Admin & Editor)
| ID | Kebutuhan |
|---|---|
| F8.1 | CRUD artikel per bahasa: judul, slug (auto-generate), ringkasan, thumbnail, konten |
| F8.2 | Editor **Tiptap** (heading, bold/italic, list, link, gambar, quote, code block, embed YouTube) |
| F8.3 | Status: **Draft / Terjadwal / Terbit**; jadwal terbit via `published_at` di masa depan |
| F8.4 | Kategori (satu per artikel) dan tag (banyak per artikel) |
| F8.5 | Isian SEO: meta title, meta description, OG image |
| F8.6 | Preview artikel sebelum terbit |
| F8.7 | Daftar artikel dengan filter status, kategori, bahasa, dan pencarian |
| F8.8 | CRUD kategori & tag (bilingual) |

#### F9 — Moderasi Komentar (Admin & Editor)
| ID | Kebutuhan |
|---|---|
| F9.1 | Daftar komentar dengan filter: Menunggu / Disetujui / Spam |
| F9.2 | Approve, tandai spam, hapus, dan balas komentar |

#### F10 — Inbox Pesan Kontak (Admin)
| ID | Kebutuhan |
|---|---|
| F10.1 | Daftar pesan dari form kontak: nama, email, no. HP, layanan diminati, pesan, tanggal |
| F10.2 | Status: Baru / Dibaca / Ditindaklanjuti; tombol balas cepat via WhatsApp/email |

#### F11 — Manajemen Pengguna & Pengaturan (Admin)
| ID | Kebutuhan |
|---|---|
| F11.1 | Undang pengguna via email, tentukan role, nonaktifkan pengguna |
| F11.2 | Pengaturan situs: nama, logo, favicon, default SEO, link sosmed |

## 7. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
|---|---|
| Performa | LCP < 2,5 detik; halaman publik statis/ISR dengan *on-demand revalidation* saat konten diubah |
| SEO | Sitemap.xml per bahasa, robots.txt, hreflang, meta tag, Open Graph, structured data (Organization, Article, FAQPage) |
| Responsif | Mobile-first; 360px hingga desktop |
| Aksesibilitas | Target WCAG 2.1 AA |
| Keamanan | HTTPS, RLS Supabase, validasi input (Zod), sanitasi HTML artikel & komentar, anti-spam form, secrets di env |
| Privasi | Email komentator tidak ditampilkan publik |
| Maintainability | TypeScript strict, ESLint + Prettier, struktur folder modular |
| Biaya | Rp0 — wajib tetap dalam batas free tier |

## 8. Tech Stack & Infrastruktur (100% Gratis)

| Layer | Pilihan | Catatan Free Tier |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Satu repo untuk website publik & dashboard |
| Styling & UI | **Tailwind CSS** + **shadcn/ui** | Open source |
| i18n | **next-intl** | Open source |
| Rich text editor | **Tiptap** (core, open source) | Gratis |
| Validasi | **Zod** + React Hook Form | Open source |
| Database | **Supabase Postgres** (+ full-text search) | 500 MB |
| Auth | **Supabase Auth** (Email/Password + Google OAuth) | 50.000 MAU |
| Storage | **Supabase Storage** | 1 GB |
| Anti-spam | **Cloudflare Turnstile** | Gratis |
| Hosting | **Vercel Hobby** | Auto-deploy dari GitHub, SSL gratis |
| Domain | **sobathemat.vercel.app** | Custom domain bisa ditambah nanti |
| Repo & CI | **GitHub** + GitHub Actions | Lint, type-check, build per PR |
| Analytics | **Vercel Web Analytics** (Hobby) | Gratis dengan batas event |

> [!WARNING]
> **Risiko free tier:** (1) Project Supabase free **di-pause setelah ±7 hari tanpa aktivitas** — mitigasi dengan cron GitHub Actions yang ping database tiap beberapa hari. (2) ToS **Vercel Hobby untuk non-komersial** — disepakati tetap dipakai untuk MVP, dengan rencana migrasi ke Cloudflare Pages atau upgrade bila diperlukan.

### 8.1 Arsitektur Tingkat Tinggi

```mermaid
flowchart LR
  V["Pengunjung"] --> N["Next.js di Vercel"]
  A["Admin / Editor"] --> N
  N -->|"Query + RLS"| DB["Supabase Postgres"]
  N -->|"Login email / Google"| AU["Supabase Auth"]
  N -->|"Upload gambar"| ST["Supabase Storage"]
  N -->|"Verifikasi anti-spam"| TS["Cloudflare Turnstile"]
  G["GitHub"] -->|"Auto deploy"| N
  GA["GitHub Actions Cron"] -->|"Keep-alive ping"| DB
```

### 8.2 Rancangan Data Awal

Strategi bilingual: tabel utama menyimpan data non-teks, teks disimpan per bahasa (`locale` = `id` / `en`) — di tabel `*_translations` atau kolom `jsonb` `{ "id": ..., "en": ... }` untuk konten sederhana.

```mermaid
erDiagram
  PROFILES ||--o{ ARTICLES : menulis
  ARTICLES ||--o{ ARTICLE_TRANSLATIONS : memiliki
  CATEGORIES ||--o{ ARTICLES : mengelompokkan
  ARTICLES ||--o{ ARTICLE_TAGS : ditandai
  TAGS ||--o{ ARTICLE_TAGS : dipakai
  ARTICLES ||--o{ COMMENTS : menerima
  COMMENTS ||--o{ COMMENTS : membalas
  PROFILES {
    uuid id
    string full_name
    string avatar_url
    string role
    bool is_active
  }
  ARTICLES {
    uuid id
    uuid author_id
    uuid category_id
    string thumbnail_url
    string status
    timestamp published_at
  }
  ARTICLE_TRANSLATIONS {
    uuid article_id
    string locale
    string title
    string slug
    text excerpt
    jsonb content
    string meta_title
    string meta_description
  }
  CATEGORIES {
    uuid id
    jsonb name
    jsonb slug
  }
  TAGS {
    uuid id
    jsonb name
    jsonb slug
  }
  ARTICLE_TAGS {
    uuid article_id
    uuid tag_id
  }
  COMMENTS {
    uuid id
    uuid article_id
    uuid parent_id
    string name
    string email
    text body
    string status
    bool is_staff_reply
  }
  CONTACT_MESSAGES {
    uuid id
    string name
    string email
    string phone
    string service
    text message
    string status
  }
```

Tabel konten lain (struktur serupa, teks dalam `jsonb` bilingual, plus `sort_order` dan flag tampil):
`site_settings` (hero, about, kontak, SEO default), `services`, `stats`, `testimonials`, `client_logos`, `faqs`, `team_members`, `portfolios`, `portfolio_images`.

## 9. SDLC Agile — Rencana Iterasi

### 9.1 Kerangka Kerja
- **Metode:** Scrum ringan untuk **solo developer**, sprint **1 minggu**.
- **Ritual:**
  - Senin — Sprint Planning (pilih backlog, tetapkan sprint goal).
  - Harian — catatan progres singkat (kemarin / hari ini / hambatan).
  - Jumat — Sprint Review (demo di Vercel preview ke stakeholder) & Retrospective.
- **Tools:** GitHub Projects (board Backlog → To Do → In Progress → Review → Done), GitHub Issues untuk user story.
- **Branching:** `main` (production) ← `feat/*` via Pull Request; setiap PR otomatis dapat Vercel Preview URL.

### 9.2 Siklus SDLC per Sprint

```mermaid
flowchart LR
  P["Plan"] --> D["Design"] --> B["Build"] --> T["Test"] --> R["Review & Deploy"] --> F["Feedback & Retro"] --> P
```

### 9.3 Definition of Ready & Done
- **Definition of Ready:** user story punya acceptance criteria, desain/wireframe tersedia, dependensi jelas.
- **Definition of Done:** sesuai acceptance criteria; responsif; konten tersedia ID & EN; lolos lint, type-check, dan build; ter-deploy di preview; diuji manual; di-merge ke `main`.

### 9.4 Roadmap Sprint

> [!NOTE]
> Rencana awal ~6 sprint. Karena ruang lingkup bertambah (bilingual, portofolio, komentar, pencarian, jadwal terbit), roadmap menjadi **Sprint 0–6 (7 minggu)**. Jika perlu tetap 6 minggu, fitur bertanda *Could* dipindah ke fase pasca-launch.

| Sprint | Sprint Goal | Deliverable |
|---|---|---|
| **Sprint 0** | Fondasi siap | Repo GitHub, Next.js + Tailwind + shadcn/ui, next-intl, project Supabase, deploy Vercel, CI GitHub Actions, design system dari brand SobatHemat, wireframe semua halaman |
| **Sprint 1** | Website publik tampil (data dummy) | Layout, navbar, footer, language switcher; Landing page semua section; About; Portofolio (list & detail) |
| **Sprint 2** | Database & autentikasi | Skema DB + migrasi + RLS, seed data; login email & Google; role Admin/Editor; layout dashboard; undang pengguna |
| **Sprint 3** | CMS konten halaman | CRUD hero, layanan, statistik, testimoni, logo klien, FAQ, kontak, about, tim, portofolio + upload gambar + urutan drag-and-drop; website membaca dari DB + revalidasi |
| **Sprint 4** | CMS artikel | CRUD artikel bilingual dengan Tiptap, kategori/tag, draft/terjadwal/terbit, SEO meta, preview; halaman artikel publik, filter kategori/tag |
| **Sprint 5** | Interaksi pengunjung | Pencarian artikel, artikel terkait, share, komentar + moderasi, form kontak + inbox, Turnstile anti-spam, dashboard overview |
| **Sprint 6** | Hardening & go-live | SEO teknis (sitemap, hreflang, structured data), optimasi performa & aksesibilitas, testing end-to-end, keep-alive cron, isi konten final, launch |

### 9.5 Product Backlog (User Stories)

Prioritas MoSCoW: **M** = Must, **S** = Should, **C** = Could.

| ID | User Story | Prio | Sprint |
|---|---|:-:|:-:|
| US-01 | Sebagai pengunjung, saya ingin melihat hero dan CTA yang jelas agar langsung paham layanan SobatHemat | M | 1 |
| US-02 | Sebagai pengunjung, saya ingin melihat daftar layanan | M | 1 |
| US-03 | Sebagai pengunjung, saya ingin melihat testimoni, logo klien, dan statistik agar yakin dengan kualitas SobatHemat | M | 1 |
| US-04 | Sebagai pengunjung, saya ingin mengenal profil & tim SobatHemat | M | 1 |
| US-05 | Sebagai pengunjung, saya ingin melihat portofolio dan studi kasus | M | 1 |
| US-06 | Sebagai pengunjung internasional, saya ingin membaca website dalam bahasa Inggris | M | 1 |
| US-07 | Sebagai pengunjung, saya ingin membaca FAQ | S | 1 |
| US-08 | Sebagai admin/editor, saya ingin login dengan email atau Google | M | 2 |
| US-09 | Sebagai admin, saya ingin mengundang editor dan mengatur role | M | 2 |
| US-10 | Sebagai admin, saya ingin mengedit konten landing page & about dalam dua bahasa tanpa coding | M | 3 |
| US-11 | Sebagai admin, saya ingin mengelola tim, testimoni, logo klien, FAQ, dan portofolio | M | 3 |
| US-12 | Sebagai admin/editor, saya ingin menulis, menyimpan draft, dan menerbitkan artikel bilingual | M | 4 |
| US-13 | Sebagai admin/editor, saya ingin menjadwalkan artikel terbit di waktu tertentu | S | 4 |
| US-14 | Sebagai admin/editor, saya ingin mengelola kategori & tag | M | 4 |
| US-15 | Sebagai pembaca, saya ingin memfilter artikel berdasarkan kategori/tag | M | 4 |
| US-16 | Sebagai pembaca, saya ingin mencari artikel dengan kata kunci | S | 5 |
| US-17 | Sebagai pembaca, saya ingin melihat artikel terkait | C | 5 |
| US-18 | Sebagai pembaca, saya ingin membagikan artikel ke media sosial | S | 5 |
| US-19 | Sebagai pembaca, saya ingin berkomentar di artikel | S | 5 |
| US-20 | Sebagai admin/editor, saya ingin memoderasi dan membalas komentar | S | 5 |
| US-21 | Sebagai pengunjung, saya ingin mengirim pesan lewat form atau WhatsApp | M | 5 |
| US-22 | Sebagai admin, saya ingin melihat dan menindaklanjuti pesan masuk di dashboard | M | 5 |
| US-23 | Sebagai admin, saya ingin melihat ringkasan aktivitas di dashboard | C | 5 |
| US-24 | Sebagai pemilik bisnis, saya ingin website mudah ditemukan di Google | M | 6 |

### 9.6 Contoh Acceptance Criteria

**US-12 — Kelola artikel**
- *Given* editor sudah login, *when* membuat artikel dan klik "Simpan Draft", *then* artikel berstatus Draft dan tidak tampil di website publik.
- *Given* artikel Draft dengan versi ID terisi, *when* klik "Terbitkan", *then* artikel tampil di `/artikel` dalam ≤ 60 detik.
- *Given* versi EN belum diisi, *when* artikel terbit, *then* artikel tidak muncul di `/en/artikel` (atau fallback sesuai pengaturan) dan dashboard menampilkan label "EN belum diisi".
- *Given* slug sudah dipakai di bahasa yang sama, *when* menyimpan, *then* sistem menampilkan error validasi.

**US-13 — Jadwal terbit**
- *Given* `published_at` diatur ke waktu mendatang, *when* disimpan, *then* status menjadi "Terjadwal" dan artikel baru tampil setelah waktu tersebut lewat.

**US-19 / US-20 — Komentar**
- *Given* pembaca mengisi nama, email, komentar, dan lolos Turnstile, *when* kirim, *then* komentar tersimpan berstatus "Menunggu" dan muncul pesan "Komentar menunggu moderasi".
- *Given* editor meng-approve komentar, *then* komentar tampil publik tanpa menampilkan email.
- *Given* editor membalas komentar, *then* balasan tampil dengan label "Tim SobatHemat".

**US-21 / US-22 — Kontak**
- *Given* pengunjung mengisi form dengan data valid, *when* kirim, *then* pesan tersimpan, tampil di inbox dashboard berstatus "Baru", dan pengunjung melihat konfirmasi.
- *Given* pengunjung klik tombol WhatsApp, *then* WhatsApp terbuka dengan nomor dan template pesan yang diatur admin.

## 10. Panduan Desain (Referensi about.gitlab.com)

- Hero besar dengan headline tegas dan dua CTA berdampingan.
- Strip logo klien tepat di bawah hero sebagai social proof.
- Section berselang-seling (terang/gelap) dengan whitespace lega dan tipografi besar.
- Kartu layanan dengan ikon konsisten dan link "Pelajari lebih lanjut".
- Angka statistik besar dan menonjol.
- Navbar sticky dengan CTA menonjol; footer kaya link.
- **Warna, logo, dan font mengikuti brand SobatHemat yang sudah ada** (aset diserahkan di Sprint 0).

## 11. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Supabase free di-pause karena idle | Data gagal dimuat | Cron keep-alive GitHub Actions; halaman publik di-cache (ISR) |
| Melebihi limit storage/bandwidth | Layanan terganggu | Kompresi WebP, `next/image`, batasi ukuran upload, pantau usage |
| ToS Vercel Hobby (non-komersial) | Akun bisa dibatasi | Arsitektur portabel; rencana cadangan Cloudflare Pages / upgrade Pro |
| Spam komentar & form kontak | Data kotor | Turnstile + honeypot + rate limit + moderasi |
| XSS dari konten artikel/komentar | Keamanan | Sanitasi HTML; komentar hanya teks polos |
| Beban isi konten dua bahasa | Konten EN tertinggal | Indikator kelengkapan terjemahan di dashboard; fallback ke ID |
| Scope creep (solo developer) | Jadwal molor | Prioritas MoSCoW; item *Could* bisa digeser ke pasca-launch |

## 12. Fase Berikutnya (Pasca-Launch)

- Notifikasi email untuk pesan & komentar baru (Resend free tier).
- Custom domain `sobathemat.id`.
- Newsletter sederhana.
- Riwayat revisi artikel.

## 13. Open Questions

1. Mohon kirim aset brand: file logo (SVG/PNG), kode warna (HEX), dan font.
2. Nomor WhatsApp, email, alamat, dan akun sosmed resmi.
3. Daftar awal anggota tim, testimoni, portofolio, dan logo klien (atau pakai placeholder dulu).
4. Siapa yang menerjemahkan konten ke bahasa Inggris?
