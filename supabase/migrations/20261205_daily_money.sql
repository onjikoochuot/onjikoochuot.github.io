-- Daily Money paper account (separate from the main Viko paper account). Applied Dec 5 2026 (additive: two new empty tables, service-role only).
-- Exact decimals (numeric) for money, prices and sizes; all times are UTC timestamptz.
create table if not exists public.viko_dm_paper_account (
  id bigint generated always as identity primary key,
  balance numeric not null default 10000,
  currency text not null default 'USD',
  started_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.viko_dm_paper_trades (
  id bigint generated always as identity primary key,
  symbol text not null,
  tf text not null check (tf in ('5m','15m','30m','1h','4h')),
  dir text not null check (dir in ('long','short')),
  rule text not null,
  entry numeric not null,
  stop numeric not null,
  target numeric not null,
  size numeric not null,
  opened_at timestamptz not null,
  closed_at timestamptz,
  exit numeric,
  exit_reason text,
  r_net numeric,
  client_order_id text unique,
  created_at timestamptz not null default now()
);
alter table public.viko_dm_paper_account enable row level security; -- no policies: only the service role (edge functions) can read or write
alter table public.viko_dm_paper_trades enable row level security;  -- no policies: no anon or authenticated access
comment on table public.viko_dm_paper_account is 'Viko Daily Money: virtual paper account, separate from the main paper account';
comment on table public.viko_dm_paper_trades is 'Viko Daily Money: virtual paper trades (72 h max hold, linked stop and target)';
