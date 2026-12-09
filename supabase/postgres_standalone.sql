-- =====================================================================
-- TMRDA — Standalone PostgreSQL 16 Schema (Windows Server / Self-hosted)
-- Combines schema.sql + 001_tmrda_v2.sql + 002_auto_practical_round.sql
-- + 003_cms_profile.sql without Supabase-only storage/PostgREST commands.
-- Safe to re-run (idempotent).
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

-- ---------------------------------------------------------------------
-- 1. Lookup tables
-- ---------------------------------------------------------------------
create table if not exists gender_list (
  id serial primary key,
  gender_name_th varchar(50) not null,
  gender_name_en varchar(50) not null
);

insert into gender_list (id, gender_name_th, gender_name_en) values
  (1, 'ชาย', 'Male'),
  (2, 'หญิง', 'Female'),
  (3, 'อื่นๆ', 'Other')
on conflict (id) do nothing;

create table if not exists heq_list (
  id serial primary key,
  heq_name_th varchar(255) not null,
  heq_name_en varchar(255) default ''
);

insert into heq_list (id, heq_name_th, heq_name_en) values
  (1, 'ประถมศึกษา', 'Primary School'),
  (2, 'มัธยมศึกษาตอนต้น', 'Junior High School'),
  (3, 'มัธยมศึกษาตอนปลาย / ปวช.', 'Senior High School / Vocational Certificate'),
  (4, 'อนุปริญญา / ปวส.', 'Diploma / High Vocational Certificate'),
  (5, 'ปริญญาตรี', 'Bachelor Degree'),
  (6, 'ปริญญาโท', 'Master Degree'),
  (7, 'ปริญญาเอก', 'Doctoral Degree')
on conflict (id) do nothing;

create table if not exists physical_list (
  id serial primary key,
  physical_name_th varchar(255) not null,
  physical_name_en varchar(255) default ''
);

insert into physical_list (id, physical_name_th, physical_name_en) values
  (1, 'ปกติ', 'Normal'),
  (2, 'ผู้พิการ', 'Disabled')
on conflict (id) do nothing;

create table if not exists physical_disabled_list (
  id serial primary key,
  physical_name_th varchar(255) not null,
  physical_name_en varchar(255) default ''
);

insert into physical_disabled_list (id, physical_name_th, physical_name_en) values
  (1, 'ทางการเห็น', 'Visual Disability'),
  (2, 'ทางการได้ยินหรือสื่อความหมาย', 'Hearing or Communication Disability'),
  (3, 'ทางการเคลื่อนไหวหรือทางร่างกาย', 'Physical or Mobility Disability'),
  (4, 'ทางจิตใจหรือพฤติกรรม', 'Psychological or Behavioral Disability'),
  (5, 'ทางสติปัญญา', 'Intellectual Disability'),
  (6, 'ทางการเรียนรู้', 'Learning Disability'),
  (7, 'ออทิสติก', 'Autistic')
on conflict (id) do nothing;

create table if not exists provinces (
  id serial primary key,
  province_name varchar(255) not null
);

create table if not exists districts (
  id serial primary key,
  of_province_id int not null references provinces(id) on delete cascade,
  district_name varchar(255) not null
);

create table if not exists subdistricts (
  id serial primary key,
  of_district_id int not null references districts(id) on delete cascade,
  subdistrict_name varchar(255) not null,
  zip_code varchar(10) not null
);

