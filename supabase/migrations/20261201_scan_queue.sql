-- Scanner redesign (Dec 1 2026). Before: every minute, 96 fixed slices x 9 timeframes -> ~37 viko-picks calls/min
-- (~53,000/day, 1.6M/month; free plan allows 500k). After: the database picks the charts that are due, skipping
-- closed markets, and sends up to 16 per call (~4,100 calls/day).
-- The cron key is read from Vault (secret 'viko_cron_key'); it is never written in this file.

create table if not exists public.viko_scan_queue (
  symbol text not null,
  tf text not null,
  market text not null,
  last_try timestamptz,
  primary key (symbol, tf)
);
alter table public.viko_scan_queue enable row level security; -- no policies: only the service role (edge functions) and cron use it

-- Is the market open now (plus a grace period after the close, so the final candle of the day gets read)?
-- Regular sessions only; exchange holidays count as open (a few wasted scans, no harm).
create or replace function viko_private.mkt_open(sym text, ts timestamptz default now(), grace interval default interval '45 minutes')
returns boolean language plpgsql stable set search_path = '' as $$
declare s text := split_part(sym, ':', 2); tz text; o time; c time; lt timestamp; dow int;
begin
  if sym like 'crypto:%' then return true; end if;
  if s like '%=X' or s like '%=F' then -- forex and futures: Sunday 17:00 to Friday 17:00 New York time
    lt := ts at time zone 'America/New_York'; dow := extract(isodow from lt);
    return not ((dow = 5 and lt::time >= time '17:00' + grace) or dow = 6 or (dow = 7 and lt::time < time '17:00'));
  end if;
  case
    when s like '%.JO' then tz := 'Africa/Johannesburg'; o := '09:00'; c := '17:00';
    when s = '^FTSE' then tz := 'Europe/London'; o := '08:00'; c := '16:30';
    when s in ('^GDAXI', '^STOXX50E') then tz := 'Europe/Berlin'; o := '09:00'; c := '17:30';
    when s = '^FCHI' then tz := 'Europe/Paris'; o := '09:00'; c := '17:30';
    when s = '^N225' then tz := 'Asia/Tokyo'; o := '09:00'; c := '15:30';
    when s = '^HSI' then tz := 'Asia/Hong_Kong'; o := '09:30'; c := '16:10';
    when s = '^AXJO' then tz := 'Australia/Sydney'; o := '10:00'; c := '16:10';
    when s in ('^NSEI', '^BSESN') then tz := 'Asia/Kolkata'; o := '09:15'; c := '15:30';
    when s = '^KS11' then tz := 'Asia/Seoul'; o := '09:00'; c := '15:30';
    when s = '^GSPTSE' then tz := 'America/Toronto'; o := '09:30'; c := '16:00';
    when s = '^BVSP' then tz := 'America/Sao_Paulo'; o := '10:00'; c := '17:00';
    else tz := 'America/New_York'; o := '09:30'; c := '16:00'; -- US stocks, funds and indices
  end case;
  lt := ts at time zone tz; dow := extract(isodow from lt);
  return dow <= 5 and lt::time >= o and lt::time <= c + grace;
end $$;

-- Minutes between scans of one chart; null = don't scan now.
-- Daily charts of the markets the tested edge trades (stocks, funds, indices, commodities) are the freshest.
-- Closed markets: only daily/weekly/monthly are re-read, every 2 h, so approvals stay inside the 3-hour window
-- that paper and auto trading use; short timeframes of a closed market are skipped.
create or replace function viko_private.scan_period(tf text, market text, open boolean)
returns int language sql immutable set search_path = '' as $$
  select case
    when not open and tf not in ('1d', '1w', '1M') then null
    when not open then greatest(120, case tf when '1w' then 360 when '1M' then 1440 else 0 end)
    else case tf
      when '1d' then case when market in ('Stocks', 'Indices', 'Commodities') then 15 else 60 end
      when '1w' then 360
      when '1M' then 1440
      when '4h' then 60 when '2h' then 60 when '1h' then 60   -- same Yahoo download, so due together
      else 30                                                  -- 30m, 15m, 5m
    end
  end
$$;

create or replace function viko_private.scan_minute()
returns integer language plpgsql security definer set search_path = 'public', 'extensions' as $$
declare
  per int := 16;        -- charts per call (viko-picks accepts up to MAX_PAIRS = 20; 20 hit the worker limit on 3.5% of calls)
  max_calls int := 6;   -- hard cap: 6/min = 8,640/day even if everything were due at once
  key text; picked jsonb; n int; worst numeric; b jsonb; fired int := 0;
begin
  select decrypted_secret into key from vault.decrypted_secrets where name = 'viko_cron_key';
  if key is null then raise warning 'scan_minute: vault secret viko_cron_key missing'; return 0; end if;
  with o as (
    select symbol, viko_private.mkt_open(symbol) op from (select distinct symbol from public.viko_scan_queue) s
  ), due as (
    select q.symbol, q.tf,
      coalesce(extract(epoch from now() - q.last_try) / 60 - x.p, 1e9) late   -- minutes past due (never scanned = very late)
    from public.viko_scan_queue q join o using (symbol)
    cross join lateral (select viko_private.scan_period(q.tf, q.market, o.op) p) x
    where x.p is not null and (q.last_try is null or q.last_try < now() - make_interval(mins => x.p) + interval '30 seconds')
    order by (q.tf = '1d' and q.market in ('Stocks', 'Indices', 'Commodities')) desc, q.last_try nulls first
    limit per * max_calls
  )
  select coalesce(jsonb_agg(jsonb_build_array(symbol, tf) order by symbol, tf), '[]'::jsonb), count(*), max(late)
    into picked, n, worst from due;
  -- Keep calls full: a handful of due charts waits (at most ~5 minutes) for others to join them.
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
revoke all on function viko_private.scan_minute() from public, anon, authenticated;

-- Keep the queue in step with the market list once a day (and once now, after deploy).
create or replace function viko_private.scan_sync()
returns void language plpgsql security definer set search_path = 'public', 'extensions' as $$
declare key text;
begin
  select decrypted_secret into key from vault.decrypted_secrets where name = 'viko_cron_key';
  perform net.http_post('https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-picks/sync', body := '{}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-viko-key', key), timeout_milliseconds := 60000);
end $$;
revoke all on function viko_private.scan_sync() from public, anon, authenticated;

-- Cleanup that keeps logs small: cron history older than 2 days (pg_net prunes its own responses after 6 h).
create or replace function viko_private.cleanup()
returns void language sql security definer set search_path = '' as $$
  delete from cron.job_run_details where end_time < now() - interval '2 days';
$$;
revoke all on function viko_private.cleanup() from public, anon, authenticated;

select cron.schedule('viko-scan-sync', '23 3 * * *', 'select viko_private.scan_sync()');
select cron.schedule('viko-cleanup', '29 3 * * *', 'select viko_private.cleanup()');
-- viko-picks-scan (job 22) keeps its every-minute schedule; it now calls the new scan_minute() above.
