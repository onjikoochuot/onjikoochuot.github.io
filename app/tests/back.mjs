// Back-button flows (a-j) on a 375px phone and a 1280px desktop, using real clicks and page.goBack().
// Run: npx vite build && node tests/back.mjs     (env: CHROME)
import { start, sleep } from "./_h.mjs";

const results = [];
const note = (run, id, ok, msg = "") => { results.push({ run, id, ok, msg }); };

async function suite(run, width, mobile) {
  const { pg, hashOf, errs, done, url } = await start({ width, mobile });
  const settle = () => sleep(450);
  const back = async () => { await pg.goBack().catch(() => {}); await settle(); };
  const h1 = async () => ((await pg.locator(".toolbar h1").first().textContent({ timeout: 2000 }).catch(() => "")) ?? "").replace(/Apple|Microsoft|Home Depot.*/g, "").trim();
  const tfOn = async () => (await pg.locator(".seg button[aria-checked=true]").first().textContent().catch(() => "")) ?? "";
  const vis = async (sel) => pg.locator(sel).first().isVisible().catch(() => false);
  const lit = async () => ((await pg.locator(mobile ? ".bottom-nav .on span" : ".tabs a.on").first().textContent().catch(() => "")) ?? "").trim();
  const fresh = async (hash) => { await pg.goto(url + "#x", { waitUntil: "load" }); await pg.evaluate(() => localStorage.clear()); await pg.goto("about:blank"); await pg.goto(url + hash, { waitUntil: "load" }); await sleep(1200); };
  const openRail = async () => { if (mobile) { await pg.click(".rail-toggle"); await sleep(300); } };
  const pickRail = async (label) => { await openRail(); await pg.locator(".rail-list li button", { has: pg.locator(`b:text-is("${label}")`) }).first().click(); await settle(); };
  const openMore = async () => { await pg.click(".bottom-nav button"); await sleep(300); };
  const moreItem = async (txt) => { await openMore(); await pg.locator(".sheet-item", { hasText: txt }).first().click(); await settle(); };
  const gotoTab = async (txt) => { if (mobile) await pg.locator(".bottom-nav a", { hasText: txt }).first().click(); else await pg.locator(".tabs a", { hasText: txt }).first().click(); await settle(); };
  const openSettings = async () => { if (mobile) { await openMore(); await pg.locator(".sheet-item", { hasText: "Settings" }).click(); } else await pg.locator(".top-actions button", { hasText: /Settings/ }).click(); await sleep(300); };
  const T = async (id, fn) => { try { const m = await fn(); note(run, id, !m, m || ""); } catch (e) { note(run, id, false, "threw: " + String(e.message).split("\n")[0]); } };

  await T("a", async () => {
    await fresh("#picks");
    if (!hashOf().includes("picks")) return "not on picks";
    await pg.locator("button", { hasText: "Open chart" }).first().click(); await settle();
    if (!hashOf().startsWith("#analyse")) return "did not open analyse: " + hashOf();
    await back();
    if (hashOf() !== "#picks") return "after back hash=" + hashOf();
    if (!(await pg.locator("main").innerText()).includes("Open chart")) return "picks content missing";
  });
  await T("b", async () => {
    await fresh("#analyse");
    await pg.locator(".seg button", { hasText: /^1h$/ }).click(); await settle();
    const a = await h1(); const tfA = await tfOn();
    await pickRail("MSFT"); const b = await h1();
    if (a === b) return "market did not change";
    await back();
    const a2 = await h1(); const tf2 = await tfOn();
    if (a2 !== a || tf2 !== tfA) return `back gave ${a2}/${tf2}, wanted ${a}/${tfA} (hash ${hashOf()})`;
  });
  if (mobile) await T("c", async () => {
    await fresh("#analyse"); const h0 = hashOf();
    await openMore(); if (!(await vis(".more-sheet"))) return "sheet did not open";
    await back();
    if (await vis(".more-sheet")) return "sheet still open after back";
    if (hashOf() !== h0 || await lit() !== "Analyse") return `left the page: ${hashOf()} lit=${await lit()}`;
  });
  if (mobile) await T("d", async () => {
    await fresh("#analyse"); const h0 = hashOf();
    await openRail(); if (!(await vis(".rail.open"))) return "rail did not open";
    await back();
    if (await vis(".rail.open")) return "rail still open after back";
    if (hashOf() !== h0) return "left the page: " + hashOf();
  });
  await T("e", async () => {
    await fresh("#analyse"); const h0 = hashOf();
    await openSettings(); if (!(await vis("#set-h"))) return "settings did not open";
    await back();
    if (await vis("#set-h")) return "settings still open after back";
    if (hashOf() !== h0) return "left the page: " + hashOf();
  });
  await T("f", async () => {
    await fresh("#analyse"); const h0 = hashOf();
    await pg.click(".buy-btn"); await sleep(300); if (!(await vis("#ot-h"))) return "ticket did not open";
    await back();
    if (await vis("#ot-h")) return "ticket still open after back";
    if (hashOf() !== h0) return "left the page: " + hashOf();
  });
  await T("g", async () => {
    await fresh("#analyse"); const h0 = hashOf();
    await pg.click(".qm-fab"); await sleep(300); if (!(await vis(".qm-panel"))) return "QM did not open";
    await back();
    if (await vis(".qm-panel")) return "QM still open after back";
    if (hashOf() !== h0) return "left the page: " + hashOf();
  });
  await T("h", async () => {
    await fresh("#analyse");
    const steps = [["Try a trade", "#try", /try/i], ["Daily Money", "#dm", /daily money|money/i], ["Approve trades", "#approve", /approve/i]];
    for (const [txt] of steps) { if (mobile) await moreItem(txt); else await pg.locator(".tabs a", { hasText: txt }).first().click(); await settle(); }
    const want = ["#approve", "#dm", "#try", "#analyse"];
    for (let i = 0; i < 4; i++) {
      if (i > 0) await back();
      const hh = hashOf();
      if (!hh.startsWith(want[i])) return `step ${i}: hash ${hh}, wanted ${want[i]}`;
      const l = await lit();
      const wantLit = want[i] === "#analyse" ? "Analyse" : mobile ? "More" : null;
      if (wantLit && l !== wantLit) return `step ${i}: highlight "${l}", wanted ${wantLit}`;
      if (!mobile) { const w = { "#approve": "Approve trades", "#dm": "Daily Money", "#try": "Try a trade", "#analyse": "Analyse" }[want[i]]; if (l !== w) return `step ${i}: highlight "${l}", wanted ${w}`; }
      const body = (await pg.locator("main").innerText()).slice(0, 4000);
      const rx = [steps[2][2], steps[1][2], steps[0][2], /AAPL/][i];
      if (!rx.test(body)) return `step ${i}: content does not match ${want[i]}`;
    }
  });
  await T("i", async () => {
    const check = async (name, open, close) => {
      await fresh("#picks"); await gotoTab("Analyse"); const h0 = hashOf();
      await open(); await close(); await settle();
      await back();
      if (hashOf() !== "#picks") return `${name}: after close+back hash=${hashOf()} (from ${h0}), wanted #picks`;
      return "";
    };
    const cases = [
      ["settings", openSettings, async () => { await pg.locator(".sheet .btn.primary", { hasText: "Done" }).click(); }],
      ["ticket", async () => { await pg.click(".buy-btn"); await sleep(300); }, async () => { await pg.locator(".modal button", { hasText: "Cancel" }).first().click(); }],
      ["qm", async () => { await pg.click(".qm-fab"); await sleep(300); }, async () => { await pg.click(".qm-fab").catch(() => {}); await pg.keyboard.press("Escape"); }],
    ];
    if (mobile) {
      cases.push(["more", openMore, async () => { await pg.click(".more-x"); }]);
      cases.push(["rail", openRail, async () => { await pg.locator(".rail-head .link").click(); }]);
    }
    for (const [n, o, c] of cases) { const m = await check(n, o, c); if (m) return m; }
  });
  await T("j", async () => {
    await fresh("#picks");
    if (!(await pg.locator("main").innerText()).includes("Open chart")) return "deep link #picks did not load Picks";
    await pg.reload({ waitUntil: "load" }); await sleep(1000);
    if (hashOf() !== "#picks" || !(await pg.locator("main").innerText()).includes("Open chart")) return "reload lost picks";
    await pg.locator("button", { hasText: "Open chart" }).first().click(); await settle();
    const hh = hashOf(); const a = await h1(); const tf = await tfOn();
    await pg.reload({ waitUntil: "load" }); await sleep(1200);
    if (!hashOf().startsWith("#analyse") || await h1() !== a || await tfOn() !== tf) return `reload on analyse changed ${a}/${tf} (${hh}) -> ${await h1()}/${await tfOn()} (${hashOf()})`;
    await fresh("#paper");
    await pg.reload({ waitUntil: "load" }); await sleep(800);
    if (hashOf() !== "#paper") return "reload on paper lost page";
  });
  const real = errs.filter((m) => !/Access is denied/.test(m)); if (real.length) note(run, "errors", false, [...new Set(real)].slice(0, 3).join(" | "));
  await done();
}

await suite("mobile 375", 375, true);
await suite("desktop 1280", 1280, false);
let bad = 0;
for (const r of results) { if (!r.ok) bad++; console.log(`${r.run.padEnd(13)} ${r.id.padEnd(6)} ${r.ok ? "PASS" : "FAIL"} ${r.msg}`); }
console.log(bad ? `FAILED ${bad}` : "ALL PASS");
process.exit(bad ? 1 : 0);