-- ---------------------------------------------------------------------
-- 2. Core domain tables
-- ---------------------------------------------------------------------
create table if not exists users (
  id serial primary key,
  th_human_number varchar(13) unique not null,
  first_name_th varchar(255) not null,
  last_name_th varchar(255) not null,
  first_name_en varchar(255) default '',
  last_name_en varchar(255) default '',
  title_th varchar(50) default 'นาย',
  title_en varchar(50) default 'Mr.',
  gender_id int default 1 references gender_list(id),
  sex_name varchar(50) default 'ชาย',
  nationality_name varchar(100) default 'ไทย',
  birth_day timestamp not null default now(),
  phone_number varchar(20) not null default '-',
  email varchar(255) not null,
  password_hash varchar(255) default 'password123',
  house_number varchar(50) not null default '-',
  house_group int default 0,
  road_name varchar(100) default '',
  alley_name varchar(100) default '',
  subdistrict_id int references subdistricts(id),
  district_id int references districts(id),
  province_id int references provinces(id),
  heq_id int default 1 references heq_list(id),
  branch_name varchar(255) default '',
  physical_id int default 1 references physical_list(id),
  id_photo_file_pathname text default null,
  identification_file_pathname text default null,
  eq_file_pathname text default null,
  is_allowed int default 1,
  is_admin int default 0,
  status_id int default 1,
  redirect_tag varchar(50) default 'user',
  role varchar(20) not null default 'user' check (role in ('user', 'admin', 'director', 'evaluator')),
  position_title varchar(255) default '',
  province_name varchar(255) default '',
  district_name varchar(255) default '',
  subdistrict_name varchar(255) default '',
  zip_code varchar(10) default '',
  education_level varchar(255) default '',
  disability_types text default '',
  created_at timestamptz default now()
);

create table if not exists users_disability (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  physical_disabled_id int not null references physical_disabled_list(id)
);

create table if not exists training (
  id serial primary key,
  agency_name varchar(255) not null default '',
  course_name varchar(255) not null,
  course_name_en varchar(255) default '',
  traning_hours int default 0,
  branch_name varchar(255) default '',
  level_name varchar(255) default '',
  startswith_date date default null,
  endswith_date date default null,
  between_date varchar(255) default '',
  limit_course int default 30,
  executive_name varchar(255) default '',
  description text default '',
  location varchar(255) default '',
  is_published boolean default true,
  created_at timestamptz default now()
);

create table if not exists apply_training (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  history_id int default 0,
  training_id int not null references training(id) on delete cascade,
  training_type varchar(100) default 'ปกติ',
  applicant_type varchar(100) default 'ประชาชนทั่วไป',
  is_skill_testing boolean default false,
  is_accept int default 0,
  status varchar(50) default 'รอพิจารณา',
  reviewed_at timestamptz,
  practical_round_id int,
  theory_score numeric,
  theory_max numeric,
  theory_passed boolean,
  practical_score numeric,
  practical_max numeric,
  practical_passed boolean,
  result_status varchar(20) not null default 'pending',
  approval_status varchar(20) not null default 'none',
  submitted_at timestamptz,
  approved_by int,
  approved_by_name varchar(255),
  approved_by_title varchar(255),
  approved_at timestamptz,
  approval_note text,
  certificate_no varchar(50),
  created_at timestamptz default now(),
  unique (user_id, training_id)
);

create table if not exists histories_labor (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  is_have_job varchar(50) default 'ทำงาน',
  labor_status varchar(100) default 'ภาคเอกชน',
  labor_salary varchar(100) default '1 - 5,000 บาท',
  occupation varchar(255) default '',
  position varchar(255) default '',
  year_of_service varchar(50) default '',
  agency_name varchar(255) default '',
  province_id int default 1,
  phone_number varchar(50) default '',
  industrial_groups_working varchar(255) default 'การแปรรูปอาหาร',
  not_have_job_status varchar(255) default '',
  known_source_of_training varchar(255) default 'โทรทัศน์',
  is_accept_publish varchar(50) default 'ยินยอมเปิดเผย',
  is_want_job varchar(50) default 'ไม่ต้องการ',
  is_want_job_inside varchar(50) default 'ไม่ต้องการ',
  accept_job_position varchar(255) default '',
  accept_job_industry varchar(255) default '',
  accept_job_in_country_name varchar(255) default '',
  created_at timestamptz default now()
);

