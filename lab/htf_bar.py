"""CLAUDE.md bar for htfCompleteOnly vs default (lab/htfstudy.ts output). Usage: python lab/htf_bar.py <default.jsonl> <complete.jsonl>
Per-market 70/30 time split (cut from the DEFAULT variant's trades per market, same calendar cut for both), approvals only (approved==true)."""
import json, math, sys, datetime as dt
from collections import defaultdict
def load(p): return [r for r in (json.loads(l) for l in open(p) if l.strip()) if r["approved"]]
D, C = load(sys.argv[1]), load(sys.argv[2])
cut = {}
by = defaultdict(list)
for r in D: by[r["sym"]].append(r["t"])
for s, ts in by.items(): ts.sort(); cut[s] = ts[min(len(ts) - 1, int(len(ts) * .7))]  # first newest-30% time
for r in D + C: r["half"] = "older" if r["t"] < cut.get(r["sym"], 1 << 60) else "newest"
def mon(r): return dt.datetime.fromtimestamp(r["t"], dt.UTC).strftime("%Y-%m")
def st(rs, k="rNet"):
    x = [r[k] for r in rs]; n = len(x)
    if n < 2: return f"n={n}", n, 0, 0, 0
    m = sum(x) / n; sd = math.sqrt(sum((v - m) ** 2 for v in x) / (n - 1)) or 1
    g = defaultdict(float)
    for r in rs: g[mon(r)] += r[k] - m
    ct = m / (math.sqrt(sum(v * v for v in g.values())) / n)
    return f"n={n:>4} win={sum(v > 0 for v in x) / n * 100:4.1f}% avgR={m:+.3f} t={m / (sd / math.sqrt(n)):+.2f} cl-t={ct:+.2f}", n, m / (sd / math.sqrt(n)), ct, m
out = []
def P(s=""): print(s); out.append(s)
res = {}
for name, T in (("default", D), ("complete", C)):
    P(f"## {name} (APPROVED, gap-aware, old half-at-T1 exit as in the published 975/+0.234R figure)")
    for lab, f in (("all", lambda r: True), ("older 70%", lambda r: r["half"] == "older"), ("newest 30%", lambda r: r["half"] == "newest"),
                   ("stocks/indices", lambda r: r["kind"] != "commod"), ("commodities", lambda r: r["kind"] == "commod")):
        s = st([r for r in T if f(r)]); res[name, lab] = s; P(f"  {lab:<15} {s[0]}")
    s = st(T, "rLive"); P(f"  all, live T2-only exit  {s[0]}")
    for h in ("older", "newest"):
        s = st([r for r in T if r["half"] == h], "rLive"); P(f"  {h:<8} live exit      {s[0]}")
    ok = all(res[name, h][1] >= 100 and res[name, h][2] >= 2 for h in ("older 70%", "newest 30%")) and res[name, "stocks/indices"][4] > 0 and res[name, "commodities"][4] > 0
    P(f"  bar (>=100 trades, t>=2 both halves, both types positive): {'PASS' if ok else 'FAIL'}")
# paired
key = lambda r: (r["sym"], r["t"])
dm, cm = {key(r): r for r in D}, {key(r): r for r in C}
both = [k for k in dm if k in cm]
P(f"## Paired: shared entries {len(both)}; only default {len(dm) - len(both)}; only complete {len(cm) - len(both)}")
only_d = [dm[k] for k in dm if k not in cm]; only_c = [cm[k] for k in cm if k not in dm]
P("  only default:  " + st(only_d)[0]); P("  only complete: " + st(only_c)[0])
P("  shared, rNet differs between variants (same entry, different exit path)? " + str(sum(abs(dm[k]["rNet"] - cm[k]["rNet"]) > 1e-9 for k in both)))
for h in ("older", "newest"):
    a, b = [r for r in D if r["half"] == h], [r for r in C if r["half"] == h]
    P(f"  {h}: avgR default {sum(r['rNet'] for r in a) / len(a):+.3f} (n={len(a)}) vs complete {sum(r['rNet'] for r in b) / len(b):+.3f} (n={len(b)}); diff {sum(r['rNet'] for r in b) / len(b) - sum(r['rNet'] for r in a) / len(a):+.3f}")
# SE of the difference of means (Welch) as noise yardstick
def welch(a, b):
    x, y = [r["rNet"] for r in a], [r["rNet"] for r in b]
    mx, my = sum(x) / len(x), sum(y) / len(y)
    vx, vy = sum((v - mx) ** 2 for v in x) / (len(x) - 1), sum((v - my) ** 2 for v in y) / (len(y) - 1)
    se = math.sqrt(vx / len(x) + vy / len(y)); return my - mx, se
for h in ("older", "newest"):
    d, se = welch([r for r in D if r["half"] == h], [r for r in C if r["half"] == h]); P(f"  {h}: complete - default = {d:+.3f}R, Welch SE {se:.3f}, t {d / se:+.2f}")
open(sys.argv[3] if len(sys.argv) > 3 else "/dev/null", "w").write("\n".join(out) + "\n")
