-- Workbench paper trading. Only the edge function (service role) can read or write these.
create table if not exists public.wb_strategies (
  id text primary key, status text not null default 'testing' check (status in ('testing','passed','killed','stopped')),
  proven boolean not null default false, status_reason text, started_at timestamptz not null default now(), ended_at timestamptz);
create table if not exists public.wb_trades (
  id uuid primary key default gen_random_uuid(), ledger text not null check (ledger in ('strategy','manual')),
  strategy_id text references public.wb_strategies(id), market text not null, dir smallint not null check (dir in (1,-1)),
  entry_t bigint not null, entry double precision not null check (entry > 0), stop double precision not null, target double precision, plan_exit_t bigint,
  exit_t bigint, exit double precision, how text, gross_r double precision, cost_r double precision, net_r double precision, random_r double precision,
  status text not null default 'open' check (status in ('open','closed')), last_price double precision, late boolean not null default false,
  setup text, reason text, note text, client_id text unique, opened_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  check ((entry - stop) * dir > 0), check ((ledger = 'strategy') = (strategy_id is not null)), check (status = 'open' or (exit is not null and exit_t is not null and net_r is not null)),
  unique (strategy_id, market, entry_t));
create unique index if not exists wb_one_open on public.wb_trades (strategy_id, market) where status = 'open' and strategy_id is not null;
create index if not exists wb_trades_status on public.wb_trades (status, exit_t desc);
create table if not exists public.wb_events (id bigint generated always as identity primary key, at timestamptz not null default now(), kind text not null, strategy_id text, message text not null);
create table if not exists public.wb_state (id int primary key check (id = 1), paused boolean not null default false, last_tick timestamptz, last_ok timestamptz, locked_until timestamptz, feeds jsonb not null default '{}', errors jsonb not null default '[]');
insert into public.wb_state (id) values (1) on conflict do nothing;
insert into public.wb_strategies (id, status_reason) values ('S3a','Unproven. Paper testing since the start.'),('S1e','Unproven. Paper testing since the start.'),('S4b','Unproven. Paper testing since the start.') on conflict do nothing;
alter table public.wb_strategies enable row level security; alter table public.wb_trades enable row level security;
alter table public.wb_events enable row level security; alter table public.wb_state enable row level security;
revoke all on public.wb_strategies, public.wb_trades, public.wb_events, public.wb_state from anon, authenticated;
create or replace function public.wb_lock(p_seconds int) returns boolean language sql security invoker set search_path = '' as $$
  with u as (update public.wb_state set locked_until = now() + make_interval(secs => p_seconds) where id = 1 and (locked_until is null or locked_until < now()) returning 1) select exists (select 1 from u) $$;
revoke all on function public.wb_lock(int) from public, anon, authenticated; grant execute on function public.wb_lock(int) to service_role;