create table if not exists test_form (
  id serial primary key,
  training_id int not null references training(id) on delete cascade,
  exam_type varchar(20) not null default 'theory',
  title varchar(255) not null,
  description text default '',
  time_limit_minutes int default 60,
  passing_percentage numeric default 70,
  total_score numeric default 100,
  score_knowledge_max numeric default 40,
  score_practice_max numeric default 60,
  is_active boolean default true,
  exam_start_date timestamptz,
  exam_end_date timestamptz,
  max_attempts int not null default 1,
  show_answers boolean not null default true,
  randomize_questions boolean default false,
  randomize_choices boolean default false,
  questions jsonb default '[]'::jsonb,
  practical_items jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists sessions (
  token uuid primary key default gen_random_uuid(),
  user_id int not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days'
);

create table if not exists exam_attempts (
  id serial primary key,
  user_id int not null references users(id) on delete cascade,
  training_id int not null references training(id) on delete cascade,
  test_form_id int references test_form(id) on delete set null,
  application_id int references apply_training(id) on delete cascade,
  question_snapshot jsonb not null default '[]'::jsonb,
  answers jsonb not null default '{}'::jsonb,
  manual_scores jsonb not null default '{}'::jsonb,
  auto_score numeric not null default 0,
  score numeric not null default 0,
  max_score numeric not null default 0,
  percent numeric not null default 0,
  passing_percentage numeric not null default 0,
  passed boolean,
  needs_review boolean not null default false,
  status varchar(20) not null default 'in_progress',
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  graded_by int,
  graded_at timestamptz
);
create index if not exists exam_attempts_user_idx on exam_attempts(user_id, training_id);

create table if not exists practical_rounds (
  id serial primary key,
  training_id int not null references training(id) on delete cascade,
  test_form_id int not null references test_form(id) on delete cascade,
  name varchar(255) not null,
  exam_date date,
  start_time varchar(10) default '09:00',
  location varchar(255) default '',
  evaluator_ids int[] not null default '{}',
  status varchar(20) not null default 'open',
  created_at timestamptz not null default now(),
  constraint practical_rounds_max_3_evaluators check (coalesce(array_length(evaluator_ids, 1), 0) <= 3)
);

create table if not exists practical_scores (
  id serial primary key,
  round_id int not null references practical_rounds(id) on delete cascade,
  application_id int not null references apply_training(id) on delete cascade,
  evaluator_id int not null references users(id) on delete cascade,
  item_scores jsonb not null default '{}'::jsonb,
  total numeric not null default 0,
  max_total numeric not null default 0,
  comment text default '',
  status varchar(20) not null default 'draft',
  updated_at timestamptz not null default now(),
  unique (round_id, application_id, evaluator_id)
);

-- ---------------------------------------------------------------------
-- 3. Public Website CMS tables
-- ---------------------------------------------------------------------
create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists site_covers (
  id serial primary key,
  title text not null,
  subtitle text not null default '',
  badge text not null default '',
  cta_label text not null default 'ดูหัวข้ออบรม',
  cta_href text not null default '/training',
  image_url text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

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

-- ---------------------------------------------------------------------
-- 4. Triggers (exam guard + auto practical round)
-- ---------------------------------------------------------------------
create or replace function tmrda_attempt_guard() returns trigger
language plpgsql set search_path = public as $$
declare
  f test_form;
  app apply_training;
  used int;
  dl timestamptz;
begin
  -- Sync/admin migrations run as postgres; app requests run as tmrda_app
  if current_user not in ('tmrda_app', 'anon', 'authenticated') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    select * into f from test_form where id = new.test_form_id;
    if not found or f.exam_type <> 'theory' then raise exception 'NOT_FOUND'; end if;
    select * into app from apply_training where id = new.application_id;
    if not found or app.user_id <> new.user_id or app.training_id <> f.training_id or app.status <> 'อนุมัติ' then
      raise exception 'NOT_ELIGIBLE';
    end if;
    if not f.is_active
       or (f.exam_start_date is not null and now() < f.exam_start_date)
       or (f.exam_end_date is not null and now() > f.exam_end_date) then
      raise exception 'EXAM_CLOSED';
    end if;
    if exists (select 1 from exam_attempts where user_id = new.user_id and training_id = f.training_id and status = 'in_progress') then
      raise exception 'ATTEMPT_IN_PROGRESS';
    end if;
    select count(*) into used from exam_attempts where user_id = new.user_id and test_form_id = f.id;
    if used >= coalesce(f.max_attempts, 1) then raise exception 'NO_ATTEMPTS_LEFT'; end if;

    dl := now() + make_interval(mins => greatest(1, f.time_limit_minutes));
    if f.exam_end_date is not null and f.exam_end_date < dl then dl := f.exam_end_date; end if;
    new.training_id := f.training_id;
    new.passing_percentage := f.passing_percentage;
    new.status := 'in_progress';
    new.started_at := now();
    new.deadline_at := dl;
    new.submitted_at := null;
    new.manual_scores := '{}'::jsonb;
    return new;
  end if;

  new.user_id := old.user_id;
  new.training_id := old.training_id;
  new.test_form_id := old.test_form_id;
  new.application_id := old.application_id;
  new.question_snapshot := old.question_snapshot;
  new.started_at := old.started_at;
  new.deadline_at := old.deadline_at;
  new.passing_percentage := old.passing_percentage;

  if new.answers is distinct from old.answers then
    if old.status <> 'in_progress' then raise exception 'ATTEMPT_CLOSED'; end if;
    if old.deadline_at is not null and now() > old.deadline_at + interval '2 minutes' then
      raise exception 'ATTEMPT_EXPIRED';
    end if;
  end if;
  if old.status <> 'in_progress' and new.status = 'in_progress' then raise exception 'ATTEMPT_CLOSED'; end if;
  return new;
end $$;

drop trigger if exists tmrda_attempt_guard on exam_attempts;
create trigger tmrda_attempt_guard before insert or update on exam_attempts
  for each row execute function tmrda_attempt_guard();

create or replace function tmrda_pick_open_round(p_training_id int) returns int
language sql stable set search_path = public as $$
  select id
    from practical_rounds
   where training_id = p_training_id and status = 'open'
   order by case when exam_date >= current_date then 0 when exam_date is null then 1 else 2 end,
            case when exam_date >= current_date then exam_date end asc,
            case when exam_date < current_date then exam_date end desc,
            id
   limit 1
$$;

create or replace function tmrda_auto_assign_round() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  v_round int;
begin
  if new.passed is true and (tg_op = 'INSERT' or old.passed is distinct from true) and new.application_id is not null then
    v_round := tmrda_pick_open_round(new.training_id);
    if v_round is not null then
      update apply_training
         set practical_round_id = v_round
       where id = new.application_id
         and practical_round_id is null
         and status = 'อนุมัติ'
         and coalesce(approval_status, 'none') in ('none', 'rejected');
    end if;
  end if;
  return new;
end $$;

drop trigger if exists tmrda_auto_assign_round on exam_attempts;
create trigger tmrda_auto_assign_round after insert or update of passed on exam_attempts
  for each row execute function tmrda_auto_assign_round();

-- ---------------------------------------------------------------------
-- 5. Auth & Workflow Functions (SECURITY DEFINER)
-- ---------------------------------------------------------------------
create or replace function tmrda_public_user(u users) returns jsonb
language sql immutable as $$ select to_jsonb(u) - 'password_hash' $$;

create or replace function tmrda_actor(p_token uuid) returns users
language plpgsql security definer set search_path = public as $$
declare u users;
begin
  select users.* into u
    from sessions s join users on users.id = s.user_id
   where s.token = p_token and s.expires_at > now();
  if not found then raise exception 'SESSION_EXPIRED'; end if;
  if coalesce(u.is_allowed, 1) = 0 then raise exception 'ACCOUNT_DISABLED'; end if;
  return u;
end $$;

create or replace function tmrda_new_session(p_user_id int) returns uuid
language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  delete from sessions where expires_at < now();
  insert into sessions(user_id) values (p_user_id) returning token into t;
  return t;
end $$;

create or replace function tmrda_login(p_identifier text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare u users;
begin
  select * into u from users
   where th_human_number = trim(p_identifier) or lower(email) = lower(trim(p_identifier))
   order by id limit 1;
  if not found or u.password_hash is null or u.password_hash <> crypt(p_password, u.password_hash) then
    raise exception 'INVALID_CREDENTIALS';
  end if;
  if coalesce(u.is_allowed, 1) = 0 then raise exception 'ACCOUNT_DISABLED'; end if;
  return jsonb_build_object('token', tmrda_new_session(u.id), 'user', tmrda_public_user(u));
end $$;

create or replace function tmrda_session(p_token uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  return tmrda_public_user(tmrda_actor(p_token));
end $$;

create or replace function tmrda_logout(p_token uuid) returns void
language sql security definer set search_path = public as $$
  delete from sessions where token = p_token
$$;

create or replace function tmrda_register(p_data jsonb, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r users;
begin
  if length(coalesce(p_password, '')) < 8 then raise exception 'WEAK_PASSWORD'; end if;
  r := jsonb_populate_record(null::users, p_data);
  if r.th_human_number !~ '^[0-9]{13}$' then raise exception 'INVALID_ID'; end if;
  if exists (select 1 from users where th_human_number = r.th_human_number) then raise exception 'DUPLICATE_ID'; end if;
  if exists (select 1 from users where lower(email) = lower(r.email)) then raise exception 'DUPLICATE_EMAIL'; end if;

  r.id := nextval(pg_get_serial_sequence('users', 'id'));
  r.password_hash := crypt(p_password, gen_salt('bf'));
  r.role := 'user';
  r.is_admin := 0;
  r.is_allowed := 1;
  r.status_id := 1;
  r.redirect_tag := 'user';
  r.created_at := now();
  r.title_th := coalesce(r.title_th, 'นาย');
  r.title_en := coalesce(r.title_en, 'Mr.');
  r.nationality_name := coalesce(r.nationality_name, 'ไทย');
  r.birth_day := coalesce(r.birth_day, '2000-01-01');
  r.house_number := coalesce(r.house_number, '-');
  r.gender_id := coalesce(r.gender_id, 1);
  r.heq_id := coalesce(r.heq_id, 1);
  r.physical_id := coalesce(r.physical_id, 1);
  insert into users select r.*;

  return jsonb_build_object('token', tmrda_new_session(r.id), 'user', tmrda_public_user(r));
end $$;

create or replace function tmrda_change_password(p_token uuid, p_old text, p_new text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare u users;
begin
  u := tmrda_actor(p_token);
  if u.password_hash <> crypt(p_old, u.password_hash) then raise exception 'INVALID_CREDENTIALS'; end if;
  if length(coalesce(p_new, '')) < 8 then raise exception 'WEAK_PASSWORD'; end if;
  update users set password_hash = crypt(p_new, gen_salt('bf')) where id = u.id;
  delete from sessions where user_id = u.id and token <> p_token;
end $$;

create or replace function tmrda_admin_save_user(p_token uuid, p_user_id int, p_data jsonb, p_password text)
returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare
  actor users;
  r users;
  v_role text := coalesce(p_data->>'role', 'user');
begin
  actor := tmrda_actor(p_token);
  if actor.role <> 'admin' then raise exception 'FORBIDDEN'; end if;
  if v_role not in ('user', 'admin', 'director', 'evaluator') then raise exception 'INVALID_ROLE'; end if;

  if p_user_id is null then
    if length(coalesce(p_password, '')) < 8 then raise exception 'WEAK_PASSWORD'; end if;
    r := jsonb_populate_record(null::users, p_data);
    if r.th_human_number !~ '^[0-9]{13}$' then raise exception 'INVALID_ID'; end if;
    if exists (select 1 from users where th_human_number = r.th_human_number) then raise exception 'DUPLICATE_ID'; end if;
    if exists (select 1 from users where lower(email) = lower(r.email)) then raise exception 'DUPLICATE_EMAIL'; end if;
    r.id := nextval(pg_get_serial_sequence('users', 'id'));
    r.password_hash := crypt(p_password, gen_salt('bf'));
    r.created_at := now();
    r.is_allowed := coalesce(r.is_allowed, 1);
    r.status_id := 1;
    r.title_th := coalesce(r.title_th, 'นาย');
    r.birth_day := coalesce(r.birth_day, '1980-01-01');
    r.house_number := coalesce(r.house_number, '-');
    r.phone_number := coalesce(r.phone_number, '-');
    r.gender_id := coalesce(r.gender_id, 1);
    r.heq_id := coalesce(r.heq_id, 1);
    r.physical_id := coalesce(r.physical_id, 1);
  else
    select * into r from users where id = p_user_id;
    if not found then raise exception 'NOT_FOUND'; end if;
    if r.id = actor.id and v_role <> 'admin' then raise exception 'CANNOT_DEMOTE_SELF'; end if;
    r.first_name_th := coalesce(p_data->>'first_name_th', r.first_name_th);
    r.last_name_th := coalesce(p_data->>'last_name_th', r.last_name_th);
    r.title_th := coalesce(p_data->>'title_th', r.title_th);
    r.email := coalesce(p_data->>'email', r.email);
    r.phone_number := coalesce(p_data->>'phone_number', r.phone_number);
    r.position_title := coalesce(p_data->>'position_title', r.position_title);
    r.is_allowed := coalesce((p_data->>'is_allowed')::int, r.is_allowed);
    if length(coalesce(p_password, '')) > 0 then
      if length(p_password) < 8 then raise exception 'WEAK_PASSWORD'; end if;
      r.password_hash := crypt(p_password, gen_salt('bf'));
      delete from sessions where user_id = r.id;
    end if;
  end if;

  r.role := v_role;
  r.is_admin := case when v_role = 'admin' then 1 else 0 end;
  r.redirect_tag := v_role;

  if p_user_id is null then
    insert into users select r.*;
  else
    update users set
      first_name_th = r.first_name_th, last_name_th = r.last_name_th, title_th = r.title_th,
      email = r.email, phone_number = r.phone_number, position_title = r.position_title,
      is_allowed = r.is_allowed, password_hash = r.password_hash,
      role = r.role, is_admin = r.is_admin, redirect_tag = r.redirect_tag
    where id = r.id;
    if r.is_allowed = 0 then delete from sessions where user_id = r.id; end if;
  end if;

  return tmrda_public_user(r);
end $$;

create or replace function tmrda_submit_results(p_token uuid, p_rows jsonb) returns int
language plpgsql security definer set search_path = public as $$
declare
  actor users;
  row jsonb;
  n int := 0;
begin
  actor := tmrda_actor(p_token);
  if actor.role <> 'admin' then raise exception 'FORBIDDEN'; end if;

  for row in select * from jsonb_array_elements(p_rows) loop
    update apply_training set
      theory_score = (row->>'theory_score')::numeric,
      theory_max = (row->>'theory_max')::numeric,
      theory_passed = (row->>'theory_passed')::boolean,
      practical_score = (row->>'practical_score')::numeric,
      practical_max = (row->>'practical_max')::numeric,
      practical_passed = (row->>'practical_passed')::boolean,
      result_status = coalesce(row->>'result_status', 'pending'),
      approval_status = 'submitted',
      submitted_at = now(),
      approval_note = null
    where id = (row->>'application_id')::int
      and coalesce(approval_status, 'none') in ('none', 'rejected');
    if found then n := n + 1; end if;
  end loop;
  return n;
end $$;

create or replace function tmrda_recall_results(p_token uuid, p_application_ids int[]) returns int
language plpgsql security definer set search_path = public as $$
declare actor users; n int;
begin
  actor := tmrda_actor(p_token);
  if actor.role <> 'admin' then raise exception 'FORBIDDEN'; end if;
  update apply_training set approval_status = 'none', submitted_at = null
   where id = any(p_application_ids) and approval_status = 'submitted';
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function tmrda_decide_results(p_token uuid, p_application_ids int[], p_decision text, p_note text)
returns int
language plpgsql security definer set search_path = public as $$
declare
  actor users;
  n int;
begin
  actor := tmrda_actor(p_token);
  if actor.role <> 'director' then raise exception 'FORBIDDEN'; end if;
  if p_decision not in ('approved', 'rejected') then raise exception 'INVALID_DECISION'; end if;

  update apply_training a set
    approval_status = p_decision,
    approval_note = nullif(trim(coalesce(p_note, '')), ''),
    approved_by = actor.id,
    approved_by_name = concat_ws(' ', actor.title_th || actor.first_name_th, actor.last_name_th),
    approved_by_title = coalesce(nullif(actor.position_title, ''), 'ผู้อำนวยการ'),
    approved_at = now(),
    certificate_no = case
      when p_decision = 'approved' and a.result_status = 'passed'
        then coalesce(a.certificate_no,
             'TMRDA-' || (extract(year from now())::int + 543) || '-' || lpad(a.id::text, 6, '0'))
      else null end
  where a.id = any(p_application_ids) and a.approval_status = 'submitted';
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function tmrda_increment_doc_download(p_doc_id int) returns void
language sql security definer set search_path = public as $$
  update site_documents set download_count = coalesce(download_count, 0) + 1 where id = p_doc_id;
$$;
