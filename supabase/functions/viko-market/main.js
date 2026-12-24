// supabase/functions/viko-market/index.ts
import { createClient } from "jsr:@supabase/supabase-js@2";

// supabase/functions/viko-market/market.ts
var TF = ["5m", "15m", "30m", "1h", "2h", "4h", "1d", "1w", "1M"];
var UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" };
function once(memo, key, f) {
  if (!memo) return f();
  let p = memo.get(key);
  if (!p) {
    p = f();
    memo.set(key, p);
    p.catch(() => memo.delete(key));
  }
  return p;
}
async function binance(sym, tf) {
  const hosts = ["https://data-api.binance.vision", "https://api.binance.com", "https://api1.binance.com"];
  let lastErr = "";
  for (const h of hosts) {
    try {
      const r = await fetch(`${h}/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000`);
      if (!r.ok) {
        lastErr = `${h} ${r.status}`;
        continue;
      }
      const rows = await r.json();
      return rows.map((k) => ({ t: Math.floor(Number(k[0]) / 1e3), o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[5] }));
    } catch (e) {
      lastErr = String(e);
    }
  }
  throw new Error(`binance: ${lastErr}`);
}
async function yahoo(sym, tf, memo) {
  const cfg = {
    "5m": ["5m", "60d", 0],
    "15m": ["15m", "60d", 0],
    "30m": ["30m", "60d", 0],
    "1h": ["60m", "730d", 0],
    "2h": ["60m", "730d", 7200],
    "4h": ["60m", "730d", 14400],
    "1d": ["1d", "5y", 0],
    "1w": ["1wk", "max", 0],
    "1M": ["1mo", "max", 0]
  };
  const [iv, range, bucketSec] = cfg[tf];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}&includePrePost=false`;
  const j = await once(memo, url, async () => {
    let r = await fetch(url, { headers: UA });
    if (!r.ok && range === "730d") r = await fetch(url.replace("range=730d", "range=2y"), { headers: UA });
    if (!r.ok) r = await fetch(url.replace("query1", "query2"), { headers: UA });
    if (!r.ok) throw new Error(`yahoo ${r.status}`);
    return await r.json();
  });
  const res = j?.chart?.result?.[0];
  if (!res) throw new Error(j?.chart?.error?.description ?? "yahoo: no data");
  const ts = res.timestamp ?? [];
  const q = res.indicators.quote[0];
  let out = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i];
    if ([o, h, l, c].some((x) => x == null || Number.isNaN(x))) continue;
    out.push({ t: ts[i], o, h, l, c, v: q.volume?.[i] ?? 0 });
  }
  if (bucketSec) {
    const agg = [];
    for (const k of out) {
      const bucket = Math.floor(k.t / bucketSec) * bucketSec;
      const last = agg[agg.length - 1];
      if (last && last.t === bucket) {
        last.h = Math.max(last.h, k.h);
        last.l = Math.min(last.l, k.l);
        last.c = k.c;
        last.v += k.v;
      } else agg.push({ ...k, t: bucket });
    }
    out = agg;
  }
  if (tf === "1d" && out.length < 30) out = await viaUS(sym, memo) ?? out;
  return out.slice(-1e3);
}
var US_REGION = "us-east-1";
async function viaUS(sym, memo) {
  const env = (k) => globalThis.Deno?.env?.get(k);
  const region = env("SB_REGION"), base = env("SUPABASE_URL");
  if (!region || !base || region === US_REGION) return null;
  try {
    const url = `${base}/functions/v1/viko-market/candles?symbol=${encodeURIComponent(`yahoo:${sym}`)}&tf=1d`;
    return await once(memo, url, async () => {
      const r = await fetch(url, { headers: { "x-region": US_REGION } });
      const c = r.ok ? (await r.json()).candles : null;
      return Array.isArray(c) && c.length ? c : null;
    });
  } catch {
    return null;
  }
}
async function candles(symbol, tf, memo) {
  const m = symbol.match(/^(crypto|yahoo):([A-Za-z0-9.=^\-]{1,24})$/);
  if (!m) throw new Error("bad symbol");
  return m[1] === "crypto" ? binance(m[2].toUpperCase(), tf) : yahoo(m[2].toUpperCase(), tf, memo);
}
async function quotes(symbols) {
  const out = {};
  const crypto2 = symbols.filter((s) => s.startsWith("crypto:")).map((s) => s.slice(7).toUpperCase()).filter((s) => /^[A-Z0-9]{2,20}$/.test(s));
  const yah = symbols.filter((s) => s.startsWith("yahoo:")).map((s) => s.slice(6)).filter((s) => /^[A-Za-z0-9.=^\-]{1,24}$/.test(s));
  const jobs = [];
  if (crypto2.length) jobs.push((async () => {
    for (const h of ["https://data-api.binance.vision", "https://api.binance.com"]) {
      try {
        const r = await fetch(`${h}/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(crypto2))}&type=MINI`);
        if (!r.ok) continue;
        for (const t of await r.json()) {
          const p = +t.lastPrice, o = +t.openPrice;
          out[`crypto:${t.symbol}`] = { price: p, change: o ? (p / o - 1) * 100 : 0 };
        }
        return;
      } catch {
      }
    }
  })());
  for (const s of yah) jobs.push((async () => {
    try {
      const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?interval=1h&range=1d`, { headers: UA });
      if (!r.ok) return;
      const meta = (await r.json())?.chart?.result?.[0]?.meta;
      if (!meta?.regularMarketPrice) return;
      const prev = meta.chartPreviousClose ?? meta.previousClose;
      out[`yahoo:${s}`] = { price: meta.regularMarketPrice, change: prev ? (meta.regularMarketPrice / prev - 1) * 100 : 0 };
    } catch {
    }
  })());
  await Promise.all(jobs);
  return out;
}
async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// supabase/functions/viko-market/index.ts
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-viko-key",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, OPTIONS"
};
var json = (b, status = 200, extra = {}) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json", ...extra } });
async function auth(req, db) {
  const given = req.headers.get("x-viko-key");
  if (!given) return false;
  const { data } = await db.from("viko_config").select("v").eq("k", "journal_key").single();
  return !!data && data.v === await sha256(given);
}
async function overCap(db, fn) {
  try {
    const { data, error } = await db.rpc("viko_usage_hit", { p_fn: fn });
    return !error && data === false;
  } catch {
    return false;
  }
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  if (await overCap(db, "viko-market")) return json({ error: "Daily usage limit reached; paused until tomorrow (UTC)." }, 429);
  const url = new URL(req.url);
  const route = url.pathname.split("/").filter(Boolean).pop();
  try {
    if (route === "candles") {
      const symbol = url.searchParams.get("symbol") ?? "";
      const tf = url.searchParams.get("tf") ?? "1d";
      if (!TF.includes(tf)) return json({ error: "bad tf" }, 400);
      return json({ symbol, tf, candles: await candles(symbol, tf) }, 200, { "Cache-Control": "public, max-age=30" });
    }
    if (route === "quotes") {
      const list = (url.searchParams.get("symbols") ?? "").split(",").filter(Boolean).slice(0, 120);
      return json({ quotes: await quotes(list), at: Date.now() }, 200, { "Cache-Control": "public, max-age=20" });
    }
    if (route === "search") {
      const q = (url.searchParams.get("q") ?? "").slice(0, 40);
      if (!q) return json({ quotes: [] });
      const r = await fetch(`https://query2.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=8&newsCount=0`, { headers: UA });
      const j = r.ok ? await r.json() : { quotes: [] };
      return json({ quotes: (j.quotes ?? []).filter((x) => x.symbol).map((x) => ({ symbol: x.symbol, name: x.shortname ?? x.longname ?? x.symbol, type: x.quoteType })) });
    }
    if (route === "journal") {
      if (!await auth(req, db)) return json({ error: "journal key required" }, 401);
      if (req.method === "GET") {
        const { data, error } = await db.from("viko_signals").select("*").order("created_at", { ascending: false }).limit(200);
        if (error) throw error;
        return json({ rows: data });
      }
      if (req.method === "POST") {
        const b = await req.json();
        const row = {
          symbol: String(b.symbol).slice(0, 40),
          timeframe: String(b.timeframe).slice(0, 4),
          direction: String(b.direction).slice(0, 5),
          verdict: String(b.verdict).slice(0, 12),
          score: Number(b.score),
          entry: Number(b.entry),
          stop: Number(b.stop),
          target1: Number(b.target1),
          target2: b.target2 == null ? null : Number(b.target2),
          rr: Number(b.rr),
          setup: String(b.setup ?? "").slice(0, 80),
          payload: b.payload ?? null,
          notes: String(b.notes ?? "").slice(0, 2e3)
        };
        const { data, error } = await db.from("viko_signals").insert(row).select().single();
        if (error) throw error;
        return json({ row: data });
      }
      if (req.method === "PATCH") {
        const id = url.searchParams.get("id");
        const b = await req.json();
        const patch = {};
        if (b.outcome !== void 0) patch.outcome = String(b.outcome).slice(0, 12);
        if (b.notes !== void 0) patch.notes = String(b.notes).slice(0, 2e3);
        const { data, error } = await db.from("viko_signals").update(patch).eq("id", id).select().single();
        if (error) throw error;
        return json({ row: data });
      }
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    return json({ error: String(e.message ?? e) }, 502);
  }
});
