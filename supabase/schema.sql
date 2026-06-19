-- TripBudget — Supabase schema
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to re-run.

-- ─────────────────────────────────────────────────────────────────────────
-- Users (mirrors NextAuth identities; keyed by email)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  name text,
  avatar_url text,
  stripe_customer_id text,
  subscription_tier text not null default 'free',   -- 'free' | 'pro'
  subscription_status text not null default 'inactive',
  subscription_end_date timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists users_stripe_customer_idx on public.users (stripe_customer_id);

-- ─────────────────────────────────────────────────────────────────────────
-- Searches (also doubles as the 2-hour result cache)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.searches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete set null,
  origin text not null,
  total_budget numeric not null,
  nights integer not null,
  date_range_start date not null,
  date_range_end date not null,
  vibe text not null,
  include_rental_car boolean not null default false,
  travelers integer not null default 1,
  saved boolean not null default false,
  results jsonb,
  created_at timestamptz not null default now()
);
-- Idempotent migration for databases created before `travelers` existed.
alter table public.searches add column if not exists travelers integer not null default 1;
create index if not exists searches_user_idx on public.searches (user_id, created_at desc);
create index if not exists searches_cache_idx
  on public.searches (origin, total_budget, nights, date_range_start, date_range_end, vibe, include_rental_car, created_at desc);

-- ─────────────────────────────────────────────────────────────────────────
-- Price alerts
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users (id) on delete cascade,
  search_id uuid references public.searches (id) on delete cascade,
  destination_iata text,
  alert_threshold numeric,
  last_checked_price numeric,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists price_alerts_user_idx on public.price_alerts (user_id);

-- ─────────────────────────────────────────────────────────────────────────
-- Daily tourist-spend cache (refreshed weekly from Numbeo via Apify)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.daily_spend_cache (
  city_iata text primary key,
  city_name text,
  daily_tourist_spend numeric,
  breakdown jsonb,
  updated_at timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- Email captures (homepage + results page email list)
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.email_captures (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text default 'homepage',
  created_at timestamptz not null default now()
);
create index if not exists email_captures_created_idx on public.email_captures (created_at desc);

-- ─────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- All app writes go through the service-role key on the server (which bypasses
-- RLS), so we enable RLS and keep tables locked down by default. The only
-- public read is the daily-spend cache (non-sensitive reference data).
-- ─────────────────────────────────────────────────────────────────────────
alter table public.users enable row level security;
alter table public.searches enable row level security;
alter table public.price_alerts enable row level security;
alter table public.daily_spend_cache enable row level security;
alter table public.email_captures enable row level security;

drop policy if exists "daily_spend public read" on public.daily_spend_cache;
create policy "daily_spend public read"
  on public.daily_spend_cache for select
  using (true);
