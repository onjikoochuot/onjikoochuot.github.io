-- Read the broker's overnight financing every 30 minutes (viko-auto /financing, {"refresh":true}; reads 25 markets a call, read-only).
-- Same pattern as 20261201_pending_check_gate.sql: the cron key comes from Vault. When MT5 isn't connected the route answers with an error, which is fine.
-- NOT applied yet.
select cron.schedule('viko-financing-refresh', '*/30 * * * *', $c$select net.http_post('https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-auto/financing', body:='{"refresh":true}'::jsonb, headers:=jsonb_build_object('Content-Type','application/json','x-viko-key',(select decrypted_secret from vault.decrypted_secrets where name='viko_cron_key')), timeout_milliseconds:=150000)$c$);
