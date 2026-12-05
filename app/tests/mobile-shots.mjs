// Phone screenshot harness + layout checks. Opens every bottom-nav view, every More-menu view, the More menu and the market panel
// on a phone-sized screen (375x812 by default; WIDTH=390 or 430 to re-run), saves PNGs and prints a compact table:
//   (a) things the floating QM button covers (interactive elements, or text with digits/%),
//   (b) horizontal scrollers and whether they carry the scroll cue (class "hscroll"),
//   (c) anything wider than the screen (page-level sideways overflow).
// Run: npx vite build && node tests/mobile-shots.mjs     (env: WIDTH, TAG=before|after, SHOTS_DIR, CHROME, VIEWS=a,b, PICKS_JSON=file)
// Keyed endpoints are stubbed with fake data so the gated screens render with content. Picks/candles/quotes come from the live
// server (picks are cached in PICKS_JSON the first time so before/after runs see the same rows).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = process.env.DIST ?? fileURLToPath(new URL("../dist/", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const PORT = Number(process.env.PORT ?? 4332);
const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || p.endsWith("\\") || p.endsWith("/")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": types[extname(p)] ?? "text/plain" }); r.end(readFileSync(p)); }).listen(PORT);

const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");
const WIDTH = Number(process.env.WIDTH ?? 375);
const TAG = process.env.TAG ?? "after";
const ROOT = process.env.SHOTS_DIR ?? "C:/Users/USER/AppData/Local/Temp/claude/s/040201168812/scratchpad/shots";
const OUT = join(ROOT, TAG, String(WIDTH));
mkdirSync(OUT, { recursive: true });
const PICKS_JSON = process.env.PICKS_JSON ?? join(ROOT, "picks.json");
const SETTLE = Number(process.env.SETTLE ?? 3500);

const BOTTOM = ["analyse", "picks", "trades", "paper"];
const MORE = ["try", "dm", "approve", "plan", "auto", "top", "record", "alerts", "brokers", "guide", "scan", "markets", "backtest", "journal", "rules"];
const SPECIAL = ["more-open", "rail-open"];
const ALL = process.env.VIEWS ? process.env.VIEWS.split(",") : [...BOTTOM, ...MORE, ...SPECIAL];

