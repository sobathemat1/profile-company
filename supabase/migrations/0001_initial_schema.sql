-- SobatHemat.id — Initial Supabase Postgres Schema + RLS
-- Bilingual strategy: jsonb { "id": "...", "en": "..." } for page content,
-- dedicated article_translations table with Postgres Full-Text Search for articles.

create extension if not exists pgcrypto;

-- 1. Profiles & RBAC helper functions
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  avatar_url text,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and role in ('admin', 'editor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and role = 'admin'
  );
$$;

-- 2. Site Settings & Page Content Tables
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  description jsonb not null,
  deliverables jsonb not null default '[]'::jsonb,
  icon text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.stats (
  id uuid primary key default gen_random_uuid(),
  tag jsonb not null default '{}'::jsonb,
  metric text not null,
  caption jsonb not null,
  sort_order int not null default 0
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text not null,
  photo_url text,
  quote jsonb not null,
  rating int check (rating between 1 and 5),
  sort_order int not null default 0,
  is_visible boolean not null default true
);

create table if not exists public.client_logos (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text not null,
  website_url text,
  sort_order int not null default 0
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question jsonb not null,
  answer jsonb not null,
  sort_order int not null default 0,
  is_visible boolean not null default true
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role jsonb not null,
  bio jsonb not null,
  photo_url text,
  socials jsonb not null default '{}'::jsonb,
  sort_order int not null default 0
);

-- 3. Portfolios
create table if not exists public.portfolios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  client_name text not null,
  service_category text not null check (service_category in ('website', 'consulting', 'social_media')),
  outcome jsonb not null default '{}'::jsonb,
  title jsonb not null,
  summary jsonb not null,
  content jsonb not null default '{}'::jsonb,
  live_url text,
  is_featured boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_images (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0
);

-- 4. Articles, Translations & Full-Text Search
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  slug jsonb not null
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null,
  slug jsonb not null
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  thumbnail_url text,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.article_translations (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  locale text not null check (locale in ('id', 'en')),
  title text not null,
  slug text not null,
  excerpt text not null default '',
  content jsonb not null default '{}'::jsonb,
  meta_title text,
  meta_description text,
  og_image_url text,
  search_vector tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(excerpt, '')), 'B')
  ) stored,
  unique (article_id, locale),
  unique (locale, slug)
);

create index if not exists idx_article_translations_search
  on public.article_translations using gin (search_vector);

create table if not exists public.article_tags (
  article_id uuid not null references public.articles(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (article_id, tag_id)
);

-- 5. Comments & Contact Messages
create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.articles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  name text not null,
  email text not null,
  body text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'spam')),
  is_staff_reply boolean not null default false,
  created_at timestamptz not null default now()
);

-- Public-safe view that omits commenter email addresses
create or replace view public.public_comments as
select
  id,
  article_id,
  parent_id,
  name,
  body,
  is_staff_reply,
  created_at
from public.comments
where status = 'approved';

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null,
  service text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'followed_up')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.services enable row level security;
alter table public.stats enable row level security;
alter table public.testimonials enable row level security;
alter table public.client_logos enable row level security;
alter table public.faqs enable row level security;
alter table public.team_members enable row level security;
alter table public.portfolios enable row level security;
alter table public.portfolio_images enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.articles enable row level security;
alter table public.article_translations enable row level security;
alter table public.article_tags enable row level security;
alter table public.comments enable row level security;
alter table public.contact_messages enable row level security;

-- Profiles: users read own profile; admins manage all
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Public-read, Admin-write content tables
create policy "site_settings_public_read" on public.site_settings for select using (true);
create policy "site_settings_admin_write" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());

create policy "services_public_read" on public.services for select using (is_active = true or public.is_admin());
create policy "services_admin_write" on public.services for all using (public.is_admin()) with check (public.is_admin());

create policy "stats_public_read" on public.stats for select using (true);
create policy "stats_admin_write" on public.stats for all using (public.is_admin()) with check (public.is_admin());

create policy "testimonials_public_read" on public.testimonials for select using (is_visible = true or public.is_admin());
create policy "testimonials_admin_write" on public.testimonials for all using (public.is_admin()) with check (public.is_admin());

create policy "client_logos_public_read" on public.client_logos for select using (true);
create policy "client_logos_admin_write" on public.client_logos for all using (public.is_admin()) with check (public.is_admin());

create policy "faqs_public_read" on public.faqs for select using (is_visible = true or public.is_admin());
create policy "faqs_admin_write" on public.faqs for all using (public.is_admin()) with check (public.is_admin());

create policy "team_members_public_read" on public.team_members for select using (true);
create policy "team_members_admin_write" on public.team_members for all using (public.is_admin()) with check (public.is_admin());

create policy "portfolios_public_read" on public.portfolios for select using (true);
create policy "portfolios_admin_write" on public.portfolios for all using (public.is_admin()) with check (public.is_admin());

create policy "portfolio_images_public_read" on public.portfolio_images for select using (true);
create policy "portfolio_images_admin_write" on public.portfolio_images for all using (public.is_admin()) with check (public.is_admin());

-- Articles, Categories, Tags: Public read (published only), Admin & Editor write
create policy "categories_public_read" on public.categories for select using (true);
create policy "categories_staff_write" on public.categories for all using (public.is_active_staff()) with check (public.is_active_staff());

create policy "tags_public_read" on public.tags for select using (true);
create policy "tags_staff_write" on public.tags for all using (public.is_active_staff()) with check (public.is_active_staff());

create policy "articles_public_read" on public.articles
  for select using (
    (status = 'published' and (published_at is null or published_at <= now()))
    or public.is_active_staff()
  );
create policy "articles_staff_write" on public.articles
  for all using (public.is_active_staff()) with check (public.is_active_staff());

create policy "article_translations_public_read" on public.article_translations
  for select using (
    exists (
      select 1 from public.articles a
      where a.id = article_id
        and ((a.status = 'published' and (a.published_at is null or a.published_at <= now())) or public.is_active_staff())
    )
  );
create policy "article_translations_staff_write" on public.article_translations
  for all using (public.is_active_staff()) with check (public.is_active_staff());

create policy "article_tags_public_read" on public.article_tags for select using (true);
create policy "article_tags_staff_write" on public.article_tags for all using (public.is_active_staff()) with check (public.is_active_staff());

-- Comments: Public can insert pending comments; Staff (Admin & Editor) moderate & read all (including email)
create policy "comments_public_insert" on public.comments
  for insert with check (status = 'pending' and is_staff_reply = false);
create policy "comments_staff_all" on public.comments
  for all using (public.is_active_staff()) with check (public.is_active_staff());

-- Contact Messages: Public can insert new messages; Admin only reads/updates
create policy "contact_messages_public_insert" on public.contact_messages
  for insert with check (status = 'new');
create policy "contact_messages_admin_all" on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());
