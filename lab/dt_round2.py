"""Day Trading lab round 2 (pre-registered in lab/research/daytrading/PREREG.md, 16 gold variants, silver as a check).
Usage: python -I lab/dt_round2.py <dataDir> [resultFile]      dataDir holds <inst>/m5.csv.gz and <inst>/spread.json (Dukascopy bid bars).
       python -I lab/dt_round2.py --selftest
Rules as written in PREREG.md BEFORE any result: fill at the next bar's open, gap-aware stop, stop first when a bar touches both,
one trade per day per variant, CFD cost per side = half the measured spread for the fill's UTC hour x price + 1 tick."""
import gzip, json, math, os, sys, datetime as dt
from collections import defaultdict
from zoneinfo import ZoneInfo

NY, LD = ZoneInfo("America/New_York"), ZoneInfo("Europe/London")
TICK = {"xauusd": 0.10, "xagusd": 0.005, "coppercmdusd": 0.0005, "lightcmdusd": 0.01, "gascmdusd": 0.001}
END_S = (16 * 60 + 55 + 300) % 1440  # 16:55 NY in "shifted minutes" (19:00 NY = 0)
S = lambda h, m=0: (h * 60 + m + 300) % 1440  # NY clock -> shifted minutes, so a session day runs 19:00 NY (0) .. 18:59 NY (1439)


def load(path):
    bars = []
    with gzip.open(path, "rt") as f:
        for line in f:
            if not line[:1].isdigit():
                continue
            p = line.split(",")
            bars.append((int(p[0]), float(p[1]), float(p[2]), float(p[3]), float(p[4])))
    return bars


def days_of(bars):
    """Group bars by session date (NY date, with 19:00 NY onwards belonging to the next date). Each bar: (t, s, ldm, o, h, l, c)."""
    out = defaultdict(list)
    for t, o, h, l, c in bars:
        u = dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc)
        n, d = u.astimezone(NY), u.astimezone(LD)
        s = (n.hour * 60 + n.minute + 300) % 1440
        key = (n + dt.timedelta(minutes=300)).date()
        out[key].append((t, s, d.hour * 60 + d.minute, o, h, l, c))
    return dict(sorted(out.items()))


def sim(day, j, d, stop, tgt, exit_s):
    """Enter at day[j] open in direction d. Exit on stop / target / at the close of the last bar starting before exit_s. Returns (entry, exit, exitT) or None."""
    if j >= len(day) or day[j][1] >= exit_s:
        return None
    e = day[j][3]
    if d * (e - stop) <= 0 or (tgt is not None and d * (tgt - e) <= 0):
        return None
    last = None
    for k in range(j, len(day)):
        t, s, _, o, h, l, c = day[k]
        if s >= exit_s:
            break
        if k > j and d * (o - stop) <= 0:
            return e, o, t  # gapped through the stop
        if (l <= stop) if d == 1 else (h >= stop):
            return e, stop, t
        if tgt is not None:
            if k > j and d * (o - tgt) >= 0:
                return e, o, t
            if (h >= tgt) if d == 1 else (l <= tgt):
                return e, tgt, t
        last = (e, c, t)
    return last


def first_break(day, idx, hi, lo):
    for i in idx:
        c = day[i][6]
        if c > hi:
            return i, 1
        if c < lo:
            return i, -1
    return None