// ---- fake data ----
const now = Date.now();
const iso = (h) => new Date(now - h * 3600e3).toISOString();
const trade = (i, o = {}) => ({ id: `t${i}`, symbol: ["AAPL", "MSFT", "SPY", "GLD", "NVDA"][i % 5], label: ["AAPL", "MSFT", "SPY", "GLD", "NVDA"][i % 5], tf: "1d", dir: "long", setup: "Wave 3 entry (Minor), tested edge", score: 78, source: "manual", status: "open", opened_at: iso(30 + i), closed_at: null, entry: 100 + i * 7.5, stop: 92 + i * 7.5, initial_stop: 92 + i * 7.5, target1: 112 + i * 7.5, target2: 124 + i * 7.5, qty: 12.5, qty_open: 12.5, t1_hit: false, realized: 0, exit_price: null, close_reason: null, last_price: 103 + i * 7.5, tip: "", ...o });
const open = [0, 1, 2].map((i) => trade(i));
const closed = [3, 4, 5, 6].map((i) => trade(i, { status: "closed", closed_at: iso(5 + i), realized: i % 2 ? 84.2 : -41.5, exit_price: 118, close_reason: i % 2 ? "target 2 hit" : "stop hit" }));
const pos = (i, o = {}) => ({ id: `p${i}`, plan_id: "pl1", broker: i % 2 ? "deriv" : "binance", mode: "demo", symbol: "BTCUSDT", label: ["BTC/USDT", "ETH/USDT", "EUR/USD"][i % 3], tf: "1h", dir: "long", setup: "Wave 3", score: 72, opinion: "ok", stake: 50, leverage: 3, entry: 100, stop: 95, initial_stop: 95, target1: 108, target2: 115, t1_hit: false, status: "open", opened_at: iso(3), closed_at: null, pnl: null, close_reason: null, last_price: 102, last_pnl: 1.5, ...o });
const notifySettings = { events: { open: true, t1: true, close: true, limit: true }, accounts: { live: true, demo: false, paper: false }, push: { on: false, devices: [{ endpoint: "https://x/1", ua: "Chrome on Android", added: iso(200) }] }, telegram: { on: false, token: "", chat: "" }, whatsapp: { on: false, phone: "", apikey: "" }, email: { on: false, to: "", key: "" }, ntfy: { on: false, topic: "" }, discord: { on: false, url: "" }, slack: { on: false, url: "" } };
const limits = { on: true, money: 500, trades: 5, loss: null, lossPct: 3, closeOnLoss: false, applies: "live", tz: "UTC" };
const usage = { applies: true, money: 120, trades: 2, pnl: -12, lossHit: false, lossLimit: 300, account: 10000, moneyLeft: 380, tradesLeft: 3 };
const stub = (path, method) => {
  const p = path.replace(/^.*\/functions\/v1\//, "");
  if (p.startsWith("viko-paper/state")) return { account: { starting_balance: 10000, balance: 10412.35, risk_pct: 0.5, autopilot: false, auto_level: "approved", auto_tfs: ["1d"], watchlist: [], last_tick: iso(0.1), last_scan: iso(0.5) }, open, closed, events: [{ id: 1, at: iso(2), kind: "open", message: "Opened AAPL long, 12.5 shares at 100.00" }, { id: 2, at: iso(8), kind: "close", message: "Closed NVDA at target 2: +84.20" }], now };
  if (p.startsWith("viko-paper/uptrend-state")) return { account: { starting_balance: 10000, balance: 10180, risk_pct: 0.5, uptrend_test: true, last_scan: iso(1) }, open: [trade(1, { source: "uptrend-test" }), trade(2, { source: "uptrend-test" })], closed: [trade(7, { source: "uptrend-test", status: "closed", closed_at: iso(40), realized: 61.4, exit_price: 120, close_reason: "target 2 hit" }), trade(8, { source: "uptrend-test", status: "closed", closed_at: iso(60), realized: -38.2, exit_price: 90, close_reason: "stop hit" })], now };
  if (p.startsWith("viko-paper/pending-list")) return { waiting: [{ id: "w1", kind: "paper", symbol: "AAPL", label: "AAPL", tf: "1d", dir: "long", score: 74, name: "Wave 3 entry", stop: 95, target1: 110, target2: 120, wait_for: "price", level: 101.5, start_price: 99, min_score: 0, amount: 1000, close_after_hours: null, cfg: {}, ask_first: true, ask_minutes: 30, no_answer: "wait", ask_until: null, ask_price: null, ask_levels: null, created_at: iso(5), expires_at: iso(-60), done_at: null, last_price: 100 }], recent: [] };
  if (p.startsWith("viko-auto/state")) return { plans: [{ id: "pl1", created_at: iso(5), broker: "binance", mode: "demo", amount: 200, count: 3, horizon: "48h", strict: 70, risk: "balanced", status: "running", ends_at: iso(-40), enter_until: iso(-20), closed_at: null }], positions: [pos(0), pos(1), pos(2, { status: "closed", pnl: 4.2, closed_at: iso(1), close_reason: "target 2 hit" })], events: [{ id: 1, at: iso(2), plan_id: "pl1", message: "Opened BTC/USDT long, stake 50" }], now };
  if (p.startsWith("viko-auto/preview")) { const t = (i) => ({ symbol: "crypto:BTCUSDT", label: ["BTC/USDT", "ETH/USDT"][i], market: "Crypto", tf: "1h", dir: "long", score: 74 - i * 5, agree: 2, against: 0, opinion: "Looks fine.", stance: "bullish", setup: "Wave 3 entry", broker: "binance", brokerSymbol: "BTCUSDT", below: false, entry: 100, stop: 95, target1: 108, target2: 115, money: 100, leverage: 3, loss: 5, profit1: 8, profit2: 15, hours: [6, 30], financing: null }); return { trades: [t(0), t(1)], skipped: ["SOL/USDT: no approved setup."], total: 200, horizon: "2m", closeBy: null, limits: null, diag: { quality: 2, time: 0, broker: 0, news: 0, opinionDropped: 0, near: 1, examples: ["BTC/USDT"] }, venues: { binance: 200, deriv: null }, connected: { binance: true, deriv: false }, maxOpen: 5, openNow: 1 }; }
  if (p.startsWith("viko-auto/limits")) return { limits, maxOpen: 5, today: { demo: usage, live: usage } };
  if (p.startsWith("viko-auto/financing")) return { mode: "live", at: iso(3), rates: {}, excluded: {} };
  if (p.startsWith("viko-auto/history")) return { rows: [{ id: "h1", plan_id: "pl1", broker: "binance", mode: "demo", symbol: "BTCUSDT", label: "BTC/USDT", tf: "1h", dir: "long", stake: 50, leverage: 3, entry: 100, pnl: 4.2, close_reason: "target 2 hit", opened_at: iso(30), closed_at: iso(20), score: 72 }] };
  if (p.startsWith("viko-auto/connect")) return { ok: true, balance: 1234.5, currency: "USDT", account: "demo-1" };
  if (p.startsWith("viko-auto/deriv-status")) return { mode: "demo", keysSet: true, connected: true, account: "VRTC1234", currency: "USD", balance: 9876.5, contracts: [{ id: 1, symbol: "frxEURUSD", type: "MULTUP", stake: 20, profit: 1.2, spot: 1.08, entry: 1.07, multiplier: 100 }] };
  if (p.startsWith("viko-auto/markets")) return { total: 420, binance_demo: 180, binance_live: 200, deriv: 40, deriv_symbols: 40, bybit: 60, mt5_demo: 90, mt5_live: 90 };
  if (p.startsWith("viko-binance/status")) return { keysSet: true, connected: true, balance: 1500, currency: "USDT", positions: [], orders: [] };
  if (p.startsWith("viko-binance/history")) return { rows: [] };
  if (p.startsWith("viko-notify/settings")) return { settings: notifySettings, recent: [{ id: 1, at: iso(3), kind: "open", mode: "paper", title: "Paper trade opened: AAPL", sent_at: iso(3), result: { push: "sent" } }], pushKey: "" };
  if (p.startsWith("viko-qm")) return { notes: [], reply: "ok", actions: [], brain: "free" };
  return { ok: true, rows: [], quotes: {}, results: {}, journal: [] };
};

// picks: fetch once from the live server and cache so runs are comparable
let picksBody;
if (existsSync(PICKS_JSON)) picksBody = readFileSync(PICKS_JSON, "utf8");
else { try { picksBody = await (await fetch("https://fkrgiaeglingmogcsyik.supabase.co/functions/v1/viko-picks/list")).text(); writeFileSync(PICKS_JSON, picksBody); } catch { picksBody = JSON.stringify({ rows: [], now }); } }

const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: WIDTH, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => { localStorage.setItem("viko:jkey", JSON.stringify("test-key")); localStorage.setItem("viko:railOpen", JSON.stringify([])); });
await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
await ctx.route(/supabase\.co\/functions\/v1\/viko-picks/, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: picksBody }));
await ctx.route(/supabase\.co\/functions\/v1\/viko-(paper|auto|notify|qm|binance|news)/, (route) => {
  if (route.request().method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors, body: "{}" });
  route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(stub(route.request().url(), route.request().method())) });
});
const pg = await ctx.newPage();
const errs = []; pg.on("pageerror", (e) => errs.push(e.message + " @" + String(e.stack).split(String.fromCharCode(10))[1]));

