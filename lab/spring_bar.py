"""Filter bar for lab/spring.ts. Usage: python3 lab/spring_bar.py <dir with *.jsonl>"""
import json, math, sys, glob, datetime as dt, statistics as st
from collections import defaultdict
R = [json.loads(l) for f in glob.glob(sys.argv[1] + "/*.jsonl") for l in open(f)]
H = dt.datetime(2024, 12, 17, tzinfo=dt.timezone.utc).timestamp()
hold = [r for r in R if r["t"] >= H]; R = sorted([r for r in R if r["t"] < H], key=lambda r: r["t"])
by = defaultdict(list)
for r in R: by[r["sym"]].append(r)
for v in by.values():
    for i, r in enumerate(v): r["half"] = "older" if i < int(len(v) * .7) else "newer"
def s(x):
    if len(x) < 2: return len(x), 0, 0
    m = st.mean(x); return len(x), m, m / (st.stdev(x) / math.sqrt(len(x)))
def welch(a, b): return (st.mean(a) - st.mean(b)) / math.sqrt(st.variance(a) / len(a) + st.variance(b) / len(b)) if min(len(a), len(b)) > 1 else 0
print(f"{len(R)} edge trades on {len(by)} markets before the holdout; {len(hold)} later trades left unscored")
G = [("older 70%", lambda r: r["half"] == "older"), ("newer 30%", lambda r: r["half"] == "newer"), ("stocks/indices", lambda r: r["kind"] != "commod"), ("commodities", lambda r: r["kind"] == "commod"), ("all", lambda r: True)]
for k in "AB":
    ok = True; print("## spring" + k)
    for lab, f in G:
        a = [r["r"] for r in R if f(r) and r[k]]; b = [r["r"] for r in R if f(r) and not r[k]]; base = s(a + b); x = s(a); y = s(b); w = welch(a, b)
        print(f"  {lab:<15} rule n={base[0]:>4} {base[1]:+.3f}R (t {base[2]:+.2f}) | spring n={x[0]:>4} {x[1]:+.3f}R (t {x[2]:+.2f}, win {sum(v > 0 for v in a) / max(1, len(a)):.0%}) | no spring n={y[0]:>4} {y[1]:+.3f}R | Welch t {w:+.2f}")
        ok &= x[1] > base[1]
        if "%" in lab: ok &= x[0] >= 100 and x[2] >= 2
        if lab == "all": ok &= w >= 2
    print("  bar:", "PASS" if ok else "FAIL")
