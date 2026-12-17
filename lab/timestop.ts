// Study (Dec 17 2026): time stop on edge trades. PRE-REGISTERED before running:
//   base = the live rule (T2-only, staged trail, gap-aware, 60-bar limit). ts10 / ts20 / ts30 = close at the bar's close when, after N daily bars,
//   the best price has not yet reached halfway from entry to target 1. Same entries for every exit (busy window from base).
// Keep only if, against base on the same trades: paired t >= 2 in the older 70% AND the newer 30%, better in both market types, own t >= 2, >= 100 trades per half.
// The owner's holdout (entries from Dec 17 2024 on; overhaul plan, section 7) is not used: rows are written but only counted, never scored, here.
// Build: npx --prefix app esbuild lab/timestop.ts --bundle --platform=node --format=esm --outfile=lab/dist/timestop.mjs ; run: node lab/dist/timestop.mjs <part> <parts> <out.jsonl>
import { analyze } from "../app/src/engine/analyze";
import { writeFileSync, appendFileSync } from "node:fs";
import { yahooRaw, manage, kindOf, EDGE_SYMS } from "./lib";
const [part, parts, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
writeFileSync(out, "");
for (const raw of EDGE_SYMS.filter((_, i) => i % parts === part)) {
  const sym = "yahoo:" + raw; let n = 0;
  const { c } = await yahooRaw(raw, "1d", "15y");
  if (c.length < 400) { console.log(sym, "too short", c.length); continue; }
  let busy = -1;
  for (let i = 300; i < c.length - 2; i++) {
    if (i <= busy) continue;
    const s = analyze(c.slice(Math.max(0, i + 1 - 900), i + 1), "1d", undefined, sym).setups.find((x) => x.triggered && !x.hardFail && x.verdict === "APPROVED" && x.rr1 >= 1.5);
    if (!s) continue;
    const base = manage(c, i, s, sym, 60); if (!base) continue;
    const half = c[i].c + (s.target1 - c[i].c) / 2, outs: Record<string, number> = { base: base.rNet };
    for (const N of [10, 20, 30]) {
      const reached = c.slice(i + 1, i + 1 + N).some((b) => b.h >= half);
      outs["ts" + N] = reached || base.bars <= N ? base.rNet : manage(c, i, s, sym, N)!.rNet;
    }
    appendFileSync(out, JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, bars: base.bars, open: i + 60 >= c.length && base.how === "time", outs }) + "\n"); n++;
    busy = i + Math.max(1, base.bars);
  }
  console.log(sym, c.length, n);
}
