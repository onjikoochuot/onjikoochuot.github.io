"""Purged K-fold with embargo on the edge trades (Lopez de Prado), Phase 1 Dec 4 2026.
Usage: python lab/purged_cv.py setups.jsonl [--k 6] [--embargo 0.01]
Folds are contiguous in time. A trade's label window is [t, t + bars*86400*7/5] (bars are trading days).
Training excludes any trade whose window overlaps a test trade's window, plus trades starting within the
embargo (share of the whole time span) after the test fold ends.
Question: does a filter chosen on the training folds keep its edge on the test fold?
Read-only research: changes nothing in the app."""
import sys
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
import numpy as np
from pbo import load_edge, trial_filters

args = sys.argv[1:]
def opt(n, d):
    if n in args:
        i = args.index(n); v = float(args[i + 1]); del args[i:i + 2]; return v
    return d
K = int(opt("--k", 6)); EMB = opt("--embargo", 0.01)
E = load_edge(args[0])
t0 = np.array([r["t"] for r in E], float); t1 = t0 + np.array([r["bars"] for r in E], float) * 86400 * 7 / 5
R = np.array([r["rNet"] for r in E]); n = len(E)
emb = EMB * (t0.max() - t0.min())
folds = np.array_split(np.arange(n), K)
F = trial_filters()
P = np.array([[bool(f(r)) for r in E] for _, f in F])  # filter x trade
adopt = {"baseline edge": 0, "edge & rr2>=4": [i for i, (nm, _) in enumerate(F) if nm == "rr2 >= 4"][0],
         "edge & stopAtr>=2": [i for i, (nm, _) in enumerate(F) if nm == "stop >= 2 ATR"][0]}
avg = lambda x: float(x.mean()) if len(x) else float("nan")
print(f"# Purged {K}-fold CV: {n} edge trades, embargo {EMB * 100:.1f}% of span = {emb / 86400:.0f} days, {len(F)} candidate filters")
res = {k: [] for k in adopt}; chosen = []; purged = []
for k, te in enumerate(folds):
    ts, tw0, tw1 = te.min(), t0[te].min(), t1[te].max()
    lo, hi = t0[te].min(), t0[te].max()
    overlap = (t0 <= tw1) & (t1 >= tw0)  # window overlaps the test fold's span
    emb_zone = (t0 > hi) & (t0 <= hi + emb)
    tr = np.ones(n, bool); tr[te] = False
    rm = tr & (overlap | emb_zone); purged.append(int(rm.sum())); tr &= ~rm
    for nm, i in adopt.items(): res[nm].append(avg(R[te][P[i, te]]))
    best, bm = None, -9
    for i in range(len(F)):
        m = tr & P[i]
        if m.sum() >= 100 and R[m].mean() > bm: best, bm = i, R[m].mean()
    tm = P[best, te]
    chosen.append((F[best][0], bm, avg(R[te][tm]), int(tm.sum()), avg(R[te])))
    print(f"fold {k + 1}: test n={len(te)} purged {purged[-1]:>3} train n={int(tr.sum())} | picked '{F[best][0]}' train {bm:+.3f} -> test {chosen[-1][2]:+.3f} (n={chosen[-1][3]}) vs baseline test {chosen[-1][4]:+.3f}")
d = [c[2] - c[4] for c in chosen]
print(f"\nSelected-filter test avgR mean {np.mean([c[2] for c in chosen]):+.3f} vs baseline {np.mean([c[4] for c in chosen]):+.3f}; beat baseline in {sum(x > 0 for x in d)}/{K} folds")
print("\nFixed rules, test-fold avgR per fold:")
for nm in adopt:
    v = res[nm]
    print(f"{nm:<20} " + " ".join(f"{x:+.3f}" for x in v) + f" | mean {np.nanmean(v):+.3f} | positive {sum(x > 0 for x in v)}/{K}")
print(f"Training trades purged per fold: {purged} (total {sum(purged)})")