// ---- in-page checks ----
const measure = () => {
  const vw = innerWidth, vh = innerHeight;
  const sel = (el) => { let s = el.tagName.toLowerCase(); if (el.id) s += "#" + el.id; const c = [...el.classList].slice(0, 2).join("."); if (c) s += "." + c; const t = (el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 18); return t ? `${s}"${t}"` : s; };
  const visible = (el) => { const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const cs = getComputedStyle(el); if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity === 0) return false; return r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
  const fab = document.querySelector(".qm-fab");
  const out = { fab: null, overlaps: [], scrollers: [], wide: [], pageW: document.documentElement.scrollWidth };
  if (fab && visible(fab)) {
    const f = fab.getBoundingClientRect(); out.fab = { l: Math.round(f.left), t: Math.round(f.top), r: Math.round(f.right), b: Math.round(f.bottom) };
    const hit = (r) => r.width > 0 && r.height > 0 && r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top;
    const seen = new Set();
    // Something sitting underneath the bottom bar (or any other cover) is not visible, so it is not "covered" by the button.
    const hidden = (el, r) => { const x = Math.max(r.left, f.left) + (Math.min(r.right, f.right) - Math.max(r.left, f.left)) / 2, y = Math.max(r.top, f.top) + (Math.min(r.bottom, f.bottom) - Math.max(r.top, f.top)) / 2; const st = document.elementsFromPoint(x, y); const iNav = st.findIndex((e) => e.closest(".bottom-nav")); const iEl = st.findIndex((e) => el.contains(e)); return iNav >= 0 && (iEl < 0 || iNav < iEl); };
    for (const el of document.querySelectorAll("button, a, input, select, textarea, [role=button], summary, label")) {
      if (el === fab || fab.contains(el) || el.closest(".qm-panel") || !visible(el)) continue;
      if (hit(el.getBoundingClientRect()) && !hidden(el, el.getBoundingClientRect())) { const s = sel(el); if (!seen.has(s)) { seen.add(s); out.overlaps.push("ui:" + s); } }
    }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!/[0-9%]/.test(n.nodeValue || "")) continue;
      const el = n.parentElement; if (!el || el === fab || el.closest(".qm-panel") || !visible(el)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      if ([...rg.getClientRects()].some((r) => hit(r) && !hidden(el, r))) { const s = "txt:" + sel(el); if (!seen.has(s)) { seen.add(s); out.overlaps.push(s); } }
    }
  }
  const all = document.querySelectorAll("body *");
  for (const el of all) {
    const cs = getComputedStyle(el);
    if ((cs.overflowX === "auto" || cs.overflowX === "scroll") && el.scrollWidth > el.clientWidth + 2 && visible(el)) out.scrollers.push({ s: sel(el), cue: el.classList.contains("hscroll") || !!el.closest(".hscroll") });
  }
  const clipped = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p); if (o.overflowX !== "visible" && p.clientWidth > 0 && p.getBoundingClientRect().right <= vw + 1) return true; } return false; };
  for (const el of all) {
    if (el.closest(".qm-panel")) continue;
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (r.width > 0 && r.right > vw + 2 && cs.position !== "fixed" && cs.visibility !== "hidden" && cs.display !== "none" && !clipped(el)) out.wide.push(`${sel(el)} r=${Math.round(r.right)}`);
  }
  out.wide = out.wide.slice(0, 4);
  return out;
};

