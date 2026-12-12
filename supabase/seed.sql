-- SobatHemat.id — Idempotent Initial Seed Data (Sprint 2)
-- Run after 0001_initial_schema.sql

-- 1. Site Settings (hero, about, contact, seo_default, socials)
insert into public.site_settings (key, value)
values
  (
    'hero',
    '{
      "badge": {"id": "AGENCY IT · FREE-TIER READY", "en": "IT AGENCY · FREE-TIER READY"},
      "headline": {"id": "Website Cepat, IT Hemat, Sosmed Terarah.", "en": "Fast Websites, Lean IT, Focused Social Media."},
      "subheadline": {"id": "Kami membantu UMKM dan startup membangun company profile bilingual dengan CMS sendiri, memangkas biaya cloud, dan mengubah konten sosial media menjadi lead WhatsApp.", "en": "We help SMBs and startups launch bilingual company websites with a built-in CMS, cut cloud bills, and turn social content into WhatsApp leads."},
      "cta_primary": {"id": "Konsultasi Gratis", "en": "Free Consultation"},
      "cta_secondary": {"id": "Lihat Layanan", "en": "Explore Services"}
    }'::jsonb
  ),
  (
    'about',
    '{
      "story": {"id": "SobatHemat.id lahir dari keyakinan bahwa UMKM dan startup tidak perlu membayar biaya server mahal untuk memiliki website cepat dan sistem digital yang rapi.", "en": "SobatHemat.id was founded on the belief that SMBs and startups should not overpay for servers just to own a fast, maintainable web presence."},
      "vision": {"id": "Menjadi partner teknologi paling efisien bagi bisnis bertumbuh di Indonesia dan Asia Tenggara.", "en": "To be the most capital-efficient technology partner for growing businesses across Indonesia and Southeast Asia."},
      "mission": {"id": "Menghadirkan website modern berbasis arsitektur serverless, konsultasi IT transparan, dan konten digital yang terukur.", "en": "Delivering modern serverless websites, transparent IT consulting, and measurable digital content."}
    }'::jsonb
  ),
  (
    'contact',
    '{
      "email": "halo@sobathemat.id",
      "whatsapp": "6281234567890",
      "whatsapp_template": {"id": "Halo SobatHemat, saya ingin konsultasi gratis mengenai layanan Anda.", "en": "Hi SobatHemat, I would like a free consultation about your services."},
      "address": {"id": "Jakarta & Remote Indonesia", "en": "Jakarta & Remote Indonesia"}
    }'::jsonb
  ),
  (
    'socials',
    '{
      "instagram": "https://instagram.com/sobathemat.id",
      "linkedin": "https://linkedin.com/company/sobathemat",
      "github": "https://github.com/sobathemat"
    }'::jsonb
  ),
  (
    'seo_default',
    '{
      "title": {"id": "SobatHemat.id — Jasa Website, Konsultasi IT & Manajemen Sosmed", "en": "SobatHemat.id — Web Development, IT Consulting & Social Media"},
      "description": {"id": "Agency IT untuk UMKM dan startup: website cepat dengan CMS bilingual, konsultasi IT hemat cloud, dan manajemen konten media sosial.", "en": "IT agency for SMBs and startups: fast bilingual CMS websites, lean cloud consulting, and social media management."}
    }'::jsonb
  )
on conflict (key) do nothing;

