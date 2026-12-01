-- Reddit Monitor (owner approved Dec 1 2026).
-- 1) link-checker (job 12) keeps its */2 schedule but only calls hyper-service when a link is due, using the same
--    rule hyper-service uses to pick links (url set, status not 'todo', next_check <= now, brand not paused).
--    About half the runs found nothing due (89 of 180 on Dec 1): ~360 fewer calls a day.
select cron.alter_job(12, command := $c$select net.http_post(url := 'https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/hyper-service', body := '{}'::jsonb, headers := '{"Content-Type":"application/json"}'::jsonb, timeout_milliseconds := 150000) where exists (select 1 from public.pieces p where p.url is not null and p.status <> 'todo' and p.next_check <= now() and not exists (select 1 from public.brands b where b.id = p.brand_id and b.paused_at is not null))$c$);

-- 2) SECURITY DEFINER functions: signed-out callers (anon) lose EXECUTE on 38 of 50. Kept open on purpose:
--    token/secret-guarded public endpoints (client portal links, open submit links, checker) and the read-only
--    helpers is_staff/has_perm that RLS policies for role "public" call (they return false when signed out).
do $$
declare f record; keep text[] := array['checker_due','checker_report','client_brand','client_msg_send','client_msgs','client_portal','client_report','client_suggest','open_brand','open_submit','is_staff','has_perm'];
begin
  for f in select p.oid::regprocedure sig, p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.prosecdef and has_function_privilege('anon', p.oid, 'execute') and not (p.proname = any(keep))
  loop
    execute format('revoke execute on function %s from anon, public', f.sig);
    execute format('grant execute on function %s to authenticated, service_role', f.sig);
  end loop;
end $$;
