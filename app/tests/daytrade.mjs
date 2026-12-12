// Day trading page: opens, shows the honest warning and five rule cards, switches markets, no page errors or sideways scroll.
// Run: npx vite build && node tests/daytrade.mjs     (env: CHROME)
import { start, sleep } from "./_h.mjs";

const results = [];
for (const [run, width, mobile] of [["mobile", 375, true], ["desktop", 1280, false]]) {
  const { pg, errs, done, url } = await start({ width, mobile });
  const check = (id, ok, msg = "") => results.push({ run, id, ok, msg });
  try {
    await pg.goto(url + "#day", { waitUntil: "load" }); await sleep(1500);
    check("heading", await pg.getByRole("heading", { name: "Day trading" }).first().isVisible());
    check("honest warning", await pg.getByText("none of these rules passed").first().isVisible());
    await pg.waitForFunction(() => document.querySelectorAll(".view .dt-rule h3").length === 5, null, { timeout: 15000 });
    check("five rule cards", true);
    check("all signals list", await pg.getByRole("heading", { name: "All signals today" }).isVisible());
    check("timeline", (await pg.locator(".dt-next li").count()) >= 12);
    const closedCard = await pg.locator(".dt-closed").count(), watching = await pg.locator(".dt-watch").count();
    check("closed countdown or live watching", closedCard === 1 ? /reopens .* Nairobi, in \d/.test(await pg.locator(".dt-closed h3").innerText()) : watching > 0, `closed=${closedCard} watch=${watching}`);
    check("practice history section", (await pg.getByText("Your practice trades").count()) === 5);
    await pg.waitForFunction(() => !/Checking all five markets/.test(document.querySelector(".dt-all")?.textContent ?? ""), null, { timeout: 30000 });
    check("all five markets loaded", true);
    await pg.getByRole("radio", { name: "Copper" }).click(); await sleep(1500);
    check("copper selected", (await pg.getByRole("radio", { name: "Copper" }).getAttribute("aria-checked")) === "true");
    check("still five cards", (await pg.locator(".view .dt-rule h3").count()) === 5);
    check("lab result shown", await pg.getByText("13-year test").first().isVisible());
    check("no sideways scroll", await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
    check("no page errors", errs.length === 0, errs.join(" | "));
  } catch (e) { check("threw", false, String(e.message).split("\n")[0]); }
  await done();
}
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"} [${r.run}] ${r.id}${r.msg ? " - " + r.msg : ""}`);
console.log(results.every((r) => r.ok) ? "ALL PASS" : "SOME FAILED");
process.exit(results.every((r) => r.ok) ? 0 : 1);
