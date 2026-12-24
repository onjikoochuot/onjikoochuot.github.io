-- Manual trades wait for the next price; a pause leaves no trades to back-fill.
alter table public.wb_trades drop constraint if exists wb_trades_status_check;
alter table public.wb_trades add constraint wb_trades_status_check check (status in ('pending','open','closed','cancelled'));
alter table public.wb_trades drop constraint if exists wb_trades_check2;
alter table public.wb_trades add constraint wb_trades_closed_complete check (status <> 'closed' or (exit is not null and exit_t is not null and net_r is not null));
alter table public.wb_trades add column if not exists close_asked_t bigint;
alter table public.wb_state add column if not exists resumed_at timestamptz;
-- The job itself (key read from the vault at run time):
-- select cron.schedule('viko-workbench-tick', '1-59/5 * * * *', ...net.http_post to viko-workbench/tick with header x-viko-key from vault 'viko_cron_key'...);
