import { useEffect, useMemo, useState } from "react";
import Chart from "../components/Chart";
import { analyze } from "../engine/analyze";
import type { Analysis, Candle, Tf } from "../engine/types";
import { getCandles, store, save } from "../lib/api";
import { MARKETS } from "../wb/strategies";

const IND = { ema: true, bb: false, rsi: false };
const TFS: [Tf, string][] = [["1h", "1 hour"], ["4h", "4 hours"], ["1d", "Daily"], ["1w", "Weekly"]];
export default function ChartPage({ theme }: { theme: "light" | "dark" }) {
  const [m, setM] = useState<string>(() => { const v = store("wbMarket", "eurusd"); return Object.hasOwn(MARKETS, v) ? v : "eurusd"; }), [tf, setTf] = useState<Tf>("1d"), [labels, setLabels] = useState(true), [n, setN] = useState(0);
  const [data, setData] = useState<{ k: string; c: Candle[]; a: Analysis | null } | null>(null), [err, setErr] = useState("");
  const k = m + tf;
  useEffect(() => { let on = true; setErr(""); save("wbMarket", m); getCandles(MARKETS[m]!.live, tf, n > 0).then((c) => { if (!on) return; let a: Analysis | null = null; try { a = analyze(c, tf, undefined, MARKETS[m]!.live); } catch { /* too few candles to label */ } setData({ k: m + tf, c, a }); }).catch((e) => on && setErr((e as Error).message)); return () => { on = false; }; }, [m, tf, n]);
  const now = data?.k === k ? data : null;
  // The newest wave count, drawn without any entry, stop or target. Same object while nothing changes, so the chart isn't redrawn.
  const drawn = useMemo(() => { const a = now?.a ?? null, s = a?.setups[0] ?? null; return { a: a && !labels ? { ...a, wyckoff: { ...a.wyckoff, kind: null, events: [] } } : a, s: labels && s ? { ...s, hardFail: true } : null }; }, [now, labels]);
  return (
    <section className="view wb-chart">
      <div className="view-head"><div><h2>Chart</h2><p>For learning to read price. The Elliott wave and Wyckoff labels are an explanation only: tests found no trading edge in them.</p></div></div>
      <div className="wb-filter"><label className="wb-label">Market<select value={m} onChange={(e) => setM(e.target.value)}>{Object.entries(MARKETS).map(([id, x]) => <option key={id} value={id}>{x.label}</option>)}</select></label>
        <div className="seg" role="group" aria-label="Candle size">{TFS.map(([v, l]) => <button type="button" key={v} aria-pressed={tf === v} className={tf === v ? "on" : ""} onClick={() => setTf(v)}>{l}</button>)}</div>
        <button type="button" className={`chip ${labels ? "on" : ""}`} aria-pressed={labels} onClick={() => setLabels(!labels)}>Wave labels</button></div>
      {err ? <p className="err" role="alert">Couldn't load prices: {err} <button type="button" className="link" onClick={() => setN(n + 1)}>Try again</button></p> : now ? <Chart key={k} candles={now.c} analysis={drawn.a} setup={drawn.s} ind={IND} theme={theme} /> : <div className="chart placeholder" role="status">Loading prices…</div>}
      <p className="fine">{labels && now?.a && !now.a.setups.length && !now.a.wyckoff.kind ? "No clear wave count or Wyckoff range here right now. " : ""}Blue line: 50-candle average. Gold line: 200-candle average.</p>
      <p className="fine">Prices: {MARKETS[m]!.feed}, from Yahoo Finance. May be delayed by up to 15 minutes.</p>
    </section>
  );
}
