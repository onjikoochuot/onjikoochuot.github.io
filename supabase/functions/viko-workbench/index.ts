// Viko workbench: paper trading for the strategies under test, plus manual paper trades. Paper money only: this file has no broker code.
// Every route needs header x-viko-key (the owner's app key, or the cron key).
// GET  /viko-workbench/state          strategies, trades, engine health
// POST /viko-workbench/tick           (cron) update open trades, open new ones, apply the pass/kill rules
// POST /viko-workbench/manual-quote   {market}
// POST /viko-workbench/manual-open    {market, dir, stop, target?, setup, reason, client_id}
// POST /viko-workbench/manual-close   {id}
// POST /viko-workbench/manual-note    {id, note}
// POST /viko-workbench/strategy-stop  {id}
// POST /viko-workbench/pause          {paused}
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { candles, sha256 } from "../_shared/market.ts";
import { MARKETS, STRATEGIES } from "../../../app/src/wb/strategies.ts";
import { sideCost, type Bar } from "../../../app/src/wb/engine.ts";
import { grid, isStale, manual, randomLike, stats, step, stitch, verdict, type Row } from "../../../app/src/wb/paper.ts";

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-viko-key", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "7200" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
type DB = ReturnType<typeof createClient>;
type Saved = Row & { id: string; opened_at: string; setup: string | null; reason: string | null; note: string | null; random_r: number | null };
class Bad extends Error {}
const MAX_DAY = 3, MAX_OPEN = 3;
const now = () => Math.floor(Date.now() / 1000);
const ok = <T>(r: { data: T; error: { message: string } | null }): T => { if (r.error) throw new Error(r.error.message); return r.data; };

async function who(req: Request, db: DB): Promise<"owner" | "cron" | null> {
  const given = req.headers.get("x-viko-key"); if (!given) return null;
  const h = await sha256(given), rows = ok(await db.from("viko_config").select("k,v").in("k", ["journal_key", "cron_key"])) as { k: string; v: string }[];
  const hit = rows.find((r) => r.v === h); return hit ? (hit.k === "cron_key" ? "cron" : "owner") : null;
}
const feeds = new Map<string, { at: number; p: Promise<Bar[]> }>();
function bars(market: string, tf: "5m" | "1h"): Promise<Bar[]> {
  const k = market + tf, hit = feeds.get(k); if (hit && Date.now() - hit.at < 45_000) return hit.p;
  let h = 0; const slow = new Promise<never>((_, no) => { h = setTimeout(() => no(new Error("prices took too long")), 15_000); });
  const p = Promise.race([candles(MARKETS[market]!.live, tf), slow]).finally(() => clearTimeout(h)).then((c) => grid(c, tf === "5m" ? 300 : 3600)); p.catch(() => feeds.delete(k)); feeds.set(k, { at: Date.now(), p }); return p;
}
async function price(market: string): Promise<{ price: number; t: number }> {
  const b5 = await bars(market, "5m"), z = b5[b5.length - 1];
  if (!z || now() - z.t > 1800) throw new Bad(`${MARKETS[market]!.label} is closed right now, or prices are delayed. Try again when the market is open.`);
  return { price: z.c, t: now() };
}
const event = (db: DB, kind: string, message: string, strategy_id: string | null = null) => db.from("wb_events").insert({ kind, message, strategy_id });

