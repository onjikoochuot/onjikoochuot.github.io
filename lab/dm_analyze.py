"""Daily Money (DM) lab analysis. Usage: python lab/dm_analyze.py trades.jsonl [--log] [--top N]
Per variant: n, win%, avgR, t; per-instrument time-ordered 70/30 split (older / newest) with n, avgR, t and cluster-robust t
(clusters = entry week); avgR per kind; weekend-spanning vs not; trades/day. PASS = n>=100 and t>=2 and cluster t>=2 in BOTH halves
and avgR>0 in every kind with >=30 trades. Then CSCV PBO (S=16, weekly R series) and deflated Sharpe across ALL variants
(N = variants + 'daily-money' lines in lab/research/trials.jsonl). --log appends one line per variant to lab/research/trials.jsonl.
Read-only research: changes nothing in the app."""
import json, math, sys, os, datetime as dt
from collections import defaultdict
from itertools import combinations
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pbo import deflated

TRIALS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "research", "trials.jsonl")
WEEK = 7 * 86400000

def tstat(x):
    x = np.asarray(x, float); n = len(x)
    if n < 2: return 0.0
    sd = x.std(ddof=1)
    return float(x.mean() / (sd / math.sqrt(n))) if sd > 0 else 0.0

def cluster_t(rs):
    """Cluster-robust t of the mean R, clustered by entry week (same idea as uniqueness.py)."""
    if len(rs) < 2: return 0.0
    x = np.array([r["rNet"] for r in rs]); m = x.mean(); g = defaultdict(float)
    for r, v in zip(rs, x): g[(r["t"] + 3 * 86400000) // WEEK] += v - m
    se = math.sqrt(sum(s * s for s in g.values())) / len(x)
    return float(m / se) if se > 0 else 0.0

def split70(rows):
    """Per instrument, time-ordered: first 70% of that instrument's trades = older, rest = newest."""
    by = defaultdict(list)
    for r in rows: by[r["inst"]].append(r)
    old, new = [], []
    for v in by.values():
        v.sort(key=lambda r: r["t"]); c = int(len(v) * 0.7); old += v[:c]; new += v[c:]
    return old, new

def avg(rs): return float(np.mean([r["rNet"] for r in rs])) if rs else 0.0

def cscv(M, S=16):
    N, T = M.shape
    if N < 2 or T < S: return None
    blocks = np.array_split(np.arange(T), S); bn = np.array([len(b) for b in blocks], float)
    bs = np.stack([M[:, b].sum(1) for b in blocks], 1); bq = np.stack([(M[:, b] ** 2).sum(1) for b in blocks], 1)
    combos = np.array(list(combinations(range(S), S // 2)))
    mask = np.zeros((len(combos), S)); mask[np.arange(len(combos))[:, None], combos] = 1
    def sh(mk):
        n = mk @ bn; s = mk @ bs.T; q = mk @ bq.T; mean = s / n[:, None]; var = np.maximum(q / n[:, None] - mean ** 2, 1e-12)
        return mean / np.sqrt(var)
    sis, soos = sh(mask), sh(1 - mask); best = sis.argmax(1)
    oos = soos[np.arange(len(combos)), best]; rank = (soos <= oos[:, None]).sum(1)
    w = np.clip(rank / (N + 1), 1e-9, 1 - 1e-9); lam = np.log(w / (1 - w))
    return float((lam <= 0).mean()), float(np.median(rank)), float((oos < 0).mean())

def main():
    args = sys.argv[1:]; log = "--log" in args
    top = 40
    if "--top" in args: top = int(args[args.index("--top") + 1])
    path = [a for a in args if not a.startswith("--") and not a.isdigit()][0]
    by = defaultdict(list)
    for l in open(path):
        if l.strip(): r = json.loads(l); by[r["variant"]].append(r)
    if not by: print("no trades"); return
    allr = [r for v in by.values() for r in v]
    t0, t1 = min(r["t"] for r in allr), max(r["t"] for r in allr)
    days = max(1.0, (t1 - t0) / 86400000)
    extra = 0
    if os.path.exists(TRIALS):
        for l in open(TRIALS):
            if l.strip() and json.loads(l).get("system") == "daily-money": extra += 1
    NV = len(by); NTR = NV + extra
    wk0 = t0 // WEEK; nweeks = int(t1 // WEEK - wk0 + 1)
    rows = []; M = np.zeros((NV, nweeks)); srs = []; names = sorted(by)
    for vi, v in enumerate(names):
        rs = sorted(by[v], key=lambda r: r["t"]); x = np.array([r["rNet"] for r in rs]); n = len(x)
        for r in rs: M[vi, r["t"] // WEEK - wk0] += r["rNet"]
        old, new = split70(rs)
        kinds = {k: [r for r in rs if r["kind"] == k] for k in ("fx", "commod", "index")}
        kavg = {k: avg(g) for k, g in kinds.items() if g}
        big = [k for k, g in kinds.items() if len(g) >= 30]
        kind_ok = len(big) > 0 and all(kavg[k] > 0 for k in big)  # every market type with >= 30 trades must be positive (CLAUDE.md: holds across market types)
        to, tn = tstat([r["rNet"] for r in old]), tstat([r["rNet"] for r in new])
        co, cn = cluster_t(old), cluster_t(new)
        ok = len(old) >= 100 and len(new) >= 100 and to >= 2 and tn >= 2 and co >= 2 and cn >= 2 and kind_ok
        we = [r["rNet"] for r in rs if r["weekend"]]; wn = [r["rNet"] for r in rs if not r["weekend"]]
        sr = float(x.mean() / x.std()) if n > 1 and x.std() > 0 else 0.0; srs.append(sr)
        rows.append(dict(v=v, n=n, win=float((x > 0).mean()), avg=float(x.mean()), t=tstat(x), no=len(old), ao=avg(old), to=to, co=co, nn=len(new), an=avg(new), tn=tn, cn=cn,
                         kavg=kavg, wkE=(len(we), float(np.mean(we)) if we else 0.0), wkN=float(np.mean(wn)) if wn else 0.0, tpd=n / days, sr=sr, ok=ok, x=x))
    var_sr = float(np.var(srs, ddof=1)) if len(srs) > 1 else 1e-6
    var_sr = max(var_sr, 1e-9)
    for r in rows:
        r["dsr"] = deflated(r["x"], max(NTR, 2), var_sr)[2] if r["n"] > 2 and r["x"].std() > 0 else 0.0
    print(f"# DM lab: {len(allr)} trades, {NV} variants (+{extra} past daily-money trials -> N={NTR}), {len(set(r['inst'] for r in allr))} instruments, {days:.0f} days, {len(allr) / days:.1f} trades/day all variants")
    print(f"{'variant':<58}{'n':>6}{'win%':>5}{'avgR':>7}{'t':>6} | old n/avg/t/ct | new n/avg/t/ct | fx/cmd/idx avgR | wkend n/avg vs not | /day DSR PASS")
    ordered = sorted(rows, key=lambda r: -r["t"])  # strongest evidence first (t), not tiny-n luck
    for r in ordered[:top]:
        k = "/".join(f"{r['kavg'][c]:+.2f}" if c in r["kavg"] else "  - " for c in ("fx", "commod", "index"))
        print(f"{r['v']:<58}{r['n']:>6}{r['win'] * 100:>5.0f}{r['avg']:>+7.3f}{r['t']:>6.1f} | {r['no']:>5}{r['ao']:>+6.2f}{r['to']:>5.1f}{r['co']:>5.1f} | {r['nn']:>5}{r['an']:>+6.2f}{r['tn']:>5.1f}{r['cn']:>5.1f} | {k} | {r['wkE'][0]:>4}{r['wkE'][1]:>+6.2f}{r['wkN']:>+6.2f} | {r['tpd']:.2f} {r['dsr']:.2f} {'PASS' if r['ok'] else '-'}")
    if len(ordered) > top: print(f"... {len(ordered) - top} more variants not shown (--top N)")
    npass = sum(r["ok"] for r in rows)
    big = [r for r in rows if r["n"] >= 100]
    print(f"\nSUMMARY:{npass}/{NV} variants PASS; pooled avgR of all {len(allr)} trades {np.mean([r['rNet'] for r in allr]):+.3f}R (gross {np.mean([r['rGross'] for r in allr]):+.3f}R, cost {np.mean([r['costR'] for r in allr]):.3f}R); variants with n>=100: {len(big)}, mean avgR {np.mean([r['avg'] for r in big]) if big else 0:+.3f}, best t {max([r['t'] for r in big], default=0):.1f}")
    res = cscv(M)
    if res: print(f"CSCV S=16 on {nweeks} weekly series x {NV} variants: PBO={res[0]:.2f} (median OOS rank of the in-sample winner {res[1]:.0f}/{NV}; P(OOS loss of winner)={res[2]:.2f}) -> {'PBO<0.2 good' if res[0] < 0.2 else 'caution' if res[0] <= 0.5 else 'PBO>0.5 overfit'}")
    else: print(f"CSCV skipped: needs >=2 variants and >=16 weeks (have {NV}, {nweeks})")
    b = max(rows, key=lambda r: r["sr"])
    print(f"Deflated Sharpe of best variant by per-trade Sharpe ({b['v']}): SR={b['sr']:.3f} N={NTR} DSR={b['dsr']:.3f} -> {'pass' if b['dsr'] >= 0.95 else 'FAIL (<0.95)'}")
    if log:
        today = dt.date.today().isoformat()
        with open(TRIALS, "a") as f:
            for r in rows:
                f.write(json.dumps({"date": today, "system": "daily-money", "source": "dmlab", "trial": r["v"], "n": r["n"], "avgR": round(r["avg"], 4), "sharpe": round(r["sr"], 4), "t": round(r["t"], 3), "tOld": round(r["to"], 3), "tNew": round(r["tn"], 3), "kept": bool(r["ok"])}) + "\n")
        print(f"logged {NV} trials to {TRIALS}")

if __name__ == "__main__": main()
