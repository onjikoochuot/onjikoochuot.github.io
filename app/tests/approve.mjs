// Approve trades page: only tested-edge setups in the proven slice; honest wording; risk shown and warned;
// nothing placed until Confirm; paper by default; real money only by explicit choice (hands off to the real-money ticket).
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || q.url.split("?")[0].endsWith("/")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": { ".js": "text/javascript", ".css": "text/css" }[extname(p)] ?? "text/html" }); r.end(readFileSync(p)); }).listen(4334);
const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");
const now = Date.now(), iso = (ms) => new Date(ms).toISOString();
const mk = (symbol, label, market, rr2, { edge = true, verdict = "APPROVED", tf = "1d", ago = 2 * 3600e3 } = {}) => {
  const e = 100, st = 92, t1 = 112, t2 = e + rr2 * (e - st);
  return { symbol, label, market, tf, price: e, candle_t: Math.floor(now / 1000) - 3600, scanned_at: iso(now - 5 * 60e3), approved_since: iso(now - ago), verdict, dir: "long", score: 80, hard_fail: false, triggered: true, rr1: 1.5, news_warn: null,
    setup: { name: "Wave 3 entry", degree: "Minor degree", dir: "long", entry: e, stop: st, invalidation: st, target1: t1, target2: t2, score: 80, verdict, hardFail: false, triggered: true, rr1: 1.5, rr2, expectBars: 10, edge: { ok: edge, why: "test" } } };
};
const rows = [
  mk("yahoo:AAPL", "AAPL", "Stocks", 5), mk("yahoo:GC=F", "Gold", "Commodities", 4.5, { ago: 3 * 86400e3 }),
  mk("yahoo:MSFT", "MSFT", "Stocks", 2.5),                         // below the proven 4R slice: hidden
  mk("crypto:BTCUSDT", "BTC/USDT", "Crypto", 6, { edge: false }),  // not tested edge: hidden
  mk("yahoo:KO", "KO", "Stocks", 6, { verdict: "WATCH" }),         // not approved: hidden
];
const b = await chromium.launch({ executablePath: CHROME });
let fail = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail++; };
const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
await ctx.addInitScript(() => localStorage.setItem("viko:jkey", JSON.stringify("test-key")));
const opened = [];
await ctx.route(/fonts\.|binance/, (r) => r.abort());
await ctx.route(/supabase\.co/, (route) => {
  const u = new URL(route.request().url()), json = (x) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, body: JSON.stringify(x) });
  if (route.request().method() === "OPTIONS") return json({});
  if (u.pathname.endsWith("viko-picks/list")) return json({ rows, now });
  if (u.pathname.endsWith("viko-paper/state")) return json({ account: { starting_balance: 10000, balance: 10000, risk_pct: 0.5 }, open: [], closed: [], events: [], now });
  if (u.pathname.endsWith("viko-auto/preview")) return json({ trades: [], skipped: ["(test: no broker connected)"], total: 0, horizon: "", maxOpen: 5, openNow: 0, connected: { binance: false, deriv: false } });
  if (u.pathname.endsWith("viko-paper/open")) { opened.push(JSON.parse(route.request().postData())); return json({ trade: { id: "x" } }); }
  return json({ ok: true, rows: [], quotes: {}, waiting: [], recent: [], plans: [], positions: [], events: [] });
});
const pg = await ctx.newPage(); const errs = []; pg.on("pageerror", (e) => errs.push(e.message));
await pg.goto("http://localhost:4334/#approve"); await pg.waitForTimeout(1200);
const text = await pg.locator(".view.approve").innerText();
const labels = await pg.locator(".approve-row b").allInnerTexts();
ok(labels.includes("AAPL") && labels.includes("Gold"), "shows the qualifying setups (tested edge, approved, reward >= 4R)");
ok(!labels.some((l) => ["MSFT", "BTC/USDT", "KO"].includes(l)), "hides setups outside the edge, the proven slice, or not approved");
ok(!/guaranteed|very sure|sure win|can't lose/i.test(text.replace(/No trade here is a sure thing/, "")), "never claims certainty");
ok(/Historical win rate \d+% over [\d,]+ similar past trades/.test(text) && /chance of a loss/i.test(text) && /worst losing streak/i.test(text), "shows win rate over N trades, chance of a loss and worst streak");
ok(/No trade here is a sure thing/.test(text), "honest note at the top");
// time window: 24 hours hides the 3-day-old Gold approval
await pg.getByRole("radio", { name: "24 hours" }).click(); await pg.waitForTimeout(150);
ok(!(await pg.locator(".approve-row b").allInnerTexts()).includes("Gold"), "time window filters by when the setup was approved");
await pg.getByRole("radio", { name: "1 week" }).click();
// select both, $5,000 each: risk 8% stop + costs on $5,000 is far above 0.5% of $10,000 -> warning
await pg.locator('input[aria-label="Select AAPL"]').check(); await pg.locator('input[aria-label="Select Gold"]').check();
await pg.locator('input[aria-label="Amount in dollars"]').fill("5000"); await pg.waitForTimeout(150);
const total = await pg.locator(".approve-total").innerText();
ok(/total money at risk if every stop is hit \$\d/.test(total), "shows total money at risk before confirming");
const riskUsd = Number(total.match(/money at risk if every stop is hit \$([\d,.]+)/)[1].replace(/,/g, ""));
ok(riskUsd <= 2 * 50 + 0.01, `paper: $5,000 each is cut to the 0.5%-risk size (total risk $${riskUsd} for 2 trades on $10,000)`);
ok(/Paper sizes every trade by risk/.test(await pg.locator(".approve-filters").innerText()), "explains risk sizing on paper");
// nothing placed until Confirm
await pg.getByRole("button", { name: /Take 2 paper trades/ }).click(); await pg.waitForTimeout(150);
ok(opened.length === 0, "first tap only asks; nothing placed yet");
await pg.getByRole("button", { name: "No" }).click(); await pg.waitForTimeout(150);
ok(opened.length === 0, "answering No places nothing");
await pg.getByRole("button", { name: /Take 2 paper trades/ }).click(); await pg.getByRole("button", { name: "Open them" }).click(); await pg.waitForTimeout(300);
ok(opened.length === 0 && await pg.getByRole("dialog", { name: "Before you open this" }).isVisible(), "the open-warning shows before any paper trade is placed");
ok(await pg.getByRole("button", { name: "Continue" }).isDisabled(), "Continue stays off until 'I understand' is ticked");
await pg.getByLabel("I understand").check(); await pg.getByRole("button", { name: "Continue" }).click(); await pg.waitForTimeout(500);
ok(opened.length === 2 && opened.every((o) => o.amount > 0 && o.amount < 5000 && o.stop === 92), "after Confirm: 2 paper trades at the risk-sized amount, each with a stop-loss");
// total mode splits
await pg.getByRole("radio", { name: "Total, split equally" }).click(); await pg.locator('input[aria-label="Amount in dollars"]').fill("400"); await pg.waitForTimeout(150);
ok(/total amount \$400\.00/.test(await pg.locator(".approve-total").innerText()), "total mode splits the amount across the selected trades");
// real money only on explicit choice; hands off to the real-money ticket (which has its own confirm and limits)
ok(!(await pg.getByRole("button", { name: /real-money ticket/ }).count()), "paper is the default");
await pg.getByRole("radio", { name: "Real money" }).click();
await pg.getByRole("radio", { name: "Per trade" }).click(); await pg.locator('input[aria-label="Amount in dollars"]').fill("5000"); await pg.waitForTimeout(150);
ok(/more than the default 0\.5% of your account/.test(await pg.locator(".approve-total").innerText()), "real money: warns when a trade risks more than 0.5% of the account");
ok(/To risk 0\.5% use about \$/.test(await pg.locator(".approve-list").innerText()), "real money: suggests the amount that risks 0.5%");
const before = opened.length;
await pg.getByRole("button", { name: /Continue to real-money ticket/ }).click(); await pg.waitForTimeout(600);
ok(opened.length === before, "choosing real money places nothing by itself");
ok(await pg.locator(".modal, [role=dialog]").count() > 0, "real money opens the real-money ticket");
ok(errs.length === 0, "no page errors" + (errs.length ? `: ${errs[0]}` : ""));
await b.close(); srv.close();
process.exit(fail ? 1 : 0);
