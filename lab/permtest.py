"""Permutation significance test for the tested edge: is the average R distinguishable
from a no-edge (mean-zero, symmetric) null, or could it plausibly be luck?
Usage: python3 lab/permtest.py setups.jsonl

Complements the Monte Carlo in audit.py (which resamples TRADE ORDER to stress
drawdown) and the t-test already required by CLAUDE.md (which assumes the returns
are roughly normal). This test makes no distributional assumption: it randomly
flips the sign of each trade's R-multiple (the null: direction carried no real
information, so + and - were equally likely) and asks how often that produces an
average as good as the one actually observed. This is read-only research tooling —
it never touches the live engine, the approval rule, or any fitted parameter, and
on its own it changes nothing: any rule change still needs the lab-and-both-halves
evidence CLAUDE.md requires.
"""
import json, math, random, statistics as st, sys
from collections import defaultdict

N_PERM = 5000
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
# main records only: variant records (e.g. minute degree) also carry an edge flag but are not the approved rule
rows = [r for r in rows if r.get("variant", "main") == "main"]
edge_rows = [r for r in rows if r.get("edge") is True]
if not edge_rows:
    print("No rows with edge==true in this file."); sys.exit(1)

by = defaultdict(list)
for r in edge_rows: by[(r["sym"], r["tf"])].append(r)
for v in by.values():
    v.sort(key=lambda r: r["t"]); c = int(len(v) * .7)
    for i, r in enumerate(v): r["split"] = "train" if i < c else "test"

def perm_p(xs, n=N_PERM, seed=7):
    """One-sided sign-flip permutation test for mean > 0. Returns (observed mean, p)."""
    if len(xs) < 2: return (sum(xs) / len(xs) if xs else 0.0, float("nan"))
    obs = sum(xs) / len(xs)
    rnd = random.Random(seed)
    hits = 0
    for _ in range(n):
        s = sum(x if rnd.random() < 0.5 else -x for x in xs)
        if s / len(xs) >= obs: hits += 1
    return obs, hits / n

def report(name, xs):
    if len(xs) < 2:
        print(f"{name:<28} n={len(xs)} (too few to test)"); return
    m, p = perm_p(xs)
    sd = st.pstdev(xs) or 1
    t = m / (sd / math.sqrt(len(xs)))
    flag = "OK" if p < 0.01 else ("borderline" if p < 0.05 else "NOT significant")
    print(f"{name:<28} n={len(xs):>5} avgR={m:+.3f} t={t:+.2f} perm-p={p:.4f} [{flag}]")

print(f"# Permutation test: {len(edge_rows)} edge trades, {N_PERM} sign-flip shuffles per group")
print("One-sided: fraction of shuffles whose mean R, with each trade's sign randomly flipped, is >= the real mean. Low p = the result is unlikely to be a no-edge coin flip.\n")
report("All edge trades", [r["rNet"] for r in edge_rows])
report("  train (older 70%)", [r["rNet"] for r in edge_rows if r["split"] == "train"])
report("  test (newest 30%)", [r["rNet"] for r in edge_rows if r["split"] == "test"])
print()
for kind in sorted({r["kind"] for r in edge_rows}):
    report(f"kind = {kind}", [r["rNet"] for r in edge_rows if r["kind"] == kind])
