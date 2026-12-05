// Viko Auto-trader v1: one button picks the strictest setups for your time window across every market type,
// places them on Binance (crypto + TradFi perpetuals), Deriv (multipliers), or both, then manages them.
// Secrets: BINANCE_DEMO_KEY/SECRET, BINANCE_LIVE_KEY/SECRET, DERIV_APP_ID, DERIV_TOKEN (PAT with trade scope).
// User routes need x-viko-key (app key). POST /manage needs the cron key.
//   POST /preview {broker, mode, amount, count, horizon, strict, risk, alloc, custom?, fallback}
//   POST /start   {same}
//   GET  /state[?refresh=1]   plans, positions, events
//   POST /close   {plan_id} | {position_id}
//   GET  /history
//   GET  /connect?broker=&mode=
//   GET  /deriv-status?mode=   balance + open contracts      POST /deriv-close {mode, contract_id}
//   GET  /markets              (public) how many Viko markets each broker can trade
//   POST /manage               (cron)
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { nextPeak, trailStop } from "./trail.ts";
import { annualLongCost, financingExclusions } from "./financing.ts";

type DB = ReturnType<typeof createClient>;
type Mode = "demo" | "live";
type Broker = "binance" | "deriv" | "bybit" | "mt5";
type BrokerChoice = Broker | "both"; // "both" = every connected broker, best fit per trade
const BROKERS: Broker[] = ["binance", "bybit", "mt5", "deriv"]; // preference order when several can trade a market
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-viko-key", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "7200" };
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });
class UserError extends Error {}

const TF_H: Record<string, number> = { "5m": 1 / 12, "15m": 0.25, "30m": 0.5, "1h": 1, "2h": 2, "4h": 4, "1d": 24, "1w": 168, "1M": 730 };
const HORIZONS: Record<string, { h: number; tfs: string[]; name: string }> = {
  "24h": { h: 24, tfs: ["5m", "15m", "30m", "1h", "2h", "4h"], name: "24 hours" },
  "48h": { h: 48, tfs: ["15m", "30m", "1h", "2h", "4h"], name: "48 hours" },
  "72h": { h: 72, tfs: ["30m", "1h", "2h", "4h", "1d"], name: "72 hours" },
  "1w": { h: 168, tfs: ["1h", "2h", "4h", "1d"], name: "1 week" },
  "1m": { h: 720, tfs: ["4h", "1d", "1w"], name: "1 month" },
  "2m": { h: 1440, tfs: ["1d"], name: "up to 2 months" },
};
const RISK: Record<string, number> = { careful: 0.1, balanced: 0.2, bold: 0.35, max: 0.5 };
const ALL_TFS = Object.keys(TF_H);
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" };
const sha = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const r2 = (x: number) => Math.round(x * 100) / 100;
const fmt = (x: number) => (Math.abs(x) >= 1000 ? x.toFixed(2) : Math.abs(x) >= 1 ? x.toFixed(4) : x.toPrecision(5));
async function event(db: DB, plan_id: string | null, position_id: string | null, message: string) { await db.from("viko_auto_events").insert({ plan_id, position_id, message }); }
/** Queue an alert (phone, Telegram, WhatsApp, email…). viko-notify sends it within seconds. */
async function alert(db: DB, kind: "open" | "t1" | "close" | "limit", mode: string, title: string, body: string, pnl: number | null = null) {
  await db.from("viko_alerts").insert({ kind, mode, title, body, pnl }).then(() => {}, () => {});
}
const acct = (mode: string) => (mode === "live" ? "Real money" : "Demo");
/** The broker refused the stop-loss: close at once. If that also fails, never claim it closed; raise an urgent alert. */
async function noStopClose(db: DB, mode: string, label: string, sym: string, broker: string, close: () => Promise<unknown>): Promise<string> {
  if (await close().then(() => true, () => false)) return `${broker} refused the stop-loss, so the trade was closed straight away.`;
  await alert(db, "open", mode, `${acct(mode)}: URGENT, ${label} has no stop-loss`, `${broker} refused the stop-loss and Viko's emergency close also failed. ${sym} may be OPEN WITHOUT A STOP-LOSS. Check it on ${broker} and close it there now.`);
  return `${broker} refused the stop-loss AND the emergency close failed: ${sym} may be OPEN WITHOUT A STOP-LOSS. Close it on ${broker} now.`;
}
/** The broker already holds the trade. If Viko can't record it, it would never be trailed, time-closed or counted in limits, so say so loudly. */
async function savePos(db: DB, mode: string, label: string, row: Record<string, unknown>) {
  for (let i = 0; i < 2; i++) {
    const { data, error } = await db.from("viko_auto_positions").insert(row).select().single();
    if (!error && data) return data;
  }
  await alert(db, "open", mode, `${acct(mode)}: ACTION NEEDED on ${label}`, `The trade was placed with the broker (stop-loss included), but Viko could not save it, so Viko will not trail, time-close or count it in your limits. Check it on your broker.`);
  throw new UserError(`${label}: placed with the broker, but Viko couldn't save it, so Viko won't manage it. Check it on your broker.`);
}
const sgn = (x: number) => `${x >= 0 ? "+" : "−"}${Math.abs(r2(x))}`;
const brokerName = (b: string) => ({ binance: "Binance", deriv: "Deriv", bybit: "Bybit", mt5: "MT5" } as Record<string, string>)[b] ?? "your connected brokers";
const brokerCur = (b: string) => (b === "binance" || b === "bybit" ? "USDT" : "USD");

