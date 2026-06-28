-- ===========================================================================
-- PARAMOUNT AI COMMAND CENTRE — SUPABASE SCHEMA
-- Run this in: Supabase dashboard -> SQL Editor -> New query -> Run.
-- It creates the tables the dashboard reads, plus Row Level Security (RLS).
--
-- The column names here match src/lib/data/supabase-provider.ts exactly.
-- When real SyncHub data is flowing, the summary tables (kpi_today,
-- dashboard_summary, action_items, revenue_by_day) are the ones most likely
-- to become Postgres views or be populated by the sync job — the core tables
-- (customers, jobs, quotes, technicians) come straight from SyncHub.
-- ===========================================================================

-- ---------- CORE OPERATIONAL TABLES (fed by SyncHub) ----------

create table if not exists customers (
  id              bigint generated always as identity primary key,
  name            text not null,
  type            text not null default 'Commercial',   -- Commercial | Residential
  contracts       integer not null default 0,
  open_jobs       integer not null default 0,
  lifetime_value  numeric not null default 0,
  synchub_id      text unique,                           -- source id for upserts
  updated_at      timestamptz not null default now()
);

create table if not exists technicians (
  id           bigint generated always as identity primary key,
  name         text not null,
  region       text,
  jobs_today   integer not null default 0,
  utilisation  integer not null default 0,              -- 0-100
  status       text not null default 'Available',        -- On site | Travelling | Available
  synchub_id   text unique,
  updated_at   timestamptz not null default now()
);

create table if not exists jobs (
  id           bigint generated always as identity primary key,
  ref          text not null unique,
  customer     text not null,
  type         text not null,                            -- Service | Repair | Install
  technician   text not null default 'Unassigned',
  status       text not null,                            -- Scheduled | In progress | Completed | On hold | Overdue
  when_label   text,                                     -- human-friendly schedule label
  scheduled_at timestamptz,
  synchub_id   text unique,
  updated_at   timestamptz not null default now()
);

create table if not exists quotes (
  id           bigint generated always as identity primary key,
  ref          text not null unique,
  customer     text not null,
  value        numeric not null default 0,
  status       text not null,                            -- Awaiting | Approved | Declined | Draft
  age          text,
  owner        text,
  synchub_id   text unique,
  updated_at   timestamptz not null default now()
);

-- Future modules (Bible §5) — created now so the schema is complete.
create table if not exists assets (
  id           bigint generated always as identity primary key,
  ref          text unique,
  customer     text,
  kind         text,                                     -- Chiller | AHU | Split | VRF ...
  capacity_kw  numeric,
  last_service date,
  synchub_id   text unique,
  updated_at   timestamptz not null default now()
);

create table if not exists maintenance_contracts (
  id           bigint generated always as identity primary key,
  ref          text unique,
  customer     text,
  status       text default 'Active',
  next_service date,
  synchub_id   text unique,
  updated_at   timestamptz not null default now()
);

-- ---------- ACTIVITY + DASHBOARD SUMMARIES ----------

create table if not exists activity_log (
  id           bigint generated always as identity primary key,
  text         text not null,
  occurred_at  timestamptz not null default now()
);

-- AI-generated, ranked actions for the Action Centre.
create table if not exists action_items (
  id      bigint generated always as identity primary key,
  rank    integer not null,
  level   text not null,            -- good | warn | bad
  title   text not null,
  why     text not null,
  meta    text
);

-- KPI cards. `spark` is an array of recent values for the sparkline.
create table if not exists kpi_today (
  key       text primary key,
  label     text not null,
  value     text not null,
  delta     text,
  direction text not null default 'up',   -- up | down
  icon      text not null default 'gauge',-- dollar | wrench | doc | gauge
  spark     numeric[] not null default '{}'
);

-- One row per generation of the morning brief (jsonb array of {text, highlight}).
create table if not exists dashboard_summary (
  id            bigint generated always as identity primary key,
  morning_brief jsonb not null,
  generated_at  timestamptz not null default now()
);

-- Revenue per day for the 14-day chart.
-- Starts as a table; in production make this a VIEW over an invoices table.
create table if not exists revenue_by_day (
  day_date  date primary key,
  day_label text not null,           -- Mon, Tue, ...
  total_k   numeric not null default 0
);

-- ===========================================================================
-- ROW LEVEL SECURITY
-- ---------------------------------------------------------------------------
-- All tables get RLS turned on. Below: signed-in staff can read everything.
-- Staff permission TIERS (manager vs technician vs quoting) are the next step
-- — that uses the `profiles.role` column and per-table policies. Left as a
-- clear TODO so we design the tiers against your real roles, not guesses.
-- ===========================================================================

-- Staff profile + role (extend with more tiers later).
create table if not exists profiles (
  id    uuid primary key references auth.users (id) on delete cascade,
  email text,
  role  text not null default 'staff'   -- staff | manager | admin (extend here)
);

do $$
declare t text;
begin
  foreach t in array array[
    'customers','technicians','jobs','quotes','assets','maintenance_contracts',
    'activity_log','action_items','kpi_today','dashboard_summary','revenue_by_day','profiles'
  ]
  loop
    execute format('alter table %I enable row level security;', t);

    -- Signed-in staff can READ.
    execute format($f$
      drop policy if exists "staff read %1$s" on %1$I;
      create policy "staff read %1$s" on %1$I
        for select to authenticated using (true);
    $f$, t);
  end loop;
end $$;

-- -------------------------------------------------------------------------
-- DEV ONLY: uncomment to let the public anon key READ data before you set up
-- staff sign-in. Re-comment (and re-run) before go-live.
-- -------------------------------------------------------------------------
-- do $$
-- declare t text;
-- begin
--   foreach t in array array['customers','technicians','jobs','quotes',
--     'activity_log','action_items','kpi_today','dashboard_summary','revenue_by_day']
--   loop
--     execute format($f$
--       drop policy if exists "anon read %1$s" on %1$I;
--       create policy "anon read %1$s" on %1$I for select to anon using (true);
--     $f$, t);
--   end loop;
-- end $$;
