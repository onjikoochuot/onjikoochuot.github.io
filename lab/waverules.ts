// Study (Dec 5 2026, wave-count audit follow-up). PRE-REGISTERED variants, fixed before running:
//   default; soft = Alternation and the 0-2 / 2-4 trendlines soft (opts.softChanneling); w1 = wave 1 >= median of the 4 prior swings (opts.w1Impulse);
//   rank = rank setups by share of Neely rules passed (opts.rankByCount). Ship a variant only if it passes the CLAUDE.md bar AND beats default beyond noise.
// Replays the daily engine on the 47 edge markets like run.ts / gapstudy.ts (APPROVED setups, gap-aware fills, one trade at a time per market), once per variant.
// rNet = old half-at-T1 exit, gap-aware (reproduces the published +0.234R); rLive = today's T2-only exit. Rows: {sym, kind, t, variant, rNet, rLive, approved, oldEdge, stopAtr, how}
// Build: npx --prefix app esbuild lab/waverules.ts --bundle --platform=node --format=esm --outfile=lab/dist/waverules.mjs
// Run:   node lab/dist/waverules.mjs <out prefix> <cache dir> SYM1,SYM2,...   (writes <prefix>-<variant>.jsonl)
import { analyze } from "../app/src/engine/analyze";
import { appendFileSync, writeFileSync, existsSync, readFileSync, mkdirSync } from "node:fs";
import { yahooRaw, manage, kindOf, type Candle } from "./lib";

const [prefix, cache, list] = process.argv.slice(2);
mkdirSync(cache, { recursive: true });
const variants = [["default", {}], ["soft", { softChanneling: true }], ["w1", { w1Impulse: true }], ["rank", { rankByCount: true }]] as const;
for (const [v] of variants) writeFileSync(`${prefix}-${v}.jsonl`, "");
for (const raw of list.split(",")) {
  const sym = "yahoo:" + raw, t0 = Date.now(), f = `${cache}/${raw.replace(/[^A-Za-z0-9]/g, "_")}.json`;
  let c: Candle[];
  try {
    if (existsSync(f)) c = JSON.parse(readFileSync(f, "utf8"));
    else { c = (await yahooRaw(raw, "1d", "15y")).c; writeFileSync(f, JSON.stringify(c)); }
  } catch (e) { console.log(sym, (e as Error).message); continue; }
  if (c.length < 400) { console.log(sym, "too short"); continue; }
  const cnt: Record<string, number> = {};
  for (const [v, o] of variants) {
    let busy = -1, n = 0;
    for (let i = 300; i < c.length - 2; i++) {
      if (i <= busy) continue;
      const a = analyze(c.slice(Math.max(0, i + 1 - 900), i + 1), "1d", undefined, sym, o);
      const s = a.setups.find((x) => x.triggered && !x.hardFail && x.verdict !== "NO TRADE" && x.rr1 >= 1.5);
      if (!s) continue;
      const m0 = manage(c, i, s, sym, 60, true, true), m1 = manage(c, i, s, sym, 60, true, false);
      if (!m0 || !m1) continue;
      const atr = a.ind.atr[a.ind.atr.length - 1];
      const stopAtr = atr ? Math.abs(c[i].c - s.stop) / atr : 0;
      const ema = s.checks.find((k) => k.id === "i-ema200")?.pass === true;
      const oldEdge = s.dir === "long" && s.name === "Wave 3 entry" && ema && stopAtr >= 1.5;
      if (oldEdge || s.verdict === "APPROVED") { appendFileSync(`${prefix}-${v}.jsonl`, JSON.stringify({ sym, kind: kindOf(sym), t: c[i].t, variant: v, oldEdge, approved: s.verdict === "APPROVED", stopAtr: +stopAtr.toFixed(2), rNet: m0.rNet, rLive: m1.rNet, how: m0.how }) + "\n"); n++; }
      busy = i + Math.max(1, Math.min(m0.bars, 60));
    }
    cnt[v] = n;
  }
  console.log(`${sym}: ${c.length} candles, ${JSON.stringify(cnt)}, ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