/** Latest price from Viko's own data feed (Binance spot for crypto, Yahoo otherwise). Used to convert setup levels to the broker's price. */
async function sourcePrice(id: string): Promise<number | null> {
  try {
    const [src, sym] = id.split(":");
    if (src === "crypto") {
      const r = await fetch(`https://data-api.binance.vision/api/v3/ticker/price?symbol=${sym}`);
      return r.ok ? Number((await r.json()).price) : null;
    }
    const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?interval=1m&range=1d`, { headers: UA });
    return r.ok ? Number((await r.json())?.chart?.result?.[0]?.meta?.regularMarketPrice) || null : null;
  } catch { return null; }
}

// ======================= Binance USD-M futures (crypto + TradFi perpetuals) =======================
const BN_BASE: Record<Mode, string> = { demo: "https://demo-fapi.binance.com", live: "https://fapi.binance.com" };
function bnCreds(mode: Mode) {
  const k = Deno.env.get(mode === "live" ? "BINANCE_LIVE_KEY" : "BINANCE_DEMO_KEY"), s = Deno.env.get(mode === "live" ? "BINANCE_LIVE_SECRET" : "BINANCE_DEMO_SECRET");
  return k && s ? { k, s } : null;
}
async function hmac(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
class BnError extends Error { constructor(public code: number, msg: string) { super(msg); } }
async function bn(mode: Mode, method: string, path: string, params: Record<string, string | number | boolean> = {}, signed = true) {
  const c = bnCreds(mode);
  if (signed && !c) throw new UserError(`Binance ${mode} is not connected: add BINANCE_${mode === "live" ? "LIVE" : "DEMO"}_KEY and BINANCE_${mode === "live" ? "LIVE" : "DEMO"}_SECRET in Supabase secrets.`);
  const q = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  if (signed) { q.set("recvWindow", "5000"); q.set("timestamp", String(Date.now())); q.set("signature", await hmac(c!.s, q.toString())); }
  const r = await fetch(`${BN_BASE[mode]}${path}?${q}`, { method, headers: signed ? { "X-MBX-APIKEY": c!.k } : {} });
  const text = await r.text();
  let j: any; try { j = JSON.parse(text); } catch { j = { msg: text.slice(0, 200) }; }
  if (!r.ok || (typeof j?.code === "number" && j.code < 0)) {
    const code = j?.code ?? r.status, msg = j?.msg ?? text;
    if (r.status === 451) throw new BnError(code, "Binance refused this server's location.");
    if (code === -2015 || code === -2014) throw new BnError(code, "Binance rejected the API key (check Enable Futures, and that demo keys come from demo.binance.com).");
    if (code === -2019) throw new BnError(code, "Not enough margin in your Binance futures wallet.");
    throw new BnError(code, `Binance: ${msg} (${code})`);
  }
  return j;
}
const bnInfo: Partial<Record<Mode, { at: number; syms: Map<string, any> }>> = {};
async function bnSymbols(mode: Mode) {
  let c = bnInfo[mode];
  if (!c || Date.now() - c.at > 3600000) {
    const j = await bn(mode, "GET", "/fapi/v1/exchangeInfo", {}, false);
    c = { at: Date.now(), syms: new Map(j.symbols.filter((s: any) => s.status === "TRADING" && (s.contractType === "PERPETUAL" || s.contractType === "TRADIFI_PERPETUAL") && s.quoteAsset === "USDT").map((s: any) => [s.symbol, s])) };
    bnInfo[mode] = c;
  }
  return c.syms;
}
const BN_MAP: Record<string, string> = {
  "GC=F": "XAUUSDT", "SI=F": "XAGUSDT", "PL=F": "XPTUSDT", "PA=F": "XPDUSDT", "CL=F": "CLUSDT", "BZ=F": "BZUSDT", "NG=F": "NATGASUSDT", "HG=F": "COPPERUSDT",
  "^GSPC": "SPYUSDT", "^NDX": "QQQUSDT", "^IXIC": "QQQUSDT", "^RUT": "IWMUSDT", "BRK-B": "BRKBUSDT",
};
/** The Binance futures contract for a Viko market, if Binance lists one. */
function bnSymbolFor(id: string, syms: Map<string, any>): string | null {
  const [src, s] = id.split(":");
  if (src === "crypto") {
    const base = s.replace(/USDT$/, "");
    for (const c of [`${base}USDT`, `1000${base}USDT`]) { const x = syms.get(c); if (x && (x.underlyingType ?? "COIN") === "COIN") return c; }
    return null;
  }
  const c = BN_MAP[s] ?? (/^[A-Z]{1,5}$/.test(s) ? `${s}USDT` : null);
  const x = c ? syms.get(c) : null;
  return x && x.underlyingType && x.underlyingType !== "COIN" ? c : null;
}
function bnRules(sym: string, syms: Map<string, any>) {
  const s = syms.get(sym)!;
  const f = (t: string) => s.filters.find((x: any) => x.filterType === t) ?? {};
  return { sym, tick: Number(f("PRICE_FILTER").tickSize), step: Number(f("MARKET_LOT_SIZE").stepSize) || Number(f("LOT_SIZE").stepSize), minQty: Number(f("LOT_SIZE").minQty), minNotional: Number(f("MIN_NOTIONAL").notional ?? 5) };
}
const dec = (x: number) => { const s = String(x); return s.includes("e-") ? Number(s.split("e-")[1]) : (s.split(".")[1] ?? "").replace(/0+$/, "").length; };
const floorTo = (x: number, step: number) => (Math.floor(x / step + 1e-9) * step).toFixed(dec(step));
const roundTo = (x: number, tick: number) => (Math.round(x / tick) * tick).toFixed(dec(tick));
const bnMark = async (mode: Mode, sym: string) => Number((await bn(mode, "GET", "/fapi/v1/premiumIndex", { symbol: sym }, false)).markPrice);
/** Exit plan (owner decision Nov 30 2026, lab exit-paired test): no partial close at target 1; the whole position
 *  takes profit at target 2 or exits on the (unchanged) trailing stop. Set true to go back to half at T1, half at T2. */
const SPLIT_AT_T1 = false;
/** Target 1 reached by price (needed once nothing is closed there, so the T1 stage and alert still happen). */
const t1ByPrice = (p: any, price: number) => Number.isFinite(price) && price > 0 && (p.dir === "short" ? price <= Number(p.target1) : price >= Number(p.target1));
const T1_MSG = SPLIT_AT_T1 ? "half taken as profit" : "reached; the whole position stays open for target 2";
const T1_ALERT = SPLIT_AT_T1 ? "Half taken as profit" : "Target 1 reached; the whole position stays open for target 2";
async function bnProtect(mode: Mode, sym: string, long: boolean, stop: number, t2: number | null, tick: number) {
  const exit = long ? "SELL" : "BUY";
  await bn(mode, "POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol: sym, side: exit, type: "STOP_MARKET", triggerPrice: roundTo(stop, tick), closePosition: true, workingType: "MARK_PRICE", priceProtect: true });
  if (t2 !== null) await bn(mode, "POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol: sym, side: exit, type: "TAKE_PROFIT_MARKET", triggerPrice: roundTo(t2, tick), closePosition: true, workingType: "MARK_PRICE" });
}
async function bnRealized(mode: Mode, sym: string, sinceMs: number) {
  const trades = await bn(mode, "GET", "/fapi/v1/userTrades", { symbol: sym, startTime: Math.max(sinceMs - 60000, Date.now() - 6.9 * 86400000), limit: 1000 });
  return (trades as any[]).reduce((a, t) => a + Number(t.realizedPnl) - (t.commissionAsset === "USDT" ? Number(t.commission) : 0), 0);
}
/** The price of the latest fill: where the broker actually closed the trade. */
async function bnLastFill(mode: Mode, sym: string, sinceMs: number) {
  const trades = await bn(mode, "GET", "/fapi/v1/userTrades", { symbol: sym, startTime: Math.max(sinceMs - 60000, Date.now() - 6.9 * 86400000), limit: 1000 }) as any[];
  const last = [...trades].sort((a, b) => Number(a.time ?? 0) - Number(b.time ?? 0)).pop();
  return last ? Number(last.price) : null;
}
async function bnClose(mode: Mode, sym: string) {
  await bn(mode, "DELETE", "/fapi/v1/algoOpenOrders", { symbol: sym }).catch(() => {});
  const p = (await bn(mode, "GET", "/fapi/v3/positionRisk", { symbol: sym })).find((x: any) => Number(x.positionAmt) !== 0);
  if (!p) return null;
  const amt = Number(p.positionAmt);
  const res = await bn(mode, "POST", "/fapi/v1/order", { symbol: sym, side: amt > 0 ? "SELL" : "BUY", type: "MARKET", quantity: String(Math.abs(amt)), reduceOnly: true, newOrderRespType: "RESULT" });
  return Number(res.avgPrice);
}

// ======================= Bybit (USDT perpetuals, v5 API) =======================
const BY_BASE: Record<Mode, string> = { demo: "https://api-demo.bybit.com", live: "https://api.bybit.com" };
function byCreds(mode: Mode) {
  const M = mode === "live" ? "LIVE" : "DEMO";
  const k = Deno.env.get(`BYBIT_${M}_KEY`), sec = Deno.env.get(`BYBIT_${M}_SECRET`);
  return k && sec ? { k, s: sec } : null;
}
class ByError extends Error { constructor(public code: number, msg: string) { super(msg); } }
async function by(mode: Mode, method: "GET" | "POST", path: string, params: Record<string, unknown> = {}, signed = true) {
  const c = byCreds(mode);
  if (signed && !c) throw new UserError(`Bybit ${mode} is not connected: add BYBIT_${mode === "live" ? "LIVE" : "DEMO"}_KEY and BYBIT_${mode === "live" ? "LIVE" : "DEMO"}_SECRET in Supabase secrets.`);
  let url = (signed ? BY_BASE[mode] : BY_BASE.live) + path, body: string | undefined, payload = "";
  if (method === "GET") { payload = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString(); if (payload) url += `?${payload}`; }
  else { body = JSON.stringify(params); payload = body; }
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (signed) { const ts = String(Date.now()); Object.assign(headers, { "X-BAPI-API-KEY": c!.k, "X-BAPI-TIMESTAMP": ts, "X-BAPI-RECV-WINDOW": "5000", "X-BAPI-SIGN": await hmac(c!.s, ts + c!.k + "5000" + payload) }); }
  const r = await fetch(url, { method, headers, body });
  const text = await r.text();
  let j: any; try { j = JSON.parse(text); } catch { j = { retCode: r.status, retMsg: text.replace(/<[^>]+>/g, " ").trim().slice(0, 160) }; }
  if (r.status === 403 || r.status === 451) throw new UserError("Bybit refused this server's location. Bybit can't be used from here; use Binance, MT5 or Deriv.");
  if (!r.ok || j.retCode !== 0) {
    const code = Number(j.retCode ?? r.status);
    if ([10003, 10004, 10005, 33004].includes(code)) throw new UserError(`Bybit rejected the API key. Use a ${mode === "demo" ? "Demo Trading" : "real-account"} key with Contract (derivatives) trading switched on.`);
    if (code === 110007 || code === 110004 || code === 110012) throw new UserError("Not enough balance in your Bybit account for this trade.");
    if (code === 10001 && /position idx/i.test(j.retMsg ?? "")) throw new UserError("Switch Bybit's position mode to One-Way (Derivatives settings), then try again.");
    throw new ByError(code, `Bybit: ${j.retMsg ?? text.slice(0, 120)} (${code})`);
  }
  return j.result;
}
let byInfo: { at: number; syms: Map<string, any> } | null = null;
async function bySymbols() {
  if (byInfo && Date.now() - byInfo.at < 3600000) return byInfo.syms;
  const syms = new Map<string, any>();
  let cursor = "";
  for (let i = 0; i < 5; i++) {
    const res = await by("live", "GET", "/v5/market/instruments-info", { category: "linear", limit: 1000, ...(cursor ? { cursor } : {}) }, false);
    for (const x of res.list ?? []) if (x.status === "Trading" && x.quoteCoin === "USDT" && x.contractType === "LinearPerpetual") syms.set(x.symbol, x);
    cursor = res.nextPageCursor ?? ""; if (!cursor) break;
  }
  byInfo = { at: Date.now(), syms };
  return syms;
}
function bySymbolFor(id: string, syms: Map<string, any>): string | null {
  const [src, s] = id.split(":");
  if (src === "crypto") { const b = s.replace(/USDT$/, ""); return [`${b}USDT`, `1000${b}USDT`, `${b}1000USDT`, `10000${b}USDT`, `1000000${b}USDT`].find((c) => syms.has(c)) ?? null; }
  const c = ({ "GC=F": "XAUTUSDT" } as Record<string, string>)[s];
  return c && syms.has(c) ? c : null;
}
function byRules(sym: string, syms: Map<string, any>) {
  const x = syms.get(sym)!;
  return { sym, tick: Number(x.priceFilter.tickSize), step: Number(x.lotSizeFilter.qtyStep), minQty: Number(x.lotSizeFilter.minOrderQty), minNotional: Number(x.lotSizeFilter.minNotionalValue ?? 5) || 5, maxLev: Number(x.leverageFilter?.maxLeverage ?? 10) || 10 };
}
const byMark = async (sym: string) => Number((await by("live", "GET", "/v5/market/tickers", { category: "linear", symbol: sym }, false)).list?.[0]?.markPrice);
const byPos = async (mode: Mode, sym: string) => ((await by(mode, "GET", "/v5/position/list", { category: "linear", symbol: sym })).list ?? []).find((x: any) => Number(x.size) > 0) ?? null;
async function byStop(mode: Mode, sym: string, stop: number, tick: number) {
  await by(mode, "POST", "/v5/position/trading-stop", { category: "linear", symbol: sym, tpslMode: "Full", stopLoss: roundTo(stop, tick), slTriggerBy: "MarkPrice", positionIdx: 0 }).catch((e) => { if (!(e instanceof ByError) || e.code !== 34040) throw e; });
}
async function byRealized(mode: Mode, sym: string, sinceMs: number) {
  const res = await by(mode, "GET", "/v5/position/closed-pnl", { category: "linear", symbol: sym, startTime: Math.max(sinceMs - 60000, Date.now() - 6.9 * 86400000), limit: 100 });
  return (res.list ?? []).reduce((a: number, x: any) => a + Number(x.closedPnl ?? 0), 0);
}
async function byLastExit(mode: Mode, sym: string, sinceMs: number) {
  const res = await by(mode, "GET", "/v5/position/closed-pnl", { category: "linear", symbol: sym, startTime: Math.max(sinceMs - 60000, Date.now() - 6.9 * 86400000), limit: 1 });
  const x = res.list?.[0];
  return x ? Number(x.avgExitPrice) : null;
}
async function byClose(mode: Mode, sym: string) {
  await by(mode, "POST", "/v5/order/cancel-all", { category: "linear", symbol: sym }).catch(() => {});
  const p = await byPos(mode, sym);
  if (!p) return null;
  await by(mode, "POST", "/v5/order/create", { category: "linear", symbol: sym, side: p.side === "Buy" ? "Sell" : "Buy", orderType: "Market", qty: p.size, reduceOnly: true, positionIdx: 0 });
  return Number((await by(mode, "GET", "/v5/market/tickers", { category: "linear", symbol: sym }, false)).list?.[0]?.lastPrice) || null;
}

// ======================= MT5 brokers through MetaApi (Exness, HFM, FXPesa, XM, IC Markets, Pepperstone…) =======================
function mtCreds(mode: Mode) {
  const token = Deno.env.get("METAAPI_TOKEN"), acc = Deno.env.get(mode === "live" ? "METAAPI_ACCOUNT_LIVE" : "METAAPI_ACCOUNT_DEMO");
  return token && acc ? { token, acc, region: Deno.env.get("METAAPI_REGION") || "new-york" } : null;
}
async function mt(mode: Mode, method: "GET" | "POST", path: string, body?: unknown) {
  const c = mtCreds(mode);
  if (!c) throw new UserError(`MT5 ${mode} is not connected: add METAAPI_TOKEN and METAAPI_ACCOUNT_${mode === "live" ? "LIVE" : "DEMO"} in Supabase secrets.`);
  const r = await fetch(`https://mt-client-api-v1.${c.region}.agiliumtrade.ai/users/current/accounts/${c.acc}${path}`, { method, headers: { "auth-token": c.token, "content-type": "application/json", accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text();
  let j: any; try { j = JSON.parse(text); } catch { j = { message: text.slice(0, 160) }; }
  if (!r.ok) {
    if (r.status === 401 || r.status === 403) throw new UserError("MetaApi rejected the token. Copy it again from app.metaapi.cloud → API access.");
    if (r.status === 404) throw new UserError(`MetaApi can't find that MT5 account${/region/i.test(j.message ?? "") ? " in this region" : ""}. Check METAAPI_ACCOUNT_${mode === "live" ? "LIVE" : "DEMO"} and METAAPI_REGION, and that the account is deployed.`);
    throw new UserError(`MT5 (MetaApi): ${j.message ?? text.slice(0, 120)} (${r.status})`);
  }
  return j;
}
async function mtTrade(mode: Mode, body: Record<string, unknown>) {
  const j = await mt(mode, "POST", "/trade", body);
  if (!["TRADE_RETCODE_DONE", "TRADE_RETCODE_PLACED", "TRADE_RETCODE_DONE_PARTIAL", "TRADE_RETCODE_NO_CHANGES"].includes(j.stringCode)) throw new UserError(`MT5 refused: ${j.message ?? j.stringCode}`);
  return j;
}
const mtSymCache: Partial<Record<Mode, { at: number; list: string[] }>> = {};
async function mtSymbols(mode: Mode) {
  const c = mtSymCache[mode];
  if (c && Date.now() - c.at < 3600000) return c.list;
  const list = ((await mt(mode, "GET", "/symbols")) as string[]).filter((x) => typeof x === "string");
  mtSymCache[mode] = { at: Date.now(), list };
  return list;
}
const MT_MAP: Record<string, string[]> = {
  "GC=F": ["XAUUSD", "GOLD"], "SI=F": ["XAGUSD", "SILVER"], "PL=F": ["XPTUSD"], "PA=F": ["XPDUSD"], "CL=F": ["USOIL", "XTIUSD", "WTI", "USOUSD"], "BZ=F": ["UKOIL", "XBRUSD", "BRENT"], "NG=F": ["XNGUSD", "NATGAS", "NGAS"],
  "^GSPC": ["US500", "SPX500", "SP500", "US500CASH"], SPY: ["US500", "SPX500", "SP500"], "^NDX": ["USTEC", "NAS100", "US100", "USTECH"], QQQ: ["USTEC", "NAS100", "US100"], "^IXIC": ["USTEC", "NAS100", "US100"],
  "^DJI": ["US30", "DJ30", "WS30", "US30CASH"], DIA: ["US30", "DJ30", "WS30"], "^RUT": ["US2000", "RUSSELL2000"], IWM: ["US2000"],
};
/** The broker's own name for a Viko market: exact, or with a broker suffix such as EURUSDm, EURUSD.r, AAPL.US. */
function mtSymbolFor(id: string, list: string[]): { sym: string; cand: string } | null {
  const [src, s] = id.split(":");
  const cands = src === "crypto" ? [s.replace(/USDT$/, "") + "USD", s] : s.endsWith("=X") ? [s.replace("=X", "")] : MT_MAP[s] ?? (/^[A-Z]{2,5}$/.test(s) ? [s] : []);
  for (const c of cands) {
    const exact = list.find((x) => x.toUpperCase() === c);
    if (exact) return { sym: exact, cand: c };
    const rx = new RegExp(`^${c}([._#-]?[A-Z]{0,2}|[._-]US|[._-]?CASH)$`, "i");
    const near = list.find((x) => rx.test(x));
    if (near) return { sym: near, cand: c };
  }
  return null;
}
async function mtPrice(mode: Mode, sym: string) { const p = await mt(mode, "GET", `/symbols/${encodeURIComponent(sym)}/current-price`); return (Number(p.bid) + Number(p.ask)) / 2; }
const mtSpec = (mode: Mode, sym: string) => mt(mode, "GET", `/symbols/${encodeURIComponent(sym)}/specification`);
/** US dollars moved by one lot at the current price, so a money amount becomes a lot size. */
async function mtUsdPerLot(mode: Mode, cand: string, price: number, contractSize: number, list: string[]) {
  if (/^[A-Z]{6}$/.test(cand) && !/^(XAU|XAG|XPT|XPD|BTC|ETH)/.test(cand)) {
    const base = cand.slice(0, 3), quote = cand.slice(3);
    if (base === "USD") return contractSize;
    if (quote === "USD") return contractSize * price;
    const direct = mtSymbolFor(`yahoo:${base}USD=X`, list), inverse = mtSymbolFor(`yahoo:USD${base}=X`, list);
    if (direct) return contractSize * await mtPrice(mode, direct.sym);
    if (inverse) return contractSize / await mtPrice(mode, inverse.sym);
    return null;
  }
  return contractSize * price; // metals, oil, US indices, crypto and US stocks are quoted in dollars
}
const roundDigits = (x: number, d: number) => Number(x.toFixed(Math.max(0, Math.min(8, d))));

// ======================= Deriv (new Options API, multipliers) =======================
const DV_MAP: Record<string, string[]> = {
  "GC=F": ["frxXAUUSD"], "SI=F": ["frxXAGUSD"], "PL=F": ["frxXPTUSD"], "PA=F": ["frxXPDUSD"], "CL=F": ["WTI_OIL", "frxUSOIL"], "BZ=F": ["BRENT_OIL", "frxUKOIL"],
  "^GSPC": ["OTC_SPC"], SPY: ["OTC_SPC"], "^NDX": ["OTC_NDX"], QQQ: ["OTC_NDX"], "^IXIC": ["OTC_NDX"], "^DJI": ["OTC_DJI"], DIA: ["OTC_DJI"], "^FTSE": ["OTC_FTSE"],
  "^GDAXI": ["OTC_GDAXI"], "^N225": ["OTC_N225"], "^HSI": ["OTC_HSI"], "^FCHI": ["OTC_FCHI"], "^AXJO": ["OTC_AS51"], "^STOXX50E": ["OTC_SX5E"], "^SSMI": ["OTC_SSMI"],
};
function derivCandidates(id: string): string[] {
  const [src, s] = id.split(":");
  if (src === "crypto") return ["cry" + s.replace(/USDT$/, "") + "USD"];
  if (s.endsWith("=X")) return ["frx" + s.replace("=X", "")];
  return DV_MAP[s] ?? [];
}
class Deriv {
  ws!: WebSocket; n = 1; pending = new Map<number, { ok: (v: any) => void; no: (e: Error) => void }>(); account: any = { currency: "USD" };
  static connected() { return !!(Deno.env.get("DERIV_APP_ID") && Deno.env.get("DERIV_TOKEN")); }
  private async connect(url: string) {
    this.ws = new WebSocket(url);
    await new Promise<void>((ok, no) => { const t = setTimeout(() => no(new UserError("Deriv connection timed out.")), 12000); this.ws.onopen = () => { clearTimeout(t); ok(); }; this.ws.onerror = () => { clearTimeout(t); no(new UserError("Deriv connection failed.")); }; });
    this.ws.onmessage = (ev) => {
      const m = JSON.parse(String(ev.data));
      const p = this.pending.get(m.req_id);
      if (!p) return;
      this.pending.delete(m.req_id);
      m.error ? p.no(new UserError(`Deriv: ${m.error.message}`)) : p.ok(m);
    };
  }
  static async publicSession() { const d = new Deriv(); await d.connect("wss://api.derivws.com/trading/v1/options/ws/public"); return d; }
  static async open(mode: Mode) {
    const app = Deno.env.get("DERIV_APP_ID"), tok = Deno.env.get("DERIV_TOKEN");
    if (!app || !tok) throw new UserError("Deriv is not connected: add DERIV_APP_ID and DERIV_TOKEN in Supabase secrets.");
    const h = { Authorization: `Bearer ${tok}`, "Deriv-App-ID": app, "Content-Type": "application/json" };
    const r = await fetch("https://api.derivws.com/trading/v1/options/accounts", { headers: h });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new UserError(r.status === 401 || r.status === 403 ? "Deriv rejected the token. Make sure it has the 'trade' scope and that DERIV_APP_ID is the app it was made for." : `Deriv accounts request failed (${r.status}).`);
    const list: any[] = Array.isArray(j.data) ? j.data : j.data ? [j.data] : [];
    const account = list.find((a) => a.account_type === (mode === "live" ? "real" : "demo") && a.status !== "disabled");
    if (!account) throw new UserError(mode === "live" ? "No real Deriv Options account was found. Open one in Deriv (Trader's Hub) first." : "No Deriv demo account was found.");
    const o = await fetch(`https://api.derivws.com/trading/v1/options/accounts/${account.account_id}/otp`, { method: "POST", headers: h });
    const oj = await o.json().catch(() => ({}));
    if (!o.ok || !oj?.data?.url) throw new UserError(`Deriv would not open a trading session (${o.status}).`);
    const d = new Deriv(); d.account = account;
    await d.connect(oj.data.url);
    return d;
  }
  send(msg: Record<string, unknown>): Promise<any> {
    const req_id = this.n++;
    return new Promise((ok, no) => {
      const t = setTimeout(() => { this.pending.delete(req_id); no(new UserError("Deriv did not answer in time.")); }, 15000);
      this.pending.set(req_id, { ok: (v) => { clearTimeout(t); ok(v); }, no: (e) => { clearTimeout(t); no(e); } });
      this.ws.send(JSON.stringify({ ...msg, req_id }));
    });
  }
  close() { try { this.ws.close(); } catch { /* closed */ } }
  async multipliers(sym: string): Promise<number[] | null> {
    try {
      const m = await this.send({ contracts_for: sym, currency: this.account.currency ?? "USD" });
      const c = (m.contracts_for?.available ?? []).find((x: any) => x.contract_type === "MULTUP");
      return c ? (c.multiplier_range ?? []).map(Number).sort((a: number, b: number) => a - b) : null;
    } catch { return null; }
  }
  async spot(sym: string): Promise<number | null> {
    try { const m = await this.send({ ticks_history: sym, end: "latest", count: 1, style: "ticks" }); return Number(m.history?.prices?.[0]) || null; } catch { return null; }
  }
  poc(id: number) { return this.send({ proposal_open_contract: 1, contract_id: id }).then((m) => m.proposal_open_contract); }
}
let dvActive: { at: number; open: Set<string>; all: Map<string, any> } | null = null;
async function derivActive(d: Deriv) {
  if (dvActive && Date.now() - dvActive.at < 3600000) return dvActive;
  const m = await d.send({ active_symbols: "brief", contract_type: ["MULTUP"] });
  const all = new Map<string, any>((m.active_symbols ?? []).map((s: any) => [s.underlying_symbol, s]));
  dvActive = { at: Date.now(), all, open: new Set([...all.values()].filter((s: any) => s.exchange_is_open && !s.is_trading_suspended).map((s: any) => s.underlying_symbol)) };
  return dvActive;
}
const dvSymbolFor = (id: string, act: { all: Map<string, any> }) => derivCandidates(id).find((c) => act.all.has(c)) ?? null;

// ======================= picking trades =======================
type Alloc = "each" | "equal" | "score" | "custom";
type PickIn = { symbol: string; label: string; market: string; tf: string; dir: "long" | "short"; score: number; name: string; stop: number; target1: number; target2: number; expectBars: number };
type Cfg = { broker: BrokerChoice; mode: Mode; amount: number; count: number; horizon: string; strict: number; risk: string; alloc: Alloc; custom: Record<string, number> | null; fallback: boolean; picks?: PickIn[] | null; allowed?: Broker[] };
/** May this plan use this broker? (`allowed` narrows "every broker" down to the connected ones when trading for real.) */
const allow = (cfg: Cfg, b: Broker) => (cfg.allowed ? cfg.allowed.includes(b) : cfg.broker === "both" || cfg.broker === b);
/** Setups the user chose on a chart or in Today's picks ("trade exactly these"). */
function readPicks(x: any): PickIn[] | null {
  if (!Array.isArray(x) || !x.length) return null;
  const out: PickIn[] = [];
  for (const p of x.slice(0, 20)) {
    const symbol = String(p?.symbol ?? "");
    if (!/^(crypto|yahoo):[A-Za-z0-9.=^\-]{1,24}$/.test(symbol) || !(String(p.tf) in TF_H)) continue;
    const n = (v: any) => Number(v);
    const q: PickIn = { symbol, label: String(p.label ?? symbol).slice(0, 40), market: String(p.market ?? "").slice(0, 20), tf: String(p.tf), dir: p.dir === "short" ? "short" : "long", score: Math.round(n(p.score) || 0), name: String(p.name ?? "Chosen setup").slice(0, 60), stop: n(p.stop), target1: n(p.target1), target2: n(p.target2), expectBars: Math.max(1, n(p.expectBars) || 3) };
    if (![q.stop, q.target1, q.target2].every((v) => v > 0)) continue;
    if (!out.some((o) => o.symbol === q.symbol)) out.push(q);
  }
  return out.length ? out : null;
}
const PICK_MIN_H = 24, PICK_MAX_H = 400 * 24;
/** How long a chosen-trades plan may stay open: Viko's slowest time estimate, kept between 1 day and about 13 months. */
const pickHours = (picks: PickIn[]) => Math.min(PICK_MAX_H, Math.max(PICK_MIN_H, ...picks.map((p) => p.expectBars * TF_H[p.tf] * 1.6)));
function readCfg(b: any): Cfg {
  const broker: BrokerChoice = ["binance", "deriv", "bybit", "mt5", "both"].includes(b.broker) ? b.broker : "binance";
  const alloc: Alloc = ["each", "equal", "score", "custom"].includes(b.alloc) ? b.alloc : "equal";
  const custom = b.custom && typeof b.custom === "object" ? Object.fromEntries(Object.entries(b.custom).map(([k, v]) => [String(k), Math.max(0, Number(v))]).filter(([, v]) => Number(v) > 0)) as Record<string, number> : null;
  const picks = readPicks(b.picks);
  const cfg: Cfg = { broker, mode: b.mode === "live" ? "live" : "demo", amount: Number(b.amount), count: Math.min(20, Math.max(1, Math.round(Number(b.count) || 1))), horizon: String(b.horizon), strict: Math.min(100, Math.max(65, Math.round(Number(b.strict) || 75))), risk: String(b.risk), alloc, custom, fallback: b.fallback !== false, picks };
  if (!(cfg.amount > 0)) throw new UserError("Enter how much to invest.");
  if (b.picks && !picks) throw new UserError("Those setups are missing their stop-loss or targets. Open the chart again and retry.");
  if (picks) { cfg.count = picks.length; cfg.horizon = "pick"; cfg.fallback = false; cfg.strict = Math.max(0, Math.min(...picks.map((p) => p.score))); }
  else if (!HORIZONS[cfg.horizon]) throw new UserError("Pick a time window.");
  if (!RISK[cfg.risk]) cfg.risk = "balanced";
  return cfg;
}
const totalOf = (c: Cfg) => (c.alloc === "each" ? c.amount * c.count : c.alloc === "custom" && c.custom ? Math.max(c.amount, Object.values(c.custom).reduce((a, x) => a + x, 0)) : c.amount);
function fresh(r: any, now: number) {
  const h = TF_H[r.tf];
  if (now - Date.parse(r.scanned_at) > Math.max(45 * 60000, 2 * h * 3600000)) return false;
  const quiet = r.tf === "1M" ? 40 * 86400 : r.tf === "1w" ? 10 * 86400 : r.tf === "1d" ? 4 * 86400 : 3 * h * 3600 + 20 * 60;
  return now / 1000 - r.candle_t <= quiet;
}
async function newsView(r: any) {
  try {
    const res = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/viko-news`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ symbol: r.symbol, name: r.label, market: r.market, tf: r.tf, technical: { verdict: r.verdict, dir: r.dir, score: r.score, setup: r.setup?.name ?? "", price: r.price } }) });
    const j = await res.json();
    return { stance: j?.opinion?.stance as string | undefined, text: String(j?.opinion?.text ?? "").slice(0, 400) };
  } catch { return { stance: undefined, text: "" }; }
}

type Venues = { bn?: Map<string, any>; dv?: { all: Map<string, any>; open: Set<string> }; by?: Map<string, any>; mt?: string[] };
async function venues(cfg: Cfg, d: Deriv | null): Promise<Venues> {
  const v: Venues = {};
  await Promise.all([
    allow(cfg, "binance") && bnSymbols(cfg.mode).then((x) => { v.bn = x; }, () => { v.bn = new Map(); }),
    allow(cfg, "bybit") && bySymbols().then((x) => { v.by = x; }, () => { v.by = new Map(); }),
    allow(cfg, "mt5") && mtCreds(cfg.mode) && mtSymbols(cfg.mode).then((x) => { v.mt = x; }, () => { v.mt = []; }),
    allow(cfg, "deriv") && d && derivActive(d).then((x) => { v.dv = x; }, () => { v.dv = { all: new Map(), open: new Set<string>() }; }),
  ]);
  return v;
}
/** Which broker (and symbol) can trade this market, in the order Binance, Bybit, MT5, Deriv. */
function route(id: string, cfg: Cfg, v: Venues): { broker: Broker; sym: string; cand?: string } | null {
  for (const b of BROKERS) {
    if (!allow(cfg, b)) continue;
    if (b === "binance" && v.bn) { const s = bnSymbolFor(id, v.bn); if (s) return { broker: b, sym: s }; }
    if (b === "bybit" && v.by) { const s = bySymbolFor(id, v.by); if (s) return { broker: b, sym: s }; }
    if (b === "mt5" && v.mt?.length) { const m = mtSymbolFor(id, v.mt); if (m) return { broker: b, sym: m.sym, cand: m.cand }; }
    if (b === "deriv" && v.dv) { const s = dvSymbolFor(id, v.dv); if (s && v.dv.open.has(s)) return { broker: b, sym: s }; }
  }
  return null;
}

/**
 * Every viko_picks row scanned since `sinceIso`. The database returns at most 1,000 rows per request and 2,000+ match
 * on a normal day, so this reads page by page (a single request silently dropped approved rows before Dec 1 2026).
 */
export async function allPickRows(db: DB, sinceIso: string, cols = "symbol,tf,label,market,price,candle_t,scanned_at,verdict,dir,score,hard_fail,triggered,rr1,setup,news_warn") {
  const out: any[] = [];
  for (let from = 0; from < 50000; from += 1000) {
    const { data, error } = await db.from("viko_picks").select(cols).gt("scanned_at", sinceIso).order("symbol").order("tf").range(from, from + 999);
    if (error) throw new Error(`Couldn't read the scanner's picks: ${error.message}`);
    out.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

async function candidates(db: DB, cfg: Cfg, v: Venues, exclude: Set<string>, want: number) {
  const hz = HORIZONS[cfg.horizon];
  const now = Date.now();
  const data = await allPickRows(db, new Date(now - 3 * 3600000 - (hz.h > 100 ? 4 * 86400000 : 0)).toISOString());
  const rows = data.filter((r: any) => fresh(r, now) && r.setup);
  const by = new Map<string, any[]>();
  for (const r of rows) by.set(r.symbol, [...(by.get(r.symbol) ?? []), r]);
  const lean = (r: any) => (r.setup && !r.hard_fail && (r.score ?? 0) >= 55 ? r.dir : null);
  // 80%+ = book-approved. 65-75 = practice level: triggered, rule-clean, 2R+. Fallback (below the bar): 55%+, triggered, rule-clean, 1.5R+.
  // Only Viko-approved trades (the tested edge). The rule score no longer decides: in testing it didn't predict wins,
  // and the "near the bar" fallback would have placed unapproved trades, so it is switched off.
  const atBar = (r: any) => r.verdict === "APPROVED";
  const nearBar = (_r: any) => false;
  const fitsTime = (r: any) => hz.tfs.includes(r.tf) && (r.setup.expectBars ?? 3) * TF_H[r.tf] * 0.6 <= hz.h;
  // Only news due in the next 3 hours blocks a new trade; the stop-loss covers anything later.
  const newsSoon = (r: any) => { const m = String(r.news_warn ?? "").match(/is due (\S+)$/); const at = m ? Date.parse(m[1]) : NaN; return !!r.news_warn && (!Number.isFinite(at) || (at > now && at - now <= 3 * 3600000)); };
  const ok = (r: any) => !newsSoon(r) && !exclude.has(r.symbol);
  const s1 = rows.filter(atBar), s2 = s1.filter(fitsTime), s3 = s2.filter((r: any) => route(r.symbol, cfg, v)), s4 = s3.filter(ok);
  const u = (a: any[]) => new Set(a.map((r: any) => r.symbol)).size;
  const diag: any = { quality: u(s1), time: u(s2), broker: u(s3), news: u(s4), opinionDropped: 0, near: 0, examples: [...new Map(s1.map((r: any) => [r.symbol, `${r.label} ${r.tf} (${r.score}%)`])).values()].slice(0, 6) };
  const rank = (r: any) => {
    const others = (by.get(r.symbol) ?? []).filter((x) => x.tf !== r.tf && ALL_TFS.includes(x.tf));
    const agree = others.filter((x) => lean(x) === r.dir).length, against = others.filter((x) => lean(x) && lean(x) !== r.dir).length;
    return { ...r, agree, against, venue: route(r.symbol, cfg, v), rank: r.score + 4 * agree - 8 * against + Math.min(4, r.rr1 ?? 0) * 2 };
  };
  const main = s4.map(rank).filter((r: any) => r.against < 3).sort((a: any, b: any) => b.rank - a.rank);
  const near = cfg.fallback ? rows.filter((r: any) => nearBar(r) && fitsTime(r) && route(r.symbol, cfg, v) && ok(r)).map((r: any) => ({ ...rank(r), below: true })).filter((r: any) => r.against < 3).sort((a: any, b: any) => b.rank - a.rank) : [];
  const seen = new Set<string>(), out: any[] = [];
  const take = async (pool: any[]) => {
    const fresh = pool.filter((r) => !seen.has(r.symbol) && (seen.add(r.symbol), true));
    for (let i = 0; i < fresh.length && out.length < want; i += 5) {
      const batch = fresh.slice(i, i + 5);
      const views = await Promise.all(batch.map(newsView));
      batch.forEach((r, j) => {
        if (out.length >= want) return;
        const nv = views[j];
        if ((nv.stance === "bullish" && r.dir === "short") || (nv.stance === "bearish" && r.dir === "long")) { diag.opinionDropped++; return; }
        out.push({ ...r, opinion: nv.text, stance: nv.stance ?? "neutral" });
        if (r.below) diag.near++;
      });
    }
  };
  await take(main);
  if (out.length < want) await take(near);
  return Object.assign(out, { diag });
}

async function chosen(cfg: Cfg, v: Venues, exclude: Set<string>) {
  const out: any[] = [], skipped: string[] = [];
  const list = cfg.picks!.filter((p) => { if (exclude.has(p.symbol)) { skipped.push(`${p.label} already has an open trade, so it was left out.`); return false; } return true; });
  const views = await Promise.all(list.map((p) => newsView({ symbol: p.symbol, label: p.label, market: p.market, tf: p.tf, verdict: p.score >= 80 ? "APPROVED" : "WATCH", dir: p.dir, score: p.score, setup: { name: p.name }, price: 0 })));
  list.forEach((p, i) => {
    const venue = route(p.symbol, cfg, v);
    if (!venue) { skipped.push(`${p.label} can't be traded on ${brokerName(cfg.broker)}${cfg.broker !== "binance" && v.dv ? " right now (market closed or not offered)" : ""}.`); return; }
    const nv = views[i];
    const against = (nv.stance === "bullish" && p.dir === "short") || (nv.stance === "bearish" && p.dir === "long");
    out.push({ symbol: p.symbol, label: p.label, market: p.market, tf: p.tf, dir: p.dir, score: p.score, agree: 0, against: 0, venue, price: 0, opinion: nv.text, stance: nv.stance ?? "neutral", newsAgainst: against,
      setup: { name: p.name, degree: p.tf, stop: p.stop, target1: p.target1, target2: p.target2, expectBars: p.expectBars } });
  });
  return Object.assign(out, { diag: { chosen: cfg.picks!.length }, skippedPre: skipped });
}

