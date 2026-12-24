import { describe, expect, it } from "vitest";
import { local, run, type Bar } from "./engine";
import { STRATEGIES } from "./strategies";
import { grid, manual, randomLike, stats, step, verdict, type Row } from "./paper";

const T0 = Date.UTC(2024, 0, 1) / 1000;
function walk(n: number, sec: number): Bar[] {
  let s = 11, p = 100; const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648), out: Bar[] = [];
  for (let t = T0; out.length < n; t += sec) { const x = local(t, "America/New_York"); if (x.dow === 6 || (x.dow === 5 && x.min >= 1020) || (x.dow === 0 && x.min < 1020)) continue;
    const o = p, c = o * (1 + (rnd() - 0.5) * 0.006); out.push({ t, o, c, h: Math.max(o, c) * (1 + rnd() * 0.002), l: Math.min(o, c) * (1 - rnd() * 0.002) }); p = c; }
  return out;
}
// Parity: feed the server logic one bar at a time and compare with one backtest over the same bars.
describe("paper trading equals the backtest", () => {
  for (const id of ["S1a", "S1c", "S1e", "S2a", "S3a", "S4b", "S5a", "S5b"]) it(id, () => {
    const s = STRATEGIES.find((x) => x.id === id)!, m = s.markets[0]!, b = walk(s.tf === "5m" ? 12 * 24 * 25 : 24 * 330, s.tf === "5m" ? 300 : 3600);
    const start = Math.floor(b.length * (id === "S1e" ? 0.55 : id.startsWith("S5") ? 0.9 : 0.93)), from = b[start]!.t, book: Row[] = [];
    for (let n = start + 1; n <= b.length; n++) {
      const seen = b.slice(0, n), x = seen[n - 1]!; seen[n - 1] = { t: x.t, o: x.o, h: x.o, l: x.o, c: x.o }; // first look: only the open is known
      for (const bars of [seen, b.slice(0, n)]) {
        const open = book.find((r) => r.status === "open") ?? null, prev = book.filter((r) => r.status === "closed").at(-1);
        const out = step(s, m, bars, from, open, prev ? prev.exit_t! + (prev.how === "stop" ? 1 : 0) : 0, true);
        if (open && out.update) Object.assign(open, out.update);
        for (const f of out.fresh) if (!book.some((r) => r.entry_t === f.entry_t)) book.push(f);
      }
    }
    const want = run(b, s.plans(b, m).filter((p) => b[p.i]!.t >= from), m);
    expect(want.length).toBeGreaterThan(1);
    expect(book.map((r) => [r.entry_t, r.exit_t, r.how])).toEqual(want.map((t) => [t.entryT, t.exitT, t.how === "open" ? null : t.how]));
    book.forEach((r, i) => expect(r.net_r!).toBeCloseTo(want[i]!.net, 9));
  }, 60000);
});

const row = (o: Partial<Row>): Row => ({ ledger: "manual", strategy_id: null, market: "eurusd", dir: 1, entry_t: T0 + 100, entry: 100, stop: 99, target: 102, plan_exit_t: null, exit_t: null, exit: null, how: null, gross_r: null, cost_r: null, net_r: null, status: "open", last_price: null, ...o });
const B = (t: number, o: number, h: number, l: number, c: number): Bar => ({ t: T0 + t, o, h, l, c });
describe("manual trades", () => {
  it("ignores the bar already running at entry, and takes the stop first", () => {
    const r = manual(row({}), [B(0, 100, 103, 90, 100), B(300, 100, 103, 98, 101)]); expect([r.how, r.exit]).toEqual(["stop", 99]);
  });
  it("fills gaps at the open", () => {
    expect(manual(row({}), [B(300, 97, 98, 96, 97)]).exit).toBe(97); expect(manual(row({}), [B(300, 103, 104, 102, 103)])).toMatchObject({ how: "target", exit: 103 });
  });
  it("stays open or closes on request, after costs", () => {
    expect(manual(row({}), [B(300, 100, 101, 99.5, 100.5)]).status).toBe("open");
    const r = manual(row({}), [B(300, 100, 101, 99.5, 100.5)], { t: T0 + 650, price: 100.7 }); expect(r.how).toBe("closed by you"); expect(r.gross_r).toBeCloseTo(0.7); expect(r.net_r!).toBeLessThan(0.7);
  });
  it("random twin of a trade in a flat market is near zero", () => {
    const h = walk(900, 3600), v = randomLike(row({ entry_t: h.at(-1)!.t, entry: h.at(-1)!.o, stop: h.at(-1)!.o * 0.99, target: h.at(-1)!.o * 1.01 }), h, 36000)!; expect(Math.abs(v)).toBeLessThan(0.3);
  });
});
it("cleans an off-grid live bar", () => { expect(grid([B(0, 1, 2, 1, 2), B(3600, 2, 3, 2, 2), B(3725, 2.5, 4, 1, 3)], 3600)).toEqual([B(0, 1, 2, 1, 2), B(3600, 2, 4, 1, 3)]); });
it("verdicts follow the written rule", () => {
  const mk = (n: number, f: (i: number) => number) => stats(Array.from({ length: n }, (_, i) => ({ entry_t: T0 + i * 7 * 86400, net_r: f(i) })));
  expect(verdict(mk(29, () => -1 + Math.random() * 0.1)).status).toBe("testing"); expect(verdict(mk(40, (i) => (i % 3 ? -0.5 : 0.2))).status).toBe("killed");
  expect(verdict(mk(40, (i) => (i % 3 ? 0.5 : -0.2))).status).toBe("passed"); expect(verdict(mk(60, (i) => (i % 2 ? 0.5 : -0.5))).status).toBe("testing");
});
