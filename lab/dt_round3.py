"""Day Trading lab round 3: longer holds (pre-registered in lab/research/daytrading/PREREG.md, 8 gold variants, silver as a check).
Usage: python lab/dt_round3.py <dataDir> [resultFile]
Reuses round 2's loader, fill simulator, costs, split and evidence bar unchanged; only the signals differ."""
import os, sys, json, math, datetime as dt
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import dt_round2 as r2
from dt_round2 import S, END_S, first_break

VARIANTS = ["H1", "H2", "H3", "H4", "H5", "H6", "H4b", "H6b"]
LABEL = {"H1": "Asia range break, stop other side, hold to 16:55", "H2": "London 60-min ORB, stop other side, hold to 16:55",
         "H3": "NY 08:20 30-min ORB, stop other side, hold to 16:55", "H4": "10:00 momentum > 0.5 dATR, stop 1 dATR, hold to 16:55",
         "H5": "H4 with the 20-day trend only", "H6": "03:00-08:20 drift > 0.25 dATR, stop 1 dATR, hold to 16:55",
         "H4b": "H4, exit 13:30", "H6b": "H6, exit 13:30"}


def last_close_before(day, s_lim):
    """Index of the last bar starting before s_lim, or None."""
    idx = None
    for i, b in enumerate(day):
        if b[1] >= s_lim:
            break
        idx = i
    return idx


def first_at(day, s_lim):
    for i, b in enumerate(day):
        if b[1] >= s_lim:
            return i
    return None


def signals(days, variant):
    """Yield (date, j, dir, stop, target, exit_s); at most one per day. Uses only bars before the entry bar and prior days."""
    ranges, closes = [], []
    for date, day in days.items():
        full = len(day) >= 200
        datr = sum(ranges[-14:]) / 14 if len(ranges) >= 14 else None
        trend = None
        if len(closes) >= 21:
            sma = sum(closes[-21:-1]) / 20
            trend = 1 if closes[-1] > sma else -1
        sig = None
        if variant == "H1":
            rng = [b for b in day if 0 <= b[1] < 420]
            if len(rng) >= 60:
                hi, lo = max(b[4] for b in rng), min(b[5] for b in rng)
                fb = first_break(day, [i for i, b in enumerate(day) if S(3) <= b[1] < S(8)], hi, lo) if hi > lo else None
                if fb:
                    i, d = fb
                    sig = (i + 1, d, lo if d == 1 else hi, END_S)
        elif variant in ("H2", "H3"):
            if variant == "H2":
                rng = [b for b in day if 480 <= b[2] < 540 and b[1] < S(12)]
                after = [i for i, b in enumerate(day) if 540 <= b[2] < 660 and b[1] < S(12)]
                need = 11
            else:
                rng = [b for b in day if S(8, 20) <= b[1] < S(8, 50)]
                after = [i for i, b in enumerate(day) if S(8, 50) <= b[1] < S(10, 30)]
                need = 5
            if len(rng) >= need:
                hi, lo = max(b[4] for b in rng), min(b[5] for b in rng)
                fb = first_break(day, after, hi, lo) if hi > lo else None
                if fb:
                    i, d = fb
                    sig = (i + 1, d, lo if d == 1 else hi, END_S)
        elif datr:
            if variant in ("H4", "H5", "H4b"):
                k, j = last_close_before(day, S(10)), first_at(day, S(10))
                if k is not None and j is not None and day:
                    mv = day[k][6] - day[0][3]
                    if abs(mv) > 0.5 * datr:
                        d = 1 if mv > 0 else -1
                        if variant != "H5" or (trend is not None and trend == d):
                            sig = (j, d, ("ATR", datr), S(13, 30) if variant == "H4b" else END_S)
            else:  # H6, H6b
                k0, k, j = last_close_before(day, S(3)), last_close_before(day, S(8, 20)), first_at(day, S(8, 20))
                if k0 is not None and k is not None and j is not None:
                    mv = day[k][6] - day[k0][6]
                    if abs(mv) > 0.25 * datr:
                        d = 1 if mv > 0 else -1
                        sig = (j, d, ("ATR", datr), S(13, 30) if variant == "H6b" else END_S)
        if sig:
            j, d, stop, exs = sig
            if j < len(day):
                if isinstance(stop, tuple):
                    stop = day[j][3] - d * stop[1]
                yield date, j, d, stop, None, exs
        if full:  # update the past-only state AFTER today's signal
            ranges.append(max(b[4] for b in day) - min(b[5] for b in day))
            closes.append(day[-1][6])


