-- When a pick first became APPROVED (kept by a trigger; cleared when it stops being approved). Used by the Approve trades page.
alter table public.viko_picks add column if not exists approved_since timestamptz;
create or replace function viko_private.picks_approved_since() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.verdict = 'APPROVED' then
    new.approved_since := case when tg_op = 'UPDATE' and old.verdict = 'APPROVED' then coalesce(old.approved_since, now()) else now() end;
  else
    new.approved_since := null;
  end if;
  return new;
end $$;
drop trigger if exists picks_approved_since on public.viko_picks;
create trigger picks_approved_since before insert or update on public.viko_picks for each row execute function viko_private.picks_approved_since();
update public.viko_picks set approved_since = scanned_at where verdict = 'APPROVED' and approved_since is null;
