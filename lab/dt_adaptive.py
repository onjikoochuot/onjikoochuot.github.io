"""Day Trading adaptive management study (Dec 12 2026). The five app rules (C30x, A2, D10x, H4b, H1) on 13 years of 5m data, five markets.
Same entries; only the management differs. 'live' = the rule as written (fixed stop, time exit). Variants checked at every 5m close:
  P protect: once >= 1.5R up, stop at least +0.5R; once >= 2.5R up, at least +1.5R.
  T trail:   stop trails 2x ATR14(5m) behind the best price once the trade is >= 1R up.
Writes trades (outs per variant) and per-bar states for the learned model, in the format lab/adaptive_report.py reads.
Usage: python lab/dt_adaptive.py <dataDir> <outDir>"""
import json, os, sys, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dt_round2 as r2
import dt_round3 as r3

INSTS = ["xauusd", "xagusd", "coppercmdusd", "lightcmdusd", "gascmdusd"]
KIND = {"lightcmdusd": "commod", "gascmdusd": "commod"}  # energy vs metals for the "both market types" check


def run(day, j, d, stop0, exit_s, side, variant, atr, states=None):
    e = day[j][3]
    risk = abs(e - stop0)
    if j >= len(day) or day[j][1] >= exit_s or d * (e - stop0) <= 0:
        return None
    stop, peak, x, xt, k_last = stop0, e, None, None, j
    for k in range(j, len(day)):
        t, s, _, o, h, l, c = day[k]
        if s >= exit_s:
            break
        if k > j and d * (o - stop) <= 0:
            x, xt = o, t; break
        if (l <= stop) if d == 1 else (h >= stop):
            x, xt = stop, t; break
        peak = max(peak, h) if d == 1 else min(peak, l)
        up = d * (peak - e) / risk
        if variant == "P":
            lock = 1.5 if up >= 2.5 else (0.5 if up >= 1.5 else None)
            if lock is not None:
                cand = e + d * lock * risk
                stop = max(stop, cand) if d == 1 else min(stop, cand)
        if variant == "T" and up >= 1 and atr[k]:
            cand = peak - d * 2 * atr[k]
            stop = max(stop, cand) if d == 1 else min(stop, cand)
        if states is not None:
            states.append((k, stop, peak))
        k_last = k
        x, xt = c, t
    if x is None:
        return None
    cost = side(e, day[j][0]) + side(x, xt)
    return (d * (x - e) - cost) / risk, e, risk, xt


def main():
    data, outd = sys.argv[1], sys.argv[2]
    os.makedirs(outd, exist_ok=True)
    ft = open(os.path.join(outd, "c0.jsonl"), "w"); fb = open(os.path.join(outd, "c0.jsonl.bars"), "w")
    for inst in INSTS:
        days = r2.days_of(r2.load(os.path.join(data, inst, "m5.csv.gz")))
        sp = json.load(open(os.path.join(data, inst, "spread.json")))
        byh, allsp = sp.get("byHourUtc") or [], sp.get("all") or 0
        spread = lambda t: (lambda v: v if isinstance(v, (int, float)) and v >= 0 else allsp)(byh[dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).hour] if byh else None)
        side = lambda price, t, inst=inst: 0.5 * spread(t) * price + r2.TICK[inst]
        atrs, emas = {}, {}
        for date, day in days.items():
            a, e, tr = [], [], []
            for i, b in enumerate(day):
                pc = day[i - 1][6] if i else b[3]
                tr.append(max(b[4] - b[5], abs(b[4] - pc), abs(b[5] - pc)))
                a.append(sum(tr[-14:]) / len(tr[-14:]))
                e.append(e[-1] + (2 / 21) * (b[6] - e[-1]) if e else b[6])
            atrs[date], emas[date] = a, e
        sigs = [(v, x) for v in ["C30x", "A2", "D10x"] for x in r2.signals(days, v)] + [(v, x) for v in ["H4b", "H1"] for x in r3.signals(days, v)]
        n = 0
        for v, (date, j, d, stop, tgt, exs) in sigs:
            day, atr, ema = days[date], atrs[date], emas[date]
            st = []
            live = run(day, j, d, stop, exs, side, "live", atr, st)
            if not live:
                continue
            outs = {"live": {"r": round(live[0], 4)}}
            for var in ("P", "T"):
                rr = run(day, j, d, stop, exs, side, var, atr)
                outs[var] = {"r": round(rr[0], 4)} if rr else None
            tkey = int(dt.datetime(date.year, date.month, date.day).timestamp())
            sym = f"{inst}:{v}"
            ft.write(json.dumps({"sym": sym, "kind": KIND.get(inst, "metal"), "t": tkey, "outs": outs}) + "\n")
            _, e0, risk, xt = live
            for k, stp, pk in st:
                if day[k][0] >= xt:
                    break
                c = day[k][6]
                exitR = (d * (c - e0) - side(e0, day[j][0]) - side(c, day[k][0])) / risk
                a = atr[k] or 1e-9
                fb.write(json.dumps({"sym": sym, "kind": KIND.get(inst, "metal"), "t": tkey, "k": k - j,
                    "upR": round(d * (c - e0) / risk, 3), "peakR": round(d * (pk - e0) / risk, 3), "ddR": round(d * (pk - c) / risk, 3),
                    "stopR": round(d * (c - stp) / risk, 3), "t2R": round((exs - day[k][1]) / 60, 3),
                    "ret1": round(d * (c - day[k - 1][6]) / a, 3) if k else 0, "ret5": round(d * (c - day[max(0, k - 5)][6]) / a, 3),
                    "ema": round(d * (c - ema[k]) / a, 3), "atrChg": round(a / (atr[j] or a), 3), "riskAtr": round(risk / a, 3), "opp": 0, "gone": 0,
                    "exitR": round(exitR, 4), "holdR": round(live[0], 4)}) + "\n")
            n += 1
        print(inst, n, "trades", flush=True)
    ft.close(); fb.close()


if __name__ == "__main__":
    main()
