// Study (Nov 29 2026): stop fills on gaps. Replays the daily engine exactly like run.ts on the tested-edge markets and
// manages every tradeable setup twice: stop filled at the stop price (old lab) and at the worse of stop and the bar's open.
// Usage: node lab/dist/gapstudy.mjs out.jsonl SYM1,SYM2,...   (Yahoo symbols without the "yahoo:" prefix)
import { analyze } from "../app/src/engine/analyze";
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, manage, kindOf } from "./lib";

const [out, list] = process.argv.slice(2);
writeFileSync(out, "");
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now();
  let c; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  if (c.length < 400) { console.log(sym, "too short"); continue; }
  let busy = -1, n = 0;
  for (let i = 300; i < c.length - 2; i++) {
    if (i <= busy) continue;
    const a = analyze(c.slice(Math.max(0, i + 1 - 900), i + 1), "1d", undefined, sym);
    const s = a.setups.find((x) => x.triggered && !x.hardFail && x.verdict !== "NO TRADE" && x.rr1 >= 1.5);
    if (!s) continue;
    const m0 = manage(c, i, s, sym, 60, false, true), m1 = manage(c, i, s, sym, 60, true, true); // old half-at-T1 exits, to reproduce the published figures
    if (!m0 || !m1) continue;
    const atr = a.ind.atr[a.ind.atr.length - 1];
    const stopAtr = atr ? Math.abs(c[i].c - s.stop) / atr : 0;
    const ema = s.checks.find((k) => k.id === "i-ema200")?.pass === true;
    // oldEdge = the audit.py definition the 997-trade figure came from; approved = today's rule (adds the 7× ATR cap)
    const oldEdge = s.dir === "long" && s.name === "Wave 3 entry" && ema && stopAtr >= 1.5;
    if (oldEdge || s.verdict === "APPROVED") { appendFileSync(out, JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, oldEdge, approved: s.verdict === "APPROVED", stopAtr: +stopAtr.toFixed(2), r0: m0.rNet, r1: m1.rNet, how: m1.how }) + "\n"); n++; }
    busy = i + Math.max(1, Math.min(m0.bars, 60));
  }
  console.log(`${sym}: ${c.length} candles, ${n} edge rows, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
