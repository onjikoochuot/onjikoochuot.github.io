-- Usage guard + closed-market scan saving (Dec 5 2026). Additive only, except scan_minute() whose old body is kept below.
-- 1) public.viko_usage (daily call counts per edge function) and public.viko_usage_caps (the daily limits).
-- 2) viko_private.usage_hit(fn): counts one call; returns false once today's (UTC) count passes the cap, and writes ONE alert
--    (viko_alerts, delivered by the existing viko-notify cron) the first time the cap is crossed that day.
-- 3) viko_scan_queue.closed_done: a closed market's 1d/1w/1M charts are read once after the close, then not again until it reopens.
--    Their picks rows get scanned_at refreshed in SQL instead (the candles cannot change while the market is shut), so every
--    freshness window (paper 3 h, auto 48 h, Picks list 48 h) behaves exactly as before. No analysis code is touched.
-- Crypto (always open) and open markets: unchanged cadence.

alter table public.viko_scan_queue add column if not exists closed_done boolean not null default false;

create table if not exists public.viko_usage (
  day date not null,
  fn text not null,
  calls int not null default 0,
  primary key (day, fn)
);
alter table public.viko_usage enable row level security; -- no policies: service role / security-definer functions only

create table if not exists public.viko_usage_caps (
  fn text primary key,
  cap int not null
);
alter table public.viko_usage_caps enable row level security; -- no policies
insert into public.viko_usage_caps (fn, cap) values
  ('viko-picks', 9000), ('viko-paper', 2500), ('viko-market', 4000), ('viko-auto', 2000), ('viko-news', 1000), ('viko-notify', 2000)
on conflict (fn) do nothing;

-- Returns true while the function is inside today's budget. Calls over the cap are still counted (so the alert fires once, at cap + 1).
create or replace function viko_private.usage_hit(p_fn text)
returns boolean language plpgsql security definer set search_path = 'public' as $$
declare n int; c int; d date := (now() at time zone 'utc')::date;
begin
  insert into public.viko_usage as u (day, fn, calls) values (d, p_fn, 1)
    on conflict (day, fn) do update set calls = u.calls + 1
    returning u.calls into n;
  select cap into c from public.viko_usage_caps where fn = p_fn;
  if c is null or n <= c then return true; end if;
  if n = c + 1 then
    insert into public.viko_alerts (kind, mode, title, body)
    values ('limit', null, 'Viko usage guard: ' || p_fn || ' paused',
      'Viko usage guard: ' || p_fn || ' passed ' || c || ' calls today; it is paused until tomorrow (UTC) to protect your free plan. Check for a loop.');
  end if;
  return false;
end $$;
revoke all on function viko_private.usage_hit(text) from public, anon, authenticated;

-- Thin public wrapper so the edge functions can call it with rpc() (only the service role may run it).
create or replace function public.viko_usage_hit(p_fn text)
returns boolean language sql security definer set search_path = 'public' as $$
  select viko_private.usage_hit(p_fn)
$$;
revoke all on function public.viko_usage_hit(text) from public, anon, authenticated;
grant execute on function public.viko_usage_hit(text) to service_role;
grant execute on function viko_private.usage_hit(text) to service_role;

-- ROLLBACK COPY of the previous viko_private.scan_minute() (from 20261201_scan_queue.sql, matches the live definition on Dec 5 2026).
-- To roll back, run this create-or-replace, then optionally: alter table public.viko_scan_queue drop column closed_done;
/*
create or replace function viko_private.scan_minute()
returns integer language plpgsql security definer set search_path = 'public', 'extensions' as $$
declare
  per int := 16;
  max_calls int := 6;
  key text; picked jsonb; n int; worst numeric; b jsonb; fired int := 0;
begin
  select decrypted_secret into key from vault.decrypted_secrets where name = 'viko_cron_key';
  if key is null then raise warning 'scan_minute: vault secret viko_cron_key missing'; return 0; end if;
  with o as (
    select symbol, viko_private.mkt_open(symbol) op from (select distinct symbol from public.viko_scan_queue) s
  ), due as (
    select q.symbol, q.tf,
      coalesce(extract(epoch from now() - q.last_try) / 60 - x.p, 1e9) late
    from public.viko_scan_queue q join o using (symbol)
    cross join lateral (select viko_private.scan_period(q.tf, q.market, o.op) p) x
    where x.p is not null and (q.last_try is null or q.last_try < now() - make_interval(mins => x.p) + interval '30 seconds')
    order by (q.tf = '1d' and q.market in ('Stocks', 'Indices', 'Commodities')) desc, q.last_try nulls first
    limit per * max_calls
  )
  select coalesce(jsonb_agg(jsonb_build_array(symbol, tf) order by symbol, tf), '[]'::jsonb), count(*), max(late)
    into picked, n, worst from due;
  if n = 0 or (n < per / 2 and worst < 5) then return 0; end if;
  update public.viko_scan_queue q set last_try = now()
    from jsonb_array_elements(picked) e where q.symbol = e->>0 and q.tf = e->>1;
  for b in
    select jsonb_agg(e order by i) from jsonb_array_elements(picked) with ordinality t(e, i) group by (i - 1) / per
  loop
    perform net.http_post(
      'https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-picks/scan',
      body := jsonb_build_object('pairs', b),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-viko-key', key),
      timeout_milliseconds := 150000);
    fired := fired + 1;
  end loop;
  return fired;
end $$;
*/

