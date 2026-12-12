import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Candle } from "../engine/types";
import { DT_MARKETS, LAB, RULES, countdown, hoursUntil, marketOpenAt, nairobi, nairobiClock, nextOpen, nyClock, paperR, replay, timeline, today, tradingDayOf, watchToday, type RuleId } from "../engine/daytrade";
import { getCandles, getNews, paper, type MarketEvent, type PaperTrade } from "../lib/api";
import type { PaperPick } from "./PaperTicket";

const sgn = (x: number) => `${x >= 0 ? "+" : ""}${x.toFixed(2)}R`;
const px = (x: number) => { const s = x.toPrecision(6); return s.includes(".") ? s.replace(/\.?0+$/, "") : s; };
const away = (p: number, v: number) => `${px(Math.abs(p - v))} ${p > v ? "above" : "below"} (${((Math.abs(p - v) / p) * 100).toFixed(2)}%)`;
type MD = { c?: Candle[]; hr?: Candle[]; hrAt?: number; at?: number; err?: string };
const OTHERS_EVERY = 5; // minutes between refreshes of the markets you are not looking at
const PRACTICE = " (day trade)";

/** Day Trading: five session rules on 5-minute candles for metals and energy; practice (paper) trades, flat by the end of the day. */
export default function DayTrading({ onPaper, appKey = "" }: { onPaper: (p: PaperPick[]) => void; appKey?: string }) {
  const [m, setM] = useState(0);
  const mk = DT_MARKETS[m]!;
  const [data, setData] = useState<Record<string, MD>>({});
  const dataRef = useRef(data); dataRef.current = data;
  const [busy, setBusy] = useState(false);
  const [clock, setClock] = useState(() => Date.now());
  const [news, setNews] = useState<MarketEvent[]>([]);
  const [trades, setTrades] = useState<PaperTrade[] | null>(null);

  const loadMk = useCallback(async (id: string, fresh: boolean) => {
    const prev = dataRef.current[id];
    const needHr = !prev?.hr || Date.now() - (prev.hrAt ?? 0) > 30 * 60_000;
    try {
      const [x, h] = await Promise.all([getCandles(id, "5m", fresh), needHr ? getCandles(id, "1h").catch(() => prev?.hr) : Promise.resolve(prev?.hr)]);
      setData((d) => ({ ...d, [id]: { c: x, hr: h, hrAt: needHr && h ? Date.now() : prev?.hrAt, at: Date.now() } }));
    } catch (e) { setData((d) => ({ ...d, [id]: { ...d[id], err: (e as Error).message } })); }
  }, []);
  const refresh = useCallback(async () => { setBusy(true); await loadMk(DT_MARKETS[m]!.id, true); setBusy(false); }, [loadMk, m]);

  // The market on screen refreshes every minute; the others every few minutes (for the "all signals today" list).
  const mRef = useRef(m); mRef.current = m;
  useEffect(() => {
    DT_MARKETS.forEach((x, i) => { if (i !== mRef.current) loadMk(x.id, false); });
    let tick = 0;
    const t = setInterval(() => {
      tick++; setClock(Date.now());
      DT_MARKETS.forEach((x, i) => { if (i === mRef.current || tick % OTHERS_EVERY === 0) loadMk(x.id, true); });
    }, 60_000);
    return () => clearInterval(t);
  }, [loadMk]);
  useEffect(() => { setBusy(true); loadMk(mk.id, false).finally(() => setBusy(false)); }, [mk.id, loadMk]);
  useEffect(() => { const t = setInterval(() => setClock(Date.now()), 20_000); return () => clearInterval(t); }, []);
  // Scheduled US news from the events calendar (shown in the timeline; the rules don't use it).
  useEffect(() => { getNews({ id: "yahoo:GC=F", label: "Gold", name: "Gold", market: "Commodities" }, "5m", null).then((n) => setNews(n.events)).catch(() => {}); }, []);
  // Your finished practice trades from these rules.
  useEffect(() => {
    if (!appKey) return;
    const get = () => paper.state(appKey).then((s) => setTrades(s.closed)).catch(() => {});
    get(); const t = setInterval(get, 5 * 60_000); return () => clearInterval(t);
  }, [appKey]);

  const cur = data[mk.id];
  const c = cur?.c, hr = cur?.hr;
  const nowSec = clock / 1000;
  const now = useMemo(() => (c ? today(c, mk.id, nowSec, hr) : null), [c, hr, mk.id, nowSec]);
  const watch = useMemo(() => (c && now && !now.closed ? watchToday(c, nowSec, hr) : null), [c, hr, now, nowSec]);
  const past = useMemo(() => (c ? replay(c, mk.id, hr) : null), [c, hr, mk.id]);
  const lab = LAB[mk.lab];
  const open = marketOpenAt(nowSec) && !!now && !now.closed;
  const reopen = nextOpen(nowSec);
  const tlDate = open ? now!.date : tradingDayOf(reopen);
  const tl = useMemo(() => timeline(tlDate, news), [tlDate, news]);

  // Every market's signals for its current trading day (live first).
  const all = useMemo(() => DT_MARKETS.flatMap((x, i) => {
    const d = data[x.id]; if (!d?.c) return [];
    const td = today(d.c, x.id, nowSec, d.hr); if (td.closed) return [];
    return td.rules.filter((r) => r.state === "live" || r.state === "done").map((r) => ({ i, market: x.label, rule: RULES.find((q) => q.id === r.rule)!.name, r, at: d.at ?? 0 }));
  }).sort((a, b) => (a.r.state === b.r.state ? 0 : a.r.state === "live" ? -1 : 1)), [data, nowSec]);
  const loaded = DT_MARKETS.filter((x) => data[x.id]?.c).length;

  // The last 20 finished practice trades per rule, with a running total.
  const history = useMemo(() => {
    const out: Partial<Record<RuleId, { t: PaperTrade; r: number; total: number }[]>> = {};
    if (!trades) return out;
    for (const rule of RULES) {
      const mine = trades.filter((t) => t.setup?.startsWith(rule.name + PRACTICE) && t.closed_at).sort((a, b) => (a.closed_at! < b.closed_at! ? -1 : 1)).slice(-20);
      let total = 0;
      out[rule.id] = mine.flatMap((t) => { const r = paperR(t); if (r == null) return []; total += r; return [{ t, r, total }]; });
    }
    return out;
  }, [trades]);

  const lastDay = now?.closed ? now.rules.filter((r) => r.trade) : [];

  const practice = (rule: RuleId) => {
    const t = now?.rules.find((x) => x.rule === rule);
    if (!t || t.state !== "live" || !now || t.entry == null || t.stop == null || !t.dir) return;
    const r = Math.abs(t.entry - t.stop), info = RULES.find((x) => x.id === rule)!;
    const hrs = hoursUntil(now.nowS, t.exitS!);
    onPaper([{ symbol: mk.id, label: mk.label, market: "Commodities", tf: "5m", dir: t.dir > 0 ? "long" : "short", score: 0, name: `${info.name}${PRACTICE}`,
      stop: t.stop, target1: t.entry + t.dir * 2 * r, target2: t.entry + t.dir * 4 * r, expectBars: Math.max(1, Math.round(hrs * 12)), entry: t.entry, price: t.entry, edgeOk: false,
      closeAfterHours: hrs, tip: `${info.how}\nPractice targets at 2R and 4R; otherwise it closes at ${nyClock(t.exitS!)} New York.` }]);
  };

  return (
    <section className="view">
      <header className="view-head">
        <div>
          <h2>Day trading</h2>
          <p>Five rules for metals and energy on 5-minute candles. Every trade is closed the same day. Trades here are practice (paper) trades. Times are Nairobi time.</p>
        </div>
        <div className="row">
          <div className="seg wrap" role="radiogroup" aria-label="Market">
            {DT_MARKETS.map((x, i) => <button key={x.id} role="radio" aria-checked={i === m} className={i === m ? "on" : ""} onClick={() => setM(i)}>{x.label}</button>)}
          </div>
          <button className="btn" onClick={refresh} disabled={busy}>{busy ? "Loading…" : "Refresh"}</button>
        </div>
      </header>
      <p className="err">Honest warning: none of these rules passed Viko's 13-year test after trading costs (156 rules tried). Practise with them and watch the results; don't expect them to make money yet.</p>
      {cur?.err && <p className="err">{cur.err}</p>}
      {!c && !cur?.err && <p className="ctx-note">Loading 5-minute candles…</p>}

      {now && !open && (
        <div className="card dt-closed">
          <h3>{mk.label} reopens {nairobi(reopen)} Nairobi, in {countdown(reopen - nowSec)}</h3>
          <p className="ctx-note">{now.closed ? `Market closed. Last trading day: ${now.date}.` : "Daily break (17:00–18:00 New York)."} Usual hours; on holidays the market can stay shut longer.</p>
          {now.closed && (lastDay.length
            ? <p>That day: {lastDay.length} trade{lastDay.length > 1 ? "s" : ""}, {sgn(lastDay.reduce((a, r) => a + r.trade!.netR, 0))} in total after costs ({lastDay.map((r) => `${RULES.find((q) => q.id === r.rule)!.name} ${sgn(r.trade!.netR)}`).join(", ")}).</p>
            : <p>That day: no rule traded.</p>)}
        </div>
      )}
      {now && open && <p className="ctx-note">Nairobi time now: {nairobiClock(nowSec)} (New York {nyClock(now.nowS)}). Trading day {now.date}. Updates every minute.</p>}

      <div className="card dt-all">
        <h3>All signals today</h3>
        {all.length ? (
          <ul className="dt-list">
            {all.map((x) => (
              <li key={`${x.market}-${x.r.rule}`}>
                <button className="link" onClick={() => setM(x.i)}>{x.market}</button> · {x.rule}{" "}
                <span className={x.r.state === "live" ? "bull" : "muted"}>{x.r.state === "live" ? "signal now" : "done"}</span>
                <div className="ctx-note">{x.r.text}</div>
              </li>
            ))}
          </ul>
        ) : <p className="ctx-note">{loaded < DT_MARKETS.length ? `Checking all five markets (${loaded} of ${DT_MARKETS.length} loaded)…` : "No rule has signalled on any of the five markets today."}</p>}
        <p className="ctx-note">The market on screen updates every minute; the other four every {OTHERS_EVERY} minutes. Tap a market name to open it.</p>
      </div>

      <details className="card dt-next" open={open}>
        <summary><b>{open ? "Next up today" : `Next trading day (${tlDate})`}</b></summary>
        <ul className="dt-list">
          {tl.map((x, k) => {
            const done = x.at <= nowSec, isNext = !done && (k === 0 || tl[k - 1]!.at <= nowSec);
            return (
              <li key={k} className={`${done ? "dt-done" : ""} ${isNext ? "dt-now" : ""} ${x.kind === "news" ? "dt-news" : ""}`}>
                <span className="mono">{nairobi(x.at)}</span> {x.text}{!done && x.at - nowSec < 12 * 3600 ? <span className="muted"> · in {countdown(x.at - nowSec)}</span> : null}
              </li>
            );
          })}
        </ul>
        <p className="ctx-note">News comes from the economic calendar (US events, medium and high impact). The rules were tested without skipping news.</p>
      </details>

      {now && RULES.map((r) => {
        const t = now.rules.find((x) => x.rule === r.id)!;
        const w = watch?.rules.find((x) => x.rule === r.id);
        const hist = past?.[r.id] ?? [];
        const wins = hist.filter((x) => x.netR > 0).length, avg = hist.length ? hist.reduce((a, x) => a + x.netR, 0) / hist.length : null;
        const L = lab?.[r.id];
        const mine = history[r.id] ?? [];
        return (
          <div key={r.id} className="card dt-rule">
            <h3>{r.name} <span className={`muted ${t.state === "live" ? "bull" : ""}`}>{t.state === "live" ? "· signal now" : t.state === "wait" ? "· waiting" : t.state === "done" ? "· done today" : "· nothing today"}</span></h3>
            <p>{t.text}</p>
            {t.state === "live" && t.entry != null && t.stop != null && (
              <>
                <p className="mono">{t.dir! > 0 ? "Buy" : "Sell"} near {px(t.entry)} · stop {px(t.stop)} · close by {nyClock(t.exitS!)} New York</p>
                <button className="btn primary" onClick={() => practice(r.id)}>Practice this trade</button>
              </>
            )}
            {open && w && (
              <div className="dt-watch">
                <b>Watching</b>
                <p>{w.text}</p>
                {w.levels.length > 0 && watch && (
                  <ul className="dt-list">
                    {w.levels.map((l) => <li key={l.label}><span className="mono">{l.label} {px(l.v)}</span> <span className="muted">· price {px(watch.price)} is {away(watch.price, l.v)}</span></li>)}
                  </ul>
                )}
                <p className="ctx-note">{w.window}</p>
              </div>
            )}
            <details><summary>How this rule works</summary><p>{r.how}</p></details>
            <details>
              <summary>Your practice trades{mine.length ? ` (last ${mine.length}: ${sgn(mine[mine.length - 1]!.total)} total)` : ""}</summary>
              {!appKey ? <p className="ctx-note">Add your app key in Settings to see your practice trades here.</p>
                : !trades ? <p className="ctx-note">Loading…</p>
                : mine.length ? (
                  <table className="dt-hist">
                    <thead><tr><th>Closed</th><th>Market</th><th>Side</th><th>Result</th><th>Running</th></tr></thead>
                    <tbody>
                      {[...mine].reverse().map(({ t: p, r: rr, total }) => (
                        <tr key={p.id}><td>{nairobi(Date.parse(p.closed_at!) / 1000)}</td><td>{p.label}</td><td>{p.dir === "long" ? "Buy" : "Sell"}</td>
                          <td className={rr >= 0 ? "bull" : "bear"}>{sgn(rr)}</td><td className={total >= 0 ? "bull" : "bear"}>{sgn(total)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="ctx-note">No finished practice trades from this rule yet.</p>}
            </details>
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
