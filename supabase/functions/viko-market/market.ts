// Shared market-data helpers (Binance + Yahoo). Copied into each function at deploy time.
export type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
export const TF = ["5m", "15m", "30m", "1h", "2h", "4h", "1d", "1w", "1M"] as const;
export type Tf = typeof TF[number];
export const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" };

/** Optional per-request cache of raw downloads, so timeframes built from the same feed (Yahoo 1h, 2h, 4h) fetch it once. */
export type Memo = Map<string, Promise<unknown>>;
function once<T>(memo: Memo | undefined, key: string, f: () => Promise<T>): Promise<T> {
  if (!memo) return f();
  let p = memo.get(key) as Promise<T> | undefined;
  if (!p) { p = f(); memo.set(key, p); p.catch(() => memo.delete(key)); }
  return p;
}

export async function binance(sym: string, tf: Tf): Promise<Candle[]> {
  const hosts = ["https://data-api.binance.vision", "https://api.binance.com", "https://api1.binance.com"];
  let lastErr = "";
  for (const h of hosts) {
    try {
      const r = await fetch(`${h}/api/v3/klines?symbol=${sym}&interval=${tf}&limit=1000`);
      if (!r.ok) { lastErr = `${h} ${r.status}`; continue; }
      const rows = await r.json() as unknown[][];
      return rows.map((k) => ({ t: Math.floor(Number(k[0]) / 1000), o: +k[1]!, h: +k[2]!, l: +k[3]!, c: +k[4]!, v: +k[5]! }));
    } catch (e) { lastErr = String(e); }
  }
  throw new Error(`binance: ${lastErr}`);
}

export async function yahoo(sym: string, tf: Tf, memo?: Memo): Promise<Candle[]> {
  // Yahoo intraday limits: 5-30m bars go back 60 days, hourly 730 days. 2h and 4h are built from hourly bars.
  const cfg: Record<Tf, [string, string, number]> = {
    "5m": ["5m", "60d", 0], "15m": ["15m", "60d", 0], "30m": ["30m", "60d", 0], "1h": ["60m", "730d", 0],
    "2h": ["60m", "730d", 7200], "4h": ["60m", "730d", 14400], "1d": ["1d", "5y", 0], "1w": ["1wk", "max", 0], "1M": ["1mo", "max", 0],
  };
  const [iv, range, bucketSec] = cfg[tf];
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=${iv}&range=${range}&includePrePost=false`;
  const j = await once(memo, url, async () => {
    let r = await fetch(url, { headers: UA });
    // Yahoo refuses 730d of hourly bars for shares listed a little over two years ago; 2y works for them.
    if (!r.ok && range === "730d") r = await fetch(url.replace("range=730d", "range=2y"), { headers: UA });
    if (!r.ok) r = await fetch(url.replace("query1", "query2"), { headers: UA });
    if (!r.ok) throw new Error(`yahoo ${r.status}`);
    return await r.json();
  }) as any;
  const res = j?.chart?.result?.[0];
  if (!res) throw new Error(j?.chart?.error?.description ?? "yahoo: no data");
  const ts: number[] = res.timestamp ?? [];
  const q = res.indicators.quote[0];
  let out: Candle[] = [];
  for (let i = 0; i < ts.length; i++) {
    const o = q.open[i], h = q.high[i], l = q.low[i], c = q.close[i];
    if ([o, h, l, c].some((x) => x == null || Number.isNaN(x))) continue;
    out.push({ t: ts[i], o, h, l, c, v: q.volume?.[i] ?? 0 });
  }
  if (bucketSec) {
    const agg: Candle[] = [];
    for (const k of out) {
      const bucket = Math.floor(k.t / bucketSec) * bucketSec;
      const last = agg[agg.length - 1];
      if (last && last.t === bucket) { last.h = Math.max(last.h, k.h); last.l = Math.min(last.l, k.l); last.c = k.c; last.v += k.v; }
      else agg.push({ ...k, t: bucket });
    }
    out = agg;
  }
  if (tf === "1d" && out.length < 30) out = (await viaUS(sym, memo)) ?? out;
  return out.slice(-1000);
}

/**
 * Yahoo's European servers sometimes hold a broken daily history (Cotton: 1 bar since Dec 9 2026) while the US ones are complete.
 * Ask our own viko-market from the US region instead. Never hops when already in the US or when the region is unknown, so it can't loop.
 */
const US_REGION = "us-east-1";
async function viaUS(sym: string, memo?: Memo): Promise<Candle[] | null> {
  const env = (k: string): string | undefined => (globalThis as any).Deno?.env?.get(k);
  const region = env("SB_REGION"), base = env("SUPABASE_URL");
  if (!region || !base || region === US_REGION) return null;
  try {
    const url = `${base}/functions/v1/viko-market/candles?symbol=${encodeURIComponent(`yahoo:${sym}`)}&tf=1d`;
    return await once(memo, url, async () => {
      const r = await fetch(url, { headers: { "x-region": US_REGION } });
      const c = r.ok ? (await r.json()).candles : null;
      return Array.isArray(c) && c.length ? c as Candle[] : null;
    });
  } catch { return null; }
}

export async function candles(symbol: string, tf: Tf, memo?: Memo): Promise<Candle[]> {
  const m = symbol.match(/^(crypto|yahoo):([A-Za-z0-9.=^\-]{1,24})$/);
  if (!m) throw new Error("bad symbol");
  return m[1] === "crypto" ? binance(m[2].toUpperCase(), tf) : yahoo(m[2].toUpperCase(), tf, memo);
}

/** Latest price and 24h change for many symbols at once. */
export async function quotes(symbols: string[]): Promise<Record<string, { price: number; change: number }>> {
  const out: Record<string, { price: number; change: number }> = {};
  const crypto = symbols.filter((s) => s.startsWith("crypto:")).map((s) => s.slice(7).toUpperCase()).filter((s) => /^[A-Z0-9]{2,20}$/.test(s));
  const yah = symbols.filter((s) => s.startsWith("yahoo:")).map((s) => s.slice(6)).filter((s) => /^[A-Za-z0-9.=^\-]{1,24}$/.test(s));
  const jobs: Promise<void>[] = [];
  if (crypto.length) jobs.push((async () => {
    for (const h of ["https://data-api.binance.vision", "https://api.binance.com"]) {
      try {
        const r = await fetch(`${h}/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(crypto))}&type=MINI`);
        if (!r.ok) continue;
        for (const t of await r.json()) { const p = +t.lastPrice, o = +t.openPrice; out[`crypto:${t.symbol}`] = { price: p, change: o ? (p / o - 1) * 100 : 0 }; }
        return;
      } catch { /* next host */ }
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
    } catch { /* skip */ }
  })());
  await Promise.all(jobs);
  return out;
}

export async function sha256(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
