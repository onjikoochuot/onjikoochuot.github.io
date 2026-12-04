"""Backtest-overfitting check on the filter trials tried so far (Phase 1, Dec 4 2026).
Usage: python lab/pbo.py setups.jsonl [trials.jsonl] [--n-trials K] [--blocks S]
Population: edge==true rows (today's approval rule). Trials = the baseline plus every filter
sprint6.py and the README checklist tried that can be computed from row fields; each trial's
performance series = sum of rNet per calendar month (no trades = 0).
1. PBO by CSCV (Bailey, Borwein, Lopez de Prado, Zhu 2014): S contiguous blocks, every S/2 blocks as
   in-sample; pick the best in-sample Sharpe; PBO = share of splits where it ranks at/below median out of sample.
2. Deflated Sharpe Ratio (Bailey & Lopez de Prado 2014), per-trade Sharpe, at N = trials in the matrix and N = --n-trials (default 60).
3. trials.jsonl (optional): one JSON object per line, one per extra past trial; its line count is added to N.
Read-only research: changes nothing in the app."""
import json, math, sys, datetime as dt
from itertools import combinations
from statistics import NormalDist
import numpy as np

ND = NormalDist()

def load_edge(path):
    rows = [json.loads(l) for l in open(path) if l.strip()]
    rows = [r for r in rows if r.get("variant", "main") == "main"]
    E = sorted([r for r in rows if r.get("edge") is True], key=lambda r: r["t"])
    return E

def ck(key): return lambda r: (r.get("checks") or {}).get(key) == 1

def trial_filters():
    """(name, predicate) for the baseline and every filter tried before. Shared with purged_cv.py."""
    g = lambda r, k, d: d if r.get(k) is None else r[k]
    return [
        ("baseline (live rule)", lambda r: True),
        ("ret63 > 0", lambda r: g(r, "ret63", -1) > 0),
        ("above SMA100", lambda r: r.get("aboveSma100") is True),
        ("ADX >= 20", lambda r: g(r, "adx", 0) >= 20),
        ("ADX >= 25", lambda r: g(r, "adx", 0) >= 25),
        ("volume ratio > 1", lambda r: g(r, "volRatio", 0) > 1),
        ("Donchian breakout", lambda r: r.get("donBreak") is True),
        ("wave-2 depth 0.5-0.786", lambda r: 0.5 <= g(r, "w2Depth", -1) <= 0.786),
        ("wave-2 depth 0.382-0.618", lambda r: 0.382 <= g(r, "w2Depth", -1) <= 0.618),
        ("wave-2 depth <= 0.618", lambda r: g(r, "w2Depth", 9) <= 0.618),
        ("closed above wave-1 high", lambda r: r.get("brokeW1") is True),
        ("broke last lower high", lambda r: r.get("brokeLH") is True),
        ("ATR percentile <= 0.8", lambda r: g(r, "atrPct", 9) <= 0.8),
        ("calm vol regime < 0.8", lambda r: g(r, "volRegime", 9) < 0.8),
        ("fib cluster", lambda r: r.get("fibCluster") is True),
        ("fib cluster near T1", lambda r: r.get("fibClusterT1") is True),
        ("count stable 1 bar", lambda r: r.get("stable1") is True),
        ("count stable 2 bars", lambda r: r.get("stable2") is True),
        ("rr1 >= 2", lambda r: g(r, "rr1", 0) >= 2),
        ("rr1 >= 2.5", lambda r: g(r, "rr1", 0) >= 2.5),
        ("rr2 >= 3", lambda r: g(r, "rr2", 0) >= 3),
        ("rr2 >= 4", lambda r: g(r, "rr2", 0) >= 4),
        ("stop >= 2 ATR", lambda r: g(r, "stopAtr", 0) >= 2),
        ("weekday != Mon", lambda r: r.get("weekday") != 1),
        ("RSI check", ck("i-rsi")), ("MACD check", ck("i-macd")), ("Bollinger check", ck("i-bb")),
        ("EMA20>EMA50 check", ck("i-ema2050")), ("Wyckoff context check", ck("wy-context")), ("effort check", ck("effort")),
        ("score >= 80", lambda r: g(r, "score", 0) >= 80),
        ("stop <= 8%", lambda r: g(r, "stopPct", 99) <= 8),
        ("stop <= 6%", lambda r: g(r, "stopPct", 99) <= 6),
        ("higher TF long", lambda r: r.get("htf") == "long"),
        ("Wyckoff accumulation", lambda r: r.get("wyKind") == "accumulation"),
        ("not Wyckoff distribution", lambda r: r.get("wyKind") != "distribution"),
        ("wave-2 time <= 1x wave 1", lambda r: g(r, "w2TimeRatio", 99) <= 1),
        ("not Minor degree", lambda r: "Minor" not in (r.get("degree") or "")),
    ]

def month_idx(r):
    d = dt.datetime.fromtimestamp(r["t"], dt.timezone.utc); return d.year * 12 + d.month - 1