/** Broker terms for one pick: live broker price, levels converted to it, leverage or multiplier. */
async function size(cfg: Cfg, r: any, d: Deriv | null, v: Venues) {
  const s = r.setup, long = r.dir === "long", target = RISK[cfg.risk];
  const venue = r.venue as { broker: Broker; sym: string };
  const src = (await sourcePrice(r.symbol)) ?? r.price;
  if (!src) return { skip: `${r.label}: no live price right now.` };
  let live: number | null;
  if (venue.broker === "binance") live = await bnMark(cfg.mode, venue.sym).catch(() => null);
  else if (venue.broker === "bybit") live = await byMark(venue.sym).catch(() => null);
  else if (venue.broker === "mt5") live = await mtPrice(cfg.mode, venue.sym).catch(() => null);
  else live = d ? await d.spot(venue.sym) : null;
  if (!live) return { skip: `${r.label}: no live price from ${brokerName(venue.broker)}.` };
  const k = live / src; // broker price per unit of Viko's price (handles spot vs futures gaps and 1000-coin contracts)
  const stop = s.stop * k, t1 = s.target1 * k, t2 = s.target2 * k;
  if (!(long ? stop < live && t1 > live : stop > live && t1 < live)) return { skip: `${r.label} has already moved past its stop or first target.` };
  const stopPct = Math.abs(live - stop) / live;
  let lev: number;
  if (venue.broker === "binance" || venue.broker === "bybit" || venue.broker === "mt5") {
    const maxLev = venue.broker === "binance" ? Number(v.bn?.get(venue.sym)?.maxLeverage ?? 10) || 10 : venue.broker === "bybit" ? byRules(venue.sym, v.by!).maxLev : 30;
    lev = Math.max(1, Math.min(cfg.risk === "max" ? 20 : 10, maxLev, Math.floor(target / stopPct)));
    if (lev * stopPct >= 0.8) lev = Math.floor(0.7 / stopPct);
    if (lev < 1) return { skip: `${r.label}'s stop-loss is too far away to trade safely.` };
  } else {
    const mults = d ? await d.multipliers(venue.sym) : null;
    if (!mults?.length) return { skip: `${r.label} can't be traded with multipliers on Deriv right now.` };
    const fit = mults.filter((m) => m * stopPct <= target * 1.25);
    lev = fit.length ? fit[fit.length - 1] : mults[0];
    if (lev * stopPct > 0.9) return { skip: `${r.label}'s stop-loss is too far for Deriv's smallest multiplier (${mults[0]}x).` };
  }
  return { broker: venue.broker, sym: venue.sym, cand: (venue as any).cand, live, k, stop, t1, t2, stopPct, lev, t1Pct: Math.abs(t1 - live) / live, t2Pct: Math.abs(t2 - live) / live };
}