-- 2. Services (3 Pillars)
insert into public.services (id, title, description, deliverables, icon, sort_order, is_active)
values
  (
    '11111111-1111-4111-8111-111111111101',
    '{"id": "Pembuatan Website & CMS", "en": "Website & Bilingual CMS"}'::jsonb,
    '{"id": "Company profile, landing page, & CMS bilingual yang mudah dikelola tanpa coding.", "en": "Company profiles, landing pages, and bilingual CMS you can edit without touching code."}'::jsonb,
    '{"id": ["Desain responsif mobile-first (Lighthouse >= 90)", "Dashboard CMS Admin & Editor (bilingual ID & EN)", "Setup SEO teknis, sitemap, dan formulir kontak anti-spam"], "en": ["Mobile-first responsive design (Lighthouse >= 90)", "Admin & Editor CMS dashboard (bilingual ID & EN)", "Technical SEO, sitemap, and Turnstile anti-spam forms"]}'::jsonb,
    'Globe',
    1,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    '{"id": "Konsultasi IT & Cloud Hemat", "en": "IT Consulting & Lean Cloud"}'::jsonb,
    '{"id": "Audit performa, migrasi arsitektur serverless, dan optimasi biaya infrastruktur.", "en": "Performance audits, serverless migrations, and cloud cost optimization."}'::jsonb,
    '{"id": ["Audit Core Web Vitals, query database, & keamanan RLS", "Blueprint migrasi arsitektur hemat biaya", "Pendampingan implementasi bersama tim internal Anda"], "en": ["Core Web Vitals, Postgres query, and RLS security audit", "Cost-optimized architecture migration blueprint", "Hands-on implementation pairing with your team"]}'::jsonb,
    'Cpu',
    2,
    true
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    '{"id": "Manajemen Konten Sosmed", "en": "Social Media Content Management"}'::jsonb,
    '{"id": "Riset topik, kalender editorial, produksi desain carousel/reels, & analitik.", "en": "Topic research, editorial calendars, carousel/reels production, and analytics."}'::jsonb,
    '{"id": ["Kalender editorial & riset kata kunci bulanan", "Desain carousel, naskah reels, dan copywriting brand", "Laporan performa jangkauan organik & konversi WA"], "en": ["Monthly editorial calendar and topic research", "Carousel design, short-form scripts, and brand copy", "Monthly organic reach and WhatsApp conversion report"]}'::jsonb,
    'Share2',
    3,
    true
  )
on conflict (id) do nothing;

-- 3. Stats
insert into public.stats (id, tag, metric, caption, sort_order)
values
  ('22222222-2222-4222-8222-222222222201', '{"id": "Proyek Rilis", "en": "Projects Shipped"}'::jsonb, '54+', '{"id": "Website & audit sistem untuk UMKM dan startup", "en": "Websites and technical audits for SMBs and startups"}'::jsonb, 1),
  ('22222222-2222-4222-8222-222222222202', '{"id": "Klien Puas", "en": "Client Satisfaction"}'::jsonb, '98%', '{"id": "Performa diukur dari kecepatan & konversi nyata", "en": "Measured by real load speed and lead conversion"}'::jsonb, 2),
  ('22222222-2222-4222-8222-222222222203', '{"id": "Rata-rata LCP", "en": "Average LCP"}'::jsonb, '<1.8s', '{"id": "Optimasi Core Web Vitals & ISR siap SEO", "en": "Core Web Vitals tuned with ISR for search engines"}'::jsonb, 3),
  ('22222222-2222-4222-8222-222222222204', '{"id": "Efisiensi Cloud", "en": "Cloud Savings"}'::jsonb, '65%', '{"id": "Penghematan biaya server dengan arsitektur modern", "en": "Lower server bills through lean serverless design"}'::jsonb, 4)
on conflict (id) do nothing;