def sharpe(x):
    x = np.asarray(x, float); s = x.std()
    return x.mean() / s if s > 0 else 0.0

def deflated(R, n, sr_var):
    """R: trade-level returns of the chosen trial; n: number of trials; sr_var: variance of per-trade SR across trials."""
    R = np.asarray(R, float); T = len(R); sr = R.mean() / R.std()
    z = ((R - R.mean()) / R.std()); skew = (z ** 3).mean(); kurt = (z ** 4).mean()
    g = 0.5772156649
    sr0 = math.sqrt(sr_var) * ((1 - g) * ND.inv_cdf(1 - 1 / n) + g * ND.inv_cdf(1 - 1 / (n * math.e)))
    den = math.sqrt(max(1e-9, 1 - skew * sr + (kurt - 1) / 4 * sr ** 2))
    return sr, sr0, ND.cdf((sr - sr0) * math.sqrt(T - 1) / den)

if __name__ == "__main__":
    args = [a for a in sys.argv[1:]]
    def opt(name, d):
        if name in args:
            i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return int(v)
        return d
    N_OVR = opt("--n-trials", 60); S = opt("--blocks", 16)
    E = load_edge(args[0])
    extra = sum(1 for l in open(args[1]) if l.strip()) if len(args) > 1 else 0
    F = trial_filters()
    sel = []
    for name, f in F:
        rs = [r for r in E if f(r)]
        if len(rs) >= 100: sel.append((name, rs))
    N = len(sel)
    m0 = min(month_idx(r) for r in E); T = max(month_idx(r) for r in E) - m0 + 1
    M = np.zeros((N, T))
    for i, (_, rs) in enumerate(sel):
        for r in rs: M[i, month_idx(r) - m0] += r["rNet"]
    print(f"# PBO / DSR: {len(E)} edge trades, {len(F)} filters defined, {N} with >=100 trades kept as trials, {T} months, {extra} extra trials from file")

    # ---- CSCV ----
    blocks = np.array_split(np.arange(T), S)
    bn = np.array([len(b) for b in blocks], float)
    bs = np.stack([M[:, b].sum(1) for b in blocks], 1); bq = np.stack([(M[:, b] ** 2).sum(1) for b in blocks], 1)
    combos = np.array(list(combinations(range(S), S // 2)))
    mask = np.zeros((len(combos), S)); mask[np.arange(len(combos))[:, None], combos] = 1
    def sh(mk):
        n = mk @ bn; s = mk @ bs.T; q = mk @ bq.T
        mean = s / n[:, None]; var = np.maximum(q / n[:, None] - mean ** 2, 1e-12)
        return mean / np.sqrt(var)
    sis, soos = sh(mask), sh(1 - mask)
    best = sis.argmax(1)
    oos_b = soos[np.arange(len(combos)), best]
    rank = (soos <= oos_b[:, None]).sum(1)
    w = rank / (N + 1); lam = np.log(w / (1 - w))
    pbo = float((lam <= 0).mean())
    print(f"\n## 1. CSCV with S={S}: {len(combos)} splits, {N} trials")
    print(f"PBO = {pbo:.3f}; median OOS rank of the in-sample winner = {np.median(rank):.0f} of {N}; P(OOS loss of the winner) = {(oos_b < 0).mean():.3f}")
    wins = np.bincount(best, minlength=N)
    top = np.argsort(-wins)[:3]
    print("Most often the in-sample winner: " + "; ".join(f"{sel[i][0]} ({wins[i] / len(combos) * 100:.0f}%)" for i in top))

    # ---- DSR ----
    print("\n## 2. Deflated Sharpe Ratio (per-trade Sharpe, trade-level skew/kurtosis)")
    srs = np.array([np.mean([r["rNet"] for r in rs]) / np.std([r["rNet"] for r in rs]) for _, rs in sel])
    var_sr = float(srs.var(ddof=1))
    bi = int(srs.argmax())
    ns = sorted({N + extra, N_OVR + extra})
    for label, i in (("baseline (live rule)", 0), (f"best trial: {sel[bi][0]}", bi)):
        R = [r["rNet"] for r in sel[i][1]]
        for n in ns:
            sr, sr0, d = deflated(R, n, var_sr)
            print(f"{label:<45} T={len(R)} SR={sr:.3f} SR0={sr0:.3f} N={n:<3} DSR={d:.3f} {'pass' if d >= 0.95 else 'FAIL'}")
    dsr_base = deflated([r["rNet"] for r in sel[0][1]], N_OVR + extra, var_sr)[2]
    v = "PBO<0.2 good" if pbo < 0.2 else ("PBO 0.2-0.5 caution" if pbo <= 0.5 else "PBO>0.5 overfit")
    print(f"\nVERDICT: {v} (PBO {pbo:.2f}); baseline DSR at N={N_OVR + extra} is {dsr_base:.3f} -> {'pass (>=0.95)' if dsr_base >= 0.95 else 'below 0.95'}.")