function allocate(cfg: Cfg, trades: any[]) {
  const n = trades.length;
  if (!n) return;
  if (cfg.alloc === "each") trades.forEach((t) => (t.money = r2(cfg.amount)));
  else if (cfg.alloc === "custom") trades.forEach((t) => (t.money = r2(cfg.custom?.[t.symbol] ?? cfg.amount / cfg.count)));
  else if (cfg.alloc === "score") {
    const w = trades.map((t) => Math.max(5, t.score - 50 + (t.agree ?? 0) * 2));
    const sum = w.reduce((a, x) => a + x, 0);
    trades.forEach((t, i) => (t.money = r2(cfg.amount * (n / cfg.count) * w[i] / sum)));
  } else trades.forEach((t) => (t.money = r2(cfg.amount / cfg.count)));
}

async function preview(db: DB, cfg: Cfg, exclude: Set<string>, want: number, d: Deriv | null) {
  const v = await venues(cfg, d);
  const picks = cfg.picks ? await chosen(cfg, v, exclude) : await candidates(db, cfg, v, exclude, want + 4);
  const diag = (picks as any).diag;
  const trades: any[] = [], skipped: string[] = [...((picks as any).skippedPre ?? [])];
  for (const r of picks) {
    if (trades.length >= want) break;
    const z: any = await size(cfg, r, d, v).catch((e) => ({ skip: `${r.label}: ${(e as Error).message}` }));
    if (z.skip) { skipped.push(z.skip); continue; }
    trades.push({
      symbol: r.symbol, label: r.label, market: r.market, tf: r.tf, dir: r.dir, score: r.score, agree: r.agree, against: r.against, below: !!r.below,
      opinion: r.opinion, stance: r.stance, newsAgainst: !!r.newsAgainst, setup: cfg.picks ? `${r.setup.name}, ${r.tf}` : `${r.setup.name} (${r.setup.degree})`, broker: z.broker, brokerSymbol: z.sym,
      entry: z.live, stop: z.stop, target1: z.t1, target2: z.t2, leverage: z.lev,
      hours: [r2((r.setup.expectBars ?? 3) * TF_H[r.tf] * 0.6), r2((r.setup.expectBars ?? 3) * TF_H[r.tf] * 1.6)], _z: z,
    });
  }
  allocate(cfg, trades);
  for (const t of trades) {
    const pos = t.money * t.leverage;
    Object.assign(t, { loss: r2(pos * t._z.stopPct), profit1: r2(pos / 2 * t._z.t1Pct), profit2: r2(pos / 2 * t._z.t1Pct + pos / 2 * t._z.t2Pct) });
    if (t.broker === "binance") {
      const rules = bnRules(t.brokerSymbol, v.bn!);
      if (pos < rules.minNotional) { t.tooSmall = `Binance needs at least ${Math.ceil(rules.minNotional / t.leverage)} USDT on ${t.label} at ${t.leverage}x.`; }
      t._rules = rules;
    } else if (t.broker === "bybit") {
      const rules = byRules(t.brokerSymbol, v.by!);
      const qty = Number(floorTo(pos / t.entry, rules.step));
      if (pos < rules.minNotional || qty < rules.minQty) t.tooSmall = `Bybit needs at least ${Math.ceil(Math.max(rules.minNotional, rules.minQty * t.entry) / t.leverage)} USDT on ${t.label} at ${t.leverage}x.`;
      t._rules = rules;
    } else if (t.broker === "mt5") {
      try {
        const spec = await mtSpec(cfg.mode, t.brokerSymbol);
        const perLot = await mtUsdPerLot(cfg.mode, t._z.cand ?? t.brokerSymbol, t.entry, Number(spec.contractSize) || 1, v.mt!);
        if (!perLot) { t.tooSmall = `${t.label}: Viko can't work out its dollar value on your MT5 broker, so it was left out.`; continue; }
        const step = Number(spec.volumeStep) || 0.01, minV = Number(spec.minVolume) || step;
        const vol = Number(floorTo(Math.min(pos / perLot, Number(spec.maxVolume) || 100), step));
        if (vol < minV) t.tooSmall = `MT5 needs at least ${Math.ceil(minV * perLot / t.leverage)} USD on ${t.label} at ${t.leverage}x (the smallest lot is ${minV}).`;
        t._mt = { vol, step, minV, digits: Number(spec.digits ?? 5) };
      } catch (e) { t.tooSmall = `${t.label}: ${(e as Error).message}`; }
    } else if (t.money < 1) t.tooSmall = "Deriv needs at least 1 USD per trade.";
  }
  const L = await getLimits(db), u = await usage(db, cfg.mode, L);
  let ok = withinLimits(trades.filter((t) => !t.tooSmall), u, L, skipped);
  // One combined cap on open positions across every plan (stacked plans included), per account mode.
  // Manual Binance positions (the Binance ticket, or opened outside Viko) count toward the same cap.
  const { data: vikOpen } = await db.from("viko_auto_positions").select("broker,broker_symbol").eq("status", "open").eq("mode", cfg.mode);
  const vikBn = new Set((vikOpen ?? []).filter((x: any) => x.broker === "binance").map((x: any) => String(x.broker_symbol)));
  const manualBn = bnCreds(cfg.mode) ? ((await bn(cfg.mode, "GET", "/fapi/v3/positionRisk").catch(() => [])) as any[]).filter((x) => Number(x.positionAmt) !== 0 && !vikBn.has(String(x.symbol))).length : 0;
  const openNow = (vikOpen ?? []).length + manualBn;
  const room = Math.max(0, MAX_OPEN - openNow);
  if (ok.length > room) { for (const t of ok.slice(room)) skipped.push(`${t.label}: ${openNow} position${openNow === 1 ? " is" : "s are"} already open (${cfg.mode}${manualBn ? `, ${manualBn} of them manual on Binance` : ""}); the limit is ${MAX_OPEN} at once across everything.`); ok = ok.slice(0, room); }
  skipped.push(...trades.filter((t) => t.tooSmall).map((t) => t.tooSmall));
  const pickH = cfg.picks ? pickHours(cfg.picks) : 0;
  // Overnight financing from your broker's own rates (financing route), over the expected hold. Information only.
  const { data: finRow } = await db.from("viko_settings").select("v").eq("k", "financing").maybeSingle();
  const finRates: Record<string, any> = (finRow?.v as any)?.rates ?? {};
  for (const t of ok) {
    const a = finRates[t.symbol]?.annual, days = (t.hours?.[1] ?? 0) / 24;
    t.financing = t.broker === "mt5" && typeof a === "number" ? r2(t.money * t.leverage * a * days / 365) : null;
    t.financingNote = t.broker !== "mt5" ? null : typeof a === "number" ? `about ${(a * 100).toFixed(1)}% a year on your MT5 broker` : "unknown: read your broker's rates on the Brokers page";
  }
  const portfolio = await portfolioView(db, cfg.mode, ok);
  return { limits: u.applies ? { money: L.money, trades: L.trades, loss: u.lossLimit, lossPct: L.lossPct, used: u.money, count: u.trades, pnl: u.pnl, lossHit: u.lossHit } : null, maxOpen: MAX_OPEN, openNow: openNow ?? 0, portfolio, trades: ok, skipped, horizon: cfg.picks ? "until the targets or stop are hit" : HORIZONS[cfg.horizon].name, closeBy: cfg.picks ? Date.now() + pickH * 3600000 : null, total: totalOf(cfg), diag, venues: { binance: v.bn ? v.bn.size : null, deriv: v.dv ? v.dv.open.size : null } };
}

// ======================= portfolio view (information only: never changes what is placed or how big) =======================
/** Markets that usually move together. Holding several is close to one bigger trade. */
const GROUPS: [string, RegExp][] = [
  ["US stock indices", /^yahoo:(\^GSPC|\^NDX|\^DJI|\^RUT|ES=F|NQ=F|YM=F|RTY=F|SPY|QQQ|DIA|IWM|VOO|VTI)$/],
  ["US big tech", /^yahoo:(AAPL|MSFT|NVDA|AMZN|META|GOOGL|GOOG|AVGO|AMD|NFLX|CRM|ORCL|ADBE|TSLA)$/],
  ["precious metals", /^yahoo:(GC=F|SI=F|PL=F|PA=F|GLD|SLV)$|XAU|XAG/],
  ["oil", /^yahoo:(CL=F|BZ=F|USO)$/],
  ["crypto", /^crypto:/],
];
const groupOf = (sym: string) => GROUPS.find(([, re]) => re.test(sym))?.[0] ?? null;
async function portfolioView(db: DB, mode: string, adding: any[]) {
  const { data: open } = await db.from("viko_auto_positions").select("symbol,label,stake,leverage,entry,stop").eq("status", "open").eq("mode", mode);
  const rows = (open ?? []) as any[];
  const lossOf = (r: any) => Number(r.entry) > 0 ? Number(r.stake) * Number(r.leverage || 1) * Math.abs(Number(r.entry) - Number(r.stop)) / Number(r.entry) : 0;
  const openRisk = r2(rows.reduce((a, r) => a + lossOf(r), 0)), newRisk = r2(adding.reduce((a, t) => a + Number(t.loss ?? 0), 0));
  const account = await accountValue(mode as Mode);
  const all = [...rows.map((r) => ({ symbol: String(r.symbol), label: String(r.label), open: true })), ...adding.map((t) => ({ symbol: String(t.symbol), label: String(t.label), open: false }))];
  const warnings: string[] = [];
  const bySym = new Map<string, typeof all>(); for (const x of all) bySym.set(x.symbol, [...(bySym.get(x.symbol) ?? []), x]);
  for (const xs of bySym.values()) if (xs.length > 1 && xs.some((x) => !x.open)) warnings.push(`${xs[0].label} appears ${xs.length} times (open and new): that doubles the risk on one market.`);
  const byGroup = new Map<string, typeof all>(); for (const x of all) { const g = groupOf(x.symbol); if (g) byGroup.set(g, [...(byGroup.get(g) ?? []), x]); }
  for (const [g, xs] of byGroup) { const names = [...new Set(xs.map((x) => x.label))]; if (names.length > 1 && xs.some((x) => !x.open)) warnings.push(`${names.join(", ")} are all ${g} and usually move together, so a bad day can hit them at once, like one bigger trade.`); }
  return { openRisk, newRisk, account, pct: account ? r2((openRisk + newRisk) / account * 100) : null, warnings };
}

// ======================= daily limits =======================
// loss = a fixed daily loss stop in money; lossPct = a daily loss stop as % of the broker account. The tighter one wins.
type Limits = { on: boolean; money: number | null; trades: number | null; loss: number | null; lossPct: number | null; closeOnLoss: boolean; applies: "live" | "all"; tz: string };
/** Defaults (owner decision, Nov 29 2026): real-money trading stops for the day after losing 3% of the account. */
const DEFAULT_LIMITS: Limits = { on: true, money: null, trades: null, loss: null, lossPct: 3, closeOnLoss: false, applies: "live", tz: "Africa/Nairobi" };
/** Most positions Viko holds open at once per account mode, across every plan combined (CLAUDE.md "max open positions"; owner default 5). */
const MAX_OPEN = 5;
async function getLimits(db: DB): Promise<Limits> {
  const { data } = await db.from("viko_settings").select("v").eq("k", "limits").maybeSingle();
  return { ...DEFAULT_LIMITS, ...(data?.v ?? {}) };
}
function readLimits(b: any): Limits {
  const pos = (x: any) => (x === null || x === "" || x === undefined ? null : Number(x) > 0 ? Number(x) : null);
  let tz = String(b.tz ?? "Africa/Nairobi");
  try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); } catch { tz = "Africa/Nairobi"; }
  return { on: !!b.on, money: pos(b.money), trades: pos(b.trades) ? Math.round(Number(b.trades)) : null, loss: pos(b.loss), lossPct: b.lossPct === undefined ? DEFAULT_LIMITS.lossPct : pos(b.lossPct), closeOnLoss: !!b.closeOnLoss, applies: b.applies === "all" ? "all" : "live", tz };
}
/** The account value the % loss limit is measured on: wallet balances of the connected Binance, Bybit and MT5 accounts (Deriv needs a session, so it isn't counted). Cached for a minute. */
const acctCache = new Map<string, { at: number; v: number | null }>();
async function accountValue(mode: Mode): Promise<number | null> {
  const hit = acctCache.get(mode); if (hit && Date.now() - hit.at < 60000) return hit.v;
  const parts = await Promise.all([
    bnCreds(mode) ? bn(mode, "GET", "/fapi/v3/account").then((a) => Number(a.totalWalletBalance), () => null) : null,
    byCreds(mode) ? by(mode, "GET", "/v5/account/wallet-balance", { accountType: "UNIFIED" }).then((w) => Number(w.list?.[0]?.totalWalletBalance), () => null) : null,
    mtCreds(mode) ? mt(mode, "GET", "/account-information").then((a) => Number(a.balance), () => null) : null,
  ]);
  const ok = parts.filter((x): x is number => x != null && Number.isFinite(x) && x > 0);
  const v = ok.length ? ok.reduce((a, b) => a + b, 0) : null;
  acctCache.set(mode, { at: Date.now(), v });
  return v;
}

