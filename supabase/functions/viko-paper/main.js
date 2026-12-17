// supabase/functions/viko-paper/index.ts
import { createClient } from "jsr:@supabase/supabase-js@2";

// supabase/functions/viko-paper/trail.ts
var TRAIL_EXPERIMENTAL = { breakevenOnlyAfterT1: false };
function trailStop(x) {
  const s = x.dir === "long" ? 1 : -1;
  const e = x.entry * s, s0 = x.initialStop * s, cur = x.stop * s, t1 = x.target1 * s, t2 = x.target2 * s;
  const px = x.price * s, pk = Math.max(x.peak * s, px);
  if (TRAIL_EXPERIMENTAL.breakevenOnlyAfterT1) return x.t1Hit && e > cur && Number.isFinite(e) ? { stop: e * s, why: "target 1 reached, so the stop is at the entry price (experimental break-even-only rule)", locksProfit: false } : null;
  const r1 = t1 - e;
  if (!(r1 > 0) || ![e, s0, cur, t1, t2, px, pk].every(Number.isFinite)) return null;
  const g = pk - e;
  let cand = s0, why = "";
  if (g >= 0.5 * r1 && e - 0.5 * (e - s0) > cand) {
    cand = e - 0.5 * (e - s0);
    why = "halfway to target 1, so the risk is cut in half";
  }
  if (g >= 0.8 * r1 && e > cand) {
    cand = e;
    why = "close to target 1, so the stop is now at the entry price and the trade can't lose";
  }
  if ((x.t1Hit || g >= r1) && e + 0.5 * g > cand) {
    cand = e + 0.5 * g;
    why = "past target 1, so the stop locks in half of the best gain so far";
  }
  if (t2 > e && g >= 0.6 * (t2 - e) && t1 > cand) {
    cand = t1;
    why = "well on the way to target 2, so the stop is at target 1";
  }
  cand = Math.min(cand, px - 0.25 * r1);
  if (cand <= cur + 0.05 * r1) return null;
  return { stop: cand * s, why, locksProfit: cand > e };
}
var nextPeak = (dir, peak, ...prices) => {
  const all = [peak, ...prices].filter((v) => typeof v === "number" && Number.isFinite(v) && v > 0);
  return all.length ? dir === "long" ? Math.max(...all) : Math.min(...all) : NaN;
};

// supabase/functions/viko-paper/costs.ts
var MAJORS = /* @__PURE__ */ new Set(["BTC", "ETH", "BNB", "SOL", "XRP"]);
function costsFor(symbol) {
  const [src, raw = ""] = symbol.split(":");
  const s = raw.toUpperCase();
  if (src === "crypto") {
    const base = s.replace(/(USDT|USDC|FDUSD|BUSD)$/, "");
    return MAJORS.has(base) ? { fee: 5e-4, slip: 2e-4, label: "major coin: 0.05% fee + 0.02% slippage per side" } : { fee: 5e-4, slip: 8e-4, label: "smaller coin: 0.05% fee + 0.08% slippage per side" };
  }
  if (s.endsWith("=X")) return { fee: 1e-4, slip: 1e-4, label: "currency pair: 0.01% spread + 0.01% slippage per side" };
  if (s.endsWith("=F")) return { fee: 2e-4, slip: 2e-4, label: "commodity: 0.02% spread + 0.02% slippage per side" };
  return { fee: 5e-4, slip: 3e-4, label: "stock or index: 0.05% spread + 0.03% slippage per side" };
}
function marketFill(price, side, c) {
  return side === "buy" ? price * (1 + c.slip) : price * (1 - c.slip);
}
var FINANCING = {};
function setFinancing(rates) {
  FINANCING = Object.fromEntries(Object.entries(rates).filter(([, v]) => typeof v === "number" && Number.isFinite(v)));
}
function financingFor(symbol) {
  return symbol in FINANCING ? FINANCING[symbol] : null;
}
function financingPct(symbol, days) {
  const r = financingFor(symbol);
  return r == null ? 0 : r * Math.max(0, days) / 365;
}

// supabase/functions/viko-paper/market.ts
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

