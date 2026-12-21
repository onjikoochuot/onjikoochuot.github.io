// Study (Dec 21 2026): Wyckoff spring at the wave-2 low, as a filter on edge trades. PRE-REGISTERED before running:
//   Support = the low of any earlier swing low (lowest of 2 bars each side) after the wave-1 start and at least 5 bars before the wave-2 low.
//   springA (primary) = the wave-2 low dips under such a support by at most 1 ATR(14), and a close is back above it within 3 bars (wave-2 bar included).
//   springB (strict)  = same, but the wave-2 bar itself closes back above.
// Only bars up to the entry bar are used. Entries and exit = the live rule (same replay as timestop.ts).
// Keep only if the kept trades pass the CLAUDE.md bar (>= 100 per half, t >= 2 in both halves), beat the unfiltered rule in both halves and both
// market types, and kept-vs-dropped Welch t >= 2 overall. Entries from Dec 17 2024 on (owner's holdout) are counted, never scored.
// Build: npx --prefix app esbuild lab/spring.ts --bundle --platform=node --format=esm --outfile=lab/dist/spring.mjs ; run: node lab/dist/spring.mjs <part> <parts> <out.jsonl>
import { analyze } from "../app/src/engine/analyze";
import { writeFileSync, appendFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, EDGE_SYMS } from "./lib";
import type { Candle } from "./lib";
const atrAt = (w: Candle[], i: number) => { let s = 0; for (let k = i - 13; k <= i; k++) s += Math.max(w[k].h - w[k].l, Math.abs(w[k].h - w[k - 1].c), Math.abs(w[k].l - w[k - 1].c)); return s / 14; };
export function spring(w: Candle[], i0: number, i2: number, back: number): boolean {
  if (i2 < 15) return false;
  const atr = atrAt(w, i2), lo = w[i2].l;
  for (let k = Math.max(2, i0 + 1); k <= i2 - 5; k++) {
    const p = w[k].l; if (![k - 2, k - 1, k + 1, k + 2].every((j) => w[j].l >= p)) continue;
    if (!(lo < p && p - lo <= atr)) continue;
    for (let j = i2; j <= Math.min(w.length - 1, i2 + back); j++) if (w[j].c > p) return true;
  }
  return false;
}
if (process.argv[4]) {
  const [part, parts, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
  writeFileSync(out, "");
  for (const raw of EDGE_SYMS.filter((_, i) => i % parts === part)) {
    const sym = "yahoo:" + raw; let n = 0, bad = 0;
    const { c } = await yahooRaw(raw, "1d", "15y");
    if (c.length < 400) { console.log(sym, "too short", c.length); continue; }
    let busy = -1;
    for (let i = 300; i < c.length - 2; i++) {
      if (i <= busy) continue;
      const w = c.slice(Math.max(0, i + 1 - 900), i + 1);
      const s = analyze(w, "1d", undefined, sym).setups.find((x) => x.triggered && !x.hardFail && x.verdict === "APPROVED" && x.rr1 >= 1.5);
      if (!s) continue;
      const base = manage(c, i, s, sym, 60); if (!base) continue;
      const l0 = s.labels.find((x) => x.text === "0"), l2 = s.labels.find((x) => x.text === "2");
      if (!l0 || !l2 || Math.abs(w[l2.i]?.l - l2.p) > 1e-6 * l2.p) bad++;
      const A = !!l0 && !!l2 && spring(w, l0.i, l2.i, 3), B = !!l0 && !!l2 && spring(w, l0.i, l2.i, 0);
      appendFileSync(out, JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, r: base.rNet, A, B }) + "\n"); n++;
      busy = i + Math.max(1, base.bars);
    }
    console.log(sym, c.length, n, bad ? `LABEL MISMATCH ${bad}` : "");
  }
}
