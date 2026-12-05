import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };
const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || p.endsWith("/") || p.endsWith("\\")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": types[extname(p)] ?? "text/plain" }); r.end(readFileSync(p)); }).listen(4329);
const now = Date.now(), iso = (ms) => new Date(ms).toISOString();
const mk = (symbol, label, market, tf, dir, score, e) => { const st = dir === "long" ? e * 0.97 : e * 1.03, t1 = dir === "long" ? e * 1.06 : e * 0.94, t2 = dir === "long" ? e * 1.1 : e * 0.9;
  return { symbol, label, market, tf, price: e, candle_t: Math.floor(now / 1000) - 300, scanned_at: iso(now - 4 * 60e3), verdict: "APPROVED", dir, score, hard_fail: false, triggered: true, rr1: 2, news_warn: null,
    setup: { name: "Wave 3 entry", degree: "Minor", dir, entry: e, stop: st, invalidation: st, target1: t1, target2: t2, score, verdict: "APPROVED", hardFail: false, triggered: true, rr1: 2, rr2: 3.3, expectBars: 6, edge: { ok: !String(symbol).endsWith("=X") && !String(symbol).startsWith("crypto:"), why: "test" } } }; };
const rows = [mk("yahoo:TGT", "TGT", "Stocks", "30m", "long", 93, 168.78), mk("yahoo:HD", "HD", "Stocks", "1d", "long", 87, 405.2), mk("yahoo:GC=F", "Gold", "Commodities", "1d", "long", 85, 4012.5)];
const opened = [];
const b = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome" });
const errs = [];
const ctx = await b.newContext({ viewport: { width: 1300, height: 950 } });
await ctx.addInitScript(() => { localStorage.setItem("viko:jkey", JSON.stringify("test-key")); localStorage.setItem("viko:picksBar", "80"); localStorage.setItem("viko:picksTab", JSON.stringify("top")); });
const pg = await ctx.newPage();
pg.on("pageerror", (e) => errs.push(e.stack.split("\n").slice(0,3).join(" ")));
await pg.route(/fonts\.(googleapis|gstatic)|binance\.vision/, (r) => r.abort());
await pg.route(/supabase\.co/, (route) => {
  const u = new URL(route.request().url());
  const json = (x) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(x) });
  if (u.pathname.endsWith("viko-picks/list")) return json({ rows, now });
  if (u.pathname.endsWith("viko-paper/state")) return json({ account: { balance: 10123.45, risk_pct: 1, watchlist: [], auto_level: "approved" }, open: [], closed: [], events: [], now });
  if (u.pathname.includes("viko-qm")) return json({ reply: "**HD** is the tested setup. Want a $2,000 paper trade?", actions: [{ type: "paper_open", symbol: "HD", amount: 2000 }], brain: "free" });
  if (u.pathname.endsWith("viko-paper/open")) { const b = JSON.parse(route.request().postData()); opened.push(`${b.label}:${b.amount}`); return json({ trade: { id: "x" } }); }
  return json({ ok: true, rows: [], quotes: {}, candles: [] });
});
await pg.goto("http://localhost:4329/#plan"); await pg.waitForTimeout(1500);
console.log("plan:", (await pg.locator("main").innerText()).slice(0, 600).replace(/\n+/g, " | "));
await pg.screenshot({ path: "/tmp/plan.png", fullPage: true });
await pg.locator(".qm-fab").click(); await pg.waitForTimeout(300);
const inp = pg.locator(".qm-form textarea");
for (const m of ["help", "what is the best trade for 3 days with $500?", "yes", "paper buy HD 2000", "yes", "quick money", "go to paper"]) { await pg.locator(".qm-form textarea").fill(m); await pg.locator(".qm-form textarea").press("Enter"); await pg.waitForTimeout(700); if (m === "quick money") { await pg.screenshot({ path: "/tmp/qm.png" }); console.log("chat:", (await pg.locator(".qm-list").innerText()).replace(/\n+/g, " | ").slice(0, 3000)); } }
console.log("opened:", opened, "url:", pg.url(), "errors:", errs);
await b.close(); srv.close();