def signals(days, variant):
    """Yield (date, j, dir, stop, target, exit_s) for one variant, at most one per day."""
    fam = variant[0]
    dates = list(days)
    asia_hist, prev = [], None
    for di, date in enumerate(dates):
        day = days[date]
        sig = None
        if fam == "A":
            rng = [b for b in day if 0 <= b[1] < 420]
            if len(rng) >= 60:
                hi, lo = max(b[4] for b in rng), min(b[5] for b in rng)
                height = hi - lo
                avg = sum(asia_hist[-20:]) / 20 if len(asia_hist) >= 20 else None
                asia_hist.append(height)
                skip = variant.endswith("f") and (avg is None or height > avg)
                if height > 0 and not skip:
                    fb = first_break(day, [i for i, b in enumerate(day) if S(3) <= b[1] < S(8)], hi, lo)
                    if fb:
                        i, d = fb
                        tgt_k = variant[1] == "1"
                        sig = (i + 1, d, (hi + lo) / 2, ("R", height) if tgt_k else None, END_S if tgt_k else S(11))
        elif fam in "BC":
            mins = int(variant[1:3])
            if fam == "B":
                in_rng = lambda b: S(8, 20) <= b[1] < S(8, 20) + mins
                after = [i for i, b in enumerate(day) if S(8, 20) + mins <= b[1] < S(10, 30)]
                tex = S(11, 30)
            else:
                in_rng = lambda b: 480 <= b[2] < 480 + mins and b[1] < S(12)
                after = [i for i, b in enumerate(day) if 480 + mins <= b[2] < 660 and b[1] < S(12)]
                tex = S(11)
            rng = [b for b in day if in_rng(b)]
            if len(rng) >= mins // 5 - 1:
                hi, lo = max(b[4] for b in rng), min(b[5] for b in rng)
                fb = first_break(day, after, hi, lo) if hi > lo else None
                if fb:
                    i, d = fb
                    tgt_k = variant.endswith("t")
                    sig = (i + 1, d, lo if d == 1 else hi, ("R", hi - lo) if tgt_k else None, END_S if tgt_k else tex)
        elif fam == "D":
            k = 0.1 if variant[1:3] == "10" else 0.25
            if prev:
                ph, pl = prev
                mid = (ph + pl) / 2
                tr = []
                up_ext = dn_ext = None
                for i, b in enumerate(day):
                    pc = day[i - 1][6] if i else b[3]
                    tr.append(max(b[4] - b[5], abs(b[4] - pc), abs(b[5] - pc)))
                    if not (S(8) <= b[1] < S(11)) or len(tr) < 14:
                        continue
                    atr = sum(tr[-14:]) / 14
                    if b[4] > ph + k * atr:
                        up_ext = max(up_ext or b[4], b[4])
                    if b[5] < pl - k * atr:
                        dn_ext = min(dn_ext or b[5], b[5])
                    if up_ext is not None and b[6] < ph:
                        sig = (i + 1, -1, up_ext + 0.1 * atr, mid if variant.endswith("t") else None, END_S if variant.endswith("t") else S(11, 30)); break
                    if dn_ext is not None and b[6] > pl:
                        sig = (i + 1, 1, dn_ext - 0.1 * atr, mid if variant.endswith("t") else None, END_S if variant.endswith("t") else S(11, 30)); break
            ses = [b for b in day if S(8, 20) <= b[1] < S(13, 30)]
            prev = (max(b[4] for b in ses), min(b[5] for b in ses)) if len(ses) >= 30 else None
        if sig:
            j, d, stop, tgt, exs = sig
            if j < len(day):
                if isinstance(tgt, tuple):
                    tgt = day[j][3] + d * tgt[1]
                yield date, j, d, stop, tgt, exs


VARIANTS = ["A1", "A1f", "A2", "A2f", "B15t", "B15x", "B30t", "B30x", "C30t", "C30x", "C60t", "C60x", "D10t", "D10x", "D25t", "D25x"]
LABEL = {"A1": "Asia range break, target 1x range", "A1f": "same, quiet-range days only", "A2": "Asia range break, exit 11:00 NY", "A2f": "same, quiet-range days only",
         "B15t": "NY 08:20 15-min ORB, target 1x", "B15x": "NY 08:20 15-min ORB, exit 11:30", "B30t": "NY 08:20 30-min ORB, target 1x", "B30x": "NY 08:20 30-min ORB, exit 11:30",
         "C30t": "London 08:00 30-min ORB, target 1x", "C30x": "London 30-min ORB, exit 11:00 NY", "C60t": "London 08:00 60-min ORB, target 1x", "C60x": "London 60-min ORB, exit 11:00 NY",
         "D10t": "Failed prior-day level (0.1 ATR), target mid", "D10x": "same, exit 11:30", "D25t": "Failed prior-day level (0.25 ATR), target mid", "D25x": "same, exit 11:30"}


def tstat(xs):
    n = len(xs)
    if n < 3:
        return 0.0
    m = sum(xs) / n
    v = sum((x - m) ** 2 for x in xs) / (n - 1)
    return m / math.sqrt(v / n) if v > 0 else 0.0


def run_inst(data_dir, inst):
    days = days_of(load(os.path.join(data_dir, inst, "m5.csv.gz")))
    sp = json.load(open(os.path.join(data_dir, inst, "spread.json")))
    byh, allsp = sp.get("byHourUtc") or [], sp.get("all") or 0
    spread = lambda t: (lambda v: v if isinstance(v, (int, float)) and v >= 0 else allsp)(byh[dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).hour] if byh else None)
    side = lambda price, t: 0.5 * spread(t) * price + TICK[inst]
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
    res = {}
    for v in VARIANTS:
        tr = []
        for date, j, d, stop, tgt, exs in signals(days, v):
            r = sim(days[date], j, d, stop, tgt, exs)
            if not r:
                continue
            e, x, xt = r
            risk = abs(e - stop)
            if risk <= 0:
                continue
            cost = side(e, days[date][j][0]) + side(x, xt)
            g = d * (x - e)
            tr.append(dict(date=date, gross=g / risk, net=(g - cost) / risk, net2=(g - 2 * cost) / risk, vol=vol.get(date)))
        res[v] = verdict(tr, cut, lo3, hi3)
    return res, cut, len(dates)


