// The QM button can be dragged anywhere; a tap still opens the assistant; the spot is remembered.
import { chromium } from "playwright";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const srv = createServer((q, r) => { let p = join(dist, q.url.split("?")[0]); if (!existsSync(p) || q.url.split("?")[0].endsWith("/")) p = join(dist, "index.html"); r.writeHead(200, { "content-type": { ".js": "text/javascript", ".css": "text/css" }[extname(p)] ?? "text/html" }); r.end(readFileSync(p)); }).listen(4333);
const CHROME = process.env.CHROME ?? (process.platform === "win32" ? "C:/Program Files/Google/Chrome/Application/chrome.exe" : "/usr/bin/google-chrome");
const b = await chromium.launch({ executablePath: CHROME });
let fail = 0; const ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) fail++; };
for (const vp of [{ width: 390, height: 844, hasTouch: true }, { width: 1400, height: 900, hasTouch: false }]) {
  const ctx = await b.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: vp.hasTouch, serviceWorkers: "block" });
  await ctx.route(/supabase\.co|binance|fonts\./, (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ rows: [], quotes: {}, waiting: [], recent: [], candles: [], now: Date.now() }) }));
  await ctx.addInitScript(() => localStorage.setItem("viko:jkey", JSON.stringify("test-key")));
  const pg = await ctx.newPage(); pg.on("pageerror", (e) => console.log("page error:", e.message));
  await pg.goto("http://localhost:4333/#picks"); await pg.waitForTimeout(800);
  const fab = pg.locator(".qm-fab");
  const box0 = await fab.boundingBox();
  // drag up and to the left
  await pg.mouse.move(box0.x + 24, box0.y + 24); await pg.mouse.down();
  for (let i = 1; i <= 10; i++) await pg.mouse.move(box0.x + 24 - i * 15, box0.y + 24 - i * 30);
  await pg.mouse.up(); await pg.waitForTimeout(200);
  const box1 = await fab.boundingBox();
  ok(Math.abs(box1.x - (box0.x - 150)) < 3 && Math.abs(box1.y - (box0.y - 300)) < 3, `${vp.width}px: drag moves the button (${Math.round(box0.x)},${Math.round(box0.y)} -> ${Math.round(box1.x)},${Math.round(box1.y)})`);
  ok(!(await pg.locator(".qm-panel").count()), `${vp.width}px: dragging does not open the assistant`);
  // drag far off-screen: stays inside
  await pg.mouse.move(box1.x + 24, box1.y + 24); await pg.mouse.down(); await pg.mouse.move(-500, -500, { steps: 5 }); await pg.mouse.up();
  const box2 = await fab.boundingBox();
  ok(box2.x >= 0 && box2.y >= 0, `${vp.width}px: stays on screen when dragged past the edge`);
  await pg.reload(); await pg.waitForTimeout(800);
  const box3 = await fab.boundingBox();
  ok(Math.abs(box3.x - box2.x) < 2 && Math.abs(box3.y - box2.y) < 2, `${vp.width}px: position remembered after reload`);
  await fab.click(); await pg.waitForTimeout(300);
  ok((await pg.locator(".qm-panel").count()) === 1, `${vp.width}px: a tap still opens the assistant`);
  await ctx.close();
}
await b.close(); srv.close();
process.exit(fail ? 1 : 0);
