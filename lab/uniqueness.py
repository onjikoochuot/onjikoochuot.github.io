"""Sample uniqueness of the edge trades (Lopez de Prado), Phase 1 Dec 4 2026.
Usage: python lab/uniqueness.py setups.jsonl
Trades overlap in time (many markets move together), so they are not independent. Each trade's label
window is [entry day, entry + bars*7/5 days] on a UTC date grid; concurrency c_d = edge trades open on day d;
uniqueness u = mean of 1/c_d over the trade's days. Weighted mean R = sum(u r)/sum(u).
Two concurrency versions: all markets, and same kind only. Two effective-N definitions:
N1 = (sum u)^2 / sum u^2, N2 = sum u. Weighted t = weighted mean / (weighted sd / sqrt(N_eff)).
Permutation: flip signs of R, recompute the weighted mean (5000 reps, seed 7), one-sided p.
Read-only research: changes nothing in the app."""
import sys, math
sys.path.insert(0, __file__.rsplit("/", 1)[0] if "/" in __file__ else ".")
from collections import defaultdict
import numpy as np
from pbo import load_edge

E = load_edge(sys.argv[1])
by = defaultdict(list)
for r in E: by[r["sym"]].append(r)
for v in by.values():
    c = int(len(v) * .7)
    for i, r in enumerate(v): r["split"] = "train" if i < c else "test"
for r in E:
    r["d0"] = int(r["t"] // 86400); r["d1"] = r["d0"] + max(1, math.ceil(r["bars"] * 7 / 5))

def uniq(pop, groupkey):
    cnt = defaultdict(lambda: defaultdict(int))
    for r in pop:
        for d in range(r["d0"], r["d1"] + 1): cnt[groupkey(r)][d] += 1
    return np.array([np.mean([1 / cnt[groupkey(r)][d] for d in range(r["d0"], r["d1"] + 1)]) for r in pop])

rng = np.random.default_rng(7)
def line(label, pop, u):
    if len(pop) < 5: print(f"{label:<34} n={len(pop)} (too few)"); return
    x = np.array([r["rNet"] for r in pop]); n = len(x)
    t = x.mean() / (x.std(ddof=1) / math.sqrt(n))
    wm = (u * x).sum() / u.sum(); wsd = math.sqrt((u * (x - wm) ** 2).sum() / u.sum())
    n1 = u.sum() ** 2 / (u ** 2).sum(); n2 = u.sum()
    s = rng.choice([-1.0, 1.0], size=(5000, n))
    p = float(((s * x * u).sum(1) / u.sum() >= wm).mean())
    print(f"{label:<34} {n:>5} {x.mean():+7.3f} {t:+6.2f} {wm:+8.3f} {wm / (wsd / math.sqrt(n1)):+7.2f} {wm / (wsd / math.sqrt(n2)):+7.2f} {n1:7.0f} {n2:7.0f} {p:7.4f}  mean u={u.mean():.2f}")

pops = [("all edge", E), ("train (older 70%)", [r for r in E if r["split"] == "train"]), ("test (newest 30%)", [r for r in E if r["split"] == "test"])]
for k in sorted({r["kind"] for r in E}): pops.append((f"kind {k}", [r for r in E if r["kind"] == k]))
rr4 = lambda r: (r.get("rr2") or 0) >= 4
pops += [("edge & rr2>=4", [r for r in E if rr4(r)]), ("  rr2>=4 train", [r for r in E if rr4(r) and r["split"] == "train"]), ("  rr2>=4 test", [r for r in E if rr4(r) and r["split"] == "test"])]
hdr = f"{'population':<34} {'n':>5} {'avgR':>7} {'t':>6} {'wAvgR':>8} {'wt(N1)':>7} {'wt(N2)':>7} {'N1':>7} {'N2':>7} {'perm p':>7}"
print(f"# Uniqueness: {len(E)} edge trades. Uniqueness is computed on the full edge set (weights from the population shown).")
for title, key in (("Concurrency over ALL markets", lambda r: 0), ("Concurrency within the same KIND", lambda r: r["kind"])):
    print(f"\n## {title}\n{hdr}")
    uall = dict(zip(map(id, E), uniq(E, key)))
    for label, pop in pops:
        line(label, pop, np.array([uall[id(r)] for r in pop]))

# ---- Cluster-robust t (added by the lead, Dec 4): instead of assuming concurrent trades are fully dependent (sum u) or independent (Kish),
# estimate the dependence from the data: sum trade R by calendar month of entry and of overlapping exits is approximated by clustering on
# entry month; t = mean / (sqrt(sum_g (sum_{i in g} (r_i - mean))^2) / n). Also clustered by entry quarter (longer holds overlap more).
import datetime as _dt
def cluster_t(rs, key):
    x = np.array([r["rNet"] for r in rs]); m = x.mean(); g = defaultdict(float)
    for r, v in zip(rs, x): g[key(r)] += v - m
    se = math.sqrt(sum(s * s for s in g.values())) / len(x)
    return m / se, len(g)
print("\n## Cluster-robust t (dependence estimated from the data, not assumed)")
for label, rs in (("all edge", E), ("older 70%", [r for r in E if r["split"] == "train"]), ("newest 30%", [r for r in E if r["split"] == "test"])):
    tm, gm = cluster_t(rs, lambda r: _dt.datetime.utcfromtimestamp(r["t"]).strftime("%Y-%m"))
    tq, gq = cluster_t(rs, lambda r: (_dt.datetime.utcfromtimestamp(r["t"]).year, (_dt.datetime.utcfromtimestamp(r["t"]).month - 1) // 3))
    print(f"{label:<12} n={len(rs):>4}  t clustered by month {tm:+.2f} ({gm} months)  by quarter {tq:+.2f} ({gq} quarters)")
