-- Applied to project fkrgiaeglingmogcsyik on 2026-11-29 (via the Supabase connector).
-- Short-lived mutex rows for Viko edge functions (e.g. one order-placing run per account mode at a time).
create table if not exists public.viko_locks (
  k text primary key,
  until timestamptz not null,
  created_at timestamptz not null default now()
);
alter table public.viko_locks enable row level security; -- service role only; no policies for anon/authenticated
comment on table public.viko_locks is 'Viko: mutex rows so overlapping runs cannot place the same orders twice';
