// Re-run the tested edge with each market's REAL overnight financing (Nov 29 2026).
// Usage: node lab/financing-report.mjs <dir with sprint5 s5_*.jsonl> <financing.json>
// financing.json = the stored result of viko-auto /financing (Brokers page → Financing card → read rates), i.e. { rates: { "yahoo:AAPL": { annual: 0.06 }, ... } }.
// Each baseline trade (live-like replay of today's rule, gap-aware) pays annual × its own calendar days held / its own stop distance, in R.
// Then: the bar per market type (>=100 trades per half, t >= 2 in both halves), and per market the net R (its trades are too few for the bar on its own;
// the app excludes a market when the type's edge minus its financing over a typical hold is <= 0, see app/src/engine/financing.ts).
import { readFileSync, readdirSync } from "node:fs";
const [dir, ratesFile] = process.argv.slice(2);
const fin = JSON.parse(readFileSync(ratesFile, "utf8")), rates = Object.fromEntries(Object.entries(fin.rates ?? fin).map(([k, v]) => [k, typeof v === "number" ? v : v?.annual ?? null]));
const recs = readdirSync(dir).filter((f) => f.endsWith(".jsonl")).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l))).sort((a, b) => a.t - b.t);
const by = new Map(); for (const r of recs) by.set(r.sym, [...(by.get(r.sym) ?? []), r]);
const base = []; for (const rs of by.values()) { let busy = -Infinity; for (const r of rs) { if (r.t <= busy) continue; base.push(r); busy = r.outs.base.x; } }
const cut = new Map(); for (const s of by.keys()) { const ts = base.filter((r) => r.sym === s).map((r) => r.t); cut.set(s, ts[Math.floor(ts.length * 0.7)] ?? Infinity); }
const net = (r) => { const a = rates[r.sym]; return r.outs.base.r - (typeof a === "number" ? (a * (r.outs.base.x - r.t)) / 86400 / 365 / r.stopPct : 0); };
const st = (x) => { const n = x.length; if (!n) return { n: 0, m: 0, t: 0 }; const m = x.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / n); return { n, m, t: sd > 0 ? m / (sd / Math.sqrt(n)) : 0 }; };
const S = (s) => `n=${s.n} avgR=${s.m >= 0 ? "+" : ""}${s.m.toFixed(3)} t=${s.t.toFixed(2)}`;
const known = Object.values(rates).filter((v) => typeof v === "number").length;
console.log(`# Edge with your broker's financing: ${known} markets with a known rate (unknown = not charged)\n`);
for (const kind of ["all", "stock/index", "commod"]) {
  const rs = base.filter((r) => kind === "all" || r.kind === kind), o = rs.filter((r) => r.t < cut.get(r.sym)), n = rs.filter((r) => r.t >= cut.get(r.sym));
  const so = st(o.map(net)), sn = st(n.map(net)), pass = so.n >= 100 && sn.n >= 100 && so.t >= 2 && sn.t >= 2;
  console.log(`${kind.padEnd(12)} older ${S(so)} | newest ${S(sn)} -> ${kind === "all" ? (pass ? "PASS" : "FAIL") : `information (${pass ? "would pass" : "below the bar on its own"}; per-type halves are small)`}`);
}
console.log("\nPer market (net R after its financing; markets <= 0 are excluded in the app):");
for (const [sym, rs] of [...by.entries()].sort()) {
  const tr = base.filter((r) => r.sym === sym), s = st(tr.map(net)), a = rates[sym];
  console.log(`  ${sym.padEnd(18)} financing ${typeof a === "number" ? `${(a * 100).toFixed(2)}%/yr` : "unknown".padStart(9)}  ${S(s)}${s.m <= 0 && typeof a === "number" ? "  <- loses after financing" : ""}`);
}
