#!/usr/bin/env node
import fs from 'fs';

const schema = fs.readFileSync('supabase/schema.sql', 'utf8');
const m1 = fs.readFileSync('supabase/migrations/001_tmrda_v2.sql', 'utf8');
const m2 = fs.readFileSync('supabase/migrations/002_auto_practical_round.sql', 'utf8');
const m3 = fs.readFileSync('supabase/migrations/003_cms_profile.sql', 'utf8');

function adapt(sql) {
  return sql
    .replace(
      /insert into storage\.buckets[\s\S]*?on conflict \(id\) do update set public = true;/gi,
      '-- (local disk storage is used instead of Supabase Storage)'
    )
    .replace(/drop policy if exists "tmrda_documents_[^"]+" on storage\.objects;\r?\n?/gi, '')
    .replace(/create policy "tmrda_documents_[^"]+" on storage\.objects[^;]+;\r?\n?/gi, '')
    .replace(/notify pgrst,\s*'reload schema';/gi, '-- (standalone PostgreSQL)')
    .replace(
      /create extension if not exists pgcrypto with schema extensions;/gi,
      'create schema if not exists extensions;\ncreate extension if not exists pgcrypto with schema extensions;'
    )
    .replace(
      /if current_user not in \('anon', 'authenticated'\) then/gi,
      "if current_user not in ('anon', 'authenticated', 'tmrda_app') then"
    )
    .replace(/\banon,\s*authenticated\b/gi, 'tmrda_app');
}

const header = `-- =====================================================================
-- TMRDA Standalone PostgreSQL 16 Bootstrap SQL (Self-Hosted / Windows Server)
-- Generated from schema.sql + 001_tmrda_v2.sql + 002_auto_practical_round.sql + 003_cms_profile.sql
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'tmrda_app') then
    create role tmrda_app login password 'TmrdaPg2026!ChangeMe';
  end if;
end $$;

grant usage on schema public, extensions to tmrda_app;
`;

const footer = `
-- Grants for tmrda_app on base lookup & application tables
grant select, insert, update, delete on
  gender_list, heq_list, physical_list, physical_disabled_list,
  provinces, districts, subdistricts, training, histories_labor,
  test_form, test_form_history, users_disability
to tmrda_app;
grant usage, select on all sequences in schema public to tmrda_app;
`;

const combined = [
  header,
  '-- >>> PART 1: Base Schema (schema.sql)',
  schema,
  '-- >>> PART 2: TMRDA v2 Migration (001_tmrda_v2.sql)',
  adapt(m1),
  '-- >>> PART 3: Auto Practical Round (002_auto_practical_round.sql)',
  adapt(m2),
  '-- >>> PART 4: CMS & Public Profile (003_cms_profile.sql)',
  adapt(m3),
  footer,
].join('\n\n');

fs.writeFileSync('supabase/postgres_standalone.sql', combined, 'utf8');
console.log('Generated supabase/postgres_standalone.sql (' + combined.length + ' bytes)');
