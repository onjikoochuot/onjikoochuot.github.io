import { useEffect, useRef, useState } from "react";
import type { Candle, Tf } from "../engine/types";
import { getCandles, getQuotes, type Quote } from "./api";
import { every } from "./poll";

const WS = "wss://data-stream.binance.vision";
/** Live ticks are applied at most this often (each one re-renders what shows them). */
const TICK_MS = 1000;
export type LiveStatus = "live" | "polling" | "offline";

/**
 * Keeps a candle series live. Crypto streams every trade through Binance's public
 * WebSocket (applied at most once a second); other markets re-poll the data feed every 60 seconds.
 * `onCandleClose` fires when a candle finishes, so the analysis can re-run.
 */
export function useLiveCandles(symbol: string, tf: Tf, base: Candle[], onCandleClose: () => void) {
  const [candles, setCandles] = useState<Candle[]>(base);
  const [status, setStatus] = useState<LiveStatus>("offline");
  const [tickAt, setTickAt] = useState<number>(0);
  const closeRef = useRef(onCandleClose);
  closeRef.current = onCandleClose;
  const latest = useRef<Candle[]>(base);
  latest.current = candles;
  useEffect(() => setCandles(base), [base]);

  useEffect(() => {
    if (!base.length) return;
    let stop = false;
    if (symbol.startsWith("crypto:")) {
      let ws: WebSocket | null = null;
      let retry: number | undefined;
      let opened = false;
      const connect = () => {
        try { ws = new WebSocket(`${WS}/ws/${symbol.slice(7).toLowerCase()}@kline_${tf}`); } catch { setStatus("offline"); return; }
        ws.onopen = () => {
          setStatus("live");
          // On a re-connect, reload the series so bars missed while offline aren't lost.
          if (opened) getCandles(symbol, tf, true).then((fresh) => { if (!stop && fresh.length) setCandles(fresh); }).catch(() => {});
          opened = true;
        };
        ws.onclose = () => { setStatus("offline"); if (!stop) retry = window.setTimeout(connect, 4000); };
        ws.onerror = () => ws?.close();
        ws.onmessage = (ev) => {
          let k;
          try { k = JSON.parse(ev.data).k; } catch { return; }
          if (!k) return;
          pend = { t: Math.floor(k.t / 1000), o: +k.o, h: +k.h, l: +k.l, c: +k.c, v: +k.v };
          // A finished candle is applied at once and then the rulebook re-runs on it; other ticks are batched.
          if (k.x) { flush(); setTimeout(() => closeRef.current(), 0); return; }
          if (timer === undefined && !document.hidden) timer = window.setTimeout(flush, TICK_MS);
        };
      };
      // Trades arrive several times a second; drawing each one re-rendered the whole page. Apply the newest
      // price at most once a second, and not at all while the tab is hidden.
      let pend: Candle | null = null, timer: number | undefined;
      const flush = () => {
        clearTimeout(timer); timer = undefined;
        const bar = pend; pend = null;
        if (!bar || stop) return;
        setCandles((prev) => {
          if (!prev.length) return prev;
          const last = prev[prev.length - 1];
          if (bar.t === last.t) return [...prev.slice(0, -1), bar];
          if (bar.t > last.t) return [...prev.slice(1), bar];
          return prev;
        });
        setTickAt(Date.now());
      };
      const onVis = () => { if (!document.hidden) flush(); };
      document.addEventListener("visibilitychange", onVis);
      connect();
      return () => { stop = true; clearTimeout(retry); clearTimeout(timer); document.removeEventListener("visibilitychange", onVis); ws?.close(); };
    }
    setStatus("polling");
    const stopPoll = every(async () => {
      try {
        const fresh = await getCandles(symbol, tf, true);
        if (stop) return;
        const prev = latest.current;
        const closed = prev.length && fresh.length && fresh[fresh.length - 1].t !== prev[prev.length - 1].t;
        latest.current = fresh;
        setCandles(fresh);
        if (closed) setTimeout(() => closeRef.current(), 0);
        setTickAt(Date.now());
      } catch { /* keep last data */ }
    }, 60_000);
    return () => { stop = true; stopPoll(); };
  }, [symbol, tf, base]);

  return { candles, status, tickAt };
}

/** Live prices for a list of markets: Binance stream for crypto (batched to one update a second), polling for the rest. */
export function useQuotes(ids: string[]) {
  const [quotes, setQuotes] = useState<Record<string, Quote>>({});
  const key = ids.join(",");
  useEffect(() => {
    if (!ids.length) return;
    let stop = false;
    const poll = async () => { try { const q = await getQuotes(ids); if (!stop) setQuotes((p) => ({ ...p, ...q })); } catch { /* offline */ } };
    poll();
    const stopPoll = every(poll, 60_000);
    const crypto = ids.filter((i) => i.startsWith("crypto:")).map((i) => i.slice(7).toLowerCase());
    let ws: WebSocket | null = null;
    // With a crypto group open that's ~100 tickers a second; collect them and apply once a second while visible.
    let pend: Record<string, Quote> = {}, timer: number | undefined;
    const flush = () => { clearTimeout(timer); timer = undefined; const p = pend; pend = {}; if (!stop && Object.keys(p).length) setQuotes((q) => ({ ...q, ...p })); };
    const onVis = () => { if (!document.hidden) flush(); };
    document.addEventListener("visibilitychange", onVis);
    if (crypto.length) {
      try {
        ws = new WebSocket(`${WS}/stream?streams=${crypto.map((s) => `${s}@miniTicker`).join("/")}`);
        ws.onmessage = (ev) => {
          let d;
          try { d = JSON.parse(ev.data).data; } catch { return; }
          if (!d?.s) return;
          const c = +d.c, o = +d.o;
          pend[`crypto:${d.s}`] = { price: c, change: o ? (c / o - 1) * 100 : 0 };
          if (timer === undefined && !document.hidden) timer = window.setTimeout(flush, TICK_MS);
        };
      } catch { /* polling covers it */ }
    }
    return () => { stop = true; stopPoll(); clearTimeout(timer); document.removeEventListener("visibilitychange", onVis); ws?.close(); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  return quotes;
}
