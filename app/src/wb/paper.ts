// Paper trading on the workbench engine. Pure functions: the server (supabase/functions/viko-workbench) only adds prices and storage.
// Every decision goes through the same plans() and simulate() as the lab, so paper and backtest can be compared trade for trade.
import { nightCost, run, sideCost, simulate, tradeDay, type Bar, type Dir, type Plan, type Trade } from "./engine";
import type { Strategy } from "./strategies";

export type Status = "testing" | "passed" | "killed" | "stopped";
export type Row = { // one paper trade as stored
  id?: string; ledger: "strategy" | "manual"; strategy_id: string | null; market: string; dir: Dir; entry_t: number; entry: number; stop: number;
  target: number | null; plan_exit_t: number | null; exit_t: number | null; exit: number | null; how: string | null; gross_r: number | null; cost_r: number | null; net_r: number | null; status: "open" | "closed"; last_price: number | null;
};
export const START_ACCOUNT = 10000, RISK_PCT = 0.5, R_MONEY = (START_ACCOUNT * RISK_PCT) / 100;

/** Merge candles onto a clean grid. Feeds sometimes add an extra bar stamped "now"; it belongs to the running bar. */
export function grid(b: Bar[], step: number): Bar[] {
  const out: Bar[] = [];
  for (const x of b) {
    if (![x.o, x.h, x.l, x.c].every((v) => Number.isFinite(v) && v > 0)) continue;
    const t = Math.floor(x.t / step) * step, p = out[out.length - 1];
    if (p && t < p.t) continue;
    if (p && p.t === t) { p.h = Math.max(p.h, x.h); p.l = Math.min(p.l, x.l); p.c = x.c; } else out.push({ t, o: x.o, h: x.h, l: x.l, c: x.c });
  }
  return out;
}
const fields = (t: Trade) => ({ last_price: t.last, exit_t: t.exitT, exit: t.exit, how: t.how === "open" ? null : t.how, gross_r: t.gross, cost_r: t.cost, net_r: t.net, status: (t.how === "open" ? "open" : "closed") as Row["status"] });

/** What a strategy should do on one market now: update its open trade and list trades that started since `from`. */
export function step(s: Strategy, m: string, b: Bar[], from: number, open: Row | null, lastExit: number, allowNew: boolean): { update: Partial<Row> | null; fresh: Row[] } {
  const plans = s.plans(b, m); let update: Partial<Row> | null = null, free = Math.max(from, lastExit);
  if (open) {
    const i = b.findIndex((x) => x.t === open.entry_t); if (i < 0) return { update: null, fresh: [] };
    // keep the entry and stop we recorded, even if the feed later revises the bar
    const c = b.slice(); c[i] = { ...c[i]!, o: open.entry };
    const again = plans.find((p) => p.i === i), pl: Plan = { i, dir: open.dir, risk: Math.abs(open.entry - open.stop), exitT: open.plan_exit_t ?? undefined, exitWhen: again?.exitWhen };
    const t = simulate(c, pl, m)!; update = fields(t);
    if (t.how === "open") return { update, fresh: [] };
    free = Math.max(free, t.exitT! + (t.how === "stop" ? 1 : 0));
  }
  if (!allowNew) return { update, fresh: [] };
  const due = plans.filter((p) => b[p.i]!.t >= free), by = new Map(due.map((p) => [p.i, p]));
  return { update, fresh: run(b, due, m).map((t) => ({ ledger: "strategy", strategy_id: s.id, market: m, dir: t.dir, entry_t: t.entryT, entry: t.entry, stop: t.stop, target: null, plan_exit_t: by.get(t.i)!.exitT ?? null, ...fields(t) })) };
}