// supabase/functions/viko-paper/groups.ts
var GROUPS = {
  "yahoo:AAPL": "stock:Technology",
  "yahoo:MSFT": "stock:Technology",
  "yahoo:NVDA": "stock:Technology",
  "yahoo:AMZN": "stock:Consumer Cyclical",
  "yahoo:GOOGL": "stock:Communication Services",
  "yahoo:META": "stock:Communication Services",
  "yahoo:TSLA": "stock:Consumer Cyclical",
  "yahoo:AVGO": "stock:Technology",
  "yahoo:AMD": "stock:Technology",
  "yahoo:NFLX": "stock:Communication Services",
  "yahoo:JPM": "stock:Financial Services",
  "yahoo:V": "stock:Financial Services",
  "yahoo:MA": "stock:Financial Services",
  "yahoo:KO": "stock:Consumer Defensive",
  "yahoo:DIS": "stock:Communication Services",
  "yahoo:BA": "stock:Industrials",
  "yahoo:XOM": "stock:Energy",
  "yahoo:COIN": "stock:Financial Services",
  "yahoo:PLTR": "stock:Technology",
  "yahoo:UBER": "stock:Technology",
  "yahoo:NPN.JO": "stock:Consumer Cyclical",
  "yahoo:MTN.JO": "stock:Communication Services",
  "yahoo:SBK.JO": "stock:Financial Services",
  "yahoo:SPY": "US broad index",
  "yahoo:QQQ": "stock:Technology",
  "yahoo:DIA": "US broad index",
  "yahoo:IWM": "US broad index",
  "yahoo:^GSPC": "US broad index",
  "yahoo:^NDX": "stock:Technology",
  "yahoo:^DJI": "US broad index",
  "yahoo:^FTSE": "Europe index",
  "yahoo:^GDAXI": "Europe index",
  "yahoo:^N225": "Asia index",
  "yahoo:^HSI": "Asia index",
  "yahoo:^VIX": "volatility",
  "yahoo:ADBE": "stock:Technology",
  "yahoo:CRM": "stock:Technology",
  "yahoo:ORCL": "stock:Technology",
  "yahoo:INTC": "stock:Technology",
  "yahoo:QCOM": "stock:Technology",
  "yahoo:CSCO": "stock:Technology",
  "yahoo:IBM": "stock:Technology",
  "yahoo:SHOP": "stock:Technology",
  "yahoo:PYPL": "stock:Financial Services",
  "yahoo:ABNB": "stock:Consumer Cyclical",
  "yahoo:SNOW": "stock:Technology",
  "yahoo:MU": "stock:Technology",
  "yahoo:ASML": "stock:Technology",
  "yahoo:TSM": "stock:Technology",
  "yahoo:BABA": "stock:Consumer Cyclical",
  "yahoo:PDD": "stock:Consumer Cyclical",
  "yahoo:NIO": "stock:Consumer Cyclical",
  "yahoo:JD": "stock:Consumer Cyclical",
  "yahoo:SONY": "stock:Technology",
  "yahoo:TM": "stock:Consumer Cyclical",
  "yahoo:NKE": "stock:Consumer Cyclical",
  "yahoo:MCD": "stock:Consumer Cyclical",
  "yahoo:SBUX": "stock:Consumer Cyclical",
  "yahoo:WMT": "stock:Consumer Defensive",
  "yahoo:COST": "stock:Consumer Defensive",
  "yahoo:HD": "stock:Consumer Cyclical",
  "yahoo:TGT": "stock:Consumer Defensive",
  "yahoo:PG": "stock:Consumer Defensive",
  "yahoo:JNJ": "stock:Healthcare",
  "yahoo:PFE": "stock:Healthcare",
  "yahoo:MRK": "stock:Healthcare",
  "yahoo:LLY": "stock:Healthcare",
  "yahoo:ABBV": "stock:Healthcare",
  "yahoo:UNH": "stock:Healthcare",
  "yahoo:CVX": "stock:Energy",
  "yahoo:COP": "stock:Energy",
  "yahoo:BAC": "stock:Financial Services",
  "yahoo:WFC": "stock:Financial Services",
  "yahoo:GS": "stock:Financial Services",
  "yahoo:MS": "stock:Financial Services",
  "yahoo:C": "stock:Financial Services",
  "yahoo:BRK-B": "stock:Financial Services",
  "yahoo:T": "stock:Communication Services",
  "yahoo:VZ": "stock:Communication Services",
  "yahoo:F": "stock:Consumer Cyclical",
  "yahoo:GM": "stock:Consumer Cyclical",
  "yahoo:RIVN": "stock:Consumer Cyclical",
  "yahoo:MSTR": "stock:Technology",
  "yahoo:HOOD": "stock:Financial Services",
  "yahoo:SOFI": "stock:Financial Services",
  "yahoo:RBLX": "stock:Communication Services",
  "yahoo:SPOT": "stock:Communication Services",
  "yahoo:ARM": "stock:Technology",
  "yahoo:SMCI": "stock:Technology",
  "yahoo:DELL": "stock:Technology",
  "yahoo:NED.JO": "stock:Financial Services",
  "yahoo:FSR.JO": "stock:Financial Services",
  "yahoo:CPI.JO": "stock:Financial Services",
  "yahoo:SHP.JO": "stock:Consumer Cyclical",
  "yahoo:SOL.JO": "stock:Basic Materials",
  "yahoo:AGL.JO": "stock:Basic Materials",
  "yahoo:GFI.JO": "stock:Basic Materials",
  "yahoo:ANG.JO": "stock:Basic Materials",
  "yahoo:IMP.JO": "stock:Basic Materials",
  "yahoo:VOD.JO": "stock:Communication Services",
  "yahoo:BTI.JO": "stock:Consumer Defensive",
  "yahoo:^IXIC": "stock:Technology",
  "yahoo:^RUT": "US broad index",
  "yahoo:^STOXX50E": "Europe index",
  "yahoo:^FCHI": "Europe index",
  "yahoo:^AXJO": "Asia index",
  "yahoo:^NSEI": "Asia index",
  "yahoo:^BSESN": "Asia index",
  "yahoo:^KS11": "Asia index",
  "yahoo:^GSPTSE": "Canada index",
  "yahoo:^BVSP": "Emerging markets index",
  "yahoo:GLD": "gold/commodity fund",
  "yahoo:SLV": "gold/commodity fund",
  "yahoo:TLT": "bond fund",
  "yahoo:EEM": "Emerging markets index",
  "yahoo:XLE": "stock:Energy",
  "yahoo:XLF": "stock:Financial Services",
  "yahoo:XLK": "stock:Technology",
  "yahoo:ARKK": "stock:Technology",
  "yahoo:VTI": "US broad index",
  "yahoo:IBIT": "crypto fund",
  "yahoo:CRCL": "stock:Financial Services",
  "yahoo:CRWV": "stock:Technology",
  "yahoo:RKLB": "stock:Industrials",
  "yahoo:NBIS": "stock:Communication Services",
  "yahoo:ASTS": "stock:Technology",
  "yahoo:IONQ": "stock:Technology",
  "yahoo:MARA": "stock:Financial Services",
  "yahoo:HIMS": "stock:Healthcare",
  "yahoo:GME": "stock:Consumer Cyclical",
  "yahoo:AMC": "stock:Communication Services",
  "yahoo:DKNG": "stock:Consumer Cyclical",
  "yahoo:NET": "stock:Technology",
  "yahoo:DDOG": "stock:Technology",
  "yahoo:CRWD": "stock:Technology",
  "yahoo:PANW": "stock:Technology",
  "yahoo:NOW": "stock:Technology",
  "yahoo:AMAT": "stock:Technology",
  "yahoo:LRCX": "stock:Technology",
  "yahoo:KLAC": "stock:Technology",
  "yahoo:TXN": "stock:Technology",
  "yahoo:MRVL": "stock:Technology",
  "yahoo:ANET": "stock:Technology",
  "yahoo:APP": "stock:Communication Services",
  "yahoo:RDDT": "stock:Communication Services",
  "yahoo:MELI": "stock:Consumer Cyclical",
  "yahoo:CVNA": "stock:Consumer Cyclical",
  "yahoo:OKLO": "stock:Utilities",
  "yahoo:SMR": "stock:Industrials",
  "yahoo:CCJ": "stock:Energy",
  "yahoo:MRNA": "stock:Healthcare",
  "yahoo:AMGN": "stock:Healthcare",
  "yahoo:MDT": "stock:Healthcare",
  "yahoo:CAT": "stock:Industrials",
  "yahoo:GEV": "stock:Industrials",
  "yahoo:ETN": "stock:Industrials",
  "yahoo:CEG": "stock:Utilities",
  "yahoo:OXY": "stock:Energy",
  "yahoo:IBKR": "stock:Financial Services",
  "yahoo:BX": "stock:Financial Services",
  "yahoo:ACN": "stock:Technology",
  "yahoo:EBAY": "stock:Consumer Cyclical",
  "yahoo:ZM": "stock:Technology",
  "yahoo:TTWO": "stock:Communication Services",
  "yahoo:SNPS": "stock:Technology",
  "yahoo:TEAM": "stock:Technology",
  "yahoo:MDB": "stock:Technology",
  "yahoo:ZS": "stock:Technology",
  "yahoo:PATH": "stock:Technology",
  "yahoo:NVO": "stock:Healthcare",
  "yahoo:NOK": "stock:Technology",
  "yahoo:HPE": "stock:Technology",
  "yahoo:CIEN": "stock:Technology",
  "yahoo:WDC": "stock:Technology",
  "yahoo:GLW": "stock:Technology",
  "yahoo:ALAB": "stock:Technology",
  "yahoo:TEM": "stock:Healthcare",
  "yahoo:VKTX": "stock:Healthcare",
  "yahoo:IREN": "stock:Financial Services",
  "yahoo:HUT": "stock:Financial Services",
  "yahoo:CRDO": "stock:Technology",
  "yahoo:SOXL": "stock:Technology",
  "yahoo:TQQQ": "stock:Technology",
  "yahoo:SQQQ": "stock:Technology",
  "yahoo:SMH": "stock:Technology",
  "yahoo:SOXX": "stock:Technology",
  "yahoo:GDX": "stock:Basic Materials",
  "yahoo:XBI": "stock:Healthcare",
  "yahoo:EWZ": "Emerging markets index",
  "yahoo:EWJ": "Asia index",
  "yahoo:EWY": "Asia index",
  "yahoo:UVXY": "volatility",
  "yahoo:BITO": "crypto fund",
  "yahoo:IGV": "stock:Technology",
  "yahoo:URNM": "stock:Energy",
  "yahoo:PEP": "stock:Consumer Defensive",
  "yahoo:ADI": "stock:Technology",
  "yahoo:INTU": "stock:Technology",
  "yahoo:ISRG": "stock:Healthcare",
  "yahoo:TMO": "stock:Healthcare",
  "yahoo:DHR": "stock:Healthcare",
  "yahoo:ABT": "stock:Healthcare",
  "yahoo:BMY": "stock:Healthcare",
  "yahoo:GILD": "stock:Healthcare",
  "yahoo:CVS": "stock:Healthcare",
  "yahoo:CI": "stock:Healthcare",
  "yahoo:ELV": "stock:Healthcare",
  "yahoo:HON": "stock:Industrials",
  "yahoo:GE": "stock:Industrials",
  "yahoo:RTX": "stock:Industrials",
  "yahoo:LMT": "stock:Industrials",
  "yahoo:NOC": "stock:Industrials",
  "yahoo:DE": "stock:Industrials",
  "yahoo:UNP": "stock:Industrials",
  "yahoo:UPS": "stock:Industrials",
  "yahoo:FDX": "stock:Industrials",
  "yahoo:LOW": "stock:Consumer Cyclical",
  "yahoo:TJX": "stock:Consumer Cyclical",
  "yahoo:BKNG": "stock:Consumer Cyclical",
  "yahoo:MAR": "stock:Consumer Cyclical",
  "yahoo:CMG": "stock:Consumer Cyclical",
  "yahoo:LULU": "stock:Consumer Cyclical",
  "yahoo:AXP": "stock:Financial Services",
  "yahoo:SCHW": "stock:Financial Services",
  "yahoo:BLK": "stock:Financial Services",
  "yahoo:SPGI": "stock:Financial Services",
  "yahoo:ICE": "stock:Financial Services",
  "yahoo:CME": "stock:Financial Services",
  "yahoo:PGR": "stock:Financial Services",
  "yahoo:CB": "stock:Financial Services",
  "yahoo:PLD": "stock:Real Estate",
  "yahoo:AMT": "stock:Real Estate",
  "yahoo:EQIX": "stock:Real Estate",
  "yahoo:NEE": "stock:Utilities",
  "yahoo:DUK": "stock:Utilities",
  "yahoo:SO": "stock:Utilities",
  "yahoo:LIN": "stock:Basic Materials",
  "yahoo:SHW": "stock:Basic Materials",
  "yahoo:NEM": "stock:Basic Materials",
  "yahoo:FCX": "stock:Basic Materials",
  "yahoo:MO": "stock:Consumer Defensive",
  "yahoo:PM": "stock:Consumer Defensive",
  "yahoo:MDLZ": "stock:Consumer Defensive",
  "yahoo:CL": "stock:Consumer Defensive",
  "yahoo:ADP": "stock:Technology",
  "yahoo:ORLY": "stock:Consumer Cyclical",
  "yahoo:AZO": "stock:Consumer Cyclical",
  "yahoo:VRTX": "stock:Healthcare",
  "yahoo:REGN": "stock:Healthcare",
  "yahoo:SYK": "stock:Healthcare",
  "yahoo:BSX": "stock:Healthcare",
  "yahoo:ZTS": "stock:Healthcare",
  "yahoo:WM": "stock:Industrials",
  "yahoo:MRSH": "stock:Financial Services",
  "yahoo:MSI": "stock:Technology",
  "yahoo:XLV": "stock:Healthcare",
  "yahoo:XLI": "stock:Industrials",
  "yahoo:XLY": "stock:Consumer Cyclical",
  "yahoo:XLP": "stock:Consumer Defensive",
  "yahoo:XLU": "stock:Utilities",
  "yahoo:XLB": "stock:Basic Materials",
  "yahoo:XLRE": "stock:Real Estate",
  "yahoo:XLC": "stock:Communication Services",
  "yahoo:EFA": "Europe index",
  "yahoo:VWO": "Emerging markets index",
  "yahoo:FXI": "Asia index",
  "yahoo:INDA": "Asia index",
  "yahoo:EWG": "Europe index",
  "yahoo:EWU": "Europe index",
  "yahoo:EWC": "Canada index",
  "yahoo:EWA": "Asia index",
  "yahoo:EWT": "Asia index",
  "yahoo:IEF": "bond fund",
  "yahoo:HYG": "bond fund",
  "yahoo:LQD": "bond fund",
  "yahoo:USO": "stock:Energy",
  "yahoo:DBC": "gold/commodity fund",
  "yahoo:DBA": "gold/commodity fund",
  "yahoo:IAU": "gold/commodity fund",
  "yahoo:SIL": "stock:Basic Materials",
  "yahoo:KRE": "stock:Financial Services",
  "yahoo:ITB": "stock:Consumer Cyclical",
  "yahoo:XME": "stock:Basic Materials",
  "yahoo:TAN": "stock:Technology",
  "yahoo:IBB": "stock:Healthcare"
};