// ======================= locks =======================
/** One order-placing run per account mode at a time (viko_locks table), so a double tap on Start or Start overlapping the 5-minute refill can't both place. */
async function lock(db: DB, k: string, waitMs = 0, ttlMs = 300000): Promise<boolean> {
  const giveUp = Date.now() + waitMs;
  for (;;) {
    await db.from("viko_locks").delete().eq("k", k).lt("until", new Date().toISOString());
    const { error } = await db.from("viko_locks").insert({ k, until: new Date(Date.now() + ttlMs).toISOString() });
    if (!error) return true;
    if (Date.now() >= giveUp) return false;
    await new Promise((r) => setTimeout(r, 2000));
  }
}
const unlock = (db: DB, k: string) => db.from("viko_locks").delete().eq("k", k).then(() => {}, () => {});
/** Midnight today in the user's time zone, as epoch ms. */
function dayStart(tz: string, now = Date.now()) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const g = (t: string) => Number(parts.find((x) => x.type === t)!.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  const offset = asUtc - Math.floor(now / 1000) * 1000;
  return Date.UTC(g("year"), g("month") - 1, g("day")) - offset;
}
type Usage = { applies: boolean; money: number; trades: number; pnl: number; lossHit: boolean; lossLimit: number | null; account: number | null; moneyLeft: number; tradesLeft: number; since: number };
async function usage(db: DB, mode: string, L?: Limits): Promise<Usage> {
  L = L ?? await getLimits(db);
  const u = await usageRaw(db, mode, L);
  if (!u.applies) return { ...u, lossLimit: null, account: null };
  const account = L.lossPct != null ? await accountValue(mode as Mode) : null;
  const caps = [L.loss, account != null && L.lossPct != null ? r2(account * L.lossPct / 100) : null].filter((x): x is number => x != null && x > 0);
  const lossLimit = caps.length ? Math.min(...caps) : null;
  return { ...u, lossLimit, account, lossHit: lossLimit != null && u.pnl <= -lossLimit };
}
async function usageRaw(db: DB, mode: string, L?: Limits): Promise<Omit<Usage, "lossLimit" | "account">> {
  L = L ?? await getLimits(db);
  const since = dayStart(L.tz);
  const { data: today } = await db.from("viko_auto_positions").select("stake,status,pnl,last_pnl,opened_at,closed_at").eq("mode", mode).or(`opened_at.gte."${new Date(since).toISOString()}",closed_at.gte."${new Date(since).toISOString()}",status.eq.open`);
  const rows = today ?? [];
  const openedToday = rows.filter((r: any) => Date.parse(r.opened_at) >= since);
  const money = openedToday.reduce((a: number, r: any) => a + Number(r.stake ?? 0), 0);
  const pnl = rows.reduce((a: number, r: any) => a + (r.status === "open" ? Number(r.last_pnl ?? 0) : r.closed_at && Date.parse(r.closed_at) >= since ? Number(r.pnl ?? 0) : 0), 0);
  const applies = L.on && (L.applies === "all" || mode === "live");
  return { applies, money: r2(money), trades: openedToday.length, pnl: r2(pnl), lossHit: applies && L.loss != null && pnl <= -L.loss,
    moneyLeft: applies && L.money != null ? Math.max(0, r2(L.money - money)) : Infinity, tradesLeft: applies && L.trades != null ? Math.max(0, L.trades - openedToday.length) : Infinity, since };
}
/** Drop trades that would break today's limits. */
function withinLimits(trades: any[], u: Usage, L: Limits, skipped: string[]) {
  if (!u.applies) return trades;
  if (u.lossHit) { skipped.push(`Daily loss limit reached (${sgn(u.pnl)} today, limit −${u.lossLimit}${L.lossPct != null && u.account != null && u.lossLimit === r2(u.account * L.lossPct / 100) ? `, ${L.lossPct}% of the account` : ""}). No new trades until tomorrow.`); return []; }
  const out: any[] = [];
  let money = 0;
  for (const t of trades) {
    if (out.length >= u.tradesLeft) { skipped.push(`${t.label}: daily trade limit (${L.trades} a day) reached.`); continue; }
    if (money + t.money > u.moneyLeft + 1e-9) { skipped.push(`${t.label}: would pass your daily money limit (${u.money} of ${L.money} used today).`); continue; }
    money += t.money; out.push(t);
  }
  return out;
}