-- 4. FAQs
insert into public.faqs (id, question, answer, sort_order, is_visible)
values
  ('33333333-3333-4333-8333-333333333301', '{"id": "Apakah website sudah punya panel admin untuk edit konten sendiri?", "en": "Does the website include an admin panel to edit content ourselves?"}'::jsonb, '{"id": "Ya. Setiap website dilengkapi CMS bawaan untuk mengedit teks, gambar, portofolio, dan artikel dalam bahasa Indonesia & Inggris tanpa coding.", "en": "Yes. Every build ships with a built-in bilingual CMS so you can edit pages, portfolios, and articles in Indonesian and English without touching code."}'::jsonb, 1, true),
  ('33333333-3333-4333-8333-333333333302', '{"id": "Bagaimana jika saya belum punya domain, server, atau desain?", "en": "What if we do not have a domain, server, or UI design yet?"}'::jsonb, '{"id": "Kami bantu siapkan semuanya mulai dari riset struktur, desain UI/UX di Figma, setup arsitektur cloud free-tier, hingga penyambungan domain.", "en": "We handle everything end-to-end: structure planning, Figma UI/UX design, free-tier cloud setup, and custom domain configuration."}'::jsonb, 2, true),
  ('33333333-3333-4333-8333-333333333303', '{"id": "Berapa lama proses pengerjaan website company profile?", "en": "How long does it take to build a company profile website?"}'::jsonb, '{"id": "Rata-rata 2–4 minggu dengan metode Agile mingguan, termasuk preview link yang bisa Anda pantau dan pelatihan penggunaan CMS.", "en": "Typically 2–4 weeks in weekly Agile sprints, complete with live preview URLs and CMS onboarding."}'::jsonb, 3, true),
  ('33333333-3333-4333-8333-333333333304', '{"id": "Apakah konten bisa dikelola dalam dua bahasa (ID & EN)?", "en": "Can all content be managed in both Indonesian and English?"}'::jsonb, '{"id": "Ya. Seluruh modul CMS mendukung input terpisah untuk Bahasa Indonesia dan Bahasa Inggris, lengkap dengan indikator kelengkapan terjemahan.", "en": "Yes. Every CMS module supports separate ID and EN fields with translation completeness indicators."}'::jsonb, 4, true)
on conflict (id) do nothing;

-- 5. Team Members
insert into public.team_members (id, name, role, bio, socials, sort_order)
values
  ('44444444-4444-4444-8444-444444444401', 'Angger Pratama', '{"id": "Founder & Full-Stack Architect", "en": "Founder & Full-Stack Architect"}'::jsonb, '{"id": "Fokus pada arsitektur Next.js, Supabase RLS, dan optimasi performa web.", "en": "Focused on Next.js architecture, Supabase RLS security, and web performance."}'::jsonb, '{"linkedin": "https://linkedin.com"}'::jsonb, 1),
  ('44444444-4444-4444-8444-444444444402', 'Nadia Kusuma', '{"id": "Content & Social Strategist", "en": "Content & Social Strategist"}'::jsonb, '{"id": "Merancang kalender editorial B2B dan kampanye organik berbasis data.", "en": "Designs B2B editorial calendars and data-backed organic content campaigns."}'::jsonb, '{"linkedin": "https://linkedin.com"}'::jsonb, 2),
  ('44444444-4444-4444-8444-444444444403', 'Dimas Wijaya', '{"id": "UI/UX & Frontend Engineer", "en": "UI/UX & Frontend Engineer"}'::jsonb, '{"id": "Membangun antarmuka aksesibel, desain sistem, dan pengalaman responsif.", "en": "Crafts accessible interfaces, design systems, and responsive frontends."}'::jsonb, '{"linkedin": "https://linkedin.com"}'::jsonb, 3)
on conflict (id) do nothing;

-- 6. Testimonials
insert into public.testimonials (id, name, position, quote, rating, sort_order, is_visible)
values
  ('55555555-5555-4555-8555-555555555501', 'Siti Rahma', 'Founder, KopiNusa Roastery', '{"id": "Setelah pindah ke arsitektur baru dari SobatHemat, loading website jauh lebih cepat dan buyer luar negeri lebih mudah menghubungi kami.", "en": "After migrating to SobatHemat''s new architecture, load times dropped dramatically and international buyers reach out much faster."}'::jsonb, 5, 1, true),
  ('55555555-5555-4555-8555-555555555502', 'Hendra Wijaya', 'CTO, LogiFast Indonesia', '{"id": "Audit database dan serverless mereka memangkas tagihan cloud bulanan kami lebih dari 60% tanpa downtime.", "en": "Their database and serverless audit cut our monthly cloud bill by over 60% with zero downtime."}'::jsonb, 5, 2, true)
on conflict (id) do nothing;

