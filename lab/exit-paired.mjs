// Paired exit test (Nov 29 2026): the same baseline entries managed with each exit rule, so only the exit differs.
// Uses lab/sprint5.ts records (each record carries its outcome under every exit variant). Usage: node lab/exit-paired.mjs <dir>
// Bar: the variant beats the baseline exit on the SAME trades with a paired t >= 2 in both halves and is better in both market types;
// plus the variant's own t >= 2 in each half and >= 100 trades per half.
import { readFileSync, readdirSync } from "node:fs";
const dir = process.argv[2];
const recs = readdirSync(dir).filter((f) => f.endsWith(".jsonl")).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))).sort((a, b) => a.t - b.t);
const by = new Map(); for (const r of recs) by.set(r.sym, [...(by.get(r.sym) ?? []), r]);
const base = []; for (const rs of by.values()) { let busy = -Infinity; for (const r of rs) { if (r.t <= busy) continue; base.push(r); busy = r.outs.base.x; } }
const cut = new Map(); for (const s of by.keys()) { const ts = base.filter((r) => r.sym === s).map((r) => r.t); cut.set(s, ts[Math.floor(ts.length * 0.7)] ?? Infinity); }
const half = (h) => base.filter((r) => (h === "old" ? r.t < cut.get(r.sym) : r.t >= cut.get(r.sym)));
const st = (x) => { const n = x.length, m = x.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / n); return { n, m, t: sd > 0 ? m / (sd / Math.sqrt(n)) : 0 }; };
const f = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(3)}`;
console.log(`# Paired exit test: ${base.length} baseline trades, same entries for every exit rule\n`);
for (const [k, label] of [["hold90", "time limit 90 bars (vs 60)"], ["thirds", "three legs: 1/3 T1, 1/3 T2, 1/3 trailed"], ["allT2", "single take-profit at T2 (nothing at T1)"], ["trailNone", "no trailing, break-even after T1 (experimental flag)"]]) {
  const res = {}; let pass = true; const why = [];
  for (const h of ["old", "recent"]) {
    const rs = half(h).filter((r) => r.outs[k]);
    const v = st(rs.map((r) => r.outs[k].r)), d = st(rs.map((r) => r.outs[k].r - r.outs.base.r));
    res[h] = { v, d };
    if (v.n < 100) { pass = false; why.push(`<100 trades (${h})`); }
    if (v.t < 2) { pass = false; why.push(`own t<2 (${h})`); }
    if (d.t < 2) { pass = false; why.push(`paired improvement t<2 (${h}: ${d.t.toFixed(2)})`); }
  }
  const kinds = ["stock/index", "commod"].map((kd) => { const rs = base.filter((r) => r.kind === kd && r.outs[k]); const d = st(rs.map((r) => r.outs[k].r - r.outs.base.r)); if (!(d.m > 0)) { pass = false; why.push(`not better in ${kd}`); } return `${kd} ${f(d.m)}R (t ${d.t.toFixed(2)})`; });
  console.log(`${label} -> ${pass ? "PASS" : "FAIL"}${why.length ? ` (${why.join("; ")})` : ""}`);
  for (const h of ["old", "recent"]) console.log(`   ${h === "old" ? "older 70%" : "newest 30%"}: n=${res[h].v.n} variant ${f(res[h].v.m)}R (t ${res[h].v.t.toFixed(2)}), improvement on the same trades ${f(res[h].d.m)}R (paired t ${res[h].d.t.toFixed(2)})`);
  console.log(`   by type, improvement: ${kinds.join(", ")}\n`);
}