/** Manual trade on 5-minute bars after the entry: stop first, then target, both filled at the open if price gapped past them. */
export function manual(r: Row, b: Bar[], closeNow?: { t: number; price: number }): Partial<Row> {
  const risk = Math.abs(r.entry - r.stop); let px = r.entry, t = r.entry_t, how: string | null = null;
  for (const x of b) {
    if (x.t < r.entry_t) continue; // the running bar at entry is skipped: part of it is from before the entry
    t = x.t; px = x.c;
    if (r.dir * (x.o - r.stop) <= 0) { px = x.o; how = "stop"; break; }
    if (r.target && r.dir * (x.o - r.target) >= 0) { px = x.o; how = "target"; break; }
    if (r.dir > 0 ? x.l <= r.stop : x.h >= r.stop) { px = r.stop; how = "stop"; break; }
    if (r.target && (r.dir > 0 ? x.h >= r.target : x.l <= r.target)) { px = r.target; how = "target"; break; }
  }
  if (!how && closeNow) { how = "closed by you"; px = closeNow.price; t = closeNow.t; }
  const nights = Math.max(0, tradeDay(t) - tradeDay(r.entry_t));
  const cost = (sideCost(r.market, r.entry_t, "normal") * r.entry + sideCost(r.market, t, "normal") * px + nights * nightCost(r.market, r.dir) * r.entry) / risk, gross = (r.dir * (px - r.entry)) / risk;
  return { last_price: px, exit_t: how ? t : null, exit: how ? px : null, how, gross_r: gross, cost_r: cost, net_r: gross - cost, status: how ? "closed" : "open" };
}
/** Average result, before costs, of the same trade opened at every hourly bar before it: same direction, stop and target size, longest hold as given. */
export function randomLike(r: Row, hourly: Bar[], holdSec: number): number | null {
  const rs = Math.abs(r.entry - r.stop) / r.entry, rt = r.target ? Math.abs(r.target - r.entry) / r.entry : Infinity; let sum = 0, n = 0;
  for (let i = 0; i < hourly.length; i++) {
    const e = hourly[i]!; if (e.t + Math.max(holdSec, 3600) > r.entry_t) break;
    const stop = e.o * (1 - r.dir * rs), tgt = r.dir > 0 ? e.o * (1 + rt) : e.o * (1 - rt); let px = e.o;
    for (let k = i; k < hourly.length && hourly[k]!.t < e.t + Math.max(holdSec, 3600); k++) {
      const x = hourly[k]!; px = x.c;
      if (r.dir * (x.o - stop) <= 0) { px = x.o; break; }
      if (r.dir > 0 ? x.l <= stop : x.h >= stop) { px = stop; break; }
      if (Number.isFinite(rt) && (r.dir > 0 ? x.h >= tgt : x.l <= tgt)) { px = tgt; break; }
    }
    sum += (r.dir * (px - e.o)) / (e.o * rs); n++;
  }
  return n >= 50 ? sum / n : null;
}

export type Stats = { n: number; mean: number; t: number; win: number; total: number };
/** Mean net R and its t, counting trades of the same week as one block of evidence. */
export function stats(x: { entry_t: number; net_r: number }[]): Stats {
  const n = x.length; if (!n) return { n: 0, mean: 0, t: 0, win: 0, total: 0 };
  const total = x.reduce((a, r) => a + r.net_r, 0), mean = total / n, g = new Map<number, number>();
  for (const r of x) { const w = Math.floor((tradeDay(r.entry_t) + 3) / 7); g.set(w, (g.get(w) ?? 0) + r.net_r - mean); }
  let s = 0; for (const v of g.values()) s += v * v; const G = g.size;
  return { n, mean, total, win: x.filter((r) => r.net_r > 0).length / n, t: G > 1 && s > 0 ? (mean * n) / Math.sqrt((G / (G - 1)) * s) : 0 };
}
export const RULES = { killFrom: 30, killT: -1.5, killLate: 100, killLateT: -1, passFrom: 30, passT: 3 };
/** The only thing that can pass or kill a strategy. Written before the paper test started. */
export function verdict(s: Stats): { status: Status; reason: string } {
  const say = `${s.n} paper trades, average ${s.mean >= 0 ? "+" : ""}${s.mean.toFixed(3)}R after costs, t ${s.t.toFixed(2)}`;
  if (s.n >= RULES.passFrom && s.t >= RULES.passT) return { status: "passed", reason: `Passed: ${say}.` };
  if ((s.n >= RULES.killFrom && s.t <= RULES.killT) || (s.n >= RULES.killLate && s.t <= RULES.killLateT)) return { status: "killed", reason: `Killed by the rule: ${say}.` };
  return { status: "testing", reason: say };
}
