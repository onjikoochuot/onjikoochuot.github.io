"""Sprint 6 (Nov 30 2026): edge stability over time + untested entry filters.
Usage: python3 lab/sprint6.py setups.jsonl
Population: lab rows with edge==true (today's approval rule, gap-aware fills, costs in).
1. Year by year and rolling walk-forward: is the edge stable or decaying?
2. Walk-forward permutation: sign-flip p-value on each out-of-sample year, and pooled.
3. Untested filters, judged by the CLAUDE.md bar: >=100 trades per half, t>=2 in each half,
   better than the baseline in BOTH halves and BOTH market types. Many filters are tried at once,
   so a pass also needs improvement t>=2 (Welch, kept vs dropped trades) in the older half,
   otherwise it's flagged as probably luck.
Read-only research: changes nothing in the app."""
import json, math, random, statistics as st, sys, datetime as dt
from collections import defaultdict

rows = [json.loads(l) for l in open(sys.argv[1])]
E = sorted([r for r in rows if r.get("edge") is True], key=lambda r: r["t"])
by = defaultdict(list)
for r in E: by[r["sym"]].append(r)
for v in by.values():
    c = int(len(v) * .7)
    for i, r in enumerate(v): r["split"] = "train" if i < c else "test"
for r in E: r["year"] = dt.datetime.utcfromtimestamp(r["t"]).year

def stats(x):
    if len(x) < 2: return len(x), (x[0] if x else 0.0), 0.0
    m = sum(x) / len(x); sd = st.pstdev(x) or 1
    return len(x), m, m / (sd / math.sqrt(len(x)))
def fmt(x):
    n, m, t = stats(x); return f"n={n:>4} avgR={m:+.3f} t={t:+.2f}"
def perm_p(x, n=4000, seed=11):
    if len(x) < 2: return float("nan")
    obs = sum(x) / len(x); rnd = random.Random(seed); hits = 0
    for _ in range(n):
        if sum(v if rnd.random() < .5 else -v for v in x) / len(x) >= obs: hits += 1
    return hits / n
def welch(a, b):
    if len(a) < 2 or len(b) < 2: return 0.0
    va, vb = st.variance(a), st.variance(b)
    return (sum(a) / len(a) - sum(b) / len(b)) / math.sqrt(va / len(a) + vb / len(b) or 1e-9)

print(f"# Sprint 6: {len(E)} edge trades, {len(by)} markets, years {E[0]['year']}-{E[-1]['year']}")
print("Baseline all ", fmt([r['rNet'] for r in E]))

# ---------- 1. Year by year ----------
print("\n## 1. Year by year (calendar year of entry)")
yrs = sorted({r["year"] for r in E})
for y in yrs:
    x = [r["rNet"] for r in E if r["year"] == y]
    print(f"{y}: {fmt(x)}  {'LOSS' if sum(x) < 0 else ''}")
print("\nRolling 3-year windows:")
for i in range(len(yrs) - 2):
    w = yrs[i:i + 3]; x = [r["rNet"] for r in E if r["year"] in w]
    print(f"{w[0]}-{w[-1]}: {fmt(x)}")

# ---------- 2. Walk-forward permutation ----------
print("\n## 2. Walk-forward: train on everything before year Y, judge year Y (the rule is fixed, so this checks whether the edge kept showing up out of sample)")
oos = []
for y in yrs:
    prior = [r["rNet"] for r in E if r["year"] < y]
    if len(prior) < 100: continue
    x = [r["rNet"] for r in E if r["year"] == y]; oos += x
    print(f"{y}: prior {fmt(prior)} | year {fmt(x)} perm-p={perm_p(x):.3f}")
print(f"Pooled out-of-sample years: {fmt(oos)} perm-p={perm_p(oos):.4f}")

# ---------- 3. Untested filters ----------
print("\n## 3. Entry filters not tested before (bar: CLAUDE.md + improvement t>=2 in the older half)")
base = {s: [r["rNet"] for r in E if r["split"] == s] for s in ("train", "test")}
basek = {k: stats([r["rNet"] for r in E if r["kind"] == k])[1] for k in ("stock/index", "commod")}
ck = lambda key: (lambda r: (r.get("checks") or {}).get(key) == 1)
F = [
    ("reward to target 1 >= 2R", lambda r: (r.get("rr1") or 0) >= 2),
    ("reward to target 1 >= 2.5R", lambda r: (r.get("rr1") or 0) >= 2.5),
    ("reward to target 2 >= 4R", lambda r: (r.get("rr2") or 0) >= 4),
    ("RSI check passes", ck("i-rsi")),
    ("MACD check passes", ck("i-macd")),
    ("Bollinger check passes", ck("i-bb")),
    ("EMA20 > EMA50 check passes", ck("i-ema2050")),
    ("Wyckoff context check passes", ck("wy-context")),
    ("Wyckoff effort/result check passes", ck("effort")),
    ("score >= 80", lambda r: (r.get("score") or 0) >= 80),
    ("stop <= 8% of price", lambda r: (r.get("stopPct") or 99) <= 8),
    ("stop <= 6% of price", lambda r: (r.get("stopPct") or 99) <= 6),
    ("higher timeframe long", lambda r: r.get("htf") == "long"),
    ("Wyckoff read = accumulation", lambda r: r.get("wyKind") == "accumulation"),
    ("not in Wyckoff distribution", lambda r: r.get("wyKind") != "distribution"),
    ("wave 1 started at the 3-month low", lambda r: r.get("w1From3mLow") is True),
    ("all degrees agree", lambda r: (r.get("degreesAgree") or 0) >= 1),
    ("wave 2 took <= 1x wave 1's time", lambda r: (r.get("w2TimeRatio") or 99) <= 1),
    ("wave 2 retraced <= 0.618", lambda r: (r.get("w2Depth") or 9) <= 0.618),
    ("Intermediate or Primary degree", lambda r: "Minor" not in (r.get("degree") or "")),
]
passes = []
for name, f in F:
    keep = {s: [r["rNet"] for r in E if r["split"] == s and f(r)] for s in ("train", "test")}
    drop_tr = [r["rNet"] for r in E if r["split"] == "train" and not f(r)]
    (n1, m1, t1), (n2, m2, t2) = stats(keep["train"]), stats(keep["test"])
    mk = {k: stats([r["rNet"] for r in E if r["kind"] == k and f(r)])[1] for k in basek}
    why = []
    if min(n1, n2) < 100: why.append("<100 in a half")
    if min(t1, t2) < 2: why.append("t<2 in a half")
    if not (m1 > stats(base["train"])[1] and m2 > stats(base["test"])[1]): why.append("not better in both halves")
    if not all(mk[k] > basek[k] for k in basek): why.append("not better in both market types")
    it = welch(keep["train"], drop_tr)
    verdict = "PASS" if not why and it >= 2 else ("weak pass (improvement t<2: likely luck)" if not why else "FAIL: " + "; ".join(why))
    if not why: passes.append(name)
    share = (n1 + n2) / len(E) * 100
    print(f"- {name:<38} older {fmt(keep['train'])} | newest {fmt(keep['test'])} | stk {mk['stock/index']:+.3f} com {mk['commod']:+.3f} | {share:3.0f}% of trades | impr t {it:+.2f} -> {verdict}")
print(f"\nBaseline older {fmt(base['train'])} | newest {fmt(base['test'])} | stk {basek['stock/index']:+.3f} com {basek['commod']:+.3f}")
print(f"{len(F)} filters tried; {len(passes)} met the letter of the bar: {passes or 'none'}")