// ======================= placing =======================
async function place(db: DB, cfg: Cfg, plan_id: string, t: any, d: Deriv | null) {
  const long = t.dir === "long";
  const base = { plan_id, broker: t.broker, mode: cfg.mode, symbol: t.symbol, label: `${t.label}`, tf: t.tf, dir: t.dir, setup: t.setup, score: t.score, opinion: t.opinion, stake: t.money, leverage: t.leverage, stop: t.stop, initial_stop: t.stop, target1: t.target1, target2: t.target2, below_bar: !!t.below };
  if (t.broker === "binance") {
    const rules = t._rules, sym = rules.sym;
    await bn(cfg.mode, "POST", "/fapi/v1/marginType", { symbol: sym, marginType: "ISOLATED" }).catch((e) => { if (!(e instanceof BnError) || e.code !== -4046) throw e; });
    await bn(cfg.mode, "POST", "/fapi/v1/leverage", { symbol: sym, leverage: t.leverage });
    const mark = await bnMark(cfg.mode, sym);
    const qty = floorTo(t.money * t.leverage / mark, rules.step);
    if (Number(qty) < rules.minQty) throw new UserError(`${t.label}: the amount is below Binance's minimum size.`);
    const filled = await bn(cfg.mode, "POST", "/fapi/v1/order", { symbol: sym, side: long ? "BUY" : "SELL", type: "MARKET", quantity: qty, newOrderRespType: "RESULT" });
    const entry = Number(filled.avgPrice) || mark;
    try { await bnProtect(cfg.mode, sym, long, t.stop, null, rules.tick); }
    catch (e) { throw new UserError(`${t.label}: ${await noStopClose(db, cfg.mode, t.label, sym, "Binance", () => bnClose(cfg.mode, sym))} ${(e as Error).message}`); }
    const half = floorTo(Number(qty) / 2, rules.step), exit = long ? "SELL" : "BUY";
    if (SPLIT_AT_T1 && Number(half) >= rules.minQty) await bn(cfg.mode, "POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol: sym, side: exit, type: "TAKE_PROFIT_MARKET", triggerPrice: roundTo(t.target1, rules.tick), quantity: half, reduceOnly: true, workingType: "MARK_PRICE" }).catch(() => {});
    await bn(cfg.mode, "POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol: sym, side: exit, type: "TAKE_PROFIT_MARKET", triggerPrice: roundTo(t.target2, rules.tick), closePosition: true, workingType: "MARK_PRICE" })
      .catch(async (e) => { await event(db, plan_id, null, `${t.label}: Binance refused the target-2 order (${(e as Error).message}); Viko will place it again on the next check.`); });
    const data = await savePos(db, cfg.mode, t.label, { ...base, broker_symbol: sym, entry, qty: Number(qty), refs: { scale: 1, tick: rules.tick, step: rules.step, opened_ms: Date.now() }, last_price: entry, last_pnl: 0 });
    await event(db, plan_id, data!.id, `${long ? "Bought" : "Sold"} ${t.label} (${sym}) on Binance at ${fmt(entry)} with ${t.money} USDT at ${t.leverage}x. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} and ${fmt(t.target2)}.${t.below ? " Below your bar: filling an empty slot." : ""}`);
    await alert(db, "open", cfg.mode, `${acct(cfg.mode)}: ${long ? "bought" : "sold"} ${t.label}`, `Binance, ${t.money} USDT at ${t.leverage}x, entry ${fmt(entry)}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} / ${fmt(t.target2)}. Expected profit ${sgn(t.profit1 ?? 0)} to ${sgn(t.profit2 ?? 0)} USDT; at the stop ${sgn(-(t.loss ?? 0))}.`);
    return;
  }
  if (t.broker === "bybit") {
    const rules = t._rules, sym = rules.sym, exit = long ? "Sell" : "Buy";
    await by(cfg.mode, "POST", "/v5/position/set-leverage", { category: "linear", symbol: sym, buyLeverage: String(t.leverage), sellLeverage: String(t.leverage) }).catch((e) => { if (!(e instanceof ByError) || e.code !== 110043) throw e; });
    const mark = await byMark(sym);
    const qty = floorTo(t.money * t.leverage / mark, rules.step);
    if (Number(qty) < rules.minQty) throw new UserError(`${t.label}: the amount is below Bybit's minimum size.`);
    await by(cfg.mode, "POST", "/v5/order/create", { category: "linear", symbol: sym, side: long ? "Buy" : "Sell", orderType: "Market", qty, stopLoss: roundTo(t.stop, rules.tick), slTriggerBy: "MarkPrice", tpslMode: "Full", positionIdx: 0 });
    const pos = await byPos(cfg.mode, sym);
    if (!pos) throw new UserError(`${t.label}: Bybit didn't fill the order.`);
    const entry = Number(pos.avgPrice) || mark, size = Number(pos.size);
    if (!Number(pos.stopLoss)) {
      try { await byStop(cfg.mode, sym, t.stop, rules.tick); }
      catch (e) { throw new UserError(`${t.label}: ${await noStopClose(db, cfg.mode, t.label, sym, "Bybit", () => byClose(cfg.mode, sym))} ${(e as Error).message}`); }
    }
    const half = floorTo(size / 2, rules.step), rest = floorTo(size - Number(half), rules.step);
    const tp = (price: number, q: string) => by(cfg.mode, "POST", "/v5/order/create", { category: "linear", symbol: sym, side: exit, orderType: "Limit", price: roundTo(price, rules.tick), qty: q, reduceOnly: true, timeInForce: "GTC", positionIdx: 0 }).catch(() => {});
    if (SPLIT_AT_T1 && Number(half) >= rules.minQty && Number(rest) >= rules.minQty) { await tp(t.target1, half); await tp(t.target2, rest); } else await tp(t.target2, String(size));
    const data = await savePos(db, cfg.mode, t.label, { ...base, broker_symbol: sym, entry, qty: size, refs: { scale: 1, tick: rules.tick, step: rules.step, opened_ms: Date.now() }, last_price: entry, last_pnl: 0 });
    await event(db, plan_id, data!.id, `${long ? "Bought" : "Sold"} ${t.label} (${sym}) on Bybit at ${fmt(entry)} with ${t.money} USDT at ${t.leverage}x. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} and ${fmt(t.target2)}.`);
    await alert(db, "open", cfg.mode, `${acct(cfg.mode)}: ${long ? "bought" : "sold"} ${t.label}`, `Bybit, ${t.money} USDT at ${t.leverage}x, entry ${fmt(entry)}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} / ${fmt(t.target2)}. Expected profit ${sgn(t.profit1 ?? 0)} to ${sgn(t.profit2 ?? 0)} USDT; at the stop ${sgn(-(t.loss ?? 0))}.`);
    return;
  }
  if (t.broker === "mt5") {
    const sym = t.brokerSymbol, { vol, step, minV, digits } = t._mt;
    const half = Number(floorTo(vol / 2, step)), rest = Number(floorTo(vol - half, step));
    const legs = SPLIT_AT_T1 && half >= minV && rest >= minV ? [{ role: "t1", vol: half, tp: t.target1 }, { role: "t2", vol: rest, tp: t.target2 }] : [{ role: "t2", vol, tp: t.target2 }];
    const refs: any[] = [];
    for (const l of legs) {
      try {
        const res = await mtTrade(cfg.mode, { actionType: long ? "ORDER_TYPE_BUY" : "ORDER_TYPE_SELL", symbol: sym, volume: l.vol, stopLoss: roundDigits(t.stop, digits), takeProfit: roundDigits(l.tp, digits), comment: "Viko" });
        refs.push({ id: String(res.positionId ?? res.orderId), role: l.role, vol: l.vol });
      } catch (e) {
        for (const x of refs) await mtTrade(cfg.mode, { actionType: "POSITION_CLOSE_ID", positionId: x.id }).catch(() => {});
        throw new UserError(`${t.label}: ${(e as Error).message}`);
      }
    }
    const open = ((await mt(cfg.mode, "GET", "/positions").catch(() => [])) as any[]).find((x) => String(x.id) === refs[0].id);
    const entry = Number(open?.openPrice ?? t.entry);
    const data = await savePos(db, cfg.mode, t.label, { ...base, broker_symbol: sym, entry, qty: vol, refs: { positions: refs, digits, opened_ms: Date.now() }, last_price: entry, last_pnl: 0 });
    await event(db, plan_id, data!.id, `${long ? "Bought" : "Sold"} ${t.label} (${sym}) on MT5: ${vol} lots at ${fmt(entry)}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} and ${fmt(t.target2)}.`);
    await alert(db, "open", cfg.mode, `${acct(cfg.mode)}: ${long ? "bought" : "sold"} ${t.label}`, `MT5, ${vol} lots (about ${t.money} USD of margin at ${t.leverage}x), entry ${fmt(entry)}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} / ${fmt(t.target2)}. Expected profit ${sgn(t.profit1 ?? 0)} to ${sgn(t.profit2 ?? 0)} USD; at the stop ${sgn(-(t.loss ?? 0))}.`);
    return;
  }
  const { sym, stopPct, t1Pct, t2Pct } = t._z;
  const ctype = long ? "MULTUP" : "MULTDOWN";
  const parts = !SPLIT_AT_T1 ? [{ role: "t2", stake: t.money, tp: t2Pct }] : t.money >= 2 ? [{ role: "t1", stake: r2(t.money / 2), tp: t1Pct }, { role: "t2", stake: r2(t.money - r2(t.money / 2)), tp: t2Pct }] : [{ role: "t1", stake: t.money, tp: t1Pct }];
  const refs: any[] = [];
  for (const p of parts) {
    const sl = Math.min(r2(p.stake * t.leverage * stopPct), r2(p.stake * 0.95));
    const tp = Math.max(0.01, r2(p.stake * t.leverage * p.tp));
    try {
      const m = await d!.send({ buy: "1", price: p.stake, parameters: { amount: p.stake, basis: "stake", contract_type: ctype, currency: d!.account.currency ?? "USD", underlying_symbol: sym, multiplier: t.leverage, limit_order: { stop_loss: Math.max(0.01, sl), take_profit: tp } } });
      refs.push({ id: m.buy.contract_id, role: p.role, stake: p.stake });
    } catch (e) {
      for (const r of refs) await d!.send({ sell: r.id, price: 0 }).catch(() => {});
      throw new UserError(`${t.label}: ${(e as Error).message}`);
    }
  }
  const first = await d!.poc(refs[0].id).catch(() => null);
  const entry = Number(first?.entry_spot ?? first?.entry_tick ?? t.entry);
  const data = await savePos(db, cfg.mode, t.label, { ...base, broker_symbol: sym, entry, refs: { contracts: refs, account: d!.account.account_id }, last_price: entry, last_pnl: 0 });
  await event(db, plan_id, data!.id, `${long ? "Bought (Up)" : "Sold (Down)"} ${t.label} (${sym}) on Deriv with ${t.money} USD at x${t.leverage}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} and ${fmt(t.target2)}.${t.below ? " Below your bar: filling an empty slot." : ""}`);
  await alert(db, "open", cfg.mode, `${acct(cfg.mode)}: ${long ? "bought" : "sold"} ${t.label}`, `Deriv, ${t.money} USD at x${t.leverage}, entry ${fmt(entry)}. Stop ${fmt(t.stop)}, targets ${fmt(t.target1)} / ${fmt(t.target2)}. Expected profit ${sgn(t.profit1 ?? 0)} to ${sgn(t.profit2 ?? 0)} USD; at the stop ${sgn(-(t.loss ?? 0))}.`);
}

function planCfg(plan: any): Cfg {
  return { broker: plan.broker, mode: plan.mode, amount: plan.amount, count: plan.count, horizon: plan.horizon, strict: plan.strict, risk: plan.risk, alloc: plan.alloc ?? "equal", custom: plan.custom ?? null, fallback: plan.fallback ?? true };
}
/** Money free to trade with, in the broker's account currency. */
async function brokerBalance(b: Broker, mode: Mode, d: Deriv | null): Promise<number> {
  if (b === "binance") return Number((await bn(mode, "GET", "/fapi/v3/account")).availableBalance);
  if (b === "bybit") { const w = (await by(mode, "GET", "/v5/account/wallet-balance", { accountType: "UNIFIED" })).list?.[0]; return Number(w?.totalAvailableBalance ?? w?.coin?.find((c: any) => c.coin === "USDT")?.walletBalance ?? 0); }
  if (b === "mt5") return Number((await mt(mode, "GET", "/account-information")).freeMargin ?? 0);
  return Number((await d?.send({ balance: 1 }).catch(() => null))?.balance?.balance ?? d?.account.balance ?? Infinity);
}
const connectedTo = (b: Broker, mode: Mode) => (b === "binance" ? !!bnCreds(mode) : b === "bybit" ? !!byCreds(mode) : b === "mt5" ? !!mtCreds(mode) : Deriv.connected());
/** Brokers this plan may actually place on: the ones it allows that have keys. */
function usableBrokers(cfg: Cfg): Broker[] {
  const want: Broker[] = cfg.broker === "both" ? BROKERS : [cfg.broker];
  return want.filter((b) => connectedTo(b, cfg.mode));
}

async function fill(db: DB, plan: any, d: Deriv | null) {
  if (plan.horizon === "pick") return 0; // chosen trades are placed once, never refilled
  const cfg = planCfg(plan);
  const usable = usableBrokers(cfg);
  if (!usable.length) return 0;
  const eff: Cfg = { ...cfg, allowed: usable };
  const key = `place:${plan.mode}`;
  if (!(await lock(db, key))) return 0; // another run is placing right now; try again on the next check
  try {
    const { data: mine } = await db.from("viko_auto_positions").select("symbol").eq("plan_id", plan.id);
    const { data: openAll } = await db.from("viko_auto_positions").select("symbol").eq("status", "open").eq("mode", plan.mode);
    const slots = plan.count - (mine ?? []).length;
    if (slots <= 0) return 0;
    const exclude = new Set<string>([...(mine ?? []), ...(openAll ?? [])].map((x: any) => String(x.symbol)));
    const pv = await preview(db, eff, exclude, slots, d);
    let placed = 0;
    for (const t of pv.trades) {
      try { await place(db, eff, plan.id, t, d); placed++; } catch (e) { await event(db, plan.id, null, (e as Error).message); }
    }
    return placed;
  } finally { await unlock(db, key); }
}

// ======================= managing =======================
/** Where the trailing rule wants the stop now (null = leave it). Also returns the updated best price. */
function trailFor(p: any, price: number, t1Hit: boolean) {
  const peak = nextPeak(p.dir, p.peak ?? p.entry, price);
  const t = trailStop({ dir: p.dir, entry: Number(p.entry), initialStop: Number(p.initial_stop ?? p.stop), stop: Number(p.stop), target1: Number(p.target1), target2: Number(p.target2), peak, price, t1Hit });
  return { peak, t };
}
const closeReason = (p: any, exit: number) => {
  const long = p.dir === "long", lockedProfit = long ? p.stop > p.entry : p.stop < p.entry, atEntry = Math.abs(p.stop - p.entry) / p.entry < 1e-6;
  if (Math.abs(exit - p.stop) < Math.abs(exit - p.target2)) return lockedProfit ? "trailing stop (profit locked)" : atEntry ? "stop at entry" : p.stop !== p.initial_stop ? "trailing stop" : "stop";
  return "target 2";
};
/** Binance: replace just the stop order, keeping the take-profit orders. */
async function bnMoveStop(mode: Mode, sym: string, long: boolean, stop: number, tick: number) {
  const algos: any[] = await bn(mode, "GET", "/fapi/v1/openAlgoOrders", { symbol: sym }).catch(() => []);
  const old = algos.filter((o) => o.orderType === "STOP_MARKET");
  for (const o of old) await bn(mode, "DELETE", "/fapi/v1/algoOrder", { algoId: o.algoId }).catch(() => {});
  try { await bnProtect(mode, sym, long, stop, null, tick); }
  catch (e) { if (old[0]) await bnProtect(mode, sym, long, Number(old[0].triggerPrice), null, tick).catch(() => {}); throw e; }
}
async function manageBinance(db: DB, p: any, endNow: boolean, why = "time") {
  const mode = p.mode as Mode, sym = p.broker_symbol, sc = p.refs?.scale ?? 1, tick = p.refs?.tick ?? 0.0001, long = p.dir === "long";
  const since = p.refs?.opened_ms ?? Date.parse(p.opened_at);
  const pos = (await bn(mode, "GET", "/fapi/v3/positionRisk", { symbol: sym })).find((x: any) => Number(x.positionAmt) !== 0);
  if (!pos || endNow) {
    let exit = p.last_price;
    if (pos) exit = ((await bnClose(mode, sym)) ?? p.last_price * sc) / sc;
    else exit = ((await bnLastFill(mode, sym, since).catch(() => null)) ?? p.last_price * sc) / sc;
    await bn(mode, "DELETE", "/fapi/v1/algoOpenOrders", { symbol: sym }).catch(() => {});
    const pnl = await bnRealized(mode, sym, since).catch(() => p.last_pnl ?? 0);
    const reason = pos ? why : closeReason(p, exit);
    await db.from("viko_auto_positions").update({ status: "closed", closed_at: new Date().toISOString(), pnl: r2(pnl), close_reason: reason, last_price: exit, last_pnl: r2(pnl), updated_at: new Date().toISOString() }).eq("id", p.id);
    await event(db, p.plan_id, p.id, `${p.label} closed (${reason}). Result: ${pnl >= 0 ? "+" : ""}${r2(pnl)} USDT.`);
    await alert(db, "close", p.mode, `${acct(p.mode)}: ${p.label} closed ${sgn(pnl)} USDT`, `${pnl >= 0 ? "Profit" : "Loss"} of ${Math.abs(r2(pnl))} USDT on ${p.stake} USDT (${reason}). Binance, exit ${fmt(exit)}.`, r2(pnl));
    return;
  }
  const amt = Math.abs(Number(pos.positionAmt)), mark = Number(pos.markPrice) / sc;
  const realized = p.t1_hit ? await bnRealized(mode, sym, since).catch(() => 0) : 0;
  const patch: any = { last_price: mark, last_pnl: r2(Number(pos.unRealizedProfit) + realized), updated_at: new Date().toISOString() };
  const algos: any[] = await bn(mode, "GET", "/fapi/v1/openAlgoOrders", { symbol: sym }).catch(() => []);
  const hasStop = algos.some((o) => o.orderType === "STOP_MARKET");
  const t1Now = !p.t1_hit && (amt <= p.qty * 0.75 || t1ByPrice(p, mark));
  if (t1Now) { patch.t1_hit = true; await event(db, p.plan_id, p.id, `${p.label}: target 1 ${T1_MSG}.`); await alert(db, "t1", p.mode, `${acct(p.mode)}: ${p.label} hit target 1`, `${T1_ALERT}. Viko now trails the stop to lock in more as the price moves. Result so far ${sgn(patch.last_pnl)} USDT.`, patch.last_pnl); }
  const { peak, t } = trailFor(p, mark, p.t1_hit || t1Now);
  patch.peak = peak;
  if (t) {
    try { await bnMoveStop(mode, sym, long, t.stop * sc, tick); patch.stop = t.stop; await event(db, p.plan_id, p.id, `${p.label}: stop-loss moved to ${fmt(t.stop)}: ${t.why}.`); }
    catch (e) { await event(db, p.plan_id, p.id, `${p.label}: couldn't move the stop on Binance (${(e as Error).message}); it stays at ${fmt(p.stop)}.`); }
  } else if (!hasStop) {
    await bnProtect(mode, sym, long, p.stop * sc, null, tick);
    await event(db, p.plan_id, p.id, `${p.label}: the stop-loss was missing on Binance, so Viko put it back at ${fmt(p.stop)}.`);
  }
  // Nothing closes at target 1 (SPLIT_AT_T1 = false), so the target-2 take-profit must be on Binance the whole time,
  // from entry. If it's missing (refused at entry, cancelled by hand), put it back on this check.
  const hasT2 = algos.some((o) => o.orderType === "TAKE_PROFIT_MARKET");
  if (!hasT2 && (!SPLIT_AT_T1 || p.t1_hit) && Number(p.target2) > 0) {
    try {
      await bn(mode, "POST", "/fapi/v1/algoOrder", { algoType: "CONDITIONAL", symbol: sym, side: long ? "SELL" : "BUY", type: "TAKE_PROFIT_MARKET", triggerPrice: roundTo(p.target2 * sc, tick), closePosition: true, workingType: "MARK_PRICE" });
      await event(db, p.plan_id, p.id, `${p.label}: the target-2 take-profit was missing on Binance, so Viko put it back at ${fmt(p.target2)}.`);
    } catch (e) { await event(db, p.plan_id, p.id, `${p.label}: couldn't place the target-2 take-profit on Binance (${(e as Error).message}); will retry.`); }
  }
  await db.from("viko_auto_positions").update(patch).eq("id", p.id);
}

async function manageDeriv(db: DB, p: any, d: Deriv, endNow: boolean, why = "time") {
  const cons: any[] = p.refs?.contracts ?? [];
  const long = p.dir === "long";
  const read = async () => {
    let total = 0, allSold = true, spot = p.last_price;
    const states: any[] = [];
    for (const c of cons) {
      const st = await d.poc(c.id).catch(() => null);
      states.push({ c, s: st });
      if (st) { total += Number(st.profit ?? 0); spot = Number(st.current_spot ?? spot); if (!st.is_sold) allSold = false; }
    }
    return { total, allSold, spot, states };
  };
  let { total, allSold, spot, states } = await read();
  // Deriv stops are money amounts and can't lock in profit, so once Viko's stop is past the entry it closes the contracts itself.
  const lockedProfit = long ? p.stop > p.entry : p.stop < p.entry;
  const crossed = lockedProfit && (long ? spot <= p.stop : spot >= p.stop);
  if ((endNow || crossed) && !allSold) {
    for (const x of states) if (x.s && !x.s.is_sold) await d.send({ sell: x.c.id, price: 0 }).catch(() => {});
    ({ total, allSold, spot, states } = await read());
    if (crossed && !endNow) { endNow = true; why = "trailing stop (profit locked)"; }
  }
  const patch: any = { last_price: spot, last_pnl: r2(total), updated_at: new Date().toISOString() };
  const t1 = states.find((x) => x.c.role === "t1");
  const t1Now = !p.t1_hit && ((!!t1?.s?.is_sold && Number(t1.s.profit) > 0) || (!allSold && t1ByPrice(p, spot)));
  if (t1Now) {
    patch.t1_hit = true;
    await event(db, p.plan_id, p.id, `${p.label}: target 1 ${T1_MSG}.`);
    await alert(db, "t1", p.mode, `${acct(p.mode)}: ${p.label} hit target 1`, `${T1_ALERT} (Deriv). Viko now trails the stop to lock in more. Result so far ${sgn(total)} USD.`, r2(total));
  }
  if (!allSold) {
    const { peak, t } = trailFor(p, spot, p.t1_hit || t1Now);
    patch.peak = peak;
    if (t) {
      // Broker-side: the loss amount that matches the new stop (or the smallest Deriv allows once the stop is in profit).
      const lossFrac = t.locksProfit ? 0 : Math.abs(p.entry - t.stop) / p.entry;
      let moved = 0;
      for (const x of states) {
        if (!x.s || x.s.is_sold) continue;
        const mult = Number(x.s.multiplier ?? p.leverage ?? 1), stake = Number(x.c.stake ?? x.s.buy_price ?? 0);
        const amount = Math.max(0.1, r2(stake * mult * lossFrac), r2(stake * 0.02));
        if (await d.send({ contract_update: 1, contract_id: x.c.id, limit_order: { stop_loss: Math.min(amount, r2(stake * 0.95)) } }).then(() => true, () => false)) moved++;
      }
      patch.stop = t.stop;
      await event(db, p.plan_id, p.id, `${p.label}: stop-loss moved to ${fmt(t.stop)}: ${t.why}.${t.locksProfit ? " Viko will close it if the price falls back to that level." : ""}${moved ? "" : " (Deriv didn't accept the change; Viko watches it instead.)"}`);
    }
  }
  if (allSold) {
    const t2 = states.find((x) => x.c.role === "t2");
    const exit = Number(t2?.s?.exit_tick ?? t2?.s?.sell_spot ?? spot);
    const reason = endNow ? why : closeReason(p, exit);
    Object.assign(patch, { status: "closed", closed_at: new Date().toISOString(), pnl: r2(total), close_reason: reason });
    await event(db, p.plan_id, p.id, `${p.label} closed (${reason}). Result: ${total >= 0 ? "+" : ""}${r2(total)} USD.`);
    await alert(db, "close", p.mode, `${acct(p.mode)}: ${p.label} closed ${sgn(total)} USD`, `${total >= 0 ? "Profit" : "Loss"} of ${Math.abs(r2(total))} USD on ${p.stake} USD (${reason}). Deriv, last price ${fmt(spot)}.`, r2(total));
  }
  await db.from("viko_auto_positions").update(patch).eq("id", p.id);
}

async function manageBybit(db: DB, p: any, endNow: boolean, why = "time") {
  const mode = p.mode as Mode, sym = p.broker_symbol, tick = p.refs?.tick ?? 0.0001, long = p.dir === "long";
  const since = p.refs?.opened_ms ?? Date.parse(p.opened_at);
  const pos = await byPos(mode, sym);
  if (!pos || endNow) {
    let exit = p.last_price;
    if (pos) exit = (await byClose(mode, sym)) ?? p.last_price;
    else exit = (await byLastExit(mode, sym, since).catch(() => null)) ?? p.last_price;
    await by(mode, "POST", "/v5/order/cancel-all", { category: "linear", symbol: sym }).catch(() => {});
    const pnl = await byRealized(mode, sym, since).catch(() => p.last_pnl ?? 0);
    const reason = pos ? why : closeReason(p, exit);
    await db.from("viko_auto_positions").update({ status: "closed", closed_at: new Date().toISOString(), pnl: r2(pnl), close_reason: reason, last_price: exit, last_pnl: r2(pnl), updated_at: new Date().toISOString() }).eq("id", p.id);
    await event(db, p.plan_id, p.id, `${p.label} closed (${reason}). Result: ${sgn(pnl)} USDT.`);
    await alert(db, "close", p.mode, `${acct(p.mode)}: ${p.label} closed ${sgn(pnl)} USDT`, `${pnl >= 0 ? "Profit" : "Loss"} of ${Math.abs(r2(pnl))} USDT on ${p.stake} USDT (${reason}). Bybit, exit ${fmt(exit)}.`, r2(pnl));
    return;
  }
  const size = Number(pos.size), mark = Number(pos.markPrice);
  const realized = p.t1_hit ? await byRealized(mode, sym, since).catch(() => 0) : 0;
  const patch: any = { last_price: mark, last_pnl: r2(Number(pos.unrealisedPnl) + realized), updated_at: new Date().toISOString() };
  const t1Now = !p.t1_hit && (size <= p.qty * 0.75 || t1ByPrice(p, mark));
  if (t1Now) { patch.t1_hit = true; await event(db, p.plan_id, p.id, `${p.label}: target 1 ${T1_MSG}.`); await alert(db, "t1", p.mode, `${acct(p.mode)}: ${p.label} hit target 1`, `${T1_ALERT} (Bybit). Viko now trails the stop to lock in more. Result so far ${sgn(patch.last_pnl)} USDT.`, patch.last_pnl); }
  const { peak, t } = trailFor(p, mark, p.t1_hit || t1Now);
  patch.peak = peak;
  if (t || !Number(pos.stopLoss)) {
    const st = t ? t.stop : p.stop;
    try { await byStop(mode, sym, st, tick); patch.stop = st; await event(db, p.plan_id, p.id, t ? `${p.label}: stop-loss moved to ${fmt(st)}: ${t.why}.` : `${p.label}: the stop-loss was missing on Bybit, so Viko put it back at ${fmt(st)}.`); }
    catch (e) { await event(db, p.plan_id, p.id, `${p.label}: couldn't move the stop on Bybit (${(e as Error).message}).`); }
  }
  await db.from("viko_auto_positions").update(patch).eq("id", p.id);
}

async function manageMt5(db: DB, p: any, endNow: boolean, why = "time") {
  const mode = p.mode as Mode, legs: any[] = p.refs?.positions ?? [], digits = p.refs?.digits ?? 5, long = p.dir === "long";
  const done: Record<string, number> = { ...(p.refs?.done ?? {}) };
  const exits: Record<string, number> = { ...(p.refs?.exits ?? {}) };
  const open = ((await mt(mode, "GET", "/positions")) as any[]).filter((x) => legs.some((l) => l.id === String(x.id)));
  if (endNow) for (const x of open) await mtTrade(mode, { actionType: "POSITION_CLOSE_ID", positionId: String(x.id) }).catch(() => {});
  const stillOpen = endNow ? [] : open;
  for (const l of legs) {
    if (stillOpen.some((x) => String(x.id) === l.id) || l.id in done) continue;
    const deals = (await mt(mode, "GET", `/history-deals/position/${encodeURIComponent(l.id)}`).catch(() => [])) as any[];
    done[l.id] = deals.reduce((a, d) => a + Number(d.profit ?? 0) + Number(d.commission ?? 0) + Number(d.swap ?? 0), 0);
    const out = deals.filter((d) => /OUT/.test(String(d.entryType ?? ""))).pop();
    if (out) exits[l.id] = Number(out.price);
  }
  const openPnl = stillOpen.reduce((a, x) => a + Number(x.profit ?? 0) + Number(x.swap ?? 0) + Number(x.commission ?? 0), 0);
  const realized = Object.values(done).reduce((a, x) => a + x, 0);
  const spot = Number(stillOpen[0]?.currentPrice ?? p.last_price);
  const patch: any = { last_price: spot, last_pnl: r2(openPnl + realized), refs: { ...p.refs, done, exits }, updated_at: new Date().toISOString() };
  const t1 = legs.find((l) => l.role === "t1"), t2open = stillOpen.find((x) => legs.some((l) => l.role === "t2" && l.id === String(x.id)));
  const t1Now = !p.t1_hit && ((!!t1 && t1.id in done && done[t1.id] > 0 && !!t2open) || (stillOpen.length > 0 && t1ByPrice(p, spot)));
  if (t1Now) {
    patch.t1_hit = true;
    await event(db, p.plan_id, p.id, `${p.label}: target 1 ${T1_MSG}.`);
    await alert(db, "t1", p.mode, `${acct(p.mode)}: ${p.label} hit target 1`, `${T1_ALERT} (MT5). Viko now trails the stop to lock in more. Result so far ${sgn(patch.last_pnl)}.`, patch.last_pnl);
  }
  if (stillOpen.length) {
    const { peak, t } = trailFor(p, spot, p.t1_hit || t1Now);
    patch.peak = peak;
    if (t) {
      let moved = 0;
      for (const x of stillOpen) await mtTrade(mode, { actionType: "POSITION_MODIFY", positionId: String(x.id), stopLoss: roundDigits(t.stop, digits), takeProfit: Number(x.takeProfit) || undefined }).then(() => { moved++; }, () => {});
      if (moved) { patch.stop = t.stop; await event(db, p.plan_id, p.id, `${p.label}: stop-loss moved to ${fmt(t.stop)}: ${t.why}.`); }
    }
  }
  for (const x of stillOpen) if (!Number(x.stopLoss)) {
    await mtTrade(mode, { actionType: "POSITION_MODIFY", positionId: String(x.id), stopLoss: roundDigits(patch.stop ?? p.stop, digits), takeProfit: Number(x.takeProfit) || undefined }).catch(() => {});
    await event(db, p.plan_id, p.id, `${p.label}: the stop-loss was missing on MT5, so Viko put it back.`);
  }
  if (!stillOpen.length) {
    const total = realized;
    const lastLeg = legs.find((l) => l.role === "t2") ?? legs[legs.length - 1];
    const exit = exits[lastLeg?.id] ?? spot;
    const reason = endNow ? why : closeReason({ ...p, stop: patch.stop ?? p.stop }, exit);
    Object.assign(patch, { status: "closed", closed_at: new Date().toISOString(), pnl: r2(total), last_pnl: r2(total), close_reason: reason });
    await event(db, p.plan_id, p.id, `${p.label} closed (${reason}). Result: ${sgn(total)}.`);
    await alert(db, "close", p.mode, `${acct(p.mode)}: ${p.label} closed ${sgn(total)}`, `${total >= 0 ? "Profit" : "Loss"} of ${Math.abs(r2(total))} on about ${p.stake} USD (${reason}). MT5 ${p.broker_symbol}.`, r2(total));
  }
  await db.from("viko_auto_positions").update(patch).eq("id", p.id);
}

async function manageAll(db: DB, opts: { fillPlans: boolean; onlyPlan?: string; endPlan?: string; endPosition?: string }) {
  let q = db.from("viko_auto_plans").select("*").eq("status", "active");
  if (opts.onlyPlan) q = q.eq("id", opts.onlyPlan);
  const { data: plans } = await q;
  const sessions = new Map<string, Deriv>();
  const deriv = async (mode: Mode) => { if (!sessions.has(mode)) sessions.set(mode, await Deriv.open(mode)); return sessions.get(mode)!; };
  const errors: string[] = [];
  // Daily loss limit: alert once a day, and optionally close everything in that account.
  const L = await getLimits(db);
  const closeAll: Record<string, boolean> = {};
  if (L.on && L.loss != null) for (const mode of ["demo", "live"]) {
    const u = await usage(db, mode, L);
    if (!u.lossHit) continue;
    closeAll[mode] = L.closeOnLoss;
    const key = `limit_hit:${mode}`;
    const { data: seen } = await db.from("viko_settings").select("v").eq("k", key).maybeSingle();
    if (Number(seen?.v?.since) !== u.since) {
      await db.from("viko_settings").upsert({ k: key, v: { since: u.since }, updated_at: new Date().toISOString() });
      await alert(db, "limit", mode, `${acct(mode)}: daily loss limit reached`, `Today's result is ${sgn(u.pnl)} (limit −${L.loss}). Viko won't open new trades until tomorrow${L.closeOnLoss ? " and is closing the open ones now" : ""}.`, u.pnl);
      await event(db, null, null, `Daily loss limit reached on ${acct(mode).toLowerCase()} (${sgn(u.pnl)} today). No new trades until tomorrow${L.closeOnLoss ? "; open trades are being closed" : ""}.`);
    }
  }
  try {
    for (const plan of plans ?? []) {
      const ending = Date.now() >= Date.parse(plan.ends_at) || opts.endPlan === plan.id;
      const { data: pos } = await db.from("viko_auto_positions").select("*").eq("plan_id", plan.id).eq("status", "open");
      for (const p of pos ?? []) {
        const end = ending || opts.endPosition === p.id || !!closeAll[p.mode];
        const why = opts.endPlan === plan.id || opts.endPosition === p.id ? "collected by you" : closeAll[p.mode] && !ending ? "daily loss limit" : "time window ended";
        try {
          if (p.broker === "binance") await manageBinance(db, p, end, why);
          else if (p.broker === "bybit") await manageBybit(db, p, end, why);
          else if (p.broker === "mt5") await manageMt5(db, p, end, why);
          else await manageDeriv(db, p, await deriv(p.mode), end, why);
        }
        catch (e) { errors.push(`${p.label}: ${(e as Error).message}`); }
      }
      if (ending) {
        // Only finish the plan once every position really closed; a finished plan is never managed again.
        const { count: stillOpen } = await db.from("viko_auto_positions").select("id", { count: "exact", head: true }).eq("plan_id", plan.id).eq("status", "open");
        if (stillOpen) {
          errors.push(`${stillOpen} trade${stillOpen > 1 ? "s" : ""} in this plan couldn't be closed yet. Viko keeps managing ${stillOpen > 1 ? "them" : "it"} and will try again on the next check.`);
          continue;
        }
        await db.from("viko_auto_plans").update({ status: opts.endPlan === plan.id ? "stopped" : "done", closed_at: new Date().toISOString() }).eq("id", plan.id);
        await event(db, plan.id, null, opts.endPlan === plan.id ? "You collected this plan. All its trades are closed." : plan.horizon === "pick" ? "Viko's time estimate for these trades has passed. Anything still open is now closed." : `The ${HORIZONS[plan.horizon]?.name ?? ""} window has ended. All trades are closed.`);
        continue;
      }
      if (opts.fillPlans && Date.now() < Date.parse(plan.enter_until)) {
        try { await fill(db, plan, (plan.broker === "deriv" || plan.broker === "both") && Deriv.connected() ? await deriv(plan.mode) : null); } catch (e) { errors.push((e as Error).message); }
      }
      const { count: openLeft } = await db.from("viko_auto_positions").select("id", { count: "exact", head: true }).eq("plan_id", plan.id).eq("status", "open");
      const { count: total } = await db.from("viko_auto_positions").select("id", { count: "exact", head: true }).eq("plan_id", plan.id);
      if ((openLeft ?? 0) === 0 && ((total ?? 0) >= plan.count || Date.now() >= Date.parse(plan.enter_until)) && (total ?? 0) > 0) {
        await db.from("viko_auto_plans").update({ status: "done", closed_at: new Date().toISOString() }).eq("id", plan.id);
        await event(db, plan.id, null, "Every trade in this plan has finished.");
      }
    }
  } finally { for (const s of sessions.values()) s.close(); }
  return errors;
}

// ======================= HTTP =======================
async function keyOk(req: Request, db: DB, k: string) {
  const given = req.headers.get("x-viko-key");
  if (!given) return false;
  const h = await sha(given);
  const { data } = await db.from("viko_config").select("v").eq("k", k);
  return (data ?? []).some((r: any) => r.v === h);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const url = new URL(req.url);
  const rt = url.pathname.split("/").filter(Boolean).pop();
  // Daily usage guard (migration 20261205_usage_guard.sql): one cheap RPC per request; fails open if the guard is unavailable.
  // Safety routes are counted but never blocked: manage (stops, trailing, closes), close, close-check, deriv-close, limits, state?refresh (runs manage).
  {
    const over = await db.rpc("viko_usage_hit", { p_fn: "viko-auto" }).then(({ data, error }: any) => !error && data === false, () => false);
    const safety = ["manage", "close", "close-check", "deriv-close", "limits"].includes(rt ?? "") || (rt === "state" && !!url.searchParams.get("refresh"));
    if (over && !safety) return json({ error: "Daily usage limit reached; paused until tomorrow (UTC)." }, 429);
  }
  try {
    if (rt === "markets") {
      const { data } = await db.from("viko_picks").select("symbol,market").eq("tf", "1d");
      const ids: string[] = [...new Set<string>((data ?? []).map((r: any) => String(r.symbol)))];
      const out: any = { total: ids.length };
      for (const mode of ["demo", "live"] as Mode[]) { const syms = await bnSymbols(mode).catch(() => new Map()); out[`binance_${mode}`] = ids.filter((id) => bnSymbolFor(id, syms)).length; }
      const d = await Deriv.publicSession().catch(() => null);
      if (d) { const act = await derivActive(d).catch(() => null); d.close(); if (act) { out.deriv = ids.filter((id) => dvSymbolFor(id, act)).length; out.deriv_symbols = act.all.size; out.deriv_list = [...act.all.keys()].slice(0, 200); } }
      const bys = await bySymbols().catch(() => null);
      if (bys) out.bybit = ids.filter((id) => bySymbolFor(id, bys)).length;
      for (const mode of ["demo", "live"] as Mode[]) if (mtCreds(mode)) { const l = await mtSymbols(mode).catch(() => null); if (l) out[`mt5_${mode}`] = ids.filter((id) => mtSymbolFor(id, l)).length; }
      return json(out);
    }
    if (rt === "manage") {
      if (!(await keyOk(req, db, "cron_key"))) return json({ error: "unauthorised" }, 401);
      return json({ ok: true, errors: await manageAll(db, { fillPlans: true }) });
    }
    // A waiting order whose entry has come (sent by viko-paper with the cron key): same path as "start".
    const fromWaiting = rt === "start-pending" && (await keyOk(req, db, "cron_key") || await keyOk(req, db, "journal_key"));
    // The financing refresh (read-only: reads broker swap specs, stores them) may also come from the cron job (migration 20261205_financing_cron.sql).
    const fromCronFinancing = rt === "financing" && !fromWaiting && (await keyOk(req, db, "cron_key"));
    if (!fromWaiting && !fromCronFinancing && !(await keyOk(req, db, "journal_key"))) return json({ error: "Your app key is missing or wrong. Add it in Settings." }, 401);

    if (rt === "state") {
      if (url.searchParams.get("refresh")) await manageAll(db, { fillPlans: false }).catch(() => []);
      const { data: plans } = await db.from("viko_auto_plans").select("*").order("created_at", { ascending: false }).limit(20);
      const ids = (plans ?? []).map((p: any) => p.id);
      const { data: positions } = ids.length ? await db.from("viko_auto_positions").select("*").in("plan_id", ids).order("opened_at", { ascending: false }) : { data: [] };
      const { data: events } = await db.from("viko_auto_events").select("*").order("at", { ascending: false }).limit(60);
      return json({ plans, positions, events, now: Date.now() });
    }
    if (rt === "history-delete") {
      // Deletes finished trades only (never open ones) and their activity lines.
      const b = await req.json().catch(() => ({}));
      const ids: string[] = Array.isArray(b.ids) ? b.ids.map(String).slice(0, 500) : [];
      if (!b.all && !ids.length) return json({ error: "Choose which trades to delete." }, 400);
      let sel = db.from("viko_auto_positions").select("id").eq("status", "closed");
      if (!b.all) sel = sel.in("id", ids);
      const { data: rows } = await sel;
      const del = (rows ?? []).map((r: any) => r.id);
      if (del.length) { await db.from("viko_auto_events").delete().in("position_id", del); await db.from("viko_auto_positions").delete().in("id", del); }
      return json({ ok: true, deleted: del.length });
    }
    if (rt === "limits") {
      if (req.method === "POST") {
        const L = readLimits(await req.json().catch(() => ({})));
        await db.from("viko_settings").upsert({ k: "limits", v: L, updated_at: new Date().toISOString() });
      }
      const L = await getLimits(db);
      return json({ limits: L, maxOpen: MAX_OPEN, today: { demo: await usage(db, "demo", L), live: await usage(db, "live", L) } });
    }
    if (rt === "history") {
      const { data } = await db.from("viko_auto_positions").select("id,plan_id,broker,mode,symbol,label,tf,dir,stake,leverage,entry,pnl,close_reason,opened_at,closed_at,score,below_bar").eq("status", "closed").order("closed_at", { ascending: false }).limit(2000);
      return json({ rows: data });
    }
    if (rt === "connect") {
      const q = url.searchParams.get("broker") ?? "binance";
      const broker = (["binance", "deriv", "bybit", "mt5"].includes(q) ? q : "binance") as Broker;
      const mode: Mode = url.searchParams.get("mode") === "live" ? "live" : "demo";
      if (broker === "bybit") return json({ ok: true, broker, mode, balance: r2(await brokerBalance("bybit", mode, null)), currency: "USDT" });
      if (broker === "mt5") {
        const a = await mt(mode, "GET", "/account-information");
        const n = (await mtSymbols(mode)).length;
        return json({ ok: true, broker, mode, balance: r2(Number(a.freeMargin ?? a.balance ?? 0)), currency: a.currency ?? "USD", account: `${a.broker ?? ""} ${a.server ?? ""} · ${a.leverage ? `1:${a.leverage}` : ""} · ${n} symbols`.trim() });
      }
      if (broker === "binance") {
        const acc = await bn(mode, "GET", "/fapi/v3/account");
        return json({ ok: true, broker, mode, balance: Number(acc.availableBalance), currency: "USDT" });
      }
      const d = await Deriv.open(mode);
      d.close();
      return json({ ok: true, broker, mode, balance: Number(d.account.balance ?? 0), currency: d.account.currency ?? "USD", account: d.account.account_id });
    }
    if (rt === "deriv-status") {
      const mode: Mode = url.searchParams.get("mode") === "live" ? "live" : "demo";
      const out: any = { mode, connected: false, keysSet: Deriv.connected() };
      if (!out.keysSet) return json(out);
      const d = await Deriv.open(mode);
      try {
        out.connected = true; out.account = d.account.account_id; out.currency = d.account.currency ?? "USD";
        out.balance = Number((await d.send({ balance: 1 }).catch(() => null))?.balance?.balance ?? d.account.balance ?? 0);
        const pf = await d.send({ portfolio: 1 }).catch(() => ({ portfolio: { contracts: [] } }));
        const list: any[] = (pf.portfolio?.contracts ?? []).filter((c: any) => /^MULT/.test(c.contract_type ?? ""));
        out.contracts = [];
        for (const c of list.slice(0, 25)) {
          const s = await d.poc(c.contract_id).catch(() => null);
          out.contracts.push({ id: c.contract_id, symbol: c.underlying_symbol ?? c.symbol, type: c.contract_type, stake: Number(c.buy_price), profit: Number(s?.profit ?? 0), spot: Number(s?.current_spot ?? 0), entry: Number(s?.entry_spot ?? 0), multiplier: Number(s?.multiplier ?? 0) });
        }
      } finally { d.close(); }
      return json(out);
    }
    if (req.method !== "POST") return json({ error: "use POST" }, 405);
    const b = await req.json().catch(() => ({}));

    if (rt === "deriv-close") {
      const d = await Deriv.open(b.mode === "live" ? "live" : "demo");
      try { const m = await d.send({ sell: Number(b.contract_id), price: 0 }); return json({ ok: true, sold_for: m.sell?.sold_for }); } finally { d.close(); }
    }
    if (rt === "preview" || rt === "start" || rt === "start-pending") {
      const cfg = readCfg(b);
      const needDeriv = allow(cfg, "deriv");
      let d: Deriv | null = null;
      if (needDeriv) d = Deriv.connected() ? await Deriv.open(cfg.mode).catch(async (e) => { if (rt !== "preview") throw e; return await Deriv.publicSession().catch(() => null); }) : rt === "preview" ? await Deriv.publicSession().catch(() => null) : null;
      const lockKey = `place:${cfg.mode}`;
      // A double tap on Start fails fast; a waiting order that came due waits for the 5-minute refill to finish.
      if (rt !== "preview" && !(await lock(db, lockKey, rt === "start-pending" ? 40000 : 0))) { d?.close(); throw new UserError("Viko is already placing trades on this account (a second tap, or the 5-minute check). Nothing new was placed; look at your trades in a minute and try again if needed."); }
      try {
        const { data: openAll } = await db.from("viko_auto_positions").select("symbol").eq("status", "open").eq("mode", cfg.mode);
        const exclude = new Set<string>((openAll ?? []).map((x: any) => String(x.symbol)));
        if (rt === "preview") {
          const pv = await preview(db, cfg, exclude, cfg.count, d);
          return json({ ...pv, connected: { binance: !!bnCreds(cfg.mode), deriv: Deriv.connected(), bybit: !!byCreds(cfg.mode), mt5: !!mtCreds(cfg.mode) }, trades: pv.trades.map(({ _z, _rules, ...t }: any) => t) });
        }
        // start: only brokers with keys, check balances, create the plan, place what qualifies now.
        const usable = usableBrokers(cfg);
        if (!usable.length) throw new UserError(`${brokerName(cfg.broker)} is not connected for ${cfg.mode} yet. Open Brokers and follow the steps.`);
        const eff: Cfg = { ...cfg, allowed: usable };
        const pv = await preview(db, eff, exclude, cfg.count, d);
        const need: Record<string, number> = {};
        for (const t of pv.trades) need[t.broker] = (need[t.broker] ?? 0) + t.money;
        for (const [br, amt] of Object.entries(need)) {
          const bal = await brokerBalance(br as Broker, cfg.mode, d);
          if (bal < amt) throw new UserError(`Your ${brokerName(br)} ${cfg.mode} balance is ${r2(bal)}, but these trades need ${r2(amt)}. Lower the amount or top up.`);
        }
        if (cfg.picks && !pv.trades.length) throw new UserError(pv.skipped[0] ?? "None of these setups can be placed right now.");
        const hzH = cfg.picks ? pickHours(cfg.picks) : HORIZONS[cfg.horizon].h;
        const now = Date.now();
        const { data: plan } = await db.from("viko_auto_plans").insert({ broker: cfg.broker, mode: cfg.mode, amount: cfg.amount, count: cfg.count, horizon: cfg.horizon, strict: cfg.strict, risk: cfg.risk, alloc: cfg.alloc, custom: cfg.custom, fallback: cfg.fallback, total: totalOf(cfg), ends_at: new Date(now + hzH * 3600000).toISOString(), enter_until: new Date(cfg.picks ? now : now + hzH * 3600000 / 2).toISOString() }).select().single();
        if (cfg.picks) await event(db, plan!.id, null, `You chose ${pv.trades.length} trade${pv.trades.length > 1 ? "s" : ""} on ${usable.map(brokerName).join(" + ")} (${cfg.mode}), ${r2(totalOf(cfg))} in total. Viko manages the stop-loss and profits and closes anything still open by ${new Date(now + hzH * 3600000).toUTCString().slice(0, 16)}.`);
        else await event(db, plan!.id, null, `Plan started on ${usable.map(brokerName).join(" + ")} (${cfg.mode}): up to ${cfg.count} trade${cfg.count > 1 ? "s" : ""}, ${r2(totalOf(cfg))} in total, ${HORIZONS[cfg.horizon]?.name ?? ""}, ${cfg.strict}%+${cfg.fallback ? " (empty slots may use the best setups below the bar)" : " only"}.`);
        let placed = 0;
        for (const t of pv.trades) { try { await place(db, eff, plan!.id, t, d); placed++; } catch (e) { await event(db, plan!.id, null, (e as Error).message); } }
        if (placed < cfg.count && !cfg.picks) await event(db, plan!.id, null, `${placed ? `${placed} placed now.` : "Nothing qualifies right now."} Viko keeps checking every 5 minutes and fills the rest until ${new Date(Date.parse(plan!.enter_until)).toUTCString().slice(0, 22)} UTC.`);
        return json({ ok: true, plan_id: plan!.id, placed, skipped: pv.skipped });
      } finally { d?.close(); if (rt !== "preview") await unlock(db, lockKey); }
    }
    if (rt === "financing") {
      // Your MT5 broker's real overnight financing per market (swapMode/swapLong from its symbol specifications), converted to an
      // annual cost, and the markets it pushes out of the tested edge. POST {} = stored result; POST {refresh:true} = read the next batch.
      const { data: row } = await db.from("viko_settings").select("v").eq("k", "financing").maybeSingle();
      const stored: any = row?.v ?? { rates: {}, excluded: {}, at: null, mode: null };
      if (!b.refresh) return json(stored);
      const mode: Mode = mtCreds("live") ? "live" : "demo";
      if (!mtCreds(mode)) throw new UserError("Connect an MT5 broker first (Brokers page): financing rates are read from your own broker account.");
      const list = await mtSymbols(mode);
      const acc = await mt(mode, "GET", "/account-information").catch(() => ({} as any));
      const picks = await allPickRows(db, new Date(Date.now() - 7 * 86400000).toISOString(), "symbol");
      const universe = [...new Set<string>((picks ?? []).map((p: any) => String(p.symbol)))].filter((s) => s.startsWith("yahoo:") && !s.endsWith("=X")).sort();
      const rates: Record<string, any> = stored.mode === mode ? { ...stored.rates } : {};
      const todo = universe.filter((s) => !rates[s] || Date.now() - Date.parse(rates[s].at ?? 0) > 86400000).slice(0, 25); // a batch per call keeps within the time limit
      for (const s of todo) {
        const m = mtSymbolFor(s, list);
        if (!m) { rates[s] = { annual: null, note: "not offered by your MT5 broker", at: new Date().toISOString() }; continue; }
        try {
          const [spec, price] = await Promise.all([mtSpec(mode, m.sym), mtPrice(mode, m.sym)]);
          const annual = annualLongCost(spec, price, acc.currency ?? "USD");
          rates[s] = { annual, brokerSymbol: m.sym, swapMode: spec.swapMode ?? null, swapLong: spec.swapLong ?? null, note: annual == null ? "swap units couldn't be converted; treated as unknown" : null, at: new Date().toISOString() };
        } catch (e) { rates[s] = { annual: null, brokerSymbol: m.sym, note: `couldn't read: ${(e as Error).message}`.slice(0, 160), at: new Date().toISOString() }; }
      }
      const annuals = Object.fromEntries(Object.entries(rates).map(([k, v]: [string, any]) => [k, v.annual]));
      const excluded = financingExclusions(annuals, (s) => (s.endsWith("=F") ? "commod" : "stock/index"));
      const v = { mode, at: new Date().toISOString(), rates, excluded, remaining: universe.filter((s) => !rates[s]).length };
      await db.from("viko_settings").upsert({ k: "financing", v, updated_at: new Date().toISOString() });
      return json(v);
    }
    if (rt === "close-check") {
      // Closing on Binance/Bybit closes the whole position in that market. Find markets where the broker holds more than Viko opened
      // (your own manual trade), so the app can ask a second time and name the market before closing.
      const q = db.from("viko_auto_positions").select("id,broker,mode,broker_symbol,label").eq("status", "open");
      const { data: ps } = await (b.plan_id ? q.eq("plan_id", String(b.plan_id)) : q.eq("id", String(b.position_id ?? "")));
      const shared: { label: string; market: string; broker: string; unknown?: boolean }[] = [];
      const seen = new Set<string>();
      for (const p of (ps ?? []) as any[]) {
        if (p.broker !== "binance" && p.broker !== "bybit") continue; // MT5 tickets and Deriv contracts close one by one
        const k = `${p.broker}|${p.mode}|${p.broker_symbol}`; if (seen.has(k)) continue; seen.add(k);
        const { data: mine } = await db.from("viko_auto_positions").select("qty").eq("status", "open").eq("broker", p.broker).eq("mode", p.mode).eq("broker_symbol", p.broker_symbol);
        const vikoQty = (mine ?? []).reduce((a: number, r: any) => a + Math.abs(Number(r.qty ?? 0)), 0);
        try {
          const held = p.broker === "binance"
            ? Math.abs(Number(((await bn(p.mode, "GET", "/fapi/v3/positionRisk", { symbol: p.broker_symbol })) as any[]).find((x) => Number(x.positionAmt) !== 0)?.positionAmt ?? 0))
            : Math.abs(Number((await byPos(p.mode, p.broker_symbol))?.size ?? 0));
          if (held > vikoQty * 1.001 + 1e-12) shared.push({ label: p.label, market: p.broker_symbol, broker: brokerName(p.broker) });
        } catch { shared.push({ label: p.label, market: p.broker_symbol, broker: brokerName(p.broker), unknown: true }); }
      }
      return json({ shared });
    }
    if (rt === "close") {
      if (b.plan_id) return json({ ok: true, errors: await manageAll(db, { fillPlans: false, onlyPlan: String(b.plan_id), endPlan: String(b.plan_id) }) });
      if (b.position_id) {
        const { data: p } = await db.from("viko_auto_positions").select("plan_id").eq("id", b.position_id).single();
        return json({ ok: true, errors: await manageAll(db, { fillPlans: false, onlyPlan: p?.plan_id, endPosition: String(b.position_id) }) });
      }
      return json({ error: "Say which plan or trade to close." }, 400);
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    return json({ error: (e as Error).message }, e instanceof UserError || e instanceof BnError ? 400 : 500);
  }
});

// For the management tests (supabase/functions/tests/managers.test.ts).
export { manageBinance, manageBybit, manageMt5, manageDeriv };
