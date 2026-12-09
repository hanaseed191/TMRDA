-- =====================================================================
-- TMRDA Public Profile Website & CMS Tables
-- Run after 001_tmrda_v2.sql (Supabase → SQL Editor). Safe to re-run.
-- =====================================================================

-- 1. Singleton institution profile & site settings (JSONB)
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2. Hero cover banners (managed by admin)
create table if not exists site_covers (
  id serial primary key,
  title text not null,
  subtitle text not null default '',
  badge text not null default '',
  cta_label text not null default 'สมัครหลักสูตร',
  cta_href text not null default '/training',
  image_url text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Blog / News / Training announcements
create table if not exists site_posts (
  id serial primary key,
  title text not null,
  slug text not null unique,
  category text not null default 'news' check (category in ('training', 'news', 'article')),
  excerpt text not null default '',
  content text not null default '',
  cover_url text not null default '',
  author_name text not null default 'TMRDA',
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. MOU Training & Company partners
create table if not exists site_mou_partners (
  id serial primary key,
  name text not null,
  category text not null default 'company' check (category in ('company', 'institution', 'government')),
  description text not null default '',
  logo_url text not null default '',
  website_url text not null default '',
  mou_year text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 5. Knowledge Base downloadable PDFs & documents
create table if not exists site_documents (
  id serial primary key,
  title text not null,
  category text not null default 'competency' check (category in ('competency', 'dsd', 'btech', 'other')),
  description text not null default '',
  file_url text not null,
  file_name text not null default '',
  file_size text not null default '',
  file_type text not null default 'PDF',
  download_count int not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

-- Public read/write grants consistent with existing TMRDA anon client architecture
grant select, insert, update, delete on site_settings, site_covers, site_posts, site_mou_partners, site_documents to anon, authenticated;
grant usage, select on sequence site_covers_id_seq, site_posts_id_seq, site_mou_partners_id_seq, site_documents_id_seq to anon, authenticated;

-- Atomic download counter increment for Knowledge Base PDFs
create or replace function tmrda_increment_doc_download(p_doc_id int) returns void
language sql security definer set search_path = public as $$
  update site_documents set download_count = coalesce(download_count, 0) + 1 where id = p_doc_id;
$$;
grant execute on function tmrda_increment_doc_download(int) to anon, authenticated;

-- Ensure storage bucket allows public media/PDF uploads under site_media/
insert into storage.buckets (id, name, public)
values ('documents', 'documents', true)
on conflict (id) do update set public = true;

notify pgrst, 'reload schema';
