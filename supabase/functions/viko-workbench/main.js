// supabase/functions/viko-workbench/index.ts
import { createClient } from "jsr:@supabase/supabase-js@2";

// supabase/functions/_shared/market.ts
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
async function sha256(s) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// app/src/wb/spreads.ts
var SPREAD_PPM = {
  eurusd: [27.3, 26.7, 26.3, 26.7, 26.7, 26.7, 26.1, 26, 26, 26, 25.8, 25.8, 25.9, 26.1, 26, 25.9, 25.8, 26, 25.9, 26, 27.4, 232.7, 43.9, 34.5],
  gbpusd: [52.4, 52.1, 52, 52, 51.9, 52.1, 44.9, 44.8, 44.8, 44.7, 44.8, 44.7, 44.7, 44.8, 44.6, 44.7, 44.9, 44.8, 44.9, 44.9, 52.3, 422.4, 82.5, 59.2],
  usdjpy: [25.4, 25.3, 25.3, 25.3, 25.2, 25.3, 25.1, 25.1, 25.1, 25, 25, 25, 25.1, 25, 24.7, 24.7, 24.6, 24.9, 24.9, 24.9, 30.8, 244.3, 44.8, 31.5],
  audusd: [126.2, 126.3, 120.2, 120.6, 120.8, 120.5, 117.8, 116, 116, 115.9, 115.2, 115.9, 116.3, 116.6, 115.3, 115.6, 117.5, 115.7, 115.2, 116.1, 128.9, 575.7, 156.8, 128.8],
  nzdusd: [171.2, 171.6, 169.7, 170, 169.6, 170.4, 161, 160.8, 160.2, 160.7, 160, 160.2, 161.7, 161.2, 159.4, 160, 159, 159.6, 163.8, 160.6, 173.5, 878.9, 220.6, 176.9],
  usdcad: [86.2, 86.7, 86.3, 91, 91.1, 87.1, 79.3, 78.5, 78.4, 78.6, 78.4, 72.4, 72.5, 72.1, 71.5, 71.5, 71.3, 71.5, 71.5, 71.7, 77.4, 396.9, 114.4, 92.8],
  usdchf: [110.8, 110.8, 109.7, 109.6, 109.2, 110.1, 98.8, 98.5, 98.1, 98.5, 98.2, 98.1, 98.6, 98.1, 98.4, 97.9, 97.9, 98.2, 98.4, 98.2, 99.1, 904, 171.9, 122],
  xauusd: [170.8, 168, 164.5, 162.1, 162.2, 164.8, 148.7, 131.6, 131.9, 131.1, 131.8, 132.3, 133.5, 136.5, 136.3, 136, 136, 135.4, 135.8, 138.5, 148.1, 127.3, 187.3, 174.2],
  usa500idxusd: [67.3, 67.5, 67.5, 67.5, 67.5, 67.6, 67.4, 67.4, 67.5, 67.6, 67.4, 67.5, 67.5, 67.3, 67, 66.8, 66.9, 67, 67.2, 67.1, 68.2, 69.1, 67.1, 67.5],
  usatechidxusd: [50.2, 50.2, 50.2, 50.1, 50.1, 50.1, 50, 50.1, 50, 50, 50.2, 50.2, 50.1, 47.3, 33.8, 33.6, 33.6, 33.7, 33.4, 33.6, 40.8, 54.9, 49.5, 50.2],
  deuidxeur: [106, 103.7, 103.6, 103.6, 103.6, 103.7, 65.2, 45.4, 44.7, 44.9, 44.8, 44.8, 44.8, 44.8, 44.7, 47.1, 64.1, 64.3, 64.5, 64.7, 68, 180.8, 182.6, 182.1],
  gbridxgbp: [209, 206.9, 206.9, 207, 206.9, 207, 142.6, 94.4, 93.4, 93.4, 93.4, 93.4, 93.5, 93.4, 93.5, 95.6, 140.9, 141.4, 141.6, 141.8, 153, 393.5, 394.2, 394],
  jpnidxjpy: [80, 80.1, 80, 80.2, 80.2, 80.1, 80.1, 79.9, 80.1, 80, 80.1, 80.1, 80.1, 79.8, 79.9, 79.8, 79.8, 79.7, 79.9, 79.7, 82.9, 86.8, 78.7, 79.9]
};

