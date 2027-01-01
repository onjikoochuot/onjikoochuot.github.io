// S6a: the last day-trading test (owner decision 2027-01-01). Rule text and pre-registration: lab/wb/PREREG.md.
import { atrBefore, days, local, tradeDay, wall, type Bar, type Dir, type Plan } from "./engine";
const NY = "America/New_York";
type Level = { up: number; lo: number; vw: number };
const back = (at: Map<number, Level>, b: Bar[], dir: Dir) => (k: number) => { const g = at.get(k); return !!g && (dir > 0 ? b[k]!.c < Math.max(g.up, g.vw) : b[k]!.c > Math.min(g.lo, g.vw)); };
function scan(b: Bar[]): { out: Plan[]; at: Map<number, Level> } {
  if (!b.length) return { out: [], at: new Map() };
  const ix = new Map<number, number>(); b.forEach((x, i) => ix.set(x.t, i));
  const d = days(b), di = new Map<number, number>(); d.forEach((x, i) => di.set(x.day, i));
  const at = new Map<number, Level>(), out: Plan[] = [], hist: number[][] = []; let prev = NaN;
  for (let day = local(b[0]!.t, NY).day, end = local(b[b.length - 1]!.t, NY).day; day <= end; day++) {
    const a = ix.get(wall(day, 570, NY)), z = ix.get(wall(day, 955, NY)); if (a === undefined) continue; // no session
    const open = b[a]!.o, atr = atrBefore(d, di.get(tradeDay(b[a]!.t))!), moves: number[] = []; let pv = 0, vol = 0, q = a;
    for (let c = 0; c < 12; c++) { // checks at 10:00, 10:30 ... 15:30
      const T = wall(day, 600 + 30 * c, NY), k = ix.get(T - 300), i = ix.get(T); moves[c] = NaN; if (k === undefined) continue;
      for (; q <= k; q++) { const x = b[q]!, v = x.v ?? 0; pv += v * (x.h + x.l + x.c) / 3; vol += v; }
      const x = b[k]!; moves[c] = Math.abs(x.c / open - 1);
      const past = hist.slice(-14).map((h) => h[c]!).filter(Number.isFinite);
      if (hist.length < 14 || past.length < 10 || !(prev > 0) || !(vol > 0)) continue;
      const s = past.reduce((p, y) => p + y, 0) / past.length, up = Math.max(open, prev) * (1 + s), lo = Math.min(open, prev) * (1 - s), vw = pv / vol;
      at.set(k, { up, lo, vw });
      const dir: Dir | 0 = x.c > up && x.c > vw ? 1 : x.c < lo && x.c < vw ? -1 : 0;
      if (dir && i !== undefined && atr > 0) out.push({ i, dir, risk: atr, exitT: wall(day, 960, NY), exitWhen: back(at, b, dir) });
    }
    if (z !== undefined) { hist.push(moves); prev = b[z]!.c; } // full sessions only
  }
  return { out, at };
}
export const noisePlans = (b: Bar[]): Plan[] => scan(b).out;
/** The exit check on its own, for an open trade whose entry signal vanished because the feed later revised a price or volume. */
export const noiseExit = (b: Bar[], dir: Dir) => back(scan(b).at, b, dir);
