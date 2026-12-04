"""Compare the wave-3 edge with random EMA200-uptrend entries managed identically (lab/randbench.ts).
Usage: python lab/randbench_cmp.py setups.jsonl randbench.jsonl
Same markets, same per-market 70/30 time cut (taken from the edge's own trades), random entries limited to each market's edge period.
Random daily entries overlap heavily, so their t is inflated: the honest comparison is the average, plus the edge-minus-random
difference tested with the edge's cluster-robust (by month) standard error."""
import json, math, sys, statistics as st, datetime as dt
from collections import defaultdict
E = [json.loads(l) for l in open(sys.argv[1])]
E = [r for r in E if r.get("edge") is True and r.get("variant", "main") == "main"]
R = [json.loads(l) for l in open(sys.argv[2]) if l.strip()]
by = defaultdict(list)
for r in E: by[r["sym"]].append(r["t"])
cut = {s: sorted(v)[int(len(v) * .7)] for s, v in by.items()}; first = {s: min(v) for s, v in by.items()}
R = [r for r in R if r["sym"] in cut and r["t"] >= first[r["sym"]]]
def cl_se(rs):
    m = sum(r["rNet"] for r in rs) / len(rs); g = defaultdict(float)
    for r in rs: g[dt.datetime.fromtimestamp(r["t"], dt.UTC).strftime("%Y-%m")] += r["rNet"] - m
    return m, math.sqrt(sum(v * v for v in g.values())) / len(rs)
print(f"# Edge vs random uptrend entries (same management): {len(E)} edge trades, {len(R)} random entries, {len(cut)} markets")
for name, f in (("all", lambda r: True), ("older 70%", lambda r: r["t"] < cut[r["sym"]]), ("newest 30%", lambda r: r["t"] >= cut[r["sym"]])):
    e = [r for r in E if f(r)]; x = [r for r in R if f(r)]
    me, se = cl_se(e); mr, sr = cl_se(x)
    d = me - mr; t = d / math.sqrt(se * se + sr * sr)
    print(f"{name:<11} edge n={len(e):>4} avg {me:+.3f}R | random n={len(x):>6} avg {mr:+.3f}R | edge - random {d:+.3f}R, t {t:+.2f} (cluster-robust by month)")
for k in ("stock/index", "commod"):
    e = [r for r in E if r["kind"] == k]; x = [r for r in R if r["kind"] == k]
    me, se = cl_se(e); mr, sr = cl_se(x); print(f"{k:<11} edge {me:+.3f}R (n={len(e)}) | random {mr:+.3f}R (n={len(x)}) | diff {me - mr:+.3f}R, t {(me - mr) / math.sqrt(se * se + sr * sr):+.2f}")
