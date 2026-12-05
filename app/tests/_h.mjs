// Shared harness for tests/back.mjs and tests/refresh.mjs: serves dist/, stubs every Supabase endpoint with fake data, counts requests.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
export const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");

const candles = (n = 300) => { const out = []; let p = 100; const t0 = Math.floor(Date.now() / 1000) - n * 86400; for (let i = 0; i < n; i++) { const o = p; p = Math.max(20, p + Math.sin(i / 7) * 2 + 0.25); out.push({ t: t0 + i * 86400, o, h: Math.max(o, p) + 1, l: Math.min(o, p) - 1, c: p, v: 1000 + i }); } return out; };
const now = Date.now();
const row = (symbol, label, market, tf) => ({ symbol, label, market, tf, price: 100, candle_t: Math.floor(now / 1000) - 300, scanned_at: new Date(now - 240000).toISOString(), verdict: "APPROVED", dir: "long", score: 90, hard_fail: false, triggered: true, rr1: 2, setup: { name: "Wave 3 entry", degree: "Minor", dir: "long", entry: 100, stop: 97, invalidation: 97, target1: 106, target2: 110, score: 90, verdict: "APPROVED", hardFail: false, triggered: true, rr1: 2, rr2: 3.3 } });
export const PICKS = [row("yahoo:HD", "HD", "Stocks", "1d"), row("yahoo:TGT", "TGT", "Stocks", "1d"), row("yahoo:GC=F", "Gold", "Commodities", "1d")];

export async function start({ width = 375, mobile = true, port = 4340 + Math.floor(Math.random() * 200) } = {}) {
  const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || p.endsWith("\\") || p.endsWith("/")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": types[extname(p)] ?? "text/plain" }); r.end(readFileSync(p)); }).listen(port);
  const b = await chromium.launch({ executablePath: CHROME });
  const ctx = await b.newContext({ viewport: { width, height: 812 }, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile, serviceWorkers: "block" });
  await ctx.addInitScript(() => {
    if (localStorage.getItem("viko:__seeded")) return;
    localStorage.setItem("viko:__seeded", "1");
    localStorage.setItem("viko:jkey", JSON.stringify("test-key"));
    localStorage.setItem("viko:railOpen", JSON.stringify([]));
    localStorage.setItem("viko:inst", JSON.stringify({ id: "yahoo:AAPL", label: "AAPL", name: "Apple", market: "Stocks" }));
    localStorage.setItem("viko:tf", JSON.stringify("1d"));
  });
  await ctx.route(/fonts\.(googleapis|gstatic)|binance\.vision/, (r) => r.abort());
  const hits = {};
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
  await ctx.route(/supabase\.co\/functions\/v1\//, (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors, body: "{}" });
    const u = new URL(req.url());
    const key = u.pathname.replace(/^.*\/functions\/v1\//, "");
    hits[key] = (hits[key] ?? 0) + 1;
    let body = { ok: true, rows: [], quotes: {}, results: {}, journal: [] };
    if (key === "viko-picks/list") body = { rows: PICKS, now: Date.now() };
    else if (key === "viko-market/candles") body = { candles: candles() };
    else if (key === "viko-market/quotes") body = { quotes: Object.fromEntries((u.searchParams.get("symbols") ?? "").split(",").filter(Boolean).map((s) => [s, { price: 100, change: 1.2 }])) };
    else if (key === "viko-paper/state") body = { account: { starting_balance: 10000, balance: 10000, risk_pct: 0.5, autopilot: false, auto_level: "approved", auto_tfs: ["1d"], watchlist: [] }, open: [], closed: [], events: [], now: Date.now() };
    else if (key.startsWith("viko-qm")) body = { notes: [], reply: "ok", actions: [], brain: "free" };
    route.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  });
  const pg = await ctx.newPage(); pg.setDefaultTimeout(4000);
  const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
  const hashOf = () => new URL(pg.url()).hash;
  const done = async () => { await b.close(); srv.close(); };
  return { pg, hits, errs, hashOf, done, url: `http://localhost:${port}/`, ctx };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