// app/src/wb/engine.ts
var fmts = /* @__PURE__ */ new Map();
var offs = /* @__PURE__ */ new Map();
function tzOffset(t, tz) {
  const hr = Math.floor(t / 3600), key = tz + hr;
  let v = offs.get(key);
  if (v !== void 0) return v;
  let f = fmts.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
    fmts.set(tz, f);
  }
  const p = {};
  for (const x of f.formatToParts(new Date(hr * 36e5))) if (x.type !== "literal") p[x.type] = +x.value;
  v = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) / 1e3 - hr * 3600;
  offs.set(key, v);
  return v;
}
function local(t, tz) {
  const s = t + tzOffset(t, tz), day = Math.floor(s / 86400);
  return { day, min: Math.floor((s - day * 86400) / 60), dow: (day + 4) % 7 };
}
function wall(day, min, tz) {
  const guess = day * 86400 + min * 60;
  let u = guess - tzOffset(guess, tz);
  u = guess - tzOffset(u, tz);
  return u;
}
var NY = "America/New_York";
var tradeDay = (t) => Math.floor((t + tzOffset(t, NY) + 7 * 3600) / 86400);
var FX = /* @__PURE__ */ new Set(["eurusd", "gbpusd", "usdjpy", "audusd", "nzdusd", "usdcad", "usdchf"]);
var USD_QUOTE = /* @__PURE__ */ new Set(["eurusd", "gbpusd", "audusd", "nzdusd"]);
function sideCost(m, t, p, price2) {
  const ny = Math.floor(local(t, NY).min / 60), half = SPREAD_PPM[m][(ny + 4) % 24] / 2 * 1e-6;
  const fx = FX.has(m), gold = m === "xauusd";
  const comm = fx ? 35e-6 / (USD_QUOTE.has(m) ? price2 : 1) : gold ? 0.035 / price2 : 0, slip = fx ? 1e-5 : gold ? 3e-5 : 2e-5;
  if (p === "double") return 2 * (half + comm + slip);
  if (p === "standard") return half + (fx ? 5e-5 : gold ? 1e-4 : 5e-5) + slip;
  return half + comm + slip;
}
function nightCost(m, dir) {
  return (FX.has(m) ? 0.02 : dir > 0 ? 0.065 : 0) / 365;
}
function simulate(b, pl, m, p = "normal") {
  const e = b[pl.i];
  if (!e || !(pl.risk > 0)) return null;
  const entry = e.o, stop = entry - pl.dir * pl.risk;
  let k = pl.i, exit = null, how = "open", flag = false;
  for (; k < b.length; k++) {
    const x = b[k];
    if (k > pl.i) {
      if (flag) {
        exit = x.o;
        how = "rule";
        break;
      }
      if (pl.dir * (x.o - stop) <= 0) {
        exit = x.o;
        how = "stop";
        break;
      }
      if (pl.exitT !== void 0 && x.t >= pl.exitT) {
        exit = x.o;
        how = "time";
        break;
      }
    }
    if (pl.dir > 0 ? x.l <= stop : x.h >= stop) {
      exit = stop;
      how = "stop";
      break;
    }
    if (pl.exitWhen && k + 1 < b.length && pl.exitWhen(k)) flag = true;
  }
  const lastBar = b[Math.min(k, b.length - 1)], px = exit ?? lastBar.c;
  const nights = Math.max(0, tradeDay(lastBar.t) - tradeDay(e.t));
  const cost = (sideCost(m, e.t, p, entry) * entry + sideCost(m, lastBar.t, p, px) * px + nights * nightCost(m, pl.dir) * (p === "double" ? 2 : 1) * entry) / pl.risk;
  const gross = pl.dir * (px - entry) / pl.risk;
  return { entryT: e.t, exitT: exit === null ? null : lastBar.t, dir: pl.dir, entry, stop, exit, gross, cost, net: gross - cost, how, last: px, i: pl.i, k: Math.min(k, b.length - 1) };
}
function run(b, plans, m, p = "normal") {
  const out = [];
  let free = 0;
  for (const pl of plans) {
    if (pl.i < free) continue;
    const t = simulate(b, pl, m, p);
    if (!t) continue;
    out.push(t);
    free = t.k + (t.how === "stop" ? 1 : 0);
    if (t.how === "open") break;
  }
  return out;
}
function days(b) {
  const out = [];
  let d;
  for (let i = 0; i < b.length; i++) {
    const x = b[i], k = tradeDay(x.t);
    if (!d || d.day !== k) {
      d = { day: k, a: i, z: i, o: x.o, h: x.h, l: x.l, c: x.c };
      out.push(d);
    } else {
      d.z = i;
      d.c = x.c;
      if (x.h > d.h) d.h = x.h;
      if (x.l < d.l) d.l = x.l;
    }
  }
  return out;
}
function atrBefore(d, i, n = 14) {
  if (i < n + 1) return NaN;
  let s = 0;
  for (let j = i - n; j < i; j++) s += Math.max(d[j].h, d[j - 1].c) - Math.min(d[j].l, d[j - 1].c);
  return s / n;
}
function smaBefore(d, i, n) {
  if (i < n) return NaN;
  let s = 0;
  for (let j = i - n; j < i; j++) s += d[j].c;
  return s / n;
}

// app/src/wb/noise.ts
var NY2 = "America/New_York";
var back = (at, b, dir) => (k) => {
  const g = at.get(k);
  return !!g && (dir > 0 ? b[k].c < Math.max(g.up, g.vw) : b[k].c > Math.min(g.lo, g.vw));
};
function scan(b) {
  if (!b.length) return { out: [], at: /* @__PURE__ */ new Map() };
  const ix = /* @__PURE__ */ new Map();
  b.forEach((x, i) => ix.set(x.t, i));
  const d = days(b), di = /* @__PURE__ */ new Map();
  d.forEach((x, i) => di.set(x.day, i));
  const at = /* @__PURE__ */ new Map(), out = [], hist = [];
  let prev = NaN;
  for (let day = local(b[0].t, NY2).day, end = local(b[b.length - 1].t, NY2).day; day <= end; day++) {
    const a = ix.get(wall(day, 570, NY2)), z = ix.get(wall(day, 955, NY2));
    if (a === void 0) continue;
    const open = b[a].o, atr = atrBefore(d, di.get(tradeDay(b[a].t))), moves = [];
    let pv = 0, vol = 0, q = a;
    for (let c = 0; c < 12; c++) {
      const T = wall(day, 600 + 30 * c, NY2), k = ix.get(T - 300), i = ix.get(T);
      moves[c] = NaN;
      if (k === void 0) continue;
      for (; q <= k; q++) {
        const x2 = b[q], v = x2.v ?? 0;
        pv += v * (x2.h + x2.l + x2.c) / 3;
        vol += v;
      }
      const x = b[k];
      moves[c] = Math.abs(x.c / open - 1);
      const past = hist.slice(-14).map((h) => h[c]).filter(Number.isFinite);
      if (hist.length < 14 || past.length < 10 || !(prev > 0) || !(vol > 0)) continue;
      const s = past.reduce((p, y) => p + y, 0) / past.length, up = Math.max(open, prev) * (1 + s), lo = Math.min(open, prev) * (1 - s), vw = pv / vol;
      at.set(k, { up, lo, vw });
      const dir = x.c > up && x.c > vw ? 1 : x.c < lo && x.c < vw ? -1 : 0;
      if (dir && i !== void 0 && atr > 0) out.push({ i, dir, risk: atr, exitT: wall(day, 960, NY2), exitWhen: back(at, b, dir) });
    }
    if (z !== void 0) {
      hist.push(moves);
      prev = b[z].c;
    }
  }
  return { out, at };
}
var noisePlans = (b) => scan(b).out;
var noiseExit = (b, dir) => back(scan(b).at, b, dir);

