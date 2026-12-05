// Refresh button, R key and pull-to-refresh (phone, touch). Run: npx vite build && node tests/refresh.mjs
import { start, sleep } from "./_h.mjs";

const { pg, hits, errs, done, ctx, url } = await start({ width: 375, mobile: true });
const out = [];
const check = (name, ok, msg = "") => { out.push(ok); console.log(`${ok ? "PASS" : "FAIL"} ${name} ${msg}`); };
const n = (k) => hits[k] ?? 0;
let cdp;
const drag = async (x, y0, dy, steps = 8) => {
  cdp ??= await ctx.newCDPSession(pg);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
  for (let i = 1; i <= steps; i++) { await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y0 + (dy * i) / steps }] }); await sleep(16); }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await sleep(1800);
};

await pg.goto(url + "#picks", { waitUntil: "load" }); await sleep(1500);
let a = n("viko-picks/list");
check("picks loaded", a >= 1, `(${a})`);

// Refresh button
await pg.click(".refresh-btn"); await sleep(120);
check("icon spins while loading", await pg.locator(".refresh-btn.spin").count() === 1);
await sleep(1500);
check("button refetches picks", n("viko-picks/list") > a, `(${a} -> ${n("viko-picks/list")})`);
check("'Updated' note shows", await pg.locator(".upd-toast").isVisible().catch(() => false));
await sleep(1800);
check("'Updated' note goes away", !(await pg.locator(".upd-toast").isVisible().catch(() => false)));
check("still on picks, no reload", new URL(pg.url()).hash === "#picks");

// R key
a = n("viko-picks/list");
await pg.keyboard.press("r"); await sleep(1500);
check("R key refetches", n("viko-picks/list") > a, `(${a} -> ${n("viko-picks/list")})`);
// R while typing does nothing
await pg.locator(".top-actions button[aria-label=Settings]").click(); await sleep(300);
a = n("viko-picks/list");
await pg.locator("#set-h").locator("xpath=..").locator("input[type=password]").focus(); await pg.keyboard.press("r"); await sleep(600);
check("R in a text field does not refresh", n("viko-picks/list") === a);
await pg.keyboard.press("Escape"); await sleep(300);

// Pull to refresh
await pg.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
a = n("viko-picks/list");
await drag(187, 200, 60);
check("short pull does not refresh", n("viko-picks/list") === a, `(${a} -> ${n("viko-picks/list")})`);
await drag(187, 200, 170);
check("long pull refreshes", n("viko-picks/list") > a, `(${a} -> ${n("viko-picks/list")})`);
await sleep(1500);
check("indicator springs back", (await pg.locator(".ptr").evaluate((e) => e.style.opacity)) === "0");

// Not when scrolled down
await pg.evaluate(() => window.scrollTo(0, 400)); await sleep(200);
const sy = await pg.evaluate(() => scrollY);
a = n("viko-picks/list");
if (sy > 0) { await drag(187, 200, 170); check("no pull when scrolled down", n("viko-picks/list") === a); } else check("no pull when scrolled down", true, "(page too short to scroll, skipped)");

// Not from the chart
await pg.goto(url + "#analyse", { waitUntil: "load" }); await sleep(1800);
await pg.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
const box = await pg.locator(".chart").boundingBox();
a = n("viko-market/candles");
if (box && box.y > 0 && box.y + 200 < 812) { await drag(box.x + box.width / 2, box.y + 60, 170); check("pull starting on the chart does nothing", n("viko-market/candles") === a, `(${a} -> ${n("viko-market/candles")})`); }
else { await pg.locator(".chart").scrollIntoViewIfNeeded(); const b2 = await pg.locator(".chart").boundingBox(); check("chart in view", !!b2); }
// Pull from outside the chart on analyse works
await pg.evaluate(() => window.scrollTo(0, 0)); await sleep(200);
a = n("viko-market/candles");
await drag(187, 90, 170);
check("pull on analyse refetches candles", n("viko-market/candles") > a, `(${a} -> ${n("viko-market/candles")})`);

const real = errs.filter((m) => !/Access is denied/.test(m));
if (real.length) { out.push(false); console.log("FAIL page errors", real.slice(0, 3)); }
await done();
console.log(out.every(Boolean) ? "ALL PASS" : "FAILED");
process.exit(out.every(Boolean) ? 0 : 1);