// supabase/functions/viko-paper/uptrend.ts
var UPTREND_NAME = "Uptrend rule";
var UPTREND_MAX_OPEN = 5;
var UPTREND_MAX_PER_GROUP = 2;
function uptrendMarket(symbol) {
  if (!symbol.startsWith("yahoo:")) return false;
  const raw = symbol.slice(6);
  return !raw.endsWith("=X") && !raw.endsWith("=F");
}
function marketGroup(symbol, market) {
  return GROUPS[symbol] ?? (market || symbol);
}

// supabase/functions/viko-paper/index.ts
import * as ENGINE from "https://cdn.jsdelivr.net/gh/onjikoochuot/onjikoochuot.github.io@7104c9fcc904bfa5aa2e28b91f068c0c6a7a2b6e/supabase/functions/viko-paper/engine.js";
var { analyze, makeTip } = ENGINE;
var CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-viko-key",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Max-Age": "7200"
  // the browser asks permission once per 2 h, not before every request (each ask is a billed call)
};
var json = (b, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
var MAX_OPEN = 25;
var TF_HOURS = { "5m": 1 / 12, "15m": 0.25, "30m": 0.5, "1h": 1, "2h": 2, "4h": 4, "1d": 24, "1w": 168, "1M": 730 };
var ALL_TFS = Object.keys(TF_HOURS);
var calCache = null;
async function calendar() {
  if (calCache && Date.now() - calCache.at < 30 * 60 * 1e3) return calCache.events;
  const all = [];
  for (const f of ["ff_calendar_thisweek.json", "ff_calendar_nextweek.json"]) {
    try {
      const r = await fetch(`https://nfs.faireconomy.media/${f}`);
      if (!r.ok) continue;
      for (const e of await r.json()) all.push({ title: String(e.title), currency: String(e.country), impact: String(e.impact), at: Date.parse(e.date) });
    } catch {
    }
  }
  calCache = { at: Date.now(), events: all };
  return all;
}
function currenciesFor(symbol) {
  const s = symbol.split(":")[1] ?? "";
  if (s.endsWith("=X")) {
    const p = s.replace("=X", "");
    return [p.slice(0, 3), p.slice(3, 6)];
  }
  if (s === "^FTSE") return ["GBP"];
  if (s === "^GDAXI") return ["EUR"];
  if (s === "^N225") return ["JPY"];
  if (s === "^HSI") return ["CNY", "USD"];
  return ["USD"];
}
var inTime = (ms) => {
  const m = Math.round(ms / 6e4);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
};
async function authed(req, db) {
  const given = req.headers.get("x-viko-key");
  if (!given) return false;
  const h = await sha256(given);
  const { data } = await db.from("viko_config").select("k,v").in("k", ["journal_key", "cron_key"]);
  return (data ?? []).some((r) => r.v === h);
}
async function account(db) {
  let { data } = await db.from("viko_paper_account").select("*").eq("id", "main").maybeSingle();
  if (!data) ({ data } = await db.from("viko_paper_account").insert({ id: "main" }).select().single());
  return data;
}
async function log(db, trade_id, kind, message, accountId = "main") {
  await db.from("viko_paper_events").insert({ trade_id, kind, message, ...accountId !== "main" ? { account: accountId } : {} });
}
async function alert(db, kind, title, body, pnl = null, mode = "paper") {
  await db.from("viko_alerts").insert({ kind, mode, title, body, pnl }).then(() => {
  }, () => {
  });
}
var fmt = (x) => Math.abs(x) >= 1e3 ? x.toFixed(2) : Math.abs(x) >= 1 ? x.toFixed(4) : x.toFixed(6);
var SPLIT_AT_T1 = false;
var MAX_RISK_PCT = 0.5;
var MIN_RR_LIVE = 1.5;
var DAILY_MAX_BARS = 60;
function afterTradingDays(from, bars) {
  const d = new Date(from);
  let left = bars;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const w = d.getUTCDay();
    if (w !== 0 && w !== 6) left--;
  }
  return d.getTime();
}
var rewardR = (long, entry, stop, t1) => (long ? t1 - entry : entry - t1) / Math.abs(entry - stop);
async function openTrade(db, accIn, b, livePrice) {
  const accId = String(accIn?.id ?? "main");
  const { data: fresh } = await db.from("viko_paper_account").select("*").eq("id", accId).single();
  const acc = fresh ?? accIn;
  const long = b.dir === "long";
  const cost = costsFor(String(b.symbol));
  const entry = marketFill(livePrice, long ? "buy" : "sell", cost);
  const stop = Number(b.stop), t1 = Number(b.target1), t2 = Number(b.target2 ?? b.target1);
  if (!(long ? stop < entry && t1 > entry : stop > entry && t1 < entry)) throw new Error(`Price has moved: at ${fmt(entry)} the stop or target is on the wrong side. Re-analyse first.`);
  const rr = rewardR(long, entry, stop, t1);
  if (!(rr >= MIN_RR_LIVE)) throw new Error(`Skipped: at the live price ${fmt(entry)} the reward to target 1 is only ${rr.toFixed(2)}R (the tested rule needs ${MIN_RR_LIVE}R).`);
  const amount = Number(b.amount);
  if (b.amount != null && !(amount > 0)) throw new Error("Enter how much paper money to put into this trade.");
  if (amount > Number(acc.balance)) throw new Error(`That's more than your paper balance (${Number(acc.balance).toFixed(2)}).`);
  const riskPct = Math.min(MAX_RISK_PCT, Number(acc.risk_pct) > 0 ? Number(acc.risk_pct) : MAX_RISK_PCT);
  const riskMoney = Number(acc.balance) * riskPct / 100;
  const qty = Math.min(riskMoney / Math.abs(entry - stop), amount > 0 ? amount / entry : Infinity, Number(acc.balance) / entry);
  const entryFee = qty * entry * cost.fee;
  const row = {
    symbol: String(b.symbol).slice(0, 40),
    label: String(b.label ?? b.symbol).slice(0, 40),
    tf: String(b.tf).slice(0, 3),
    dir: long ? "long" : "short",
    setup: String(b.setup ?? "").slice(0, 120),
    score: Number(b.score ?? 0),
    source: b.source === "auto" ? "auto" : b.source === "uptrend-test" ? "uptrend-test" : "manual",
    entry,
    stop,
    initial_stop: stop,
    target1: t1,
    fees: entryFee,
    realized: -entryFee,
    target2: long ? Math.max(t1, t2) : Math.min(t1, t2),
    qty,
    qty_open: qty,
    ...accId !== "main" ? { account: accId } : {},
    last_price: entry,
    last_checked: Math.floor(Date.now() / 1e3),
    tip: String(b.tip ?? "").slice(0, 1500),
    payload: b.payload ?? null,
    // Daily trades: the lab's 60-bar limit (60 trading days, ~12 weeks). Other timeframes: the time limit you chose, if any.
    close_by: String(b.tf) === "1d" ? new Date(afterTradingDays(Date.now(), DAILY_MAX_BARS)).toISOString() : Number(b.closeAfterHours) > 0 ? new Date(Date.now() + Math.min(24 * 60, Number(b.closeAfterHours)) * 36e5).toISOString() : null
  };
  const { data, error } = await db.from("viko_paper_trades").insert(row).select().single();
  if (error) throw error;
  await addBalance(db, -entryFee, accId);
  await log(db, data.id, "open", `${row.source === "auto" ? "Autopilot opened" : row.source === "uptrend-test" ? "Uptrend test opened" : "Opened"} ${row.dir} ${row.label} at ${fmt(entry)} (quote ${fmt(livePrice)}, fee ${entryFee.toFixed(2)}), stop ${fmt(stop)}, target ${fmt(t1)}.`, accId);
  if (accId === "main") await alert(db, "open", `Paper ${long ? "buy" : "sell"}: ${row.label}`, `Opened at ${fmt(entry)} (${row.tf}). Stop ${fmt(stop)}, target ${fmt(t1)}.`);
  return data;
}
async function addBalance(db, delta, accountId = "main") {
  for (let i = 0; i < 8; i++) {
    const { data: acc } = await db.from("viko_paper_account").select("balance").eq("id", accountId).single();
    const old = acc.balance;
    const { data: ok } = await db.from("viko_paper_account").update({ balance: Number(old) + delta }).eq("id", accountId).eq("balance", old).select("id");
    if (ok?.length) return;
  }
  throw new Error("the paper balance kept changing; try again");
}
async function closePart(db, t, level, part, reason) {
  const long = t.dir === "long";
  const cost = costsFor(String(t.symbol));
  const price = reason === "target1" || reason === "target2" ? level : marketFill(level, long ? "sell" : "buy", cost);
  const fin = t.dir === "long" && t.opened_at ? part * Number(t.entry) * financingPct(String(t.symbol), (Date.now() - Date.parse(t.opened_at)) / 864e5) : 0;
  const fee = part * price * cost.fee + fin;
  const pnl = (long ? price - t.entry : t.entry - price) * part - fee;
  const qtyOpen = Math.max(0, t.qty_open - part);
  const done = qtyOpen <= t.qty * 1e-9;
  const patch = { qty_open: done ? 0 : qtyOpen, realized: Number(t.realized) + pnl, last_price: price, fees: Number(t.fees ?? 0) + fee };
  if (done) Object.assign(patch, { status: "closed", exit_price: price, closed_at: (/* @__PURE__ */ new Date()).toISOString(), close_reason: reason });
  const { data: claimed } = await db.from("viko_paper_trades").update(patch).eq("id", t.id).eq("status", t.status === "closing" ? "closing" : "open").eq("qty_open", t.qty_open).select("id");
  if (!claimed?.length) {
    t.status = "busy";
    return;
  }
  const accId = String(t.account ?? "main");
  await addBalance(db, pnl, accId);
  Object.assign(t, patch);
  if (accId !== "main") {
  } else if (reason === "target1") await alert(db, "t1", `Paper ${t.label}: target 1 hit`, `Half closed at ${fmt(price)} (${pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}). Stop moved to entry.`, pnl);
  if (done && accId === "main") await alert(db, "close", `Paper ${t.label} closed: ${Number(patch.realized) >= 0 ? "+" : ""}${Number(patch.realized).toFixed(2)}`, `Closed at ${fmt(price)} (${reason === "manual" ? "by you" : reason === "time" ? "time limit" : reason}). Total result ${Number(patch.realized) >= 0 ? "+" : ""}${Number(patch.realized).toFixed(2)} paper dollars.`, Number(patch.realized));
  await log(db, t.id, reason, `${t.label}: ${reason === "target1" ? "first target hit, half closed, stop moved to entry" : reason === "target2" ? "second target hit, trade closed" : reason === "trailing" ? "trailing stop hit, profit locked in" : reason === "stop" ? t.t1_hit ? "stopped out at entry (no loss on the rest)" : "stop-loss hit, trade closed" : reason === "time" ? "time limit reached, closed at the market price" : "closed by you"} at ${fmt(price)} (${pnl >= 0 ? "+" : ""}${pnl.toFixed(2)}).`, String(t.account ?? "main"));
}
async function manage(db, open) {
  const bySym = /* @__PURE__ */ new Map();
  for (const t of open) {
    try {
      if (!bySym.has(t.symbol)) bySym.set(t.symbol, await candles(t.symbol, "15m"));
      const BAR = 900, openedSec = Math.floor(new Date(t.opened_at).getTime() / 1e3);
      const bars = bySym.get(t.symbol).filter((k) => k.t >= Number(t.last_checked ?? 0) && k.t >= Math.ceil(openedSec / BAR) * BAR && k.t + BAR <= Math.floor(Date.now() / 1e3) + 60);
      const long = t.dir === "long";
      let doneTo = Number(t.last_checked ?? 0);
      for (const k of bars) {
        if (t.status !== "open") break;
        doneTo = k.t + BAR;
        const hitStop = long ? k.l <= t.stop : k.h >= t.stop;
        if (hitStop) {
          const locked = long ? t.stop > t.entry : t.stop < t.entry;
          const fillAt = long ? Math.min(t.stop, k.o) : Math.max(t.stop, k.o);
          await closePart(db, t, fillAt, t.qty_open, locked ? "trailing" : "stop");
          break;
        }
        if (!t.t1_hit && (long ? k.h >= t.target1 : k.l <= t.target1)) {
          if (SPLIT_AT_T1) {
            await closePart(db, t, t.target1, t.qty / 2, "target1");
            if (t.status !== "open") break;
          } else await log(db, t.id, "target1", `${t.label}: target 1 reached at ${fmt(t.target1)}; the whole position stays open for target 2 and the tested trailing stop keeps working`, String(t.account ?? "main"));
          t.t1_hit = true;
          await db.from("viko_paper_trades").update({ t1_hit: true }).eq("id", t.id);
        }
        if (t.t1_hit && t.status === "open" && (long ? k.h >= t.target2 : k.l <= t.target2)) {
          await closePart(db, t, t.target2, t.qty_open, "target2");
          break;
        }
        t.peak = nextPeak(t.dir, t.peak ?? t.entry, long ? k.h : k.l);
        const tr = trailStop({ dir: t.dir, entry: t.entry, initialStop: t.initial_stop ?? t.stop, stop: t.stop, target1: t.target1, target2: t.target2, peak: t.peak, price: k.c, t1Hit: !!t.t1_hit });
        if (tr) {
          t.stop = tr.stop;
          await log(db, t.id, "trail", `${t.label}: stop-loss moved to ${fmt(tr.stop)}: ${tr.why}.`, String(t.account ?? "main"));
        }
        await db.from("viko_paper_trades").update({ stop: t.stop, peak: t.peak }).eq("id", t.id);
      }
      const series = bySym.get(t.symbol);
      if (t.status === "open" && series.length) await db.from("viko_paper_trades").update({ last_price: series[series.length - 1].c, last_checked: doneTo }).eq("id", t.id);
      if (t.status === "open" && t.close_by && Date.now() >= Date.parse(t.close_by)) {
        const q = await quotes([t.symbol]).catch(() => ({}));
        await closePart(db, t, q[t.symbol]?.price ?? (series.length ? series[series.length - 1].c : t.last_price ?? t.entry), t.qty_open, "time");
      }
    } catch (e) {
      await log(db, t.id, "error", `${t.label}: could not check prices (${e.message}).`, String(t.account ?? "main"));
    }
  }
}
async function autopilot(db, acc) {
  const { data: open } = await db.from("viko_paper_trades").select("symbol").eq("status", "open").eq("account", "main");
  const busy = new Set((open ?? []).map((r) => r.symbol));
  let slots = MAX_OPEN - busy.size;
  const opened = [];
  if (acc.auto_level !== "practice") {
    const { data: rows } = await db.from("viko_picks").select("symbol,label,tf,price,setup,score,scanned_at").eq("verdict", "APPROVED").gt("scanned_at", new Date(Date.now() - 3 * 36e5).toISOString()).order("score", { ascending: false }).limit(40);
    const fresh = (rows ?? []).filter((r) => r.setup && !busy.has(r.symbol));
    const live = fresh.length ? await quotes([...new Set(fresh.map((r) => String(r.symbol)))]).catch(() => ({})) : {};
    for (const r of fresh) {
      if (slots <= 0 || busy.has(r.symbol)) continue;
      const st = r.setup, px = live[r.symbol]?.price ?? Number(r.price);
      if (stillGood({ dir: st.dir }, px, { stop: st.stop, target1: st.target1, target2: st.target2, score: r.score, name: st.name })) continue;
      try {
        await openTrade(db, acc, { symbol: r.symbol, label: r.label, tf: r.tf, dir: st.dir, stop: st.stop, target1: st.target1, target2: st.target2, setup: `${st.name} (${st.degree}), tested edge`, score: r.score, tip: st.edge?.why ?? "", source: "auto", closeAfterHours: r.tf === "1d" ? 1440 : void 0 }, px);
        busy.add(r.symbol);
        slots--;
        opened.push(`${r.label} ${r.tf}`);
      } catch {
      }
    }
    return opened;
  }
  const watch = acc.watchlist ?? [];
  const cal = await calendar();
  const skipped = /* @__PURE__ */ new Set();
  for (const tf of acc.auto_tfs ?? ["4h", "1d"]) {
    for (const w of watch) {
      if (slots <= 0) return opened;
      if (busy.has(w.id)) continue;
      try {
        const c = await candles(w.id, tf);
        if (c.length < 150) continue;
        const a = analyze(c, tf, void 0, w.id);
        const s = a.setups.find((x) => x.verdict === "APPROVED") ?? (acc.auto_level === "practice" ? a.setups.find((x) => x.verdict === "WATCH" && !x.hardFail && x.triggered && x.rr1 >= 2 && x.score >= 65) : void 0);
        if (!s) continue;
        const windowMs = Math.max(2, 2 * (TF_HOURS[tf] ?? 1)) * 36e5;
        const cur = currenciesFor(w.id);
        const now = Date.now();
        const big = cal.find((e) => e.impact === "High" && cur.includes(e.currency) && e.at > now && e.at - now <= windowMs);
        if (big) {
          if (!skipped.has(w.id)) {
            skipped.add(w.id);
            await log(db, null, "skip", `Skipped ${w.label} (${tf}): ${big.title} (${big.currency}) is due in ${inTime(big.at - now)}. Waiting until it's out.`);
          }
          continue;
        }
        const tip = makeTip(s, w.label, tf, Math.floor(Date.now() / 1e3), Number(acc.balance), Number(acc.risk_pct));
        await openTrade(db, acc, { symbol: w.id, label: w.label, tf, dir: s.dir, stop: s.stop, target1: s.target1, target2: s.target2, setup: `${s.name} (${s.degree})${s.verdict === "APPROVED" ? "" : `, practice at ${s.score}%`}`, score: s.score, tip: [tip.headline, ...tip.steps].join("\n"), source: "auto" }, c[c.length - 1].c);
        busy.add(w.id);
        slots--;
        opened.push(`${w.label} ${tf}`);
      } catch {
      }
    }
  }
  return opened;
}
var UPTREND_ACCOUNT = "uptrend";
async function neutralOrder(rows, day) {
  const keyed = await Promise.all(rows.map(async (r) => ({ r, k: await sha256(`${day}|${r.symbol}`) })));
  return keyed.sort((a, b) => a.k < b.k ? -1 : a.k > b.k ? 1 : 0).map((x) => x.r);
}
async function uptrendPass(db, force = false) {
  const { data: acc } = await db.from("viko_paper_account").select("*").eq("id", UPTREND_ACCOUNT).maybeSingle();
  if (!acc?.uptrend_test) return [];
  if (!force && acc.last_scan && Date.now() - Date.parse(acc.last_scan) < 10 * 60 * 1e3) return [];
  await db.from("viko_paper_account").update({ last_scan: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", UPTREND_ACCOUNT);
  const { data: openRows } = await db.from("viko_paper_trades").select("symbol,payload").eq("account", UPTREND_ACCOUNT).in("status", ["open", "closing"]);
  const busy = /* @__PURE__ */ new Set(), perGroup = /* @__PURE__ */ new Map();
  for (const t of openRows ?? []) {
    busy.add(t.symbol);
    const g = String(t.payload?.group ?? marketGroup(t.symbol));
    perGroup.set(g, (perGroup.get(g) ?? 0) + 1);
  }
  let slots = UPTREND_MAX_OPEN - busy.size;
  const opened = [];
  if (slots <= 0) return opened;
  const { data: rows } = await db.from("viko_picks").select("symbol,label,market,tf,price,uptrend,scanned_at").eq("tf", "1d").not("uptrend", "is", null).gt("scanned_at", new Date(Date.now() - 3 * 36e5).toISOString()).limit(1e3);
  const { data: fin } = await db.from("viko_settings").select("v").eq("k", "financing").maybeSingle();
  const excluded = fin?.v?.excluded ?? {};
  const { data: recent } = await db.from("viko_paper_trades").select("symbol,closed_at").eq("account", UPTREND_ACCOUNT).eq("status", "closed").gt("closed_at", new Date(Date.now() - 5 * 864e5).toISOString());
  const lastClose = /* @__PURE__ */ new Map();
  for (const t of recent ?? []) lastClose.set(t.symbol, Math.max(lastClose.get(t.symbol) ?? 0, Date.parse(t.closed_at)));
  const cands = (rows ?? []).filter((r) => {
    const u = r.uptrend;
    return u && u.dir === "long" && uptrendMarket(r.symbol) && !busy.has(r.symbol) && !excluded[r.symbol] && [u.stop, u.target1, u.target2].every((x) => Number.isFinite(Number(x))) && !((lastClose.get(r.symbol) ?? 0) >= Number(u.signalT) * 1e3);
  });
  const order = await neutralOrder(cands, (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
  for (let i = 0; i < order.length && slots > 0 && i < 60; i += 10) {
    const chunk = order.slice(i, i + 10);
    const live = await quotes(chunk.map((r) => r.symbol)).catch(() => ({}));
    for (const r of chunk) {
      if (slots <= 0) break;
      const u = r.uptrend, group = marketGroup(r.symbol, r.market), px = live[r.symbol]?.price;
      if (!(px > 0) || (perGroup.get(group) ?? 0) >= UPTREND_MAX_PER_GROUP) continue;
      if (stillGood({ dir: "long" }, px, { stop: Number(u.stop), target1: Number(u.target1), target2: Number(u.target2), score: 0, name: UPTREND_NAME })) continue;
      try {
        await openTrade(db, acc, {
          symbol: r.symbol,
          label: r.label,
          tf: "1d",
          dir: "long",
          stop: Number(u.stop),
          target1: Number(u.target1),
          target2: Number(u.target2),
          setup: `${UPTREND_NAME} (paper test)`,
          score: 0,
          tip: `Daily close ${Number(u.close).toFixed(4)} above EMA200 ${Number(u.ema200).toFixed(4)}; stop 2.95 x ATR(14) = ${Number(u.atr).toFixed(4)} x 2.95 below the close. Lab: +0.26R per trade after costs on stocks and indices.`,
          source: "uptrend-test",
          payload: { group, signalT: u.signalT, atr: u.atr, ema200: u.ema200, close: u.close }
        }, px);
        busy.add(r.symbol);
        perGroup.set(group, (perGroup.get(group) ?? 0) + 1);
        slots--;
        opened.push(String(r.label));
      } catch {
      }
    }
  }
  return opened;
}
var MAX_WAITING = 30;
var AUTO = "https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-auto";
var num = (v) => Number(v);
async function addPending(db, b) {
  const p = b.pick ?? {};
  const symbol = String(p.symbol ?? "");
  if (!/^(crypto|yahoo):[A-Za-z0-9.=^\-]{1,24}$/.test(symbol) || !(String(p.tf) in TF_HOURS)) throw new UserErr("That market or timeframe isn't recognised.");
  const kind = b.kind === "real" ? "real" : "paper";
  const dir = p.dir === "short" ? "short" : "long", long = dir === "long";
  const stop = num(p.stop), t1 = num(p.target1), t2 = num(p.target2 ?? p.target1);
  if (![stop, t1, t2].every((v) => v > 0)) throw new UserErr("This setup is missing its stop-loss or targets.");
  const waitFor = b.waitFor === "confirm" ? "confirm" : "price";
  const q = await quotes([symbol]);
  const price = q[symbol]?.price;
  if (!price) throw new UserErr("Couldn't get a live price for this market. Try again in a minute.");
  let level = null;
  if (waitFor === "price") {
    level = num(b.level);
    if (!(level > 0)) throw new UserErr("Enter the price to wait for.");
    if (long ? level <= stop : level >= stop) throw new UserErr(`That price is ${long ? "at or below" : "at or above"} the stop-loss (${fmt(stop)}). Choose a price between the stop-loss and target 1.`);
    if (long ? level >= t1 : level <= t1) throw new UserErr(`That price is already past target 1 (${fmt(t1)}). Choose a price between the stop-loss and target 1.`);
  }
  if (kind === "paper") {
    if (!(num(b.amount) > 0)) throw new UserErr("Enter how much paper money to put into this trade.");
  } else if (!b.cfg || typeof b.cfg !== "object") throw new UserErr("Choose the broker, account and amount first.");
  const { count } = await db.from("viko_pending").select("id", { count: "exact", head: true }).in("status", ["waiting", "asking"]);
  if ((count ?? 0) >= MAX_WAITING) throw new UserErr(`You already have ${MAX_WAITING} waiting orders. Cancel one first.`);
  const hours = Math.min(24 * 14, Math.max(1, num(b.hours) || 72));
  const row = {
    kind,
    symbol,
    label: String(p.label ?? symbol).slice(0, 40),
    market: String(p.market ?? "").slice(0, 20),
    tf: String(p.tf),
    dir,
    score: Math.round(num(p.score) || 0),
    name: String(p.name ?? "").slice(0, 80),
    stop,
    target1: t1,
    target2: long ? Math.max(t1, t2) : Math.min(t1, t2),
    expect_bars: Math.max(1, num(p.expectBars) || 3),
    wait_for: waitFor,
    level,
    start_price: price,
    min_score: Math.min(100, Math.max(65, Math.round(num(b.minScore) || 80))),
    amount: kind === "paper" ? num(b.amount) : null,
    close_after_hours: num(b.closeAfterHours) > 0 ? num(b.closeAfterHours) : null,
    cfg: kind === "real" ? { ...b.cfg, picks: void 0 } : null,
    tip: String(p.tip ?? "").slice(0, 1500),
    expires_at: new Date(Date.now() + hours * 36e5).toISOString(),
    last_price: price,
    ask_first: b.askFirst === true,
    ask_minutes: Math.min(24 * 60, Math.max(5, Math.round(num(b.askMinutes) || 60))),
    no_answer: b.noAnswer === "cancel" ? "cancel" : "wait"
  };
  const { data, error } = await db.from("viko_pending").insert(row).select().single();
  if (error) throw error;
  if (kind === "paper") await log(db, null, "wait", `Waiting to ${long ? "buy" : "sell"} ${row.label} (${row.tf}): ${waitFor === "price" ? `opens when the price reaches ${fmt(level)} (now ${fmt(price)})` : `opens when Viko confirms the setup at ${row.min_score}%+`}. ${row.ask_first ? " Viko asks you before opening it." : ""} Gives up after ${hours} hours.`);
  return data;
}
var UserErr = class extends Error {
};
var APP = "https://onjikoochuot.github.io/";
var amountOf = (r) => r.kind === "paper" ? Number(r.amount) : Number(r.cfg?.amount ?? 0);
var modeOf = (r) => r.kind === "real" ? String(r.cfg?.mode ?? "live") : "paper";
function stillGood(r, price, lv) {
  const long = r.dir === "long";
  if (long ? price <= lv.stop : price >= lv.stop) return `The price is at or through the stop-loss (${fmt(lv.stop)}).`;
  const risk = Math.abs(price - lv.stop), reward = long ? lv.target1 - price : price - lv.target1;
  if (reward <= 0) return `The price has already passed target 1 (${fmt(lv.target1)}).`;
  if (reward < risk) return `At ${fmt(price)} target 1 would pay less than the risk.`;
  return "";
}
async function fire(db, r, price, lv, key, amount = amountOf(r)) {
  const how = r.wait_for === "confirm" ? ` after Viko confirmed the setup at ${lv.score}%` : "";
  if (r.kind === "paper") {
    const { count } = await db.from("viko_paper_trades").select("id", { count: "exact", head: true }).eq("status", "open").eq("account", "main");
    if ((count ?? 0) >= MAX_OPEN) return { ok: false, note: `You already have ${MAX_OPEN} open paper trades.` };
    const acc = await account(db);
    const t = await openTrade(db, acc, { symbol: r.symbol, label: r.label, tf: r.tf, dir: r.dir, stop: lv.stop, target1: lv.target1, target2: lv.target2, setup: `${lv.name}, ${r.tf} (waited for entry)`.slice(0, 120), score: lv.score, tip: r.tip, source: "manual", amount, closeAfterHours: r.close_after_hours ?? void 0 }, price);
    return { ok: true, note: `Entry reached: opened at ${fmt(Number(t.entry))} with $${amount.toFixed(2)}${how}.` };
  }
  const pick = { symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: r.dir, score: lv.score, name: lv.name, stop: lv.stop, target1: lv.target1, target2: lv.target2, expectBars: Number(r.expect_bars) };
  const res = await fetch(`${AUTO}/start-pending?forceFunctionRegion=ap-south-1`, { method: "POST", headers: { "content-type": "application/json", "x-viko-key": key }, body: JSON.stringify({ ...r.cfg, amount, count: 1, picks: [pick] }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.placed) return { ok: false, note: `The broker order didn't go through: ${j.error ?? (j.skipped?.[0] ?? "unknown reason")}` };
  return { ok: true, note: `Entry reached: placed ${amount.toFixed(2)} at about ${fmt(price)}${how}.` };
}
async function checkPending(db, key) {
  const { data: rows } = await db.from("viko_pending").select("*").in("status", ["waiting", "asking"]).order("created_at").limit(MAX_WAITING);
  const out = [];
  if (!rows?.length) return out;
  const q = await quotes([...new Set(rows.map((r) => String(r.symbol)))]).catch(() => ({}));
  const done = async (r, status, note) => {
    await db.from("viko_pending").update({ status, note, done_at: (/* @__PURE__ */ new Date()).toISOString(), checked_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", r.id);
    if (r.kind === "paper") await log(db, null, status === "opened" ? "wait-open" : "wait-end", `${r.label}: ${note}`);
    if (status !== "opened") await alert(db, "close", `Waiting order ${status}: ${r.label}`, note, null, modeOf(r));
    out.push(`${r.label}: ${status}`);
  };
  for (const r of rows) {
    try {
      const long = r.dir === "long";
      const price = q[r.symbol]?.price;
      if (Date.now() >= Date.parse(r.expires_at)) {
        await done(r, "expired", `The entry didn't come in time, so Viko gave up without trading.${price ? ` Last price ${fmt(price)}.` : ""}`);
        continue;
      }
      if (!price) continue;
      await db.from("viko_pending").update({ last_price: price, checked_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", r.id);
      const stop = r.status === "asking" && r.ask_levels ? Number(r.ask_levels.stop) : Number(r.stop);
      if (long ? price <= stop : price >= stop) {
        await done(r, "cancelled", `The price reached the stop-loss level (${fmt(stop)}) before the trade opened, so the setup failed and nothing was traded.`);
        continue;
      }
      if (r.status === "asking") {
        if (r.ask_until && Date.now() >= Date.parse(r.ask_until)) {
          if (r.no_answer === "cancel") await done(r, "cancelled", "You didn't approve it in time, so nothing was traded.");
          else {
            await db.from("viko_pending").update({ status: "waiting", asked_at: null, ask_until: null, ask_price: null, ask_levels: null, note: "You didn't answer in time, so Viko is waiting for the entry again." }).eq("id", r.id);
            out.push(`${r.label}: back to waiting`);
          }
        }
        continue;
      }
      let lv = { stop: Number(r.stop), target1: Number(r.target1), target2: Number(r.target2), score: Number(r.score), name: String(r.name) };
      if (r.wait_for === "price") {
        const lvl = Number(r.level), from = Number(r.start_price);
        const reached = from <= lvl ? price >= lvl : price <= lvl;
        if (!reached) continue;
      } else {
        const c = await candles(r.symbol, r.tf);
        const a = analyze(c, r.tf, void 0, r.symbol);
        const s = a.setups.find((x) => x.dir === r.dir && x.verdict === "APPROVED");
        if (!s) continue;
        lv = { stop: s.stop, target1: s.target1, target2: s.target2, score: s.score, name: `${s.name} (${s.degree})` };
      }
      const why = stillGood(r, price, lv);
      if (why) {
        if (r.wait_for === "price" || why.includes("passed target 1")) await done(r, "cancelled", `${why} Viko didn't enter.`);
        continue;
      }
      if (r.ask_first) {
        const mins = Math.max(5, Number(r.ask_minutes) || 60);
        await db.from("viko_pending").update({ status: "asking", asked_at: (/* @__PURE__ */ new Date()).toISOString(), ask_until: new Date(Date.now() + mins * 6e4).toISOString(), ask_price: price, ask_levels: lv, note: null }).eq("id", r.id);
        const page = r.kind === "paper" ? "#paper" : "#trades";
        await alert(db, "open", `Approve? ${r.label} reached your entry`, `${long ? "Buy" : "Sell"} ${r.label} (${r.tf}) at about ${fmt(price)}${r.wait_for === "confirm" ? `, setup confirmed at ${lv.score}%` : ""}. Stop-loss ${fmt(lv.stop)}, target 1 ${fmt(lv.target1)}. Amount ${amountOf(r).toFixed(2)}${r.kind === "paper" ? " paper dollars" : ` (${modeOf(r) === "live" ? "real money" : "demo"})`}. Approve, change the amount or skip in Viko within ${mins} minutes: ${APP}${page}`, null, modeOf(r));
        if (r.kind === "paper") await log(db, null, "wait-ask", `${r.label}: entry reached at ${fmt(price)}. Waiting for your approval (${mins} min).`);
        out.push(`${r.label}: asking`);
        continue;
      }
      const { data: claimed } = await db.from("viko_pending").update({ status: "approving" }).eq("id", r.id).eq("status", "waiting").select("id");
      if (!claimed?.length) continue;
      let res;
      try {
        res = await fire(db, r, price, lv, key);
      } catch (e) {
        res = { ok: false, note: `opening it failed (${e.message}). Check your broker or paper account before trying again.` };
      }
      await done(r, res.ok ? "opened" : "failed", res.ok ? res.note : `The entry came at ${fmt(price)}, but ${res.note}`);
    } catch (e) {
      await db.from("viko_pending").update({ note: `Last check failed: ${e.message}`.slice(0, 300), checked_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", r.id);
    }
  }
  return out;
}
async function approvePending(db, id, key, amountIn) {
  const { data: r } = await db.from("viko_pending").select("*").eq("id", id).maybeSingle();
  if (!r || r.status !== "asking") throw new UserErr("This order isn't waiting for your approval any more.");
  const { data: claimed } = await db.from("viko_pending").update({ status: "approving" }).eq("id", id).eq("status", "asking").select("id");
  if (!claimed?.length) throw new UserErr("This order is already being handled.");
  const unclaim = () => db.from("viko_pending").update({ status: "asking" }).eq("id", id).eq("status", "approving");
  try {
    const amount = amountIn != null && amountIn !== "" ? num(amountIn) : amountOf(r);
    if (!(amount > 0)) throw new UserErr("Enter an amount above zero.");
    const q = await quotes([r.symbol]);
    const price = q[r.symbol]?.price;
    if (!price) throw new UserErr("Couldn't get a live price. Try again in a moment.");
    const lv = r.ask_levels;
    const why = stillGood(r, price, lv);
    if (why) throw new UserErr(`${why} It's safer not to enter now. Skip it, or leave it and Viko keeps watching until the approval time runs out.`);
    const res = await fire(db, r, price, lv, key, amount);
    if (!res.ok) throw new UserErr(res.note);
    const patch = { status: "opened", note: `Approved by you. ${res.note}`, done_at: (/* @__PURE__ */ new Date()).toISOString() };
    if (r.kind === "paper") patch.amount = amount;
    else patch.cfg = { ...r.cfg, amount };
    await db.from("viko_pending").update(patch).eq("id", id);
    if (r.kind === "paper") await log(db, null, "wait-open", `${r.label}: approved by you. ${res.note}`);
    return res.note;
  } catch (e) {
    await unclaim();
    throw e;
  }
}
async function editPending(db, b) {
  const { data: r } = await db.from("viko_pending").select("*").eq("id", String(b.id)).maybeSingle();
  if (!r || !["waiting", "asking"].includes(r.status)) throw new UserErr("This order can't be changed any more.");
  const patch = {};
  if (b.amount !== void 0) {
    const a = num(b.amount);
    if (!(a > 0)) throw new UserErr("Enter an amount above zero.");
    if (r.kind === "paper") {
      const acc = await account(db);
      if (a > Number(acc.balance)) throw new UserErr(`That's more than your paper balance (${Number(acc.balance).toFixed(2)}).`);
      patch.amount = a;
    } else patch.cfg = { ...r.cfg, amount: a };
  }
  if (b.level !== void 0 && r.wait_for === "price" && r.status === "waiting") {
    const lvl = num(b.level), long = r.dir === "long";
    if (!(lvl > 0) || (long ? lvl <= r.stop || lvl >= r.target1 : lvl >= r.stop || lvl <= r.target1)) throw new UserErr(`Choose an entry between the stop-loss (${fmt(Number(r.stop))}) and target 1 (${fmt(Number(r.target1))}).`);
    const q = await quotes([r.symbol]);
    Object.assign(patch, { level: lvl, start_price: q[r.symbol]?.price ?? r.start_price });
  }
  if (typeof b.askFirst === "boolean") patch.ask_first = b.askFirst;
  if (!Object.keys(patch).length) throw new UserErr("Nothing to change.");
  const { data } = await db.from("viko_pending").update(patch).eq("id", r.id).select().single();
  return data;
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  {
    const r0 = new URL(req.url).pathname.split("/").filter(Boolean).pop() ?? "";
    const over = await db.rpc("viko_usage_hit", { p_fn: "viko-paper" }).then(({ data, error }) => !error && data === false, () => false);
    if (over && !["tick", "close", "pending-cancel", "pending-skip"].includes(r0)) return json({ error: "Daily usage limit reached; paused until tomorrow (UTC)." }, 429);
  }
  await db.from("viko_settings").select("v").eq("k", "financing").maybeSingle().then(({ data }) => {
    const v = data?.v ?? {};
    setFinancing(Object.fromEntries(Object.entries(v.rates ?? {}).map(([k, x]) => [k, x?.annual ?? null])));
    ENGINE.setFinancingExcluded?.(v.excluded ?? {});
  }, () => {
  });
  if (!await authed(req, db)) return json({ error: "Your app key is missing or wrong. Add it in Settings." }, 401);
  const route = new URL(req.url).pathname.split("/").filter(Boolean).pop();
  try {
    let acc = await account(db);
    if (route === "state") {
      const [{ data: open }, { data: closed }, { data: events }] = await Promise.all([
        db.from("viko_paper_trades").select("*").eq("status", "open").eq("account", "main").order("opened_at", { ascending: false }),
        db.from("viko_paper_trades").select("*").eq("status", "closed").eq("account", "main").eq("hidden", false).order("closed_at", { ascending: false }).limit(100),
        db.from("viko_paper_events").select("*").eq("account", "main").order("at", { ascending: false }).limit(40)
      ]);
      const syms = (open ?? []).map((t) => String(t.symbol));
      const q = await quotes([...new Set(syms)]);
      for (const t of open ?? []) if (q[t.symbol]) t.last_price = q[t.symbol].price;
      return json({ account: acc, open, closed, events, now: Date.now() });
    }
    if (route === "uptrend-state") {
      const [{ data: ua }, { data: open }, { data: closed }] = await Promise.all([
        db.from("viko_paper_account").select("*").eq("id", UPTREND_ACCOUNT).maybeSingle(),
        db.from("viko_paper_trades").select("*").eq("account", UPTREND_ACCOUNT).eq("status", "open").order("opened_at", { ascending: false }),
        db.from("viko_paper_trades").select("*").eq("account", UPTREND_ACCOUNT).eq("status", "closed").order("closed_at", { ascending: false }).limit(500)
      ]);
      const q = open?.length ? await quotes([...new Set(open.map((t) => String(t.symbol)))]).catch(() => ({})) : {};
      for (const t of open ?? []) if (q[t.symbol]) t.last_price = q[t.symbol].price;
      return json({ account: ua ?? null, open: open ?? [], closed: closed ?? [], now: Date.now() });
    }
    if (route === "report") {
      const { data, error } = await db.from("viko_paper_trades").select("id,symbol,label,tf,dir,setup,score,source,opened_at,closed_at,entry,initial_stop,target1,qty,realized,fees,close_reason").eq("status", "closed").eq("account", "main").order("closed_at", { ascending: false }).limit(5e3);
      if (error) return json({ error: error.message }, 500);
      return json({ trades: data, since: acc.created_at });
    }
    if (route === "pending-list") {
      const [{ data: waiting }, { data: recent }] = await Promise.all([
        db.from("viko_pending").select("*").in("status", ["waiting", "asking"]).order("created_at", { ascending: false }),
        db.from("viko_pending").select("*").not("status", "in", "(waiting,asking)").gt("done_at", new Date(Date.now() - 3 * 864e5).toISOString()).order("done_at", { ascending: false }).limit(30)
      ]);
      return json({ waiting: waiting ?? [], recent: recent ?? [] });
    }
    if (req.method !== "POST") return json({ error: "use POST" }, 405);
    const b = await req.json().catch(() => ({}));
    if (route === "open") {
      const { count } = await db.from("viko_paper_trades").select("id", { count: "exact", head: true }).eq("status", "open").eq("account", "main");
      if ((count ?? 0) >= MAX_OPEN) return json({ error: `You already have ${MAX_OPEN} open paper trades. Close one first.` }, 400);
      const q = await quotes([b.symbol]);
      const price = q[b.symbol]?.price;
      if (!price) return json({ error: "Couldn't get a live price for this market." }, 502);
      return json({ trade: await openTrade(db, acc, b, price) });
    }
    if (route === "pending-add") {
      try {
        return json({ pending: await addPending(db, b) });
      } catch (e) {
        if (e instanceof UserErr) return json({ error: e.message }, 400);
        throw e;
      }
    }
    if (route === "pending-cancel") {
      const { data } = await db.from("viko_pending").update({ status: "cancelled", note: "Cancelled by you.", done_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", String(b.id)).in("status", ["waiting", "asking"]).select();
      if (!data?.length) return json({ error: "That order isn't waiting any more." }, 400);
      return json({ ok: true });
    }
    if (route === "pending-check") return json({ ok: true, changed: await checkPending(db, req.headers.get("x-viko-key") ?? "") });
    if (route === "pending-approve" || route === "pending-edit" || route === "pending-skip") {
      try {
        if (route === "pending-approve") return json({ ok: true, note: await approvePending(db, String(b.id), req.headers.get("x-viko-key") ?? "", b.amount) });
        if (route === "pending-edit") return json({ pending: await editPending(db, b) });
        const { data } = await db.from("viko_pending").update({ status: "skipped", note: "Skipped by you, nothing traded.", done_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", String(b.id)).in("status", ["waiting", "asking"]).select();
        if (!data?.length) throw new UserErr("That order isn't waiting any more.");
        return json({ ok: true });
      } catch (e) {
        if (e instanceof UserErr) return json({ error: e.message }, 400);
        throw e;
      }
    }
    if (route === "history-delete") {
      const ids = Array.isArray(b.ids) ? b.ids.map(String).slice(0, 500) : [];
      if (!b.all && !ids.length) return json({ error: "Choose which trades to delete." }, 400);
      let q = db.from("viko_paper_trades").update({ hidden: true }, { count: "exact" }).eq("status", "closed").eq("account", "main").eq("hidden", false);
      if (!b.all) q = q.in("id", ids);
      const { count, error } = await q;
      if (error) return json({ error: error.message }, 500);
      return json({ ok: true, deleted: count ?? 0 });
    }
    if (route === "close") {
      const { data: t } = await db.from("viko_paper_trades").select("*").eq("id", b.id).single();
      if (!t || t.status !== "open") return json({ error: "That trade is not open." }, 400);
      const { data: claimed } = await db.from("viko_paper_trades").update({ status: "closing" }).eq("id", t.id).eq("status", "open").select("id");
      if (!claimed?.length) return json({ error: "That trade is already being closed." }, 409);
      const q = await quotes([t.symbol]).catch(() => ({}));
      t.status = "closing";
      await closePart(db, t, q[t.symbol]?.price ?? t.last_price, t.qty_open, "manual");
      return json({ ok: true });
    }
    if (route === "settings") {
      const patch = {};
      if (typeof b.autopilot === "boolean") patch.autopilot = b.autopilot;
      if (b.auto_level === "approved" || b.auto_level === "practice") patch.auto_level = b.auto_level;
      if (b.risk_pct !== void 0) patch.risk_pct = Math.min(5, Math.max(0.1, Number(b.risk_pct)));
      if (Array.isArray(b.auto_tfs)) patch.auto_tfs = b.auto_tfs.filter((x) => ALL_TFS.includes(x));
      if (Array.isArray(b.watchlist)) patch.watchlist = b.watchlist.slice(0, 60).map((w) => ({ id: String(w.id).slice(0, 40), label: String(w.label).slice(0, 40) }));
      if (b.reset) {
        const sb = Math.max(100, Number(b.reset.starting_balance ?? 1e4));
        await db.from("viko_paper_trades").delete().eq("account", "main");
        await db.from("viko_paper_events").delete().eq("account", "main");
        await db.from("viko_pending").update({ status: "cancelled", note: "Paper account was reset.", done_at: (/* @__PURE__ */ new Date()).toISOString() }).eq("kind", "paper").in("status", ["waiting", "asking"]);
        Object.assign(patch, { balance: sb, starting_balance: sb });
      }
      const { data } = await db.from("viko_paper_account").update(patch).eq("id", "main").select().single();
      if (b.autopilot !== void 0) await log(db, null, "settings", b.autopilot ? "Autopilot switched on." : "Autopilot switched off.");
      if (b.reset) await log(db, null, "settings", `Paper account reset to ${patch.balance}.`);
      return json({ account: data });
    }
    if (route === "tick") {
      const { data: open } = await db.from("viko_paper_trades").select("*").eq("status", "open");
      await manage(db, open ?? []);
      let opened = [];
      let uptrendOpened = [];
      try {
        uptrendOpened = await uptrendPass(db, b.force === true);
      } catch {
      }
      const due = !acc.last_scan || Date.now() - new Date(acc.last_scan).getTime() > 10 * 60 * 1e3;
      if (acc.autopilot && (due || b.force)) {
        opened = await autopilot(db, acc);
        await db.from("viko_paper_account").update({ last_scan: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", "main");
      }
      await db.from("viko_paper_account").update({ last_tick: (/* @__PURE__ */ new Date()).toISOString() }).eq("id", "main");
      return json({ ok: true, managed: (open ?? []).length, opened, uptrendOpened });
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    return json({ error: String(e.message ?? e) }, 502);
  }
});
export {
  DAILY_MAX_BARS,
  MAX_RISK_PCT,
  MIN_RR_LIVE,
  UPTREND_ACCOUNT,
  afterTradingDays,
  approvePending,
  checkPending,
  closePart,
  editPending,
  manage,
  rewardR,
  uptrendPass
};