// app/src/wb/strategies.ts
var LON = "Europe/London";
var NY3 = "America/New_York";
var BER = "Europe/Berlin";
var TYO = "Asia/Tokyo";
var MARKETS = {
  eurusd: { label: "EUR/USD", live: "yahoo:EURUSD=X", feed: "EUR/USD" },
  gbpusd: { label: "GBP/USD", live: "yahoo:GBPUSD=X", feed: "GBP/USD" },
  usdjpy: { label: "USD/JPY", live: "yahoo:USDJPY=X", feed: "USD/JPY" },
  audusd: { label: "AUD/USD", live: "yahoo:AUDUSD=X", feed: "AUD/USD" },
  nzdusd: { label: "NZD/USD", live: "yahoo:NZDUSD=X", feed: "NZD/USD" },
  usdcad: { label: "USD/CAD", live: "yahoo:USDCAD=X", feed: "USD/CAD" },
  usdchf: { label: "USD/CHF", live: "yahoo:USDCHF=X", feed: "USD/CHF" },
  xauusd: { label: "Gold", live: "yahoo:GC=F", feed: "gold futures" },
  usa500idxusd: { label: "US 500", live: "yahoo:ES=F", feed: "S&P 500 futures" },
  usatechidxusd: { label: "Nasdaq 100", live: "yahoo:NQ=F", feed: "Nasdaq futures" },
  deuidxeur: { label: "Germany 40", live: "yahoo:^GDAXI", feed: "DAX cash index" },
  gbridxgbp: { label: "UK 100", live: "yahoo:^FTSE", feed: "FTSE cash index" },
  jpnidxjpy: { label: "Japan 225", live: "yahoo:NIY=F", feed: "Nikkei futures" }
};
var USD_BASE = /* @__PURE__ */ new Set(["usdjpy", "usdcad", "usdchf"]);
function ctx(b) {
  const d = days(b), at = /* @__PURE__ */ new Map();
  d.forEach((x, i) => at.set(x.day, i));
  const atr = d.map((_, i) => atrBefore(d, i));
  return { d, atr, di: (t) => at.get(tradeDay(t)) ?? -1 };
}
function barAt(b, t, slack, from = 0) {
  let lo = from, hi = b.length;
  while (lo < hi) {
    const m = lo + hi >> 1;
    if (b[m].t < t) lo = m + 1;
    else hi = m;
  }
  return lo < b.length && b[lo].t < t + slack ? lo : -1;
}
function weekdays(b, tz) {
  if (!b.length) return [];
  const out = [];
  for (let d = local(b[0].t, tz).day; d <= local(b[b.length - 1].t, tz).day; d++) {
    const w = (d + 4) % 7;
    if (w > 0 && w < 6) out.push(d);
  }
  return out;
}
function clock(b, tz, from, to, dir, stop) {
  const c = ctx(b), out = [];
  for (const d of weekdays(b, tz)) {
    const i = barAt(b, wall(d, from, tz), 3600);
    if (i < 0) continue;
    const a = c.atr[c.di(b[i].t)];
    if (!a) continue;
    out.push({ i, dir, risk: stop * a, exitT: wall(d, to, tz) });
  }
  return out;
}
function fix(b, m, o) {
  const c = ctx(b), out = [], wd = weekdays(b, LON);
  for (const d of wd) {
    if (o.monthEnd) {
      const x = new Date(d * 864e5);
      let nx = d + 1;
      while ([0, 6].includes((nx + 4) % 7)) nx++;
      if (new Date(nx * 864e5).getUTCMonth() === x.getUTCMonth()) continue;
    }
    const t4 = wall(d, 960, LON), p = barAt(b, t4 - 3600, 600), i = barAt(b, t4, 600);
    if (p < 0 || i < 0 || i <= p) continue;
    const a = c.atr[c.di(b[i].t)];
    if (!a) continue;
    const pre = b[i - 1].c - b[p].o;
    let dir;
    if (o.usd) dir = USD_BASE.has(m) ? -1 : 1;
    else {
      if (Math.abs(pre) <= o.min * a || pre === 0) continue;
      dir = pre > 0 ? -1 : 1;
    }
    out.push({ i, dir, risk: 0.5 * a, exitT: t4 + o.hold * 3600 });
  }
  return out;
}
function lastHalfHour(b, m, min) {
  const de = m === "deuidxeur", tz = de ? BER : NY3, open = de ? 540 : 570, close = de ? 1050 : 960;
  const c = ctx(b), out = [];
  let prevClose = NaN;
  for (const d of weekdays(b, tz)) {
    const tc = wall(d, close, tz), p0 = barAt(b, wall(d, open, tz), 300);
    let z = -1;
    if (p0 >= 0) for (z = p0; z + 1 < b.length && b[z + 1].t < tc && b[z + 1].t - b[z].t <= 1800; z++) ;
    const p = barAt(b, wall(d, open + 25, tz), 300), i = barAt(b, tc - 1800, 300);
    const pc = prevClose;
    if (z >= 0) prevClose = b[z].c;
    if (i < 0 || p < 0 || !(pc > 0)) continue;
    const a = c.atr[c.di(b[i].t)];
    if (!a) continue;
    const r = b[p].c - pc;
    if (Math.abs(r) <= min * a || r === 0) continue;
    out.push({ i, dir: r > 0 ? 1 : -1, risk: 0.5 * a, exitT: tc });
  }
  return out;
}
function overnight(b, trend) {
  const c = ctx(b), out = [], wd = weekdays(b, NY3);
  for (let j = 0; j + 1 <= wd.length; j++) {
    const d = wd[j], i = barAt(b, wall(d, 960, NY3), 3600);
    if (i < 1) continue;
    let nx = d + 1;
    while ([0, 6].includes((nx + 4) % 7)) nx++;
    const k = c.di(wall(d, 900, NY3)), a = c.atr[k];
    if (k < 0 || !a) continue;
    if (trend) {
      const s = smaBefore(c.d, k, 200);
      if (!(b[i - 1].c > s)) continue;
    }
    out.push({ i, dir: 1, risk: a, exitT: wall(nx, 540, NY3) });
  }
  return out;
}
function rsi2(d, i) {
  if (i < 60) return NaN;
  let u = 0, w = 0;
  for (let j = i - 58; j <= i; j++) {
    const x = d[j].c - d[j - 1].c;
    u = (u + Math.max(x, 0)) / 2;
    w = (w + Math.max(-x, 0)) / 2;
  }
  return w === 0 ? 100 : 100 - 100 / (1 + u / w);
}
function daily(b, kind) {
  const { d } = ctx(b), out = [], dayOf = /* @__PURE__ */ new Map();
  d.forEach((x, i) => dayOf.set(x.z, i));
  for (let j = 200; j + 1 < d.length; j++) {
    const x = d[j], i = d[j + 1].a, a = atrBefore(d, j + 1), s200 = smaBefore(d, j + 1, 200);
    if (!a || !s200) continue;
    const up = x.c > s200;
    if (kind === "breakout") {
      let hi = -Infinity, lo = Infinity;
      for (let q = j - 20; q < j; q++) {
        hi = Math.max(hi, d[q].h);
        lo = Math.min(lo, d[q].l);
      }
      const dir = x.c > hi && up ? 1 : x.c < lo && !up ? -1 : 0;
      if (!dir) continue;
      out.push({ i, dir, risk: 2 * a, exitWhen: (k) => {
        const q = dayOf.get(k);
        return q !== void 0 && q - j >= 10;
      } });
    } else if (kind === "pullback") {
      const r = rsi2(d, j), dir = up && r < 10 ? 1 : !up && r > 90 ? -1 : 0;
      if (!dir) continue;
      out.push({ i, dir, risk: 3 * a, exitWhen: (k) => {
        const q = dayOf.get(k);
        if (q === void 0) return false;
        const s = smaBefore(d, q + 1, 5);
        return q - j >= 10 || (dir > 0 ? d[q].c > s : d[q].c < s);
      } });
    } else {
      if (j < 253) continue;
      const mo = new Date(x.day * 864e5).getUTCMonth(), next = new Date(d[j + 1].day * 864e5).getUTCMonth();
      if (mo === next) continue;
      const r = x.c - d[j - 252].c;
      if (r === 0) continue;
      out.push({ i, dir: r > 0 ? 1 : -1, risk: 4 * a, exitWhen: (k) => {
        const q = dayOf.get(k);
        return q !== void 0 && q > j && q + 1 < d.length && new Date(d[q].day * 864e5).getUTCMonth() !== new Date(d[q + 1].day * 864e5).getUTCMonth();
      } });
    }
  }
  return out;
}
var FIX = ["eurusd", "gbpusd", "usdjpy"];
var IDX = ["usa500idxusd", "usatechidxusd", "deuidxeur"];
var MULTI = ["eurusd", "gbpusd", "usdjpy", "audusd", "nzdusd", "usdcad", "usdchf", "xauusd", "usa500idxusd", "usatechidxusd", "deuidxeur", "gbridxgbp", "jpnidxjpy"];
var STRATEGIES = [
  { id: "S1a", family: "London fix", name: "London fix reversal", tf: "1h", markets: FIX, rule: "At 16:00 London, trade against the move of the hour before. Leave at 17:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 1 }) },
  { id: "S1b", family: "London fix", name: "London fix reversal, big moves only", tf: "1h", markets: FIX, rule: "Same as the London fix reversal, but only when the hour before 16:00 moved more than 15% of a normal day's range.", plans: (b, m) => fix(b, m, { min: 0.15, hold: 1 }) },
  { id: "S1c", family: "London fix", name: "London fix reversal, held 3 hours", tf: "1h", markets: FIX, rule: "Same as the big-moves version, but held until 19:00 London.", plans: (b, m) => fix(b, m, { min: 0.15, hold: 3 }) },
  { id: "S1d", family: "London fix", name: "Dollar falls after the fix", tf: "1h", markets: FIX, rule: "At 16:00 London every weekday, sell the dollar. Leave at 19:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 3, usd: true }) },
  { id: "S1e", family: "London fix", name: "Month-end fix reversal", tf: "1h", markets: FIX, rule: "On the last weekday of each month at 16:00 London, trade against the move of the hour before. Leave at 19:00 London. Stop: half a normal day's range.", plans: (b, m) => fix(b, m, { min: 0, hold: 3, monthEnd: true }) },
  { id: "S2a", family: "Index momentum", name: "First half hour predicts the last", tf: "5m", markets: IDX, rule: "If the index is up on yesterday's close after the first 30 minutes, buy 30 minutes before the close; if down, sell. Leave at the close. Stop: half a normal day's range.", plans: (b, m) => lastHalfHour(b, m, 0) },
  { id: "S2b", family: "Index momentum", name: "First half hour, big moves only", tf: "5m", markets: IDX, rule: "Same, but only when the index is more than 30% of a normal day's range away from yesterday's close after the first 30 minutes.", plans: (b, m) => lastHalfHour(b, m, 0.3) },
  { id: "S3a", family: "Home hours", name: "Euro weak in European hours", tf: "1h", markets: ["eurusd"], rule: "Sell EUR/USD at 08:00 Berlin, leave at 15:00 Berlin. Stop: one normal day's range.", plans: (b) => clock(b, BER, 480, 900, -1, 1) },
  { id: "S3b", family: "Home hours", name: "Dollar weak in US hours", tf: "1h", markets: ["eurusd"], rule: "Buy EUR/USD at 12:00 New York (after the London fix), leave at 16:00 New York. Stop: one normal day's range.", plans: (b) => clock(b, NY3, 720, 960, 1, 1) },
  { id: "S3c", family: "Home hours", name: "Yen weak in Tokyo hours", tf: "1h", markets: ["usdjpy"], rule: "Buy USD/JPY at 09:00 Tokyo, leave at 15:00 Tokyo. Stop: one normal day's range.", plans: (b) => clock(b, TYO, 540, 900, 1, 1) },
  { id: "S3d", family: "Home hours", name: "Dollar/yen weak in US hours", tf: "1h", markets: ["usdjpy"], rule: "Sell USD/JPY at 12:00 New York, leave at 16:00 New York. Stop: one normal day's range.", plans: (b) => clock(b, NY3, 720, 960, -1, 1) },
  { id: "S4a", family: "Overnight drift", name: "Overnight drift in uptrends", tf: "1h", markets: ["usa500idxusd", "usatechidxusd"], rule: "When the index is above its 200-day average, buy at the New York close and leave at 09:00 New York the next weekday. Stop: one normal day's range.", plans: (b) => overnight(b, true) },
  { id: "S4b", family: "Overnight drift", name: "Overnight drift, every night", tf: "1h", markets: ["usa500idxusd", "usatechidxusd"], rule: "Buy at every New York close, leave at 09:00 New York the next weekday. Stop: one normal day's range.", plans: (b) => overnight(b, false) },
  { id: "S5a", family: "Multi-day", name: "20-day breakout with the trend", tf: "1h", markets: MULTI, rule: "Trade a close beyond the 20-day high (above the 200-day average) or low (below it). Leave after 10 days. Stop: 2 normal days' range.", plans: (b) => daily(b, "breakout") },
  { id: "S5b", family: "Multi-day", name: "Pullback in a trend", tf: "1h", markets: MULTI, rule: "Above the 200-day average, buy a sharp 2-day dip (RSI-2 under 10); below it, sell a sharp rise (over 90). Leave when price crosses the 5-day average or after 10 days. Stop: 3 normal days' range.", plans: (b) => daily(b, "pullback") },
  { id: "S5c", family: "Multi-day", name: "12-month trend, monthly", tf: "1h", markets: MULTI, rule: "On the first trading day of each month, buy if price is higher than 252 trading days ago (about a year), sell if lower. Hold for the month. Stop: 4 normal days' range.", plans: (b) => daily(b, "trend12") },
  { id: "S6a", family: "Noise area", name: "Nasdaq momentum", tf: "5m", markets: ["usatechidxusd"], rule: "Every half hour from 10:00 to 15:30 New York, compare the Nasdaq with its normal move for that time of day. Above that range and above the day's average price, buy; below both, sell. Leave at a half-hour check once price falls back, or at 16:00. Safety stop: one normal day's range.", plans: (b) => noisePlans(b), exitFor: noiseExit }
];

// app/src/wb/paper.ts
var START_ACCOUNT = 1e4;
var RISK_PCT = 0.5;
var R_MONEY = START_ACCOUNT * RISK_PCT / 100;
function grid(b, step2) {
  const out = [];
  for (const x of b) {
    if (![x.o, x.h, x.l, x.c].every((v) => Number.isFinite(v) && v > 0)) continue;
    const t = Math.floor(x.t / step2) * step2, p = out[out.length - 1];
    if (p && t < p.t) continue;
    if (p && p.t === t) {
      p.h = Math.max(p.h, x.h);
      p.l = Math.min(p.l, x.l);
      p.c = x.c;
      if (x.v) p.v = (p.v ?? 0) + x.v;
    } else if (x.t === t) out.push({ t, o: x.o, h: x.h, l: x.l, c: x.c, v: x.v });
  }
  return out;
}
var fields = (t) => ({ last_price: t.last, exit_t: t.exitT, exit: t.exit, how: t.how === "open" ? null : t.how, gross_r: t.gross, cost_r: t.cost, net_r: t.net, status: t.how === "open" ? "open" : "closed" });
var LATE = 3600;
var WAIT = 6 * 3600;
var holey = (t, planned, now2) => t.how === "time" && planned != null && t.exit_t >= planned + LATE && now2 < planned + WAIT;
function step(s, m, b, from, open, lastExit, allowNew, now2 = Infinity) {
  let update = null, free = Math.max(from, lastExit);
  if (open) {
    let c = b.slice(), i = c.findIndex((x) => x.t >= open.entry_t);
    if (!c.length || c[0].t > open.entry_t) return { update: null, fresh: [], problem: "prices don't reach back to this trade's entry" };
    if (i < 0) i = c.length;
    if (c[i]?.t === open.entry_t) c[i] = { ...c[i], o: open.entry, h: Math.max(c[i].h, open.entry), l: Math.min(c[i].l, open.entry) };
    else c = [...c.slice(0, i), { t: open.entry_t, o: open.entry, h: open.entry, l: open.entry, c: open.entry }, ...c.slice(i)];
    const again = s.plans(c, m).find((p) => p.i === i), pl = { i, dir: open.dir, risk: Math.abs(open.entry - open.stop), exitT: open.plan_exit_t ?? void 0, exitWhen: again?.dir === open.dir ? again.exitWhen : s.exitFor?.(c, open.dir) };
    const t = simulate(c, pl, m);
    update = fields(t);
    if (holey({ how: t.how, exit_t: t.exitT }, open.plan_exit_t, now2)) return { update: null, fresh: [], problem: "the price at the planned exit is missing, waiting for it" };
    if (t.how === "open") return { update, fresh: [] };
    free = Math.max(free, t.exitT + (t.how === "stop" ? 1 : 0));
  }
  if (!allowNew) return { update, fresh: [] };
  const due = s.plans(b, m).filter((p) => b[p.i].t >= free), by = new Map(due.map((p) => [p.i, p]));
  const fresh = run(b, due, m).map((t) => ({ ledger: "strategy", strategy_id: s.id, market: m, dir: t.dir, entry_t: t.entryT, entry: t.entry, stop: t.stop, target: null, plan_exit_t: by.get(t.i).exitT ?? null, ...fields(t) }));
  const hole = fresh.findIndex((r) => holey(r, r.plan_exit_t, now2));
  return hole < 0 ? { update, fresh } : { update, fresh: fresh.slice(0, hole), problem: "the price at a planned exit is missing, waiting for it" };
}
function stitch(h1, m5) {
  return m5.length ? [...h1.filter((x) => x.t + 3600 <= m5[0].t), ...m5] : [];
}
function manual(r, b) {
  let entry = r.entry, entry_t = r.entry_t;
  if (r.status === "pending") {
    const e = b.find((x) => x.t >= r.entry_t);
    if (!e) return null;
    entry = e.o;
    entry_t = e.t;
    if (r.dir * (entry - r.stop) <= 0 || r.target && r.dir * (r.target - entry) <= 0) return { status: "cancelled", how: "price had already passed your stop or target", entry: r.entry, last_price: entry };
  }
  const risk = Math.abs(entry - r.stop), ask = r.close_asked_t ?? Infinity;
  let px = entry, t = entry_t, how = null;
  for (const x of b) {
    if (x.t < entry_t) continue;
    t = x.t;
    px = x.c;
    if (x.t > entry_t) {
      if (r.dir * (x.o - r.stop) <= 0) {
        px = x.o;
        how = "stop";
        break;
      }
      if (r.target && r.dir * (x.o - r.target) >= 0) {
        px = x.o;
        how = "target";
        break;
      }
      if (x.t >= ask) {
        px = x.o;
        how = "closed by you";
        break;
      }
    }
    if (r.dir > 0 ? x.l <= r.stop : x.h >= r.stop) {
      px = r.stop;
      how = "stop";
      break;
    }
    if (r.target && (r.dir > 0 ? x.h >= r.target : x.l <= r.target)) {
      px = r.target;
      how = "target";
      break;
    }
  }
  const nights = Math.max(0, tradeDay(t) - tradeDay(entry_t));
  const cost = (sideCost(r.market, entry_t, "normal", entry) * entry + sideCost(r.market, t, "normal", px) * px + nights * nightCost(r.market, r.dir) * entry) / risk, gross = r.dir * (px - entry) / risk;
  return { entry, entry_t, last_price: px, exit_t: how ? t : null, exit: how ? px : null, how, gross_r: gross, cost_r: cost, net_r: gross - cost, status: how ? "closed" : "open" };
}
function isOpen(m, t) {
  if (m === "deuidxeur" || m === "gbridxgbp") {
    const x2 = local(t, m === "deuidxeur" ? "Europe/Berlin" : "Europe/London"), [a, z] = m === "deuidxeur" ? [540, 1050] : [480, 990];
    return x2.dow > 0 && x2.dow < 6 && x2.min >= a && x2.min < z;
  }
  const x = local(t, "America/New_York");
  return x.dow !== 6 && !(x.dow === 5 && x.min >= 1020) && !(x.dow === 0 && x.min < 1080) && !(x.min >= 1020 && x.min < 1080);
}
var isStale = (m, last, now2) => now2 - last > 9e3 && isOpen(m, now2) && isOpen(m, now2 - 4500) && isOpen(m, now2 - 9e3);
function randomLike(r, hourly, holdSec) {
  const rs = Math.abs(r.entry - r.stop) / r.entry, rt = r.target ? Math.abs(r.target - r.entry) / r.entry : Infinity;
  let sum = 0, n = 0;
  for (let i = 0; i < hourly.length; i++) {
    const e = hourly[i];
    if (e.t + Math.max(holdSec, 3600) > r.entry_t) break;
    const stop = e.o * (1 - r.dir * rs), tgt = r.dir > 0 ? e.o * (1 + rt) : e.o * (1 - rt);
    let px = e.o;
    for (let k = i; k < hourly.length && hourly[k].t < e.t + Math.max(holdSec, 3600); k++) {
      const x = hourly[k];
      px = x.c;
      if (r.dir * (x.o - stop) <= 0) {
        px = x.o;
        break;
      }
      if (r.dir > 0 ? x.l <= stop : x.h >= stop) {
        px = stop;
        break;
      }
      if (Number.isFinite(rt) && (r.dir > 0 ? x.h >= tgt : x.l <= tgt)) {
        px = tgt;
        break;
      }
    }
    sum += r.dir * (px - e.o) / (e.o * rs);
    n++;
  }
  return n >= 50 ? sum / n : null;
}
function stats(x) {
  const n = x.length;
  if (!n) return { n: 0, mean: 0, t: 0, win: 0, total: 0 };
  const total = x.reduce((a, r) => a + r.net_r, 0), mean = total / n, g = /* @__PURE__ */ new Map();
  for (const r of x) {
    const w = Math.floor((tradeDay(r.entry_t) + 3) / 7);
    g.set(w, (g.get(w) ?? 0) + r.net_r - mean);
  }
  let s = 0;
  for (const v of g.values()) s += v * v;
  const G = g.size;
  return { n, mean, total, win: x.filter((r) => r.net_r > 0).length / n, t: G > 1 && s > 0 ? mean * n / Math.sqrt(G / (G - 1) * s) : 0 };
}
var RULES = { killFrom: 30, killT: -1.5, killLate: 100, killLateT: -1, passFrom: 30, passT: 3 };
function verdict(s) {
  const say = `${s.n} paper trades, average ${s.mean >= 0 ? "+" : ""}${s.mean.toFixed(3)}R after costs, t ${s.t.toFixed(2)}`;
  if (s.n >= RULES.passFrom && s.t >= RULES.passT) return { status: "passed", reason: `Passed: ${say}.` };
  if (s.n >= RULES.killFrom && s.t <= RULES.killT || s.n >= RULES.killLate && s.t <= RULES.killLateT) return { status: "killed", reason: `Killed by the rule: ${say}.` };
  return { status: "testing", reason: say };
}

// supabase/functions/viko-workbench/index.ts
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-viko-key", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "7200" };
var json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
var Bad = class extends Error {
};
var MAX_DAY = 3;
var MAX_OPEN = 3;
var now = () => Math.floor(Date.now() / 1e3);
var ok = (r) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
async function who(req, db) {
  const given = req.headers.get("x-viko-key");
  if (!given) return null;
  const h = await sha256(given), rows = ok(await db.from("viko_config").select("k,v").in("k", ["journal_key", "cron_key"]));
  const hit = rows.find((r) => r.v === h);
  return hit ? hit.k === "cron_key" ? "cron" : "owner" : null;
}
var feeds = /* @__PURE__ */ new Map();
function bars(market, tf) {
  const k = market + tf, hit = feeds.get(k);
  if (hit && Date.now() - hit.at < 45e3) return hit.p;
  let h = 0;
  const slow = new Promise((_, no) => {
    h = setTimeout(() => no(new Error("prices took too long")), 15e3);
  });
  const p = Promise.race([candles(MARKETS[market].live, tf), slow]).finally(() => clearTimeout(h)).then((c) => grid(c, tf === "5m" ? 300 : 3600));
  p.catch(() => feeds.delete(k));
  feeds.set(k, { at: Date.now(), p });
  return p;
}
async function price(market) {
  const b5 = await bars(market, "5m"), z = b5[b5.length - 1];
  if (!z || now() - z.t > 1800) throw new Bad(`${MARKETS[market].label} is closed right now, or prices are delayed. Try again when the market is open.`);
  return { price: z.c, t: now() };
}
var event = (db, kind, message, strategy_id = null) => db.from("wb_events").insert({ kind, message, strategy_id });
async function tick(db) {
  const lock = ok(await db.rpc("wb_lock", { p_seconds: 280 }));
  if (!lock) return { skipped: "another check is running" };
  const st = ok(await db.from("wb_state").select("*").eq("id", 1).single()), health = {}, errors = [];
  let opened = 0, closed = 0;
  try {
    const strategies = ok(await db.from("wb_strategies").select("*"));
    const open = ok(await db.from("wb_trades").select("*").in("status", ["open", "pending"]));
    const said = /* @__PURE__ */ new Set(), quiet = (m, last) => {
      if (!said.has(m) && isStale(m, last, now())) {
        said.add(m);
        errors.push(`${MARKETS[m].label}: no new prices for ${Math.round((now() - last) / 3600)} hours. The market may be on holiday, or the price feed has stopped`);
      }
    };
    for (const s of STRATEGIES) {
      const rec = strategies.find((x) => x.id === s.id);
      if (!rec) continue;
      const active = (rec.status === "testing" || rec.status === "passed") && !st.paused;
      for (const m of s.markets) {
        const mine = open.find((r) => r.strategy_id === s.id && r.market === m) ?? null;
        if (!active && !mine) continue;
        try {
          const b = await bars(m, s.tf), last = b[b.length - 1];
          health[m] = last?.t ?? null;
          if (!last) throw new Error("no prices");
          quiet(m, last.t);
          const prev = ok(await db.from("wb_trades").select("exit_t,how").eq("strategy_id", s.id).eq("market", m).eq("status", "closed").order("exit_t", { ascending: false }).limit(1));
          const out = step(s, m, b, Math.floor(Math.max(Date.parse(rec.started_at), st.resumed_at ? Date.parse(st.resumed_at) : 0) / 1e3), mine, prev[0] ? prev[0].exit_t + (prev[0].how === "stop" ? 1 : 0) : 0, active, now());
          if (out.problem) errors.push(`${s.name}, ${MARKETS[m].label}: ${out.problem}`);
          if (mine && out.update) {
            ok(await db.from("wb_trades").update({ ...out.update, updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", mine.id).eq("status", "open"));
            if (out.update.status === "closed") closed++;
          }
          if (out.fresh.length) {
            const add = ok(await db.from("wb_trades").upsert(out.fresh.map((r) => ({ ...r, late: now() - r.entry_t > 3600 })), { onConflict: "strategy_id,market,entry_t", ignoreDuplicates: true }).select("id,status"));
            opened += add.length;
            closed += add.filter((r) => r.status === "closed").length;
          }
        } catch (e) {
          errors.push(`${s.name}, ${MARKETS[m].label}: ${e.message}`);
        }
      }
      if (rec.status === "testing" || rec.status === "passed") {
        const done = await closedOf(db, s.id), v = verdict(stats(done));
        if (rec.status === "testing" && v.status !== "testing") {
          ok(await db.from("wb_strategies").update({ status: v.status, status_reason: v.reason, ended_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", s.id).eq("status", "testing"));
          await event(db, v.status, v.reason, s.id);
          await db.from("viko_alerts").insert({ kind: "strategy", mode: "paper", title: `${s.name}: ${v.status}`, body: v.reason, pnl: null });
        }
      }
    }
    for (const r of open) if (r.ledger === "manual") {
      try {
        const b5 = await manualBars(r);
        if (b5.length) {
          health[r.market] = b5[b5.length - 1].t;
          quiet(r.market, b5[b5.length - 1].t);
        }
        const u = manual(r, b5);
        if (u) {
          await saveManual(db, r, u);
          if (u.status === "closed") closed++;
        }
      } catch (e) {
        errors.push(`Your trade, ${MARKETS[r.market].label}: ${e.message}`);
      }
    }
  } catch (e) {
    errors.push(e.message);
  }
  const at = (/* @__PURE__ */ new Date()).toISOString();
  await db.from("wb_state").update({ last_tick: at, ...errors.length ? {} : { last_ok: at }, feeds: health, errors, locked_until: null }).eq("id", 1);
  return { opened, closed, errors };
}
async function pages(q) {
  const out = [];
  for (let a = 0; ; a += 1e3) {
    const x = ok(await q(a, a + 999));
    out.push(...x);
    if (x.length < 1e3) return out;
  }
}
var closedOf = (db, id) => pages((a, z) => db.from("wb_trades").select("entry_t,net_r").eq("strategy_id", id).eq("status", "closed").order("entry_t").order("id").range(a, z));
async function manualBars(r) {
  const b = await bars(r.market, "5m");
  return b[0] && b[0].t > r.entry_t ? stitch(await bars(r.market, "1h"), b) : b;
}
async function saveManual(db, r, u) {
  let random_r = null;
  if (u.status === "closed") {
    try {
      random_r = randomLike({ ...r, ...u }, await bars(r.market, "1h"), u.exit_t - u.entry_t);
    } catch {
    }
  }
  return ok(await db.from("wb_trades").update({ ...u, random_r, updated_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", r.id).in("status", ["open", "pending"]).select().maybeSingle());
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")), route = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  try {
    const me = await who(req, db);
    if (!me) return json({ error: "Your app key is missing or wrong." }, 401);
    if (route === "state" && req.method === "GET") {
      const [state, strategies, open, done, events] = await Promise.all([
        db.from("wb_state").select("paused,last_tick,last_ok,feeds,errors").eq("id", 1).single(),
        db.from("wb_strategies").select("*").order("id"),
        db.from("wb_trades").select("*").in("status", ["open", "pending"]).order("entry_t", { ascending: false }),
        pages((a, z) => db.from("wb_trades").select("*").in("status", ["closed", "cancelled"]).order("exit_t", { ascending: false, nullsFirst: true }).order("id").range(a, z)),
        db.from("wb_events").select("*").order("at", { ascending: false }).limit(30)
      ]);
      return json({ state: ok(state), strategies: ok(strategies), open: ok(open), closed: done.filter((r) => r.status === "closed"), cancelled: done.filter((r) => r.status === "cancelled").slice(0, 20), events: ok(events), at: Date.now() });
    }
    if (req.method !== "POST") return json({ error: "not found" }, 404);
    if (route === "tick") return json(await tick(db));
    if (me !== "owner") return json({ error: "not allowed" }, 403);
    const b = await req.json().catch(() => ({}));
    if (route === "manual-quote" || route === "manual-open") {
      const market = String(b.market ?? "");
      if (!Object.hasOwn(MARKETS, market)) throw new Bad("Pick a market.");
      const q = await price(market);
      if (route === "manual-quote") return json({ price: q.price, at: q.t });
      const dir = b.dir === 1 ? 1 : b.dir === -1 ? -1 : 0, stop = Number(b.stop), target = b.target == null || b.target === "" ? null : Number(b.target);
      const setup = String(b.setup ?? "").trim().slice(0, 60), reason = String(b.reason ?? "").trim().slice(0, 1e3), client_id = String(b.client_id ?? "").slice(0, 60);
      if (!dir) throw new Bad("Choose buy or sell.");
      if (!client_id) throw new Bad("Missing form id. Reload the page.");
      if (!setup || reason.length < 10) throw new Bad("Write the setup and your reason (at least 10 characters) before you trade.");
      const again = ok(await db.from("wb_trades").select("*").eq("client_id", client_id).maybeSingle());
      if (again) return json({ trade: again });
      if (!(stop > 0) || dir * (q.price - stop) <= 0) throw new Bad(`The stop must be ${dir > 0 ? "below" : "above"} the current price (${q.price}).`);
      if (target !== null && (!(target > 0) || dir * (target - q.price) <= 0)) throw new Bad(`The target must be ${dir > 0 ? "above" : "below"} the current price (${q.price}).`);
      if (Math.abs(q.price - stop) < 6 * sideCost(market, q.t, "normal", q.price) * q.price) throw new Bad("That stop is so close that trading costs would eat over a third of your risk. Move it further away.");
      if (Math.abs(q.price - stop) > 0.25 * q.price) throw new Bad("That stop is more than 25% away. Check the number.");
      if (target !== null && Math.abs(target - q.price) > 0.5 * q.price) throw new Bad("That target is more than 50% away. Check the number.");
      const recent = ok(await db.from("wb_trades").select("entry_t,status").eq("ledger", "manual").or(`status.in.(open,pending),entry_t.gte.${Math.floor(q.t / 86400) * 86400}`));
      if (recent.filter((r) => r.status === "open" || r.status === "pending").length >= MAX_OPEN) throw new Bad(`You already have ${MAX_OPEN} manual trades open. Close one first.`);
      if (recent.filter((r) => r.status !== "cancelled" && r.entry_t >= Math.floor(q.t / 86400) * 86400).length >= MAX_DAY) throw new Bad(`That's ${MAX_DAY} manual trades today, the daily limit. It resets at midnight UTC.`);
      const trade = ok(await db.from("wb_trades").insert({ ledger: "manual", market, dir, entry_t: q.t, entry: q.price, stop, target, status: "pending", last_price: q.price, setup, reason, client_id }).select().single());
      return json({ trade });
    }
    if (route === "manual-close" || route === "manual-note") {
      const r = ok(await db.from("wb_trades").select("*").eq("id", String(b.id ?? "")).eq("ledger", "manual").maybeSingle());
      if (!r) throw new Bad("That trade wasn't found.");
      if (route === "manual-note") return json({ trade: ok(await db.from("wb_trades").update({ note: String(b.note ?? "").slice(0, 2e3) }).eq("id", r.id).select().single()) });
      if (r.status === "pending") return json({ trade: ok(await db.from("wb_trades").update({ status: "cancelled", how: "cancelled by you" }).eq("id", r.id).eq("status", "pending").select().maybeSingle()) ?? r });
      if (r.status !== "open" || r.close_asked_t) return json({ trade: r });
      return json({ trade: ok(await db.from("wb_trades").update({ close_asked_t: now() }).eq("id", r.id).eq("status", "open").select().maybeSingle()) ?? r });
    }
    if (route === "strategy-stop") {
      const id = String(b.id ?? ""), done = ok(await db.from("wb_strategies").update({ status: "stopped", status_reason: "Stopped by you.", ended_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", id).in("status", ["testing", "passed"]).select().maybeSingle());
      if (!done) throw new Bad("That strategy isn't running.");
      await event(db, "stopped", "Stopped by you. Its open trade, if any, runs to its own exit.", id);
      return json({ strategy: done });
    }
    if (route === "pause") {
      if (typeof b.paused !== "boolean") throw new Bad("Say whether to pause or resume.");
      ok(await db.from("wb_state").update({ paused: b.paused, ...b.paused ? {} : { resumed_at: (/* @__PURE__ */ new Date()).toISOString() } }).eq("id", 1));
      await event(db, b.paused ? "paused" : "resumed", b.paused ? "New automatic paper trades paused by you." : "Automatic paper trades resumed by you.");
      return json({ paused: b.paused });
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    if (e instanceof Bad) return json({ error: e.message }, 400);
    console.error(route, e);
    return json({ error: "Something went wrong on the server. Try again in a minute." }, 500);
  }
});
