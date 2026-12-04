-- Uptrend rule paper test (owner approved Dec 5 2026). NOT applied yet. A second, separate paper account 'uptrend' next to 'main'.
-- Everything the main paper account does is unchanged: its trades keep account = 'main' and viko-paper scopes its queries to it.
alter table public.viko_paper_trades add column if not exists account text not null default 'main';
create index if not exists viko_paper_trades_account_status on public.viko_paper_trades (account, status);
-- activity lines are per account too, so the main account's activity list stays free of uptrend lines
alter table public.viko_paper_events add column if not exists account text not null default 'main';

-- switch for the test; NOT the general autopilot (viko_paper_account.autopilot stays as it is for 'main')
alter table public.viko_paper_account add column if not exists uptrend_test boolean not null default false;
insert into public.viko_paper_account (id, starting_balance, balance, risk_pct, autopilot)
values ('uptrend', 10000, 10000, 0.5, false) on conflict (id) do nothing;
update public.viko_paper_account set uptrend_test = true where id = 'uptrend';

-- the scanner stores the Uptrend rule's setup for daily rows (null = no signal)
alter table public.viko_picks add column if not exists uptrend jsonb;

-- the new trades carry source 'uptrend-test': widen the existing check (was manual/auto) instead of dropping it
alter table public.viko_paper_trades drop constraint if exists viko_paper_trades_source_check;
alter table public.viko_paper_trades add constraint viko_paper_trades_source_check check (source = any (array['manual', 'auto', 'uptrend-test']));