async function tick(db: DB) {
  const lock = ok(await db.rpc("wb_lock", { p_seconds: 280 })); if (!lock) return { skipped: "another check is running" };
  const st = ok(await db.from("wb_state").select("*").eq("id", 1).single()) as { paused: boolean; resumed_at: string | null }, health: Record<string, unknown> = {}, errors: string[] = [];
  let opened = 0, closed = 0;
  try {
    const strategies = ok(await db.from("wb_strategies").select("*")) as { id: string; status: string; started_at: string }[];
    const open = ok(await db.from("wb_trades").select("*").in("status", ["open", "pending"])) as Saved[];
    const said = new Set<string>(), quiet = (m: string, last: number) => { if (!said.has(m) && isStale(m, last, now())) { said.add(m); errors.push(`${MARKETS[m]!.label}: no new prices for ${Math.round((now() - last) / 3600)} hours. The market may be on holiday, or the price feed has stopped`); } };
    for (const s of STRATEGIES) {
      const rec = strategies.find((x) => x.id === s.id); if (!rec) continue;
      const active = (rec.status === "testing" || rec.status === "passed") && !st.paused;
      for (const m of s.markets) {
        const mine = open.find((r) => r.strategy_id === s.id && r.market === m) ?? null; if (!active && !mine) continue;
        try {
          const b = await bars(m, s.tf), last = b[b.length - 1]; health[m] = last?.t ?? null; if (!last) throw new Error("no prices"); quiet(m, last.t);
          const prev = ok(await db.from("wb_trades").select("exit_t,how").eq("strategy_id", s.id).eq("market", m).eq("status", "closed").order("exit_t", { ascending: false }).limit(1)) as { exit_t: number; how: string }[];
          const out = step(s, m, b, Math.floor(Math.max(Date.parse(rec.started_at), st.resumed_at ? Date.parse(st.resumed_at) : 0) / 1000), mine, prev[0] ? prev[0].exit_t + (prev[0].how === "stop" ? 1 : 0) : 0, active, now());
          if (out.problem) errors.push(`${s.name}, ${MARKETS[m]!.label}: ${out.problem}`);
          if (mine && out.update) { ok(await db.from("wb_trades").update({ ...out.update, updated_at: new Date().toISOString() }).eq("id", mine.id).eq("status", "open")); if (out.update.status === "closed") closed++; }
          if (out.fresh.length) {
            const add = ok(await db.from("wb_trades").upsert(out.fresh.map((r) => ({ ...r, late: now() - r.entry_t > 3600 })), { onConflict: "strategy_id,market,entry_t", ignoreDuplicates: true }).select("id,status")) as { status: string }[];
            opened += add.length; closed += add.filter((r) => r.status === "closed").length;
          }
        } catch (e) { errors.push(`${s.name}, ${MARKETS[m]!.label}: ${(e as Error).message}`); }
      }
      if (rec.status === "testing" || rec.status === "passed") {
        const done = await closedOf(db, s.id), v = verdict(stats(done));
        if (rec.status === "testing" && v.status !== "testing") {
          ok(await db.from("wb_strategies").update({ status: v.status, status_reason: v.reason, ended_at: new Date().toISOString() }).eq("id", s.id).eq("status", "testing"));
          await event(db, v.status, v.reason, s.id);
          await db.from("viko_alerts").insert({ kind: "strategy", mode: "paper", title: `${s.name}: ${v.status}`, body: v.reason, pnl: null });
        }
      }
    }
    for (const r of open) if (r.ledger === "manual") {
      try { const b5 = await manualBars(r); if (b5.length) { health[r.market] = b5[b5.length - 1]!.t; quiet(r.market, b5[b5.length - 1]!.t); } const u = manual(r, b5); if (u) { await saveManual(db, r, u); if (u.status === "closed") closed++; } }
      catch (e) { errors.push(`Your trade, ${MARKETS[r.market]!.label}: ${(e as Error).message}`); }
    }
  } catch (e) { errors.push((e as Error).message); }
  const at = new Date().toISOString();
  await db.from("wb_state").update({ last_tick: at, ...(errors.length ? {} : { last_ok: at }), feeds: health, errors, locked_until: null }).eq("id", 1);
  return { opened, closed, errors };
}
/** The database returns at most 1,000 rows at a time, so read in pages. */
async function pages<T>(q: (a: number, z: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = []; for (let a = 0; ; a += 1000) { const x = ok(await q(a, a + 999)) as T[]; out.push(...x); if (x.length < 1000) return out; }
}
const closedOf = (db: DB, id: string) => pages<{ entry_t: number; net_r: number }>((a, z) => db.from("wb_trades").select("entry_t,net_r").eq("strategy_id", id).eq("status", "closed").order("entry_t").order("id").range(a, z));
async function manualBars(r: Row): Promise<Bar[]> { const b = await bars(r.market, "5m"); return b[0] && b[0].t > r.entry_t ? stitch(await bars(r.market, "1h"), b) : b; }
async function saveManual(db: DB, r: Saved, u: Partial<Row>) {
  let random_r: number | null = null;
  if (u.status === "closed") { try { random_r = randomLike({ ...r, ...u } as Row, await bars(r.market, "1h"), u.exit_t! - u.entry_t!); } catch { /* scored without a comparison */ } }
  return ok(await db.from("wb_trades").update({ ...u, random_r, updated_at: new Date().toISOString() }).eq("id", r.id).in("status", ["open", "pending"]).select().maybeSingle());
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), route = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  try {
    const me = await who(req, db); if (!me) return json({ error: "Your app key is missing or wrong." }, 401);
    if (route === "state" && req.method === "GET") {
      const [state, strategies, open, done, events] = await Promise.all([
        db.from("wb_state").select("paused,last_tick,last_ok,feeds,errors").eq("id", 1).single(), db.from("wb_strategies").select("*").order("id"),
        db.from("wb_trades").select("*").in("status", ["open", "pending"]).order("entry_t", { ascending: false }), pages((a, z) => db.from("wb_trades").select("*").in("status", ["closed", "cancelled"]).order("exit_t", { ascending: false, nullsFirst: true }).order("id").range(a, z)),
        db.from("wb_events").select("*").order("at", { ascending: false }).limit(30)]);
      return json({ state: ok(state), strategies: ok(strategies), open: ok(open), closed: done.filter((r) => (r as Row).status === "closed"), cancelled: done.filter((r) => (r as Row).status === "cancelled").slice(0, 20), events: ok(events), at: Date.now() });
    }
    if (req.method !== "POST") return json({ error: "not found" }, 404);
    if (route === "tick") return json(await tick(db));
    if (me !== "owner") return json({ error: "not allowed" }, 403);
    const b = await req.json().catch(() => ({})) as Record<string, unknown>;
    if (route === "manual-quote" || route === "manual-open") {
      const market = String(b.market ?? ""); if (!Object.hasOwn(MARKETS, market)) throw new Bad("Pick a market.");
      const q = await price(market); if (route === "manual-quote") return json({ price: q.price, at: q.t });
      const dir = b.dir === 1 ? 1 : b.dir === -1 ? -1 : 0, stop = Number(b.stop), target = b.target == null || b.target === "" ? null : Number(b.target);
      const setup = String(b.setup ?? "").trim().slice(0, 60), reason = String(b.reason ?? "").trim().slice(0, 1000), client_id = String(b.client_id ?? "").slice(0, 60);
      if (!dir) throw new Bad("Choose buy or sell."); if (!client_id) throw new Bad("Missing form id. Reload the page.");
      if (!setup || reason.length < 10) throw new Bad("Write the setup and your reason (at least 10 characters) before you trade.");
      const again = ok(await db.from("wb_trades").select("*").eq("client_id", client_id).maybeSingle()); if (again) return json({ trade: again });
      if (!(stop > 0) || dir * (q.price - stop) <= 0) throw new Bad(`The stop must be ${dir > 0 ? "below" : "above"} the current price (${q.price}).`);
      if (target !== null && (!(target > 0) || dir * (target - q.price) <= 0)) throw new Bad(`The target must be ${dir > 0 ? "above" : "below"} the current price (${q.price}).`);
      if (Math.abs(q.price - stop) < 6 * sideCost(market, q.t, "normal", q.price) * q.price) throw new Bad("That stop is so close that trading costs would eat over a third of your risk. Move it further away.");
      if (Math.abs(q.price - stop) > 0.25 * q.price) throw new Bad("That stop is more than 25% away. Check the number.");
      if (target !== null && Math.abs(target - q.price) > 0.5 * q.price) throw new Bad("That target is more than 50% away. Check the number.");
      const recent = ok(await db.from("wb_trades").select("entry_t,status").eq("ledger", "manual").or(`status.in.(open,pending),entry_t.gte.${Math.floor(q.t / 86400) * 86400}`)) as { entry_t: number; status: string }[];
      if (recent.filter((r) => r.status === "open" || r.status === "pending").length >= MAX_OPEN) throw new Bad(`You already have ${MAX_OPEN} manual trades open. Close one first.`);
      if (recent.filter((r) => r.status !== "cancelled" && r.entry_t >= Math.floor(q.t / 86400) * 86400).length >= MAX_DAY) throw new Bad(`That's ${MAX_DAY} manual trades today, the daily limit. It resets at midnight UTC.`);
      const trade = ok(await db.from("wb_trades").insert({ ledger: "manual", market, dir, entry_t: q.t, entry: q.price, stop, target, status: "pending", last_price: q.price, setup, reason, client_id }).select().single());
      return json({ trade });
    }
    if (route === "manual-close" || route === "manual-note") {
      const r = ok(await db.from("wb_trades").select("*").eq("id", String(b.id ?? "")).eq("ledger", "manual").maybeSingle()) as Saved | null; if (!r) throw new Bad("That trade wasn't found.");
      if (route === "manual-note") return json({ trade: ok(await db.from("wb_trades").update({ note: String(b.note ?? "").slice(0, 2000) }).eq("id", r.id).select().single()) });
      if (r.status === "pending") return json({ trade: ok(await db.from("wb_trades").update({ status: "cancelled", how: "cancelled by you" }).eq("id", r.id).eq("status", "pending").select().maybeSingle()) ?? r });
      if (r.status !== "open" || r.close_asked_t) return json({ trade: r });
      return json({ trade: ok(await db.from("wb_trades").update({ close_asked_t: now() }).eq("id", r.id).eq("status", "open").select().maybeSingle()) ?? r });
    }
    if (route === "strategy-stop") {
      const id = String(b.id ?? ""), done = ok(await db.from("wb_strategies").update({ status: "stopped", status_reason: "Stopped by you.", ended_at: new Date().toISOString() }).eq("id", id).in("status", ["testing", "passed"]).select().maybeSingle());
      if (!done) throw new Bad("That strategy isn't running."); await event(db, "stopped", "Stopped by you. Its open trade, if any, runs to its own exit.", id); return json({ strategy: done });
    }
    if (route === "pause") {
      if (typeof b.paused !== "boolean") throw new Bad("Say whether to pause or resume.");
      ok(await db.from("wb_state").update({ paused: b.paused, ...(b.paused ? {} : { resumed_at: new Date().toISOString() }) }).eq("id", 1)); await event(db, b.paused ? "paused" : "resumed", b.paused ? "New automatic paper trades paused by you." : "Automatic paper trades resumed by you."); return json({ paused: b.paused });
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    if (e instanceof Bad) return json({ error: e.message }, 400);
    console.error(route, e); return json({ error: "Something went wrong on the server. Try again in a minute." }, 500);
  }
});
