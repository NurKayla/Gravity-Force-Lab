-- Gravity Force Lab: jalankan di Supabase SQL Editor.
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text not null,
  role text not null check (role in ('teacher','student')),
  class_id uuid,
  created_at timestamptz not null default now()
);
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.profiles add constraint profiles_class_id_fkey foreign key (class_id) references public.classes(id) on delete set null;
create table if not exists public.class_codes (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  code_hash text unique not null,
  active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  class_id uuid references public.classes(id) on delete set null,
  type text not null,
  score integer,
  max_score integer,
  payload jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now()
);
create index if not exists submissions_class_id_idx on public.submissions(class_id);
create index if not exists submissions_student_id_idx on public.submissions(student_id);
alter table public.profiles enable row level security;
alter table public.classes enable row level security;
alter table public.class_codes enable row level security;
alter table public.submissions enable row level security;
-- Direct table access is intentionally restricted. Edge Functions use service role after validating the user.
revoke all on public.profiles, public.classes, public.class_codes, public.submissions from anon, authenticated;
grant select on public.profiles, public.classes, public.submissions to authenticated;
-- Add teachers via the secure setup workflow described in README; never let public registration choose teacher role.
