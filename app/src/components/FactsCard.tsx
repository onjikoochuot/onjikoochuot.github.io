import type { Analysis, Candle, Setup, Tf } from "../engine/types";
import { EDGE, fmt } from "../engine/analyze";

const sgn = (x: number, d = 1) => `${x >= 0 ? "+" : "−"}${Math.abs(x).toFixed(d)}%`;
const last = <T,>(a: T[]) => a[a.length - 1];

function labLine(tf: Tf, symbol: string, setup: Setup | null): string {
  const fx = symbol.endsWith("=X");
  if (fx && tf !== "1d" && tf !== "1w" && tf !== "1M") return `Lab, forex ${tf}: average −0.08R to −0.25R per past setup after costs → no proven edge`;
  const m: Partial<Record<Tf, string>> = {
    "15m": "Lab, 15m: average −0.17R after costs → no proven edge",
    "1h": "Lab, 1h: average +0.03R after costs, not statistically significant → no proven edge",
    "4h": "Lab, 4h: average −0.07R after costs → no proven edge",
    "1d": "Lab, 1d: an edge exists only for wave-3 longs above the 200-day average (+0.23R after costs); this setup is not one of those",
    "1w": "Lab, 1w: average −0.11R after costs → no proven edge",
  };
  void setup;
  return m[tf] ?? `Lab, ${tf}: no tested edge on this timeframe`;
}

/** Measurable facts only. `candles` is optional: volume and 20/63-bar returns need them. */
export function FactsCard({ analysis, setup, symbol, tf, candles }: { analysis: Analysis; setup: Setup | null; symbol: string; tf: Tf; candles?: Candle[] }) {
  const { ind } = analysis;
  const n = ind.atr.length;
  if (n < 30) return null;
  const close = analysis.last.c;
  const e20 = last(ind.ema20), e50 = last(ind.ema50), e200 = last(ind.ema200);
  const vsE200 = (close / e200 - 1) * 100;
  const slope = ind.ema200.length > 21 ? (e200 / ind.ema200[ind.ema200.length - 21] - 1) * 100 : NaN;
  const rsi = last(ind.rsi);
  const h = ind.hist, hl = last(h);
  const rising = h.length >= 4 && h[h.length - 1] > h[h.length - 2] && h[h.length - 2] > h[h.length - 3] && h[h.length - 3] > h[h.length - 4];
  const falling = h.length >= 4 && h[h.length - 1] < h[h.length - 2] && h[h.length - 2] < h[h.length - 3] && h[h.length - 3] < h[h.length - 4];
  const atr = last(ind.atr);
  const atrPct = (atr / close) * 100;
  const win = ind.atr.slice(-250).filter((x) => Number.isFinite(x));
  const pctile = win.length > 20 ? Math.round((win.filter((x) => x <= atr).length / win.length) * 100) : NaN;

  const rows: [string, string][] = [];
  rows.push(["Trend", `Close ${Math.abs(vsE200).toFixed(1)}%${vsE200 >= 0 ? " above" : " below"} EMA200; EMA20 ${e20 > e50 ? "above" : "below"} EMA50; EMA200 slope ${Number.isFinite(slope) ? sgn(slope, 2) : "–"} over 20 bars`]);
  rows.push(["Momentum", `RSI14 ${rsi.toFixed(0)}; MACD histogram ${hl >= 0 ? "positive" : "negative"}, ${rising ? "rising 3 bars" : falling ? "falling 3 bars" : "mixed over 3 bars"}`]);
  rows.push(["Volatility", `ATR14 = ${atrPct.toFixed(2)}% of price${Number.isFinite(pctile) ? `; ${pctile}th percentile of last ${win.length} bars` : ""}`]);
  let volAvg = NaN, ret20 = NaN, ret63 = NaN;
  if (candles && candles.length > 64) {
    const cl = candles, L = cl.length - 1;
    ret20 = (cl[L].c / cl[L - 20].c - 1) * 100;
    ret63 = (cl[L].c / cl[L - 63].c - 1) * 100;
    const v20 = cl.slice(-21, -1).reduce((a, c) => a + c.v, 0) / 20;
    if (cl.slice(-250).some((c) => c.v > 0) && v20 > 0) volAvg = cl[L].v / v20;
  }
  if (Number.isFinite(volAvg)) rows.push(["Volume", `Last bar = ${volAvg.toFixed(2)}× its 20-bar average`]);
  if (Number.isFinite(ret20)) rows.push(["Returns", `20 bars ${sgn(ret20)}; 63 bars ${sgn(ret63)}`]);

  let stopAtr = NaN;
  if (setup && !setup.hardFail) {
    stopAtr = atr > 0 ? Math.abs(setup.entry - setup.stop) / atr : NaN;
    rows.push(["This setup", `Stop ${Number.isFinite(stopAtr) ? stopAtr.toFixed(1) : "–"}× ATR away; reward:risk ${setup.rr1.toFixed(2)} to T1, ${setup.rr2.toFixed(2)} to T2; invalidation ${fmt(setup.invalidation)}`]);
  }
  const evidence = setup?.edge.ok
    ? `Tested: ${EDGE.trades} past trades like this, ${Math.round(EDGE.winRate * 100)}% won, average +${EDGE.avgR.toFixed(2)}R after costs (${EDGE.run}). ${EDGE.recent.label}: ${EDGE.recent.trades} trades, +${EDGE.recent.avgR.toFixed(2)}R`
    : labLine(tf, symbol, setup);
  rows.push(["Evidence", evidence]);

  const wrong: string[] = [];
  const dir = setup?.dir ?? null;
  if (dir !== "short" && vsE200 < 0) wrong.push(`Price is ${Math.abs(vsE200).toFixed(1)}% below EMA200`);
  if (dir === "short" && vsE200 > 0) wrong.push(`Price is ${vsE200.toFixed(1)}% above EMA200, against a sell`);
  if (rsi > 75) wrong.push(`RSI ${rsi.toFixed(0)} is stretched (above 75)`);
  if (Number.isFinite(pctile) && pctile > 90) wrong.push(`ATR at the ${pctile}th percentile: unusually volatile`);
  if (Number.isFinite(stopAtr) && stopAtr < 1.5) wrong.push(`Stop is only ${stopAtr.toFixed(1)}× ATR away (under 1.5)`);
  if (dir && analysis.htfTrend && analysis.htfTrend !== dir) wrong.push("Higher timeframe trend points the other way");

  return (
    <section className="card facts-card" aria-label="Measured facts">
      <h3>Facts, measured</h3>
      <table className="facts-tbl"><tbody>
        {rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td className="mono">{v}</td></tr>)}
      </tbody></table>
      {wrong.length > 0 && (
        <>
          <h4 className="facts-sub">What could make this wrong</h4>
          <ul className="facts-wrong">{wrong.slice(0, 3).map((w) => <li key={w}>{w}</li>)}</ul>
        </>
      )}
    </section>
  );
}
