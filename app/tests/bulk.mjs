// Bulk select on "Try a trade": tick setups, bulk bar (paper / real money), Approval vs Confluence labels, open-warning flow.
// Never confirms or places anything: it stops at the ticket screens, and every endpoint is the stub from tests/_h.mjs.
// Run: npx vite build && node tests/bulk.mjs     (env: CHROME)
import { start, sleep, PICKS } from "./_h.mjs";

const results = [];
const note = (run, id, ok, msg = "") => results.push({ run, id, ok, msg });
const withEdge = (r) => ({ ...r, setup: { ...r.setup, edge: { ok: true } } });
const ROWS = [
  withEdge(PICKS[0]), withEdge(PICKS[1]),
  { ...PICKS[2], symbol: "yahoo:XYZ", label: "XYZ", market: "Stocks", verdict: "WATCH", score: 62, setup: { ...PICKS[2].setup, score: 62, verdict: "WATCH", triggered: false } },
];

async function suite(run, width, mobile) {
  const { pg, ctx, errs, done, url } = await start({ width, mobile });
  await ctx.route(/supabase\.co\/functions\/v1\/viko-picks\/list/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ rows: ROWS, now: Date.now() }) }));
  // The real-money review only previews (read-only); nothing is ever placed here.
  await ctx.route(/supabase\.co\/functions\/v1\/viko-auto\/preview/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ trades: [], skipped: ["(test: no broker connected)"], total: 0, horizon: "", maxOpen: 5, openNow: 0, connected: { binance: false, deriv: false } }) }));
  const settle = () => sleep(450);
  const bt = async () => ((await bar.innerText().catch(() => "")) ?? "").replace(/\s+/g, " ");
  const back = async () => { await pg.goBack().catch(() => {}); await settle(); };
  const vis = async (sel) => pg.locator(sel).first().isVisible().catch(() => false);
  const T = async (id, fn) => { try { const m = await fn(); note(run, id, !m, m || ""); } catch (e) { note(run, id, false, "threw: " + String(e.message).split("\n")[0]); } };
  const cards = pg.locator(".card.pick");
  const bar = pg.locator(".bulk-bar");

  const realBtn = bar.getByRole("button", { name: "Open with real money" });
  const paperBtn = bar.getByRole("button", { name: "Open as paper" });
  const warn = pg.locator(".open-warn");
  const tick = (i) => cards.nth(i).locator(".pick-sel input").click();

  await pg.goto(url + "#x", { waitUntil: "load" });
  await pg.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await pg.goto("about:blank"); await pg.goto(url + "#try", { waitUntil: "load" }); await sleep(1500);

  await T("labels", async () => {
    const n = await cards.count(); if (n < 3) return `expected 3 cards, got ${n}`;
    const txt = await cards.allInnerTexts();
    const ap = txt.filter((t) => /Approval: \d+%/.test(t)).length, co = txt.filter((t) => /Confluence: \d+%/.test(t)).length;
    if (ap !== 2 || co !== 1) return `Approval x${ap}, Confluence x${co}`;
    if (!/rule-check score, not a win chance/.test(await pg.locator("main").innerText())) return "score note missing";
  });
  await T("select2", async () => {
    await tick(0); await tick(1); await settle();
    if (!(await bt()).includes("2 selected")) return "bar: " + (await bt());
    if (await realBtn.isDisabled()) return "real money disabled for two approved setups";
  });
  await T("tapcard", async () => {
    await cards.nth(2).locator("h3").click(); await settle();
    if (!(await bt()).includes("3 selected")) return "tap on card did not select: " + (await bt());
  });
  await T("mixed", async () => {
    if (!(await realBtn.isDisabled())) return "real money enabled with a non-approved row";
    if (!/approved setups only/.test(await bt())) return "no reason shown";
    if (await paperBtn.isDisabled()) return "paper disabled";
    await tick(2); await settle();
    if (!(await bt()).includes("2 selected")) return "untick failed";
  });
  if (mobile) await T("layout", async () => {
    const b = await bar.boundingBox(), nav = await pg.locator(".bottom-nav").boundingBox();
    if (b.y + b.height > nav.y + 1) return `bar ${b.y + b.height} overlaps nav ${nav.y}`;
    const pageW = await pg.evaluate(() => document.documentElement.scrollWidth);
    if (pageW > width + 1) return "page overflow " + pageW;
  });
  await T("real-warning", async () => {
    await realBtn.click(); await settle();
    if (!(await vis(".open-warn"))) return "no warning";
    if (!/Before you open this/.test(await warn.innerText())) return "wrong title";
    const cont = warn.getByRole("button", { name: "Continue" });
    if (!(await cont.isDisabled())) return "Continue enabled before ticking";
    if (await vis(".rt-ticket")) return "ticket opened before the warning was accepted";
    await warn.getByRole("checkbox").check();
    if (await cont.isDisabled()) return "Continue still disabled after ticking";
    await cont.click(); await settle();
    if (await vis(".open-warn")) return "warning still open";
    if (!(await pg.locator("[role=dialog]").first().isVisible())) return "real-money review did not open";
    await back(); // Back closes the review without placing anything
    if (await vis("[role=dialog]")) return "review still open after Back";
  });
  await T("real-every-time", async () => {
    await realBtn.click(); await settle();
    if (!(await vis(".open-warn"))) return "real warning not shown again";
    await warn.getByRole("button", { name: "Cancel" }).click(); await settle();
    if (await vis("[role=dialog]")) return "Cancel left a dialog open";
  });
  await T("paper-once", async () => {
    await paperBtn.click(); await settle();
    if (!(await vis(".open-warn"))) return "paper warning not shown the first time";
    await back(); // Back closes the warning
    if (await vis(".open-warn")) return "Back did not close the warning";
    await paperBtn.click(); await settle();
    await warn.getByRole("checkbox").check(); await warn.getByRole("button", { name: "Continue" }).click(); await settle();
    if (!(await vis(".rt-ticket"))) return "paper ticket did not open";
    const tk = await pg.locator(".rt-ticket").innerText();
    if (/Untested pattern/.test(tk)) return "untested warning shown on tested-edge picks";
    await back();
    if (await vis(".rt-ticket")) return "paper ticket still open after Back";
    await paperBtn.click(); await settle();
    if (await vis(".open-warn")) return "paper warning came back in the same session";
    if (!(await vis(".rt-ticket"))) return "paper ticket did not open the second time";
    await back();
  });
  const real = errs.filter((m) => !/Access is denied/.test(m)); if (real.length) note(run, "errors", false, [...new Set(real)].slice(0, 3).join(" | "));
  await done();
}

await suite("mobile 375", 375, true);
await suite("desktop 1280", 1280, false);
let bad = 0;
for (const r of results) { if (!r.ok) bad++; console.log(`${r.run.padEnd(13)} ${r.id.padEnd(16)} ${r.ok ? "PASS" : "FAIL"} ${r.msg}`); }
console.log(bad ? `FAILED ${bad}` : "ALL PASS");
process.exit(bad ? 1 : 0);