create or replace function viko_private.scan_minute()
returns integer language plpgsql security definer set search_path = 'public', 'extensions' as $$
declare
  per int := 16;        -- charts per call (worker CPU limit; do not raise)
  max_calls int := 6;   -- hard cap: 6/min
  key text; picked jsonb; n int; worst numeric; b jsonb; fired int := 0;
  open_syms text[]; closed_syms text[];
begin
  select decrypted_secret into key from vault.decrypted_secrets where name = 'viko_cron_key';
  if key is null then raise warning 'scan_minute: vault secret viko_cron_key missing'; return 0; end if;

  select coalesce(array_agg(symbol) filter (where op), '{}'), coalesce(array_agg(symbol) filter (where not op), '{}')
    into open_syms, closed_syms
    from (select symbol, viko_private.mkt_open(symbol) op from (select distinct symbol from public.viko_scan_queue) s) t;

  -- A market that is open again needs real scans: forget "closed and already read".
  update public.viko_scan_queue set closed_done = false where closed_done and symbol = any(open_syms);
  -- A closed-market read that never produced fresh picks (failed or timed out) is retried on the normal 2 h schedule.
  update public.viko_scan_queue q set closed_done = false
    where q.closed_done and q.symbol = any(closed_syms) and q.last_try < now() - interval '10 minutes'
      and not exists (select 1 from public.viko_picks p where p.symbol = q.symbol and p.tf = q.tf and p.scanned_at >= q.last_try);
  -- Closed market, read once already: the candles cannot change, so keep the stored result "checked" (same 2 h rhythm as before)
  -- without calling viko-picks. Only scanned_at moves; verdicts, scores, setups and approved_since stay exactly as scanned.
  update public.viko_picks p set scanned_at = now()
    from public.viko_scan_queue q
    where q.symbol = p.symbol and q.tf = p.tf and q.closed_done and q.symbol = any(closed_syms)
      and p.scanned_at >= q.last_try and p.scanned_at < now() - interval '110 minutes';

  with o as (
    select s symbol, (s = any(open_syms)) op from unnest(open_syms || closed_syms) s
  ), due as (
    select q.symbol, q.tf,
      coalesce(extract(epoch from now() - q.last_try) / 60 - x.p, 1e9) late
    from public.viko_scan_queue q join o using (symbol)
    cross join lateral (select viko_private.scan_period(q.tf, q.market, o.op) p) x
    where x.p is not null and not q.closed_done
      and (q.last_try is null or q.last_try < now() - make_interval(mins => x.p) + interval '30 seconds')
    order by (q.tf = '1d' and q.market in ('Stocks', 'Indices', 'Commodities')) desc, q.last_try nulls first
    limit per * max_calls
  )
  select coalesce(jsonb_agg(jsonb_build_array(symbol, tf) order by symbol, tf), '[]'::jsonb), count(*), max(late)
    into picked, n, worst from due;
  if n = 0 or (n < per / 2 and worst < 5) then return 0; end if;
  for b in
    select jsonb_agg(e order by i) from jsonb_array_elements(picked) with ordinality t(e, i) group by (i - 1) / per
  loop
    -- daily budget: stop firing once viko-picks is over its cap (the unsent charts stay due and go out tomorrow)
    if not viko_private.usage_hit('viko-picks') then exit; end if;
    update public.viko_scan_queue q set last_try = now(), closed_done = (q.symbol = any(closed_syms))
      from jsonb_array_elements(b) e where q.symbol = e->>0 and q.tf = e->>1;
    perform net.http_post(
      'https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-picks/scan',
      body := jsonb_build_object('pairs', b),
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-viko-key', key),
      timeout_milliseconds := 150000);
    fired := fired + 1;
  end loop;
  return fired;
end $$;
revoke all on function viko_private.scan_minute() from public, anon, authenticated;