-- 7. Portfolios
insert into public.portfolios (id, slug, client_name, service_category, outcome, title, summary, content, live_url, is_featured, sort_order)
values
  (
    '66666666-6666-4666-8666-666666666601',
    'kopinusa-roastery-b2b',
    'KOPINUSA ROASTERY',
    'website',
    '{"id": "+185% Lead Masuk", "en": "+185% Inbound Leads"}'::jsonb,
    '{"id": "Website Company Profile & Katalog B2B Bilingual", "en": "Bilingual B2B Company Profile & Coffee Export Catalog"}'::jsonb,
    '{"id": "Migrasi dari web lambat ke Next.js ISR + CMS Admin. Skor Lighthouse naik dari 48 ke 99 dalam 3 minggu.", "en": "Migrated a slow legacy site to Next.js ISR + custom CMS. Lighthouse jumped from 48 to 99 in 3 weeks."}'::jsonb,
    '{"challenge": {"id": "Website lama memakan waktu muat >6 detik di seluler.", "en": "Legacy site took over 6 seconds to load on mobile."}, "solution": {"id": "Dibangun ulang dengan Next.js App Router + Supabase CMS.", "en": "Rebuilt on Next.js App Router + Supabase CMS."}}'::jsonb,
    'https://sobathemat.vercel.app',
    true,
    1
  ),
  (
    '66666666-6666-4666-8666-666666666602',
    'logifast-serverless-audit',
    'LOGIFAST INDONESIA',
    'consulting',
    '{"id": "Hemat Rp 42 Jt/thn", "en": "Saved $2.8k/year"}'::jsonb,
    '{"id": "Audit Cloud & Optimasi Arsitektur Serverless", "en": "Cloud Audit & Serverless Architecture Optimization"}'::jsonb,
    '{"id": "Restrukturisasi database Postgres & migrasi beban kerja serverless tanpa downtime.", "en": "Postgres indexing overhaul and zero-downtime migration to edge serverless workloads."}'::jsonb,
    '{"challenge": {"id": "VM 24/7 membuat tagihan cloud membengkak.", "en": "Always-on VMs inflated cloud bills."}, "solution": {"id": "Audit query lambat & edge caching.", "en": "Slow SQL audit & edge caching."}}'::jsonb,
    null,
    true,
    2
  ),
  (
    '66666666-6666-4666-8666-666666666603',
    'kliniksehat-content-engine',
    'KLINIKSEHAT+',
    'social_media',
    '{"id": "+310% Organic Reach", "en": "+310% Organic Reach"}'::jsonb,
    '{"id": "Strategi Konten Edukasi Reels & Carousel 90 Hari", "en": "90-Day Educational Reels & Carousel Content Engine"}'::jsonb,
    '{"id": "Produksi 24 konten/bulan yang meningkatkan booking konsultasi WhatsApp hingga 3x.", "en": "24 structured educational posts per month that tripled WhatsApp bookings."}'::jsonb,
    '{"challenge": {"id": "Feed hanya berisi promo diskon tanpa edukasi.", "en": "Feed only posted generic discounts."}, "solution": {"id": "3 pilar edukasi mingguan & CTA WhatsApp terukur.", "en": "3-pillar weekly education & trackable WA CTAs."}}'::jsonb,
    null,
    true,
    3
  )
on conflict (id) do nothing;

-- 8. Categories & Tags
insert into public.categories (id, name, slug)
values
  ('77777777-7777-4777-8777-777777777701', '{"id": "Web Dev", "en": "Web Dev"}'::jsonb, '{"id": "web-dev", "en": "web-dev"}'::jsonb),
  ('77777777-7777-4777-8777-777777777702', '{"id": "Cloud & Infra", "en": "Cloud & Infra"}'::jsonb, '{"id": "cloud-infra", "en": "cloud-infra"}'::jsonb),
  ('77777777-7777-4777-8777-777777777703', '{"id": "Sosial Media", "en": "Social Media"}'::jsonb, '{"id": "sosial-media", "en": "social-media"}'::jsonb)
on conflict (id) do nothing;

insert into public.tags (id, name, slug)
values
  ('88888888-8888-4888-8888-888888888801', '{"id": "Next.js", "en": "Next.js"}'::jsonb, '{"id": "nextjs", "en": "nextjs"}'::jsonb),
  ('88888888-8888-4888-8888-888888888802', '{"id": "Supabase", "en": "Supabase"}'::jsonb, '{"id": "supabase", "en": "supabase"}'::jsonb),
  ('88888888-8888-4888-8888-888888888803', '{"id": "SEO", "en": "SEO"}'::jsonb, '{"id": "seo", "en": "seo"}'::jsonb)
