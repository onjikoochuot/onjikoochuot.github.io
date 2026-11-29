// Study (Nov 29 2026): act on the still-forming daily candle (what the live app does) vs wait for it to close.
// For every day with hourly data (Yahoo keeps about 730 days), two independent streams on the same markets and days:
//   closed:  engine sees the finished day; entry at its close (what the lab, and the tested edge, always assumed).
//   forming: engine sees the day only up to the middle of its session (built from hourly bars); entry at that price;
//            the rest of the day becomes its own bar, so a stop hit later that day still counts.
// Only APPROVED setups (today's testedEdge rule) are recorded. Gap-aware stop fills. One trade at a time per stream.
// Usage: node lab/dist/formstudy.mjs out.jsonl SYM1,SYM2,...
import { analyze } from "../app/src/engine/analyze";
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, type Candle } from "./lib";

const [out, list] = process.argv.slice(2);
writeFileSync(out, "");
const agg = (xs: Candle[], t: number): Candle => ({ t, o: xs[0].o, h: Math.max(...xs.map((x) => x.h)), l: Math.min(...xs.map((x) => x.l)), c: xs[xs.length - 1].c, v: xs.reduce((a, x) => a + x.v, 0) });
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now();
  let d, h; try { d = await yahooRaw(raw, "1d", "15y"); h = await yahooRaw(raw, "60m", "730d"); } catch (e) { console.log(sym, (e as Error).message); continue; }
  const day = (t: number, off: number) => Math.floor((t + off) / 86400);
  const hours = new Map<number, Candle[]>();
  for (const x of h.c) { const k = day(x.t, h.gmtoffset); if (!hours.has(k)) hours.set(k, []); hours.get(k)!.push(x); }
  const c = d.c;
  let busyC = -1, busyF = -1, nC = 0, nF = 0;
  for (let D = 300; D < c.length - 2; D++) {
    const hs = hours.get(day(c[D].t, d.gmtoffset));
    if (!hs || hs.length < 3) continue;
    if (D > busyC) {
      const a = analyze(c.slice(D + 1 - 900, D + 1), "1d", undefined, sym);
      const s = a.setups.find((x) => x.verdict === "APPROVED");
      if (s) { const m = manage(c, D, s, sym, 60); if (m) { appendFileSync(out, JSON.stringify({ stream: "closed", sym, kind: kindOf(sym), t: c[D].t, r: m.rNet }) + "\n"); nC++; busyC = D + Math.max(1, m.bars); } }
    }
    if (D > busyF) {
      const cut = Math.ceil(hs.length / 2);
      const part = agg(hs.slice(0, cut), c[D].t), rest = agg(hs.slice(cut), c[D].t + 1);
      const a = analyze([...c.slice(D + 1 - 900, D), part], "1d", undefined, sym);
      const s = a.setups.find((x) => x.verdict === "APPROVED");
      if (s) {
        const ser = [...c.slice(0, D), part, rest, ...c.slice(D + 1)];
        const m = manage(ser, D, s, sym, 61);
        if (m) { appendFileSync(out, JSON.stringify({ stream: "forming", sym, kind: kindOf(sym), t: c[D].t, r: m.rNet }) + "\n"); nF++; busyF = D + Math.max(1, m.bars - 1); }
      }
    }
  }
  console.log(`${sym}: closed ${nC}, forming ${nF}, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