def run_inst(data_dir, inst):
    days = r2.days_of(r2.load(os.path.join(data_dir, inst, "m5.csv.gz")))
    sp = json.load(open(os.path.join(data_dir, inst, "spread.json")))
    byh, allsp = sp.get("byHourUtc") or [], sp.get("all") or 0
    spread = lambda t: (lambda v: v if isinstance(v, (int, float)) and v >= 0 else allsp)(byh[dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).hour] if byh else None)
    side = lambda price, t: 0.5 * spread(t) * price + r2.TICK[inst]
    dates = [d for d in days if sum(1 for b in days[d] if S(8, 20) <= b[1] < S(13, 30)) >= 30]
    cut = dates[int(len(dates) * 0.7)]
    closes = {d: days[d][-1][6] for d in dates}
    rets, vol = [], {}
    for a, b in zip(dates, dates[1:]):
        if len(rets) >= 20:
            m = sum(rets[-20:]) / 20
            vol[b] = math.sqrt(sum((r - m) ** 2 for r in rets[-20:]) / 19)
        rets.append(math.log(closes[b] / closes[a]))
    old_vols = sorted(v for d, v in vol.items() if d < cut)
    lo3, hi3 = old_vols[len(old_vols) // 3], old_vols[2 * len(old_vols) // 3]
    ok_dates = set(dates)
    res = {}
    for v in VARIANTS:
        tr = []
        for date, j, d, stop, tgt, exs in signals(days, v):
            if date not in ok_dates:
                continue
            r = r2.sim(days[date], j, d, stop, tgt, exs)
            if not r:
                continue
            e, x, xt = r
            risk = abs(e - stop)
            if risk <= 0:
                continue
            cost = side(e, days[date][j][0]) + side(x, xt)
            g = d * (x - e)
            tr.append(dict(date=date, gross=g / risk, net=(g - cost) / risk, net2=(g - 2 * cost) / risk, vol=vol.get(date), costR=cost / risk))
        o = r2.verdict(tr, cut, lo3, hi3)
        o["costR"] = sum(t["costR"] for t in tr) / len(tr) if tr else float("nan")
        res[v] = o
    return res, cut, len(dates)


def main():
    data_dir, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
    lines = ["Day Trading lab round 3: longer holds (pre-registered in lab/research/daytrading/PREREG.md). Costs: CFD, half the measured spread + 1 tick per side.",
             "R = (exit - entry) / initial risk, after costs. Older = first 70% of session days, newer = last 30%. PASS needs every PREREG condition. costR = average cost per trade in R.", ""]
    for inst in (sys.argv[3].split(",") if len(sys.argv) > 3 else ["xauusd", "xagusd"]):
        res, cut, n = run_inst(data_dir, inst)
        lines.append(f"== {inst} ({n} session days, newer half from {cut}){'  [check only]' if inst != 'xauusd' else ''}")
        lines.append(f"{'variant':6} {'nOld':>5} {'nNew':>5} {'avgR old':>9} {'avgR new':>9} {'t old':>6} {'t new':>6} {'old@2x':>7} {'yrs+':>5} {'hiVol':>6} {'loVol':>6} {'gross':>6} {'costR':>6}  verdict  idea")
        for v, o in res.items():
            lines.append(f"{v:6} {o['nO']:5d} {o['nN']:5d} {o['aO']:+9.3f} {o['aN']:+9.3f} {o['tO']:+6.2f} {o['tN']:+6.2f} {o['a2O']:+7.3f} {o['yrs']*100:4.0f}% {o['hiV']:+6.3f} {o['loV']:+6.3f} {o['gross']:+6.3f} {o['costR']:6.3f}  {'PASS' if o['pass'] else 'fail':7}  {LABEL[v]}")
        lines.append("")
    text = "\n".join(lines)
    print(text)
    if out:
        open(out, "w", encoding="utf-8").write(text + "\n")


if __name__ == "__main__":
    main()
