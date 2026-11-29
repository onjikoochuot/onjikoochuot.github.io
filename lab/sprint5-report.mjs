// Sprint 5 report: simulate each variation offline from lab/sprint5.ts records, one variable at a time, and judge it against the bar.
// Usage: node lab/sprint5-report.mjs <dir with s5_*.jsonl>
// Bar (CLAUDE.md, applied exactly as in earlier README entries): >=100 trades in each half (older 70% / newest 30% of time, cut per market
// at the 70% point of that market's BASELINE trades, the same calendar cut for every variant), the variant's own t >= 2 in each half,
// and better than the baseline in both halves AND in both market types (stocks/indices, commodities). The t of the improvement itself
// (Welch, variant minus baseline) is reported as information: many variants are tried, so a pass with a small improvement t is fragile.
import { readFileSync, readdirSync } from "node:fs";
const dir = process.argv[2];
const recs = readdirSync(dir).filter((f) => f.endsWith(".jsonl")).flatMap((f) => readFileSync(`${dir}/${f}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)));
recs.sort((a, b) => a.t - b.t);
const bySym = new Map(); for (const r of recs) bySym.set(r.sym, [...(bySym.get(r.sym) ?? []), r]);

const stat = (x) => { const n = x.length; if (!n) return { n: 0, win: 0, avgR: 0, t: 0, sd: 0 }; const m = x.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / n); return { n, win: x.filter((v) => v > 0).length / n, avgR: m, t: sd > 0 ? m / (sd / Math.sqrt(n)) : 0, sd }; };
const welchT = (a, b) => { const A = stat(a), B = stat(b); const se = Math.sqrt(A.sd ** 2 / Math.max(1, A.n) + B.sd ** 2 / Math.max(1, B.n)); return se > 0 ? (A.avgR - B.avgR) / se : 0; };

/** One trade at a time per market: the first record (engine ranking order) that passes the filter after the previous trade's exit. */
function sim(filter = () => true, exit = "base") {
  const out = [];
  for (const [sym, rs] of bySym) {
    let busy = -Infinity;
    for (const r of rs) {
      if (r.t <= busy || !filter(r)) continue;
      const o = r.outs[exit]; if (!o) continue;
      out.push({ ...r, r: o.r, x: o.x }); busy = o.x;
    }
  }
  return out;
}
const baseTrades = sim();
const cut = new Map(); for (const sym of bySym.keys()) { const ts = baseTrades.filter((r) => r.sym === sym).map((r) => r.t); cut.set(sym, ts.length ? ts[Math.floor(ts.length * 0.7)] ?? Infinity : Infinity); }
const half = (rs, h) => rs.filter((r) => (h === "old" ? r.t < cut.get(r.sym) : r.t >= cut.get(r.sym)));
const KINDS = ["stock/index", "commod"];
const f3 = (v) => `${v >= 0 ? "+" : ""}${v.toFixed(3)}`;

const rows = [];
/** Judge one variation: trades = its trades (with r), w = optional per-trade weight (sizing). */
function judge(group, name, trades, note = "", w = null) {
  const val = (rs) => rs.map((r) => (w ? w(r, rs) : 1) * r.r);
  const B = { old: half(baseTrades, "old").map((r) => r.r), recent: half(baseTrades, "recent").map((r) => r.r) };
  const V = { old: val(half(trades, "old")), recent: val(half(trades, "recent")) };
  const so = stat(V.old), sr = stat(V.recent), bo = stat(B.old), br = stat(B.recent);
  const kinds = KINDS.map((k) => ({ k, v: stat(val(trades.filter((r) => r.kind === k))), b: stat(baseTrades.filter((r) => r.kind === k).map((r) => r.r)) }));
  const fails = [];
  if (so.n < 100 || sr.n < 100) fails.push(`<100 trades in a half (${so.n}/${sr.n})`);
  if (so.t < 2 || sr.t < 2) fails.push(`t<2 in a half (${so.t.toFixed(2)}/${sr.t.toFixed(2)})`);
  if (!(so.avgR > bo.avgR && sr.avgR > br.avgR)) fails.push("not better than baseline in both halves");
  for (const x of kinds) if (!(x.v.avgR > x.b.avgR)) fails.push(`not better in ${x.k}`);
  const dt = { old: welchT(V.old, B.old), recent: welchT(V.recent, B.recent) };
  const all = stat([...V.old, ...V.recent]);
  rows.push({ group, name, pass: !fails.length, so, sr, kinds, dt, all, fails, note, freq: all.n / stat(baseTrades.map((r) => r.r)).n });
}

// ---------- baseline ----------
judge("baseline", "today's rule (all degrees, Viko exits)", baseTrades, "reference");

// ---------- entry criteria ----------
const DEG = ["Minor degree", "Intermediate degree", "Primary degree"];
for (const set of [[0], [1], [2], [0, 1], [1, 2], [0, 2]]) { const allow = new Set(set.map((i) => DEG[i])); judge("entry: degrees", `only ${[...allow].map((d) => d.split(" ")[0]).join(" + ")}`, sim((r) => allow.has(r.degree))); }
for (const k of [1, 2, 3]) judge("entry: prior completed waves", `decline of >= ${k} falling swing${k > 1 ? "s" : ""} before wave 0`, sim((r) => (r.priorLegs ?? 0) >= k));
judge("entry: confirmation", "20 EMA above 50 EMA", sim((r) => r.ema2050 === true));
judge("entry: confirmation", "higher timeframe trending up", sim((r) => r.htfUp === true));
judge("entry: confirmation", "volume >= 20-day average (re-test)", sim((r) => (r.volRatio ?? 0) >= 1));
judge("entry: confirmation", "volume >= 1.5x 20-day average", sim((r) => (r.volRatio ?? 0) >= 1.5));
judge("entry: Wyckoff", "inside an accumulation range read", sim((r) => r.wyKind === "accumulation"));
judge("entry: Wyckoff", "accumulation phase D or E (markup started)", sim((r) => r.wyKind === "accumulation" && (r.wyPhase === "D" || r.wyPhase === "E")));
judge("entry: Wyckoff", "sign of strength >= 0.5 ATR above the creek", sim((r) => (r.sosAtr ?? -1) >= 0.5));
judge("entry: Wyckoff", "sign of strength within the last 20 bars", sim((r) => r.sosAge != null && r.sosAge <= 20));

// ---------- exits / management ----------
const EXN = { time10: "close if target 1 not hit within 10 bars", time20: "close if target 1 not hit within 20 bars", hold30: "time limit 30 bars (vs 60)", hold90: "time limit 90 bars (vs 60)",
  beEarly: "break-even at 50% of the way to target 1 (vs 80%)", beNone: "no break-even/half-risk stages before target 1", lock33: "after target 1 lock 33% of the best gain (vs 50%)", lock70: "after target 1 lock 70% of the best gain (vs 50%)",
  roomWide: "trail keeps 0.5 R1 room (vs 0.25)", trailNone: "no trailing, only break-even after target 1", thirds: "three legs: 1/3 at T1, 1/3 at T2, 1/3 trailed", allT1: "single take-profit: everything at T1", allT2: "single take-profit: nothing at T1, all at T2" };
for (const [k, d] of Object.entries(EXN)) judge("exit", d, sim(() => true, k));

// ---------- position sizing (same trades, different weights) ----------
// Volatility-adjusted: same money per unit of daily volatility instead of same risk per trade. Risk per trade then ~ stopAtr; weights normalised to mean 1 within each half (no cross-half information).
const volW = (r, rs) => { const m = rs.reduce((a, x) => a + x.stopAtr, 0) / rs.length; return r.stopAtr / m; };
judge("sizing", "volatility-adjusted (equal money per ATR) instead of fixed 0.5% risk", baseTrades, "same trades, weighted", volW);
// Correlated positions: half size when another trade in the same group is already open at entry.
const GROUP = (s) => /\^GSPC|\^NDX|\^DJI|\^RUT/.test(s) ? "us-idx" : /:(AAPL|MSFT|NVDA|AMZN|META|GOOGL|AVGO|AMD|NFLX|CRM|ORCL|ADBE|TSLA)$/.test(s) ? "us-tech" : /:(GC|SI|PL|PA)=F$/.test(s) ? "metals" : /:(CL|BZ)=F$/.test(s) ? "oil" : null;
const corrOpen = (r) => GROUP(r.sym) != null && baseTrades.some((o) => o !== r && GROUP(o.sym) === GROUP(r.sym) && o.t < r.t && o.x > r.t);
judge("sizing", "half size when a same-group trade is already open", baseTrades, "same trades, weighted", (r) => (corrOpen(r) ? 0.5 : 1));
// Portfolio cap 5 (MAX_OPEN): taken in time order; variant counts a same-group trade as 2 slots.
function capSim(heavy) {
  const all = [...baseTrades].sort((a, b) => a.t - b.t), open = [], took = [];
  for (const r of all) {
    for (let j = open.length - 1; j >= 0; j--) if (open[j].x <= r.t) open.splice(j, 1);
    const used = open.reduce((a, o) => a + o.slots, 0), slots = heavy && GROUP(r.sym) && open.some((o) => GROUP(o.sym) === GROUP(r.sym)) ? 2 : 1;
    if (used + slots > 5) continue;
    open.push({ ...r, slots }); took.push(r);
  }
  return took;
}
const cap1 = capSim(false);
judge("sizing", "portfolio with the 5-position cap (reference for the next line)", cap1, "portfolio reference");
judge("sizing", "5-position cap, a same-group trade counts as 2 slots", capSim(true), "vs baseline; compare also to the cap reference line");

// ---------- filters ----------
const oldBase = half(baseTrades, "old"), q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; };
const atrLo = q(oldBase.map((r) => r.atrPct), 0.2), atrHi = q(oldBase.map((r) => r.atrPct), 0.8); // thresholds from the older 70% only
judge("filter", `minimum volatility: ATR >= ${(atrLo * 100).toFixed(2)}% of price (older-half 20th pct)`, sim((r) => r.atrPct >= atrLo));
judge("filter", `maximum volatility: ATR <= ${(atrHi * 100).toFixed(2)}% of price (older-half 80th pct)`, sim((r) => r.atrPct <= atrHi));
const stocks = oldBase.filter((r) => r.kind === "stock/index" && r.dv20 > 0), dvLo = q(stocks.map((r) => r.dv20), 0.2);
judge("filter", `liquidity: 20-day dollar volume >= ${(dvLo / 1e6).toFixed(0)}M (stocks/indices only; commodities untestable)`, sim((r) => r.kind !== "stock/index" || r.dv20 >= dvLo));
// Exclude markets that lost money in the older 70%: by construction it can only be judged on the newest 30% (selection uses the older half).
const loser = new Set([...bySym.keys()].filter((s) => stat(oldBase.filter((r) => r.sym === s).map((r) => r.r)).avgR < 0));
{ const v = half(sim((r) => !loser.has(r.sym)), "recent").map((r) => r.r), b = half(baseTrades, "recent").map((r) => r.r);
  rows.push({ group: "filter", name: `exclude the ${loser.size} markets that lost in the older 70% (judged on the newest 30% only)`, pass: false, oos: { v: stat(v), b: stat(b), dt: welchT(v, b) }, fails: ["can't meet the both-halves bar by construction"], note: [...loser].map((s) => s.slice(6)).join(" ") }); }

// ---------- costs ----------
const cost = (k) => { const v = sim(() => true, k); return { o: stat(half(v, "old").map((r) => r.r)), r: stat(half(v, "recent").map((r) => r.r)), a: stat(v.map((r) => r.r)) }; };
const fin = (rate) => baseTrades.map((r) => ({ ...r, r: r.r - rate * ((r.x - r.t) / 86400 / 365) / r.stopPct }));
const holdDays = baseTrades.map((r) => (r.x - r.t) / 86400).sort((a, b) => a - b);

// ---------- print ----------
const S = (s) => `n=${s.n} win=${(s.win * 100).toFixed(1)}% avgR=${f3(s.avgR)} t=${s.t.toFixed(2)}`;
console.log(`# Sprint 5 report: ${recs.length} approved-setup records, ${bySym.size} markets; baseline ${baseTrades.length} trades\n`);
for (const r of rows) {
  if (r.oos) { console.log(`[${r.group}] ${r.name}\n   newest 30%: variant ${S(r.oos.v)} vs baseline ${S(r.oos.b)}, improvement t=${r.oos.dt.toFixed(2)} -> FAIL (${r.fails[0]}); excluded: ${r.note}\n`); continue; }
  console.log(`[${r.group}] ${r.name} -> ${r.group === "baseline" ? "REFERENCE" : r.pass ? "PASS" : "FAIL"}${r.fails.length && r.group !== "baseline" ? ` (${r.fails.join("; ")})` : ""}`);
  console.log(`   older 70%: ${S(r.so)} | newest 30%: ${S(r.sr)} | ${r.kinds.map((x) => `${x.k} ${f3(x.v.avgR)} (n=${x.v.n})`).join(", ")} | trades ${(r.freq * 100).toFixed(0)}% of baseline | improvement t old ${r.dt.old.toFixed(2)}, new ${r.dt.recent.toFixed(2)}${r.note ? ` | ${r.note}` : ""}\n`);
}
console.log("[costs] sensitivity on the baseline trades");
for (const [k, l] of [["base", "current cost model"], ["cost15", "costs x1.5"], ["cost2", "costs x2"]]) { const c = cost(k); console.log(`   ${l.padEnd(20)} older ${S(c.o)} | newest ${S(c.r)}`); }
console.log(`   holding period: median ${holdDays[Math.floor(holdDays.length / 2)].toFixed(0)} calendar days, 90th pct ${holdDays[Math.floor(holdDays.length * 0.9)].toFixed(0)}; median stop ${(q(baseTrades.map((r) => r.stopPct), 0.5) * 100).toFixed(2)}% of price`);
for (const rate of [0.03, 0.055, 0.065]) { const v = fin(rate); console.log(`   + overnight financing ${(rate * 100).toFixed(1)}%/yr on the position (CFD-style): older ${S(stat(half(v, "old").map((r) => r.r)))} | newest ${S(stat(half(v, "recent").map((r) => r.r)))} | stocks ${f3(stat(v.filter((r) => r.kind === "stock/index").map((r) => r.r)).avgR)} commod ${f3(stat(v.filter((r) => r.kind === "commod").map((r) => r.r)).avgR)}`); }
console.log(`\nVariants judged: ${rows.filter((r) => r.group !== "baseline").length}. Passed: ${rows.filter((r) => r.pass && r.group !== "baseline").map((r) => r.name).join("; ") || "none"}.`);
