"""CLAUDE.md bar for the wave-rule variants (lab/waverules.ts). Usage: python lab/waverules_bar.py <dir with p*-<variant>.jsonl> <out.txt>
Per-market 70/30 time split cut from the DEFAULT variant's approvals (same calendar cut for every variant); approvals only."""
import json, math, sys, glob, os, datetime as dt
from collections import defaultdict
d, outp = sys.argv[1], sys.argv[2]
V = ["default", "soft", "w1", "rank"]
def load(v): return [r for f in sorted(glob.glob(os.path.join(d, f"p*-{v}.jsonl"))) for r in (json.loads(l) for l in open(f) if l.strip()) if r["approved"]]
T = {v: load(v) for v in V}
by = defaultdict(list)
for r in T["default"]: by[r["sym"]].append(r["t"])
cut = {s: sorted(ts)[min(len(ts) - 1, int(len(ts) * .7))] for s, ts in by.items()}
for v in V:
    for r in T[v]: r["half"] = "older" if r["t"] < cut.get(r["sym"], 1 << 60) else "newest"
mon = lambda r: dt.datetime.fromtimestamp(r["t"], dt.UTC).strftime("%Y-%m")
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
F = (("all", lambda r: True), ("older 70%", lambda r: r["half"] == "older"), ("newest 30%", lambda r: r["half"] == "newest"),
     ("stocks/indices", lambda r: r["kind"] != "commod"), ("commodities", lambda r: r["kind"] == "commod"))
for v in V:
    res = {}
    P(f"## {v} (APPROVED, gap-aware, old half-at-T1 exit; live T2-only exit in the last lines)")
    for lab, f in F:
        s = st([r for r in T[v] if f(r)]); res[lab] = s; P(f"  {lab:<15} {s[0]}")
    for h in ("older", "newest"): P(f"  {h:<8} live exit      {st([r for r in T[v] if r['half'] == h], 'rLive')[0]}")
    ok = all(res[h][1] >= 100 and res[h][2] >= 2 and res[h][3] >= 2 for h in ("older 70%", "newest 30%")) and res["stocks/indices"][4] > 0 and res["commodities"][4] > 0
    P(f"  bar (>=100 trades, t>=2 and cluster t>=2 both halves, both types positive): {'PASS' if ok else 'FAIL'}")
key = lambda r: (r["sym"], r["t"])
dm = {key(r): r for r in T["default"]}
for v in V[1:]:
    vm = {key(r): r for r in T[v]}; both = [k for k in dm if k in vm]
    P(f"## {v} vs default: shared {len(both)}, only default {len(dm) - len(both)}, only {v} {len(vm) - len(both)}")
    P("  dropped (only default): " + st([dm[k] for k in dm if k not in vm])[0])
    P(f"  added (only {v}):      " + st([vm[k] for k in vm if k not in dm])[0])
    for h in ("older", "newest"):
        a, b = [r["rNet"] for r in T["default"] if r["half"] == h], [r["rNet"] for r in T[v] if r["half"] == h]
        ma, mb = sum(a) / len(a), sum(b) / len(b)
        va, vb = sum((x - ma) ** 2 for x in a) / (len(a) - 1), sum((x - mb) ** 2 for x in b) / (len(b) - 1)
        se = math.sqrt(va / len(a) + vb / len(b))
        P(f"  {h}: avgR {ma:+.3f} (n={len(a)}) -> {mb:+.3f} (n={len(b)}), diff {mb - ma:+.3f}R, Welch SE {se:.3f}, t {(mb - ma) / se:+.2f}")
open(outp, "w").write("\n".join(out) + "\n")
