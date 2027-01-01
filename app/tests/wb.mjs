// Workbench browser test at phone and desktop size, with a fake server. Run: npx vite build && node tests/wb.mjs [screenshot dir]
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
const shots = process.argv[2], PORT = 4199, BASE = `http://localhost:${PORT}/`;
const srv = spawn("npx", ["vite", "preview", "--port", String(PORT), "--strictPort"], { stdio: "ignore", detached: true });
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log("FAIL", m); } };
const now = Date.now(), S = Math.floor(now / 1000), iso = (ms) => new Date(now - ms).toISOString();
const tr = (o) => ({ id: Math.random().toString(36).slice(2), ledger: "strategy", strategy_id: "S3a", market: "eurusd", dir: -1, entry_t: S - 7200, entry: 1.17342, stop: 1.18011, target: null, plan_exit_t: S + 9000, exit_t: null, exit: null, how: null, gross_r: 0.31, cost_r: 0.02, net_r: 0.29, status: "open", last_price: 1.17135, late: false, setup: null, reason: null, note: null, random_r: null, ...o });
const strategies = ["S1e", "S3a", "S4b", "S6a"].map((id) => ({ id, status: id === "S4b" ? "stopped" : "testing", status_reason: "Unproven", started_at: iso(20 * 864e5), ended_at: null }));
const closed = Array.from({ length: 24 }, (_, i) => tr({ strategy_id: i % 2 ? "S4b" : "S3a", market: i % 2 ? "usatechidxusd" : "eurusd", dir: i % 2 ? 1 : -1, status: "closed", entry_t: S - 86400 * (i + 1), exit_t: S - 86400 * (i + 1) + 25200, exit: 1.171, how: i % 5 ? "time" : "stop", net_r: Math.sin(i) * 0.6, plan_exit_t: null }));
const mine = tr({ ledger: "manual", strategy_id: null, market: "xauusd", dir: 1, entry: 4211.3, stop: 4190, target: 4260, setup: "Breakout", reason: "Broke yesterday's high and held it for an hour with averyverylongwordwithoutanyspacestotestwrappingonsmallphones", plan_exit_t: null, last_price: 4220 });
const full = { state: { paused: false, last_tick: iso(120000), last_ok: iso(120000), feeds: {}, errors: [] }, strategies, open: [tr({}), mine, { ...mine, id: "p1", market: "eurusd", status: "pending", entry: 1.17342, stop: 1.169, target: null, net_r: null, reason: "Waiting for its first price" }], cancelled: [{ ...mine, id: "c1", status: "cancelled", how: "cancelled by you" }], closed: [...closed, { ...mine, id: "m2", status: "closed", exit: 4260, exit_t: S - 3000, how: "target", net_r: 2.1, gross_r: 2.2, random_r: 0.1 }], events: [{ id: 1, at: iso(864e5), kind: "paused", strategy_id: null, message: "New automatic paper trades paused by you." }], at: now };
const empty = { ...full, open: [], closed: [], events: [] };
const stale = { ...full, state: { ...full.state, paused: true, last_tick: iso(3600e3), errors: ["S3a eurusd: yahoo 429"] }, strategies: [{ ...strategies[0], status: "killed", status_reason: "Killed by the rule: 41 paper trades, average -0.210R after costs, t -1.62." }, ...strategies.slice(1)] };
const candles = Array.from({ length: 400 }, (_, i) => { const p = 1.1 + Math.sin(i / 25) * 0.03 + i / 9000; return { t: S - (400 - i) * 86400, o: p, h: p + 0.004, l: p - 0.004, c: p + 0.002, v: 0 }; });
for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break; } catch { /* starting */ } await new Promise((r) => setTimeout(r, 250)); }
const br = await chromium.launch(fs.existsSync("/usr/bin/google-chrome") ? { executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] } : {});
async function open(state, { w = 375, key = "k", theme = "dark", fail } = {}) {
  const cx = await br.newContext({ viewport: { width: w, height: 760 }, hasTouch: w < 500, serviceWorkers: "block" }), page = await cx.newPage(); page.calls = []; page.errs = [];
  page.on("pageerror", (e) => page.errs.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_/.test(m.text())) page.errs.push(m.text()); });
  await page.addInitScript(([k, t]) => { if (k && !sessionStorage.x) { localStorage.setItem("viko:jkey", JSON.stringify(k)); sessionStorage.x = 1; } localStorage.setItem("viko-theme", t); }, [key, theme]);
  await page.route(/supabase\.co|googleapis|gstatic/, async (r) => {
    const u = r.request().url(), rt = u.split("/").pop().split("?")[0], H = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }, j = (b, s = 200) => r.fulfill({ status: s, headers: H, contentType: "application/json", body: JSON.stringify(b) });
    if (!u.includes("supabase")) return r.abort(); if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: H });
    page.calls.push([rt, r.request().postDataJSON?.() ?? null]);
    if (u.includes("viko-market")) return j({ candles }); if (!u.includes("viko-workbench")) { page.errs.push("called " + u); return j({}); }
    if (fail) return j({ error: fail === 401 ? "wrong" : "Something went wrong on the server." }, fail);
    if (rt === "state") return j(state); if (rt === "manual-quote") return j({ price: 1.17342, at: S }); if (rt === "manual-open") return j({ trade: { ...mine, status: "pending", market: "eurusd" } }); if (rt === "manual-close") return j({ trade: { ...mine, close_asked_t: S } }); return j({ ok: true });
  });
  return page;
}
const pages = ["today", "lab", "strategies", "paper", "review", "chart"];
async function sweep(state, tag, o) {
  const p = await open(state, o);
  for (const v of pages) {
    await p.goto(`${BASE}#${v}`); await p.waitForSelector(".view h2, .wb-key"); await p.waitForTimeout(v === "chart" ? 900 : 120);
    if (v === "lab") await p.locator(".wb-lab-head").first().click();
    const over = await p.evaluate(() => ({ page: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll(".wb-main *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest(".tbl-wrap,.chart,.seg,svg"); }).slice(0, 3).map((e) => e.className || e.tagName), small: [...document.querySelectorAll("button,a,select,input")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height && (r.height < 24 || r.width < 24); }).map((e) => e.textContent) }));
    ok(over.page <= 0 && !over.cut.length, `${tag} ${v}: overflow ${JSON.stringify(over)}`); ok(!over.small.length, `${tag} ${v}: small targets ${over.small}`);
    if (shots) await p.screenshot({ path: `${shots}/${tag}-${v}.png`, fullPage: true });
  }
  ok(!p.errs.length, `${tag}: console ${p.errs.slice(0, 3)}`); await p.context().close();
}
try {
  await sweep(full, "phone", {}); await sweep(empty, "empty", { theme: "light" }); await sweep(stale, "stale", { w: 320 }); await sweep(full, "desk", { w: 1280, theme: "light" });
  let p = await open(full); await p.goto(BASE + "#strategies"); await p.getByRole("button", { name: "Stop testing" }).first().click(); ok(!p.calls.some((c) => c[0] === "strategy-stop"), "stop asks first"); await p.getByRole("button", { name: "Stop it" }).click(); await p.waitForSelector(".okmsg"); ok(p.calls.some((c) => c[0] === "strategy-stop" && c[1].id === "S1e"), "stop sent");
  await p.getByRole("button", { name: "Pause", exact: true }).click(); ok(!p.calls.some((c) => c[0] === "pause"), "pause asks first"); await p.getByRole("button", { name: "Pause", exact: true }).click(); await p.waitForTimeout(150); ok(p.calls.some((c) => c[0] === "pause" && c[1].paused === true), "pause sent");
  await p.goto(BASE + "#paper"); await p.getByRole("button", { name: "New trade" }).click(); await p.getByText("Price now:").waitFor(); await p.getByRole("button", { name: "Open paper trade" }).click(); ok(await p.getByRole("alert").innerText().then((t) => /stop price/.test(t)), "stop required");
  await p.getByLabel("Stop price").fill("1.16900"); await p.getByLabel(/Target price/).fill("1.18.3"); await p.getByRole("button", { name: "Open paper trade" }).click(); ok(/target/i.test(await p.getByRole("alert").innerText()), "bad target refused"); await p.getByLabel(/Target price/).fill("1,18300"); await p.getByLabel("Setup").selectOption("Breakout"); await p.getByRole("button", { name: "Open paper trade" }).click(); ok(/reason/.test(await p.getByRole("alert").innerText()), "reason required");
  await p.getByRole("button", { name: "Play this trade 10,000 times" }).click(); await p.getByText(/It made money \d+ times in 100/).waitFor(); await p.getByLabel(/Why this trade/).fill("Clean break of the range high"); if (shots) await p.screenshot({ path: `${shots}/form.png`, fullPage: true }); await p.getByRole("button", { name: "Open paper trade" }).click(); await p.waitForSelector(".okmsg"); const o = p.calls.filter((c) => c[0] === "manual-open"); ok(o.length === 1 && o[0][1].stop === 1.169 && o[0][1].target === 1.183 && o[0][1].client_id, "one order sent");
  await p.getByRole("button", { name: "New trade" }).click(); await p.getByLabel(/Why this trade/).fill("keep me"); await p.getByRole("button", { name: "Cancel", exact: true }).click(); ok(await p.getByText("Discard what you typed?").count(), "cancel asks first"); await p.getByRole("button", { name: "Discard" }).click(); await p.waitForTimeout(250);
  await p.getByRole("button", { name: "New trade" }).click(); await p.goBack(); await p.waitForTimeout(250); ok(p.url().endsWith("#paper") && !(await p.getByLabel("Stop price").count()), "back closes the form, stays on Paper");
  await p.getByRole("button", { name: "Close trade" }).click(); ok(!p.calls.some((c) => c[0] === "manual-close"), "close asks first"); await p.getByRole("button", { name: "Close it" }).click(); await p.waitForTimeout(150); ok(p.calls.some((c) => c[0] === "manual-close"), "close sent");
  await p.goto(BASE + "#review"); await p.getByLabel("What did you learn?").first().fill("Wait for the retest"); await p.getByRole("button", { name: "Save note" }).first().click(); await p.getByText("Saved.").waitFor(); ok(p.calls.some((c) => c[0] === "manual-note"), "note sent");
  await p.getByRole("button", { name: "Settings" }).click(); await p.getByRole("dialog").waitFor(); if (shots) await p.screenshot({ path: `${shots}/settings.png` }); await p.keyboard.press("Escape"); await p.waitForTimeout(200); ok(!(await p.getByRole("dialog").count()), "escape closes settings");
  await p.getByRole("button", { name: "Settings" }).click(); await p.goBack(); await p.waitForTimeout(200); ok(!(await p.getByRole("dialog").count()) && p.url().endsWith("#review"), "back closes settings, stays on page");
  await p.goto(BASE + "#analyse/yahoo%3AAAPL/1d"); await p.waitForTimeout(200); ok(await p.title().then((t) => t.startsWith("Chart")), "old link opens chart"); ok(!p.errs.length, "console " + p.errs); await p.context().close();
  p = await open(full); await p.goto(BASE + "#lab"); await p.goto(BASE + "#today"); await p.getByRole("button", { name: "Settings" }).click(); await p.getByRole("button", { name: "Remove key from this device" }).click(); await p.getByRole("button", { name: "Remove", exact: true }).click(); await p.waitForTimeout(700); await p.goBack(); await p.waitForTimeout(300); ok(p.url().endsWith("#lab"), "back works after removing the key: " + p.url()); await p.context().close();
  p = await open(full, { key: "" }); await p.goto(BASE); await p.getByLabel("App key").fill("abc"); await p.getByRole("button", { name: "Save key" }).click(); await p.getByRole("heading", { name: "Today" }).waitFor(); await p.context().close();
  p = await open(full, { key: "" }); await p.goto(BASE + "#setup=zz9"); await p.getByRole("heading", { name: "Today" }).waitFor(); ok(!p.url().includes("zz9"), "setup key removed from address"); await p.context().close();
  p = await open(full, { fail: 401 }); await p.goto(BASE); await p.getByText("That app key didn't work").waitFor(); await p.context().close();
  p = await open(full, { fail: 500 }); await p.goto(BASE); await p.getByRole("alert").waitFor(); if (shots) await p.screenshot({ path: `${shots}/error.png` }); await p.context().close();
} catch (e) { bad++; console.log("FAIL", e.message.slice(0, 600)); } finally { await br.close(); try { process.kill(-srv.pid); } catch { /* gone */ } }
console.log(`${n - bad}/${n} checks passed`); process.exit(bad ? 1 : 0);