const rows = [];
await pg.goto(`http://localhost:${PORT}/#analyse`, { waitUntil: "load" });
await pg.waitForTimeout(SETTLE);
for (const view of ALL) {
  await pg.evaluate(() => { location.hash = "analyse"; });
  if (view === "rail-open") { await pg.evaluate(() => { location.hash = "analyse"; }); await pg.click(".rail-toggle", { timeout: 5000 }).catch(() => errs.push("rail-toggle missing")); }
  else if (view === "more-open") { await pg.evaluate(() => { location.hash = "analyse"; }); await pg.click(".bottom-nav button", { timeout: 5000 }).catch(() => errs.push("more button missing")); }
  else await pg.evaluate((v) => { location.hash = v; }, view);
  await pg.waitForTimeout(SETTLE);
  await pg.evaluate(() => window.scrollTo(0, 0));
  await pg.waitForTimeout(250);
  const m = await pg.evaluate(measure);
  await pg.screenshot({ path: join(OUT, `${view}.png`) });
  if (view !== "more-open" && view !== "rail-open") await pg.screenshot({ path: join(OUT, `${view}-full.png`), fullPage: true });
  rows.push({ view, fab: m.fab ? `${m.fab.l},${m.fab.t}` : "hidden", overlaps: m.overlaps.length, scrollers: m.scrollers.length, noCue: m.scrollers.filter((s) => !s.cue).length, pageW: m.pageW, wide: m.wide.length, _o: m.overlaps, _s: m.scrollers.filter((s) => !s.cue).map((s) => s.s), _w: m.wide });
  if (view === "more-open" || view === "rail-open") { await pg.keyboard.press("Escape"); await pg.evaluate(() => { document.querySelector(".rail-head .link")?.click(); }); }
}
console.log(`WIDTH ${WIDTH}  TAG ${TAG}  shots: ${OUT}`);
console.table(rows.map(({ _o, _s, _w, ...r }) => r));
for (const r of rows) {
  if (r._o.length) console.log(`overlap ${r.view}: ${r._o.slice(0, 6).join(" | ")}`);
  if (r._s.length) console.log(`no-cue  ${r.view}: ${r._s.slice(0, 6).join(" | ")}`);
  if (r._w.length) console.log(`wide    ${r.view}: ${r._w.join(" | ")}`);
}
const tot = (k) => rows.reduce((s, r) => s + r[k], 0);
console.log(`TOTAL overlaps=${tot("overlaps")} scrollersWithoutCue=${tot("noCue")}/${tot("scrollers")} pageOverflowScreens=${rows.filter((r) => r.pageW > WIDTH + 1 || r.wide).length}`);
if (errs.length) console.log("page errors:", [...new Set(errs)].slice(0, 5));
await b.close(); srv.close();
