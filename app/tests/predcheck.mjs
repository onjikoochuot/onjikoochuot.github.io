// Prediction check page: opens from the menu route, runs on stubbed candles, shows a result card per timeframe, no page errors.
// Run: npx vite build && node tests/predcheck.mjs     (env: CHROME)
import { start, sleep } from "./_h.mjs";

const results = [];
for (const [run, width, mobile] of [["mobile", 375, true], ["desktop", 1280, false]]) {
  const { pg, errs, done, url } = await start({ width, mobile });
  const check = (id, ok, msg = "") => results.push({ run, id, ok, msg });
  try {
    await pg.goto(url + "#check", { waitUntil: "load" }); await sleep(1200);
    check("heading", await pg.getByText("Prediction check: was the app right").first().isVisible());
    await pg.getByRole("button", { name: "Run check" }).click();
    await pg.waitForFunction(() => [...document.querySelectorAll("button")].some((b) => b.textContent === "Run check" && !b.disabled), null, { timeout: 60000 });
    const cards = await pg.locator(".view .card h3").allInnerTexts();
    check("three timeframe cards", cards.length === 3, JSON.stringify(cards));
    check("no error line", !(await pg.locator(".view .err").count()), await pg.locator(".view .err").first().innerText().catch(() => ""));
    const wide = await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    check("no sideways scroll", wide);
    check("no page errors", errs.length === 0, errs.join(" | "));
  } catch (e) { check("threw", false, String(e.message).split("\n")[0]); }
  await done();
}
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} [${r.run}] ${r.id}${r.msg ? " - " + r.msg : ""}`);
console.log(results.every((r) => r.ok) ? "ALL PASS" : "SOME FAILED");
process.exit(results.every((r) => r.ok) ? 0 : 1);