def verdict(tr, cut, lo3, hi3):
    old = [t["net"] for t in tr if t["date"] < cut]; new = [t["net"] for t in tr if t["date"] >= cut]
    old2 = [t["net2"] for t in tr if t["date"] < cut]
    yrs = defaultdict(float)
    for t in tr:
        yrs[t["date"].year] += t["net"]
    hiv = [t["net"] for t in tr if t["vol"] is not None and t["vol"] >= hi3]
    lov = [t["net"] for t in tr if t["vol"] is not None and t["vol"] < lo3]
    avg = lambda xs: sum(xs) / len(xs) if xs else float("nan")
    o = dict(nO=len(old), nN=len(new), aO=avg(old), aN=avg(new), tO=tstat(old), tN=tstat(new), a2O=avg(old2),
             yrs=(sum(1 for s in yrs.values() if s > 0) / len(yrs)) if yrs else 0, hiV=avg(hiv), loV=avg(lov), gross=avg([t["gross"] for t in tr]))
    o["pass"] = (o["nO"] >= 100 and o["nN"] >= 100 and o["aO"] > 0 and o["aN"] > 0 and o["tO"] >= 2 and o["tN"] >= 2 and o["a2O"] > 0
                 and o["yrs"] >= 0.7 and not (o["hiV"] < 0) and not (o["loV"] < 0))
    return o


def selftest():
    mk = lambda s, o, h, l, c: (s * 60000, s, 0, o, h, l, c)
    day = [mk(800, 10, 10.5, 9.5, 10), mk(805, 10, 10.2, 9.8, 10.1), mk(810, 10.1, 11.2, 10, 11)]
    assert sim(day, 1, 1, 9.0, 11.0, 2000) == (10, 11.0, 810 * 60000), "target hit"
    day2 = [mk(800, 10, 10, 10, 10), mk(805, 10, 10.1, 9.4, 9.6), mk(810, 9.6, 12, 9, 11)]
    assert sim(day2, 1, 1, 9.5, 11.0, 2000) == (10, 9.5, 805 * 60000), "stop on the entry bar"
    day3 = [mk(800, 10, 10, 10, 10), mk(805, 10, 10.1, 9.9, 10), mk(810, 9.0, 9.2, 8.8, 9)]
    assert sim(day3, 1, 1, 9.5, None, 2000) == (10, 9.0, 810 * 60000), "gap through stop fills at the open"
    day4 = [mk(800, 10, 10, 10, 10), mk(805, 10, 11.5, 9.0, 10)]
    assert sim(day4, 1, 1, 9.5, 11.0, 2000)[1] == 9.5, "stop first when both touched"
    assert sim(day, 1, 1, 9.0, None, 810)[1] == 10.1, "time exit at the close of the last bar before the exit time"
    assert sim(day, 1, 1, 10.5, None, 2000) is None, "stop above a long entry is rejected"
    print("selftest ok")


def main():
    if sys.argv[1] == "--selftest":
        return selftest()
    data_dir, out = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
    lines = ["Day Trading lab round 2 (pre-registered in lab/research/daytrading/PREREG.md). Costs: CFD, half the measured spread + 1 tick per side.",
             "R = (exit - entry) / initial risk, after costs. Older = first 70% of session days, newer = last 30%. PASS needs every PREREG condition.", ""]
    for inst in (sys.argv[3].split(",") if len(sys.argv) > 3 else ["xauusd", "xagusd"]):
        res, cut, n = run_inst(data_dir, inst)
        lines.append(f"== {inst} ({n} session days, newer half from {cut}){'  [check only]' if inst != 'xauusd' else ''}")
        lines.append(f"{'variant':6} {'nOld':>5} {'nNew':>5} {'avgR old':>9} {'avgR new':>9} {'t old':>6} {'t new':>6} {'old@2x':>7} {'yrs+':>5} {'hiVol':>6} {'loVol':>6} {'gross':>6}  verdict  idea")
        for v, o in res.items():
            lines.append(f"{v:6} {o['nO']:5d} {o['nN']:5d} {o['aO']:+9.3f} {o['aN']:+9.3f} {o['tO']:+6.2f} {o['tN']:+6.2f} {o['a2O']:+7.3f} {o['yrs']*100:4.0f}% {o['hiV']:+6.3f} {o['loV']:+6.3f} {o['gross']:+6.3f}  {'PASS' if o['pass'] else 'fail':7}  {LABEL[v]}")
        lines.append("")
    gold = [l for l in lines if l.startswith(tuple(VARIANTS))]
    text = "\n".join(lines)
    print(text)
    if out:
        open(out, "w", encoding="utf-8").write(text + "\n")


if __name__ == "__main__":
    main()
