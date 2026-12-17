"""Paired bar for lab/timestop.ts. Usage: python3 lab/timestop_bar.py <dir with *.jsonl>"""
import json, math, sys, glob, datetime as dt
from collections import defaultdict
R = [json.loads(l) for f in glob.glob(sys.argv[1] + "/*.jsonl") for l in open(f)]
H = dt.datetime(2024, 12, 17, tzinfo=dt.timezone.utc).timestamp()
hold = [r for r in R if r["t"] >= H]; R = sorted([r for r in R if r["t"] < H], key=lambda r: r["t"])
by = defaultdict(list)
for r in R: by[r["sym"]].append(r)
for v in by.values():
    for i, r in enumerate(v): r["half"] = "older 70%" if i < int(len(v) * .7) else "newer 30%"
def st(x, rs):
    n = len(x); m = sum(x) / n; sd = math.sqrt(sum((v - m) ** 2 for v in x) / (n - 1)); g = defaultdict(float)
    for v, r in zip(x, rs): g[dt.datetime.fromtimestamp(r["t"], dt.timezone.utc).strftime("%Y-%m")] += v - m
    cse = math.sqrt(sum(v * v for v in g.values())) / n
    return n, m, m / (sd / math.sqrt(n)) if sd else 0, m / cse if cse else 0
print(f"{len(R)} edge trades on {len(by)} markets before the holdout; {len(hold)} later trades left unscored")
for k in ["base", "ts10", "ts20", "ts30"]:
    print("##", k); ok = True
    for lab, f in [("older 70%", lambda r: r["half"] == "older 70%"), ("newer 30%", lambda r: r["half"] == "newer 30%"), ("stocks/indices", lambda r: r["kind"] != "commod"), ("commodities", lambda r: r["kind"] == "commod"), ("all", lambda r: True)]:
        rs = [r for r in R if f(r)]; a = st([r["outs"][k] for r in rs], rs); d = st([r["outs"][k] - r["outs"]["base"] for r in rs], rs)
        ch = sum(r["outs"][k] != r["outs"]["base"] for r in rs)
        print(f"  {lab:<15} n={a[0]:>4} avgR={a[1]:+.3f} t={a[2]:+.2f} | vs base {d[1]:+.3f}R paired t={d[2]:+.2f} month-cluster t={d[3]:+.2f}, trades changed {ch}")
        if "%" in lab: ok &= a[0] >= 100 and a[2] >= 2 and d[2] >= 2
        elif lab != "all": ok &= d[1] > 0
    if k != "base": print("  bar:", "PASS" if ok else "FAIL")
