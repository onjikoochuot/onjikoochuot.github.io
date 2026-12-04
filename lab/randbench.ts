// Like-for-like benchmark (Dec 5 2026, queued by the Phase 1 alpha check): random long entries on ANY daily close above EMA200 in the
// edge markets, managed exactly like the live rule (lab/lib.ts manage(): T2-only, staged trail, gap-aware stops, 60-bar limit, costs),
// with the edge's MEDIAN geometry: stop 2.95 x ATR(14) below the close, target 1 at 2.02R, target 2 at 3.83R.
// If the wave-3 rule does not beat this, its timing/levels add nothing over "be long in an uptrend".
// Build: npx --prefix app esbuild lab/randbench.ts --bundle --platform=node --format=esm --outfile=lab/dist/randbench.mjs ; run: node lab/dist/randbench.mjs out.jsonl
import { appendFileSync, writeFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, EDGE_SYMS, type Candle } from "./lib";
const out = process.argv[2]; writeFileSync(out, "");
const STOP_ATR = 2.95, RR1 = 2.02, RR2 = 3.83;
for (const raw of EDGE_SYMS) {
  const sym = "yahoo:" + raw, kind = kindOf(sym);
  let c: Candle[]; try { c = (await yahooRaw(raw, "1d", "15y")).c; } catch (e) { console.log(sym, (e as Error).message); continue; }
  const k = 2 / 201; let e = c[0]?.c ?? 0; const ema: number[] = [], atr: number[] = []; let a = 0;
  c.forEach((b, i) => { e = i ? b.c * k + e * (1 - k) : b.c; ema.push(e); const tr = i ? Math.max(b.h - b.l, Math.abs(b.h - c[i - 1].c), Math.abs(b.l - c[i - 1].c)) : b.h - b.l; a = i < 14 ? (a * i + tr) / (i + 1) : (a * 13 + tr) / 14; atr.push(a); });
  const lines: string[] = [];
  for (let i = 220; i < c.length - 1; i++) {
    if (!(c[i].c > ema[i]) || !(atr[i] > 0)) continue;
    const risk = STOP_ATR * atr[i], s = { dir: "long" as const, stop: c[i].c - risk, target1: c[i].c + RR1 * risk, target2: c[i].c + RR2 * risk };
    const m = manage(c, i, s, sym, 60, true, false); if (!m) continue;
    lines.push(JSON.stringify({ sym, kind, t: c[i].t, rNet: +m.rNet.toFixed(4), bars: m.bars, how: m.how }));
  }
  appendFileSync(out, lines.join("\n") + "\n"); console.log(sym, lines.length);
}