on conflict (id) do nothing;

-- 9. Sample Articles & Translations (1 complete ID+EN, 1 scheduled ID-only, 1 draft ID-only)
insert into public.articles (id, category_id, status, published_at)
values
  ('99999999-9999-4999-8999-999999999901', '77777777-7777-4777-8777-777777777701', 'published', now() - interval '2 days'),
  ('99999999-9999-4999-8999-999999999902', '77777777-7777-4777-8777-777777777702', 'scheduled', now() + interval '5 days'),
  ('99999999-9999-4999-8999-999999999903', '77777777-7777-4777-8777-777777777703', 'draft', null)
on conflict (id) do nothing;

insert into public.article_translations (id, article_id, locale, title, slug, excerpt, content)
values
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
    '99999999-9999-4999-8999-999999999901',
    'id',
    'Tips Website Company Profile Cepat (2027)',
    'tips-website-company-profile-cepat-2027',
    'Panduan praktis optimasi Core Web Vitals, struktur heading, serta penggunaan ISR agar halaman bisnis selalu cepat.',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Dengan Next.js App Router dan ISR, halaman company profile disajikan instan dari edge CDN."}]}]}'::jsonb
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02',
    '99999999-9999-4999-8999-999999999901',
    'en',
    'Fast Company Profile Website Tips (2027)',
    'fast-company-profile-website-tips-2027',
    'A practical guide to Core Web Vitals, semantic headings, and ISR so your business site loads fast.',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"With Next.js App Router and ISR, business pages are served instantly from edge CDNs."}]}]}'::jsonb
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03',
    '99999999-9999-4999-8999-999999999902',
    'id',
    'Checklist Database & Cloud Gratis UMKM',
    'checklist-database-cloud-gratis-umkm',
    'Strategi menjaga Supabase dan Vercel free tier tetap responsif, aman dengan RLS, dan bebas auto-pause.',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Gunakan GitHub Actions cron tiap 3 hari untuk ping /api/health."}]}]}'::jsonb
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa04',
    '99999999-9999-4999-8999-999999999903',
    'id',
    'Formula Konten Carousel & Reels B2B',
    'formula-konten-carousel-reels-b2b',
    'Kerangka hook, studi kasus singkat, dan CTA WhatsApp yang meningkatkan konversi organik.',
    '{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Mulai dari satu masalah konkret yang dialami calon klien."}]}]}'::jsonb
  )
on conflict (article_id, locale) do nothing;

-- 10. Sample Comments (pending moderation)
insert into public.comments (id, article_id, name, email, body, status, is_staff_reply)
values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01', '99999999-9999-4999-8999-999999999901', 'Andi Pratama', 'andi@example.com', 'Apakah CMS-nya mendukung upload WebP otomatis?', 'pending', false),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb02', '99999999-9999-4999-8999-999999999901', 'Rina Kusuma', 'rina@example.com', 'Terima kasih checklist Supabase keep-alive-nya!', 'pending', false)
on conflict (id) do nothing;

-- 11. Sample Contact Messages (inbox queue)
insert into public.contact_messages (id, name, email, phone, service, message, status)
values
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccc', 'Siti Rahma (Kopi Nusantara)', 'siti@kopinusa.co.id', '6281298765432', 'Pembuatan Website', 'Ingin migrasi company profile ke Next.js bilingual.', 'new'),
  ('cccccccc-cccc-4ccc-8ccc-cccccccccccd', 'Hendra Wijaya (LogiFast)', 'hendra@logifast.id', '6281122334455', 'Konsultasi IT', 'Butuh audit query Postgres dan optimasi biaya server.', 'read'),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccce', 'Dr. Maya (KlinikSehat+)', 'maya@kliniksehat.id', '6281355667788', 'Manajemen Sosmed', 'Tertarik paket 24 konten edukasi per bulan.', 'followed_up')
on conflict (id) do nothing;
