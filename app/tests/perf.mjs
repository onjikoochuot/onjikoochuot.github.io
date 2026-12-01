// Main-thread health check: opens every page on a phone-sized screen with a 4x slower CPU and records
// long tasks (anything that blocks taps and scrolling for > 50 ms). Fails if a page blocks too long.
// Run: npx vite build && node tests/perf.mjs   (set CHROME=path if Chrome isn't at the default place)
// Public data (picks, candles, quotes) comes from the live server so the load is real; keyed endpoints are stubbed.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = process.env.DIST ?? fileURLToPath(new URL("../dist/", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || p.endsWith("\\") || p.endsWith("/")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": types[extname(p)] ?? "text/plain" }); r.end(readFileSync(p)); }).listen(4331);

const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");
const PAGES = (process.env.PAGES ?? "analyse,picks,plan,top,scan,paper,trades,auto,record,backtest,markets").split(",");
const SETTLE = Number(process.env.SETTLE ?? 9000);
const LIMIT_TBT = Number(process.env.LIMIT_TBT ?? 600); // ms of blocking per page load, with the CPU slowed 4x

const b = await chromium.launch({ executablePath: CHROME });
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript((rail) => {
  localStorage.setItem("viko:jkey", JSON.stringify("test-key"));
  // Worst realistic case: the Crypto group open in the market panel (about 100 live tickers) and a crypto chart.
  localStorage.setItem("viko:railOpen", JSON.stringify(rail));
  window.__lt = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push({ d: e.duration, at: e.startTime }); }).observe({ type: "longtask", buffered: true });
}, process.env.RAIL === "closed" ? [] : ["Crypto", "Stocks"]);
const now = Date.now();
await ctx.route(/fonts\.(googleapis|gstatic)/, (r) => r.abort());
await ctx.route(/supabase\.co\/functions\/v1\/(viko-paper|viko-auto|viko-notify|viko-qm|viko-binance|viko-news)/, (route) => {
  const u = new URL(route.request().url());
  const json = (body) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(body) });
  if (route.request().method() === "OPTIONS") return json({});
  if (u.pathname.endsWith("viko-paper/state")) return json({ account: { starting_balance: 10000, balance: 10000, risk_pct: 0.5, autopilot: false, auto_level: "approved", auto_tfs: ["1d"], watchlist: [], last_tick: null, last_scan: null }, open: [], closed: [], events: [], now });
  if (u.pathname.endsWith("pending-list")) return json({ waiting: [], recent: [] });
  if (u.pathname.endsWith("viko-auto/state")) return json({ plans: [], positions: [], events: [], now });
  if (u.pathname.endsWith("viko-auto/limits")) return json({ limits: {}, maxOpen: 5, today: { demo: {}, live: {} } });
  return json({ ok: true, rows: [], quotes: {}, results: {} });
});

const pg = await ctx.newPage();
const cdp = await ctx.newCDPSession(pg);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
const errs = []; pg.on("pageerror", (e) => errs.push(e.message));

const out = [];
await pg.goto(`http://localhost:4331/#${PAGES[0]}`, { waitUntil: "load" }); // cold start on the first page
let first = true;
for (const view of PAGES) {
  const t0 = Date.now();
  const mark = first ? 0 : await pg.evaluate(() => performance.now());
  if (!first) await pg.evaluate((v) => { location.hash = v; }, view); // move around inside the app, like a person does
  first = false;
  const before = errs.length;
  await pg.waitForTimeout(SETTLE);
  if (errs.length > before) errs.push(`  ^ on ${view}`);
  const lt = (await pg.evaluate(() => window.__lt)).filter((e) => e.at >= mark);
  const tbt = Math.round(lt.reduce((s, e) => s + Math.max(0, e.d - 50), 0));
  const worst = Math.round(Math.max(0, ...lt.map((e) => e.d)));
  // Responsiveness probe: how long does a trivial task wait for the main thread right now?
  const lag = await pg.evaluate(() => new Promise((res) => { const s = performance.now(); setTimeout(() => res(Math.round(performance.now() - s)), 0); }));
  out.push({ view, longTasks: lt.length, tbt, worst, lagNow: lag, wall: Date.now() - t0 });
}
console.table(out);
if (errs.length) console.log("page errors:", [...new Set(errs)].slice(0, 5));
await b.close(); srv.close();
// The first page includes the cold start (loading the app, first chart and analysis), so it gets a larger allowance.
const bad = out.filter((r, i) => r.tbt > (i === 0 ? 2 * LIMIT_TBT + 800 : LIMIT_TBT) || r.lagNow > 250);
if (bad.length) { console.log("FAIL: main thread blocked too long on", bad.map((r) => `${r.view} (${r.tbt} ms)`).join(", ")); process.exit(1); }
console.log("PASS: every page stays responsive");
