"""CLAUDE.md bar for the uptrend rule (lab/uptrend.ts trades): per-market 70/30 time split, n >= 100 and t >= 2 in BOTH halves,
also with month-clustered t (overlapping trades across markets), and every market type positive. Usage: python lab/uptrend_bar.py <prefix>-trades.jsonl"""
import json, math, sys, datetime as dt
from collections import defaultdict
T = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
by = defaultdict(list)
for r in T: by[r["sym"]].append(r)
for v in by.values():
    v.sort(key=lambda r: r["t"]); c = int(len(v) * .7)
    for i, r in enumerate(v): r["half"] = "older" if i < c else "newest"
def st(rs):
    x = [r["rNet"] for r in rs]; n = len(x); m = sum(x) / n; sd = math.sqrt(sum((v - m) ** 2 for v in x) / n) or 1
    g = defaultdict(float)
    for r in rs: g[dt.datetime.fromtimestamp(r["t"], dt.UTC).strftime("%Y-%m")] += r["rNet"] - m
    ct = m / (math.sqrt(sum(v * v for v in g.values())) / n)
    return f"n={n:>5} win={sum(v > 0 for v in x) / n * 100:4.1f}% avgR={m:+.3f} t={m / (sd / math.sqrt(n)):+.2f} cluster-t={ct:+.2f}", n, m / (sd / math.sqrt(n)), ct, m
print(f"# Uptrend rule: {len(T)} trades, {len(by)} markets")
res = {}
for name, f in (("all", lambda r: True), ("older 70%", lambda r: r["half"] == "older"), ("newest 30%", lambda r: r["half"] == "newest")):
    s = st([r for r in T if f(r)]); res[name] = s; print(f"{name:<11} {s[0]}")
kinds = {}
for k in sorted({r["kind"] for r in T}):
    s = st([r for r in T if r["kind"] == k]); kinds[k] = s; print(f"kind {k:<11} {s[0]}")
for k in sorted({r["group"] for r in T}):
    print(f"  group {k:<15} {st([r for r in T if r['group'] == k])[0]}")
ok = all(res[h][1] >= 100 and res[h][2] >= 2 and res[h][3] >= 2 for h in ("older 70%", "newest 30%")) and all(v[4] > 0 for v in kinds.values())
print("PASS" if ok else "FAIL", "(>=100 trades and t>=2 and cluster t>=2 in both halves, every market type positive)")
