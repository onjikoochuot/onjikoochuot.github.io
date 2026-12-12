import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Candle } from "../engine/types";
import { DT_MARKETS, LAB, RULES, hoursUntil, nyClock, replay, today, type RuleId } from "../engine/daytrade";
import { getCandles } from "../lib/api";
import type { PaperPick } from "./PaperTicket";

const sgn = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(2)}R`;
const px = (x: number) => x.toPrecision(6).replace(/\.?0+$/, "");

/** Day Trading: five session rules on 5-minute candles for metals and energy; practice (paper) trades, flat by the end of the day. */
export default function DayTrading({ onPaper }: { onPaper: (p: PaperPick[]) => void }) {
  const [m, setM] = useState(0);
  const mk = DT_MARKETS[m]!;
  const [c, setC] = useState<Candle[] | null>(null);
  const [hr, setHr] = useState<Candle[] | undefined>(undefined);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [at, setAt] = useState(0);
  const runId = useRef(0);
  const load = useCallback(async (fresh: boolean) => {
    const my = ++runId.current; setBusy(true); setErr("");
    try {
      const [x, h] = await Promise.all([getCandles(mk.id, "5m", fresh), getCandles(mk.id, "1h").catch(() => undefined)]);
      if (my === runId.current) { setC(x); setHr(h); setAt(Date.now()); }
    }
    catch (e) { if (my === runId.current) setErr((e as Error).message); }
    if (my === runId.current) setBusy(false);
  }, [mk.id]);
  useEffect(() => { setC(null); setHr(undefined); load(false); const t = setInterval(() => load(true), 60_000); return () => clearInterval(t); }, [load]);

  const now = useMemo(() => (c ? today(c, mk.id, Date.now() / 1000, hr) : null), [c, hr, mk.id, at]);
  const past = useMemo(() => (c ? replay(c, mk.id, hr) : null), [c, hr, mk.id]);
  const lab = LAB[mk.lab];

  const practice = (rule: RuleId) => {
    const t = now?.rules.find((x) => x.rule === rule);
    if (!t || t.state !== "live" || !now || t.entry == null || t.stop == null || !t.dir) return;
    const r = Math.abs(t.entry - t.stop), info = RULES.find((x) => x.id === rule)!;
    const hrs = hoursUntil(now.nowS, t.exitS!);
    onPaper([{ symbol: mk.id, label: mk.label, market: "Commodities", tf: "5m", dir: t.dir > 0 ? "long" : "short", score: 0, name: `${info.name} (day trade)`,
      stop: t.stop, target1: t.entry + t.dir * 2 * r, target2: t.entry + t.dir * 4 * r, expectBars: Math.max(1, Math.round(hrs * 12)), entry: t.entry, price: t.entry, edgeOk: false,
      closeAfterHours: hrs, tip: `${info.how}\nPractice targets at 2R and 4R; otherwise it closes at ${nyClock(t.exitS!)} New York.` }]);
  };

  return (
    <section className="view">
      <header className="view-head">
        <div>
          <h2>Day trading</h2>
          <p>Five rules for metals and energy on 5-minute candles. Every trade is closed the same day. Trades here are practice (paper) trades.</p>
        </div>
        <div className="row">
          <div className="seg wrap" role="radiogroup" aria-label="Market">
            {DT_MARKETS.map((x, i) => <button key={x.id} role="radio" aria-checked={i === m} className={i === m ? "on" : ""} onClick={() => setM(i)}>{x.label}</button>)}
          </div>
          <button className="btn" onClick={() => load(true)} disabled={busy}>{busy ? "Loading…" : "Refresh"}</button>
        </div>
      </header>
      <p className="err">Honest warning: none of these rules passed Viko's 13-year test after trading costs (156 rules tried). Practise with them and watch the results; don't expect them to make money yet.</p>
      {err && <p className="err">{err}</p>}
      {now && <p className="ctx-note">{now.closed ? `Market closed now. Showing the last trading day, ${now.date}.` : `New York time now: ${nyClock(now.nowS)}. Trading day ${now.date}. Updates every minute.`}</p>}
      {!c && !err && <p className="ctx-note">Loading 5-minute candles…</p>}
      {now && RULES.map((r) => {
        const t = now.rules.find((x) => x.rule === r.id)!;
        const hist = past?.[r.id] ?? [];
        const wins = hist.filter((x) => x.netR > 0).length, avg = hist.length ? hist.reduce((a, x) => a + x.netR, 0) / hist.length : null;
        const L = lab?.[r.id];
        return (
          <div key={r.id} className="card">
            <h3>{r.name} <span className={`muted ${t.state === "live" ? "bull" : ""}`}>{t.state === "live" ? "· signal now" : t.state === "wait" ? "· waiting" : t.state === "done" ? "· done today" : "· nothing today"}</span></h3>
            <p>{t.text}</p>
            {t.state === "live" && t.entry != null && t.stop != null && (
              <>
                <p className="mono">{t.dir! > 0 ? "Buy" : "Sell"} near {px(t.entry)} · stop {px(t.stop)} · close by {nyClock(t.exitS!)} New York</p>
                <button className="btn primary" onClick={() => practice(r.id)}>Practice this trade</button>
              </>
            )}
            <details><summary>How this rule works</summary><p>{r.how}</p></details>
            <p className="ctx-note">
              {hist.length ? `Recent days on ${mk.label} (${hist.length} trades): ${Math.round((wins / hist.length) * 100)}% winners, ${sgn(avg!)} a trade after costs.` : "No finished trades in the recent candles yet."}
              {L ? ` 13-year test: ${sgn(L.old)} (older years) and ${sgn(L.new)} (recent years) a trade after costs, ${L.n} trades: did not pass.` : ""}
            </p>
          </div>
        );
      })}
    </section>
  );
}
