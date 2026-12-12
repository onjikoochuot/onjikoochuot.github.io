"""Adaptive management report (Dec 12 2026). Input: the folder lab/dist/adaptive.mjs wrote (c*.jsonl trades, c*.jsonl.bars states).
Part 1: the five hand-written adaptive rules versus the live rule on the SAME trades (paired).
Part 2: a learned exit model. At every daily close of a live trade it estimates "exit now beats holding on". It is trained on the oldest
49% of each market's trades, its threshold is chosen on the next 21%, and it is judged ONCE on the newest 30%, which it never saw.
Bar (same as lab/exit-paired.mjs): paired improvement t >= 2 in both the older and the newer half, better in both market types.
Usage: python lab/adaptive_report.py lab/out/adaptive [resultFile]"""
import glob, json, math, os, sys
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor

d = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
trades = [json.loads(l) for f in sorted(glob.glob(os.path.join(d, "c*.jsonl"))) for l in open(f) if l.strip()]
bars = [json.loads(l) for f in sorted(glob.glob(os.path.join(d, "c*.jsonl.bars"))) for l in open(f) if l.strip()]
lines = []
say = lambda s="": (print(s), lines.append(s))

# Per-market time cuts on trade entry times: 49% / 70%.
by = {}
for t in trades:
    by.setdefault(t["sym"], []).append(t["t"])
cut70 = {s: sorted(v)[int(len(v) * 0.7)] if v else 1e18 for s, v in by.items()}
cut49 = {s: sorted(v)[int(len(v) * 0.49)] if v else 1e18 for s, v in by.items()}
half = lambda t: "old" if t["t"] < cut70[t["sym"]] else "new"


def stat(x):
    x = np.asarray(x, float)
    n = len(x)
    if n < 3:
        return n, float("nan"), 0.0
    sd = x.std(ddof=1)
    return n, x.mean(), (x.mean() / (sd / math.sqrt(n)) if sd > 0 else 0.0)


def paired(rows, f):
    """rows: trades; f(trade) -> variant R. Report vs live, by half and kind."""
    res = {}
    for h in ("old", "new"):
        sel = [t for t in rows if half(t) == h]
        res[h] = (stat([t["outs"]["live"]["r"] for t in sel]), stat([f(t) for t in sel]), stat([f(t) - t["outs"]["live"]["r"] for t in sel]))
    for k in ("commod", "other"):
        sel = [t for t in rows if (t["kind"] == "commod") == (k == "commod")]
        res[k] = stat([f(t) - t["outs"]["live"]["r"] for t in sel])
    ok = all(res[h][2][2] >= 2 for h in ("old", "new")) and res["commod"][1] > 0 and res["other"][1] > 0
    return res, ok


say(f"Adaptive trade management study: {len(trades)} edge trades, {len(bars)} daily trade states, {len(by)} markets. R after costs.")
say("Baseline 'live' = today's rule: whole position to target 2 or the tested trailing stop, 60-day limit.")
say("")
say(f"{'variant':10} {'old: live':>10} {'variant':>8} {'diff':>7} {'t':>6} | {'new: live':>10} {'variant':>8} {'diff':>7} {'t':>6} | {'commod':>7} {'other':>7}  verdict")
NAMES = {"P": "protect profit (+0.5R at 1.5R, +1.5R at 2.5R)", "R": "exit when the engine reads a sell", "G": "exit when the buy reading is gone",
         "S": "exit after a 2.5 ATR one-day fall", "F": "exit a 1R+ winner on a close under EMA20", "T": "trail the stop 2x ATR behind the best price once 1R up"}


def row(name, res, ok, label):
    o, n = res["old"], res["new"]
    say(f"{name:10} {o[0][1]:+10.3f} {o[1][1]:+8.3f} {o[2][1]:+7.3f} {o[2][2]:+6.2f} | {n[0][1]:+10.3f} {n[1][1]:+8.3f} {n[2][1]:+7.3f} {n[2][2]:+6.2f} | {res['commod'][1]:+7.3f} {res['other'][1]:+7.3f}  {'PASS' if ok else 'fail'}  {label}")


for v in [v for v in "PRGSFT" if any(t["outs"].get(v) for t in trades)]:
    res, ok = paired([t for t in trades if t["outs"].get(v)], lambda t, v=v: t["outs"][v]["r"])
    row(v, res, ok, NAMES[v])

# Part 2: learned exit model.
FEAT = ["k", "upR", "peakR", "ddR", "stopR", "t2R", "ret1", "ret5", "ema", "atrChg", "riskAtr", "opp", "gone"]
for b in bars:
    b["kindc"] = 1 if b["kind"] == "commod" else 0
F = FEAT + ["kindc"]
X = np.array([[b[f] for f in F] for b in bars], float)
y = np.array([b["exitR"] - b["holdR"] for b in bars], float)
seg = np.array([0 if b["t"] < cut49[b["sym"]] else (1 if b["t"] < cut70[b["sym"]] else 2) for b in bars])
model = HistGradientBoostingRegressor(max_depth=3, learning_rate=0.05, max_iter=300, min_samples_leaf=200, l2_regularization=1.0, random_state=0)
model.fit(X[seg == 0], y[seg == 0])
pred = model.predict(X)
key = lambda b: (b["sym"], b["t"])
states = {}
for b, p in zip(bars, pred):
    states.setdefault(key(b), []).append((b["k"], p, b["exitR"]))
for v in states.values():
    v.sort()


def policy_r(t, thr):
    for _, p, ex in states.get(key(t), []):
        if p > thr:
            return ex
    return t["outs"]["live"]["r"]


tune = [t for t in trades if cut49[t["sym"]] <= t["t"] < cut70[t["sym"]]]
best = max((float(np.mean([policy_r(t, th) - t["outs"]["live"]["r"] for t in tune])), th) for th in [0.0, 0.1, 0.2, 0.3, 0.5, 0.75, 1.0, 1.5, 2.0])
thr = best[1]
say("")
say(f"Learned exit model (gradient-boosted trees on {len(F)} chart features; trained on the oldest 49%, threshold {thr} chosen on the next 21%):")
newset = [t for t in trades if half(t) == "new"]
nl, nm, nt = stat([t["outs"]["live"]["r"] for t in newset])
_, pm, pt = stat([policy_r(t, thr) for t in newset])
_, dm, dt = stat([policy_r(t, thr) - t["outs"]["live"]["r"] for t in newset])
tl = [t for t in tune]
_, tdm, tdt = stat([policy_r(t, thr) - t["outs"]["live"]["r"] for t in tl])
kc = stat([policy_r(t, thr) - t["outs"]["live"]["r"] for t in newset if t["kind"] == "commod"])
ko = stat([policy_r(t, thr) - t["outs"]["live"]["r"] for t in newset if t["kind"] != "commod"])
fired = sum(1 for t in newset if any(p > thr for _, p, _ in states.get(key(t), [])))
say(f"  tuning part (21%): improvement {tdm:+.3f}R a trade (t {tdt:+.2f}), {len(tl)} trades")
say(f"  UNSEEN newest 30%: live {nm:+.3f}R, model {pm:+.3f}R, improvement {dm:+.3f}R (paired t {dt:+.2f}), {nl} trades, model stepped in on {fired}")
say(f"  by market type (unseen): commodities {kc[1]:+.3f} (n {kc[0]}), stocks/indices {ko[1]:+.3f} (n {ko[0]})")
ok = dt >= 2 and tdt >= 2 and kc[1] > 0 and ko[1] > 0
say(f"  verdict: {'PASS' if ok else 'fail'} (needs paired t >= 2 on the tuning part and the unseen part, better in both market types)")
# Part 3 (owner rule, Dec 12): step in ONLY when holding on is (nearly) certain to end in a loss or a worse loss; otherwise let it run.
# Classifier target at each close: the trade as it stands ends below zero AND exiting now is better than holding. It acts only when its
# confidence is at or above a level chosen on the tuning part; "right" = when it acted, holding really would have lost more.
from sklearn.ensemble import HistGradientBoostingClassifier
yc = np.array([1 if (b["holdR"] < 0 and b["exitR"] > b["holdR"]) else 0 for b in bars])
clf = HistGradientBoostingClassifier(max_depth=3, learning_rate=0.05, max_iter=300, min_samples_leaf=200, l2_regularization=1.0, random_state=0)
clf.fit(X[seg == 0], yc[seg == 0])
prob = clf.predict_proba(X)[:, 1]
cst = {}
for b, p in zip(bars, prob):
    cst.setdefault(key(b), []).append((b["k"], p, b["exitR"]))
for v in cst.values():
    v.sort()


def sure_r(t, lvl):
    for _, p, ex in cst.get(key(t), []):
        if p >= lvl:
            return ex, True
    return t["outs"]["live"]["r"], False


def score(rows, lvl):
    diffs, acted, right = [], 0, 0
    for t in rows:
        r, a = sure_r(t, lvl)
        diffs.append(r - t["outs"]["live"]["r"])
        if a:
            acted += 1
            right += 1 if r > t["outs"]["live"]["r"] else 0
    return stat(diffs), acted, right


levels = [0.6, 0.7, 0.8, 0.85, 0.9, 0.95]
say("")
say("'Only when a loss is nearly certain' model (owner rule): acts only at or above a confidence level; otherwise the trade runs untouched.")
for lvl in levels:
    (n_, m_, t_), a_, r_ = score(tune, lvl)
    say(f"  tuning part, confidence >= {lvl:.2f}: stepped in on {a_} of {n_} trades, right {r_}/{a_ or 1}, improvement {m_:+.3f}R (t {t_:+.2f})")
cands = [(score(tune, l)[0][1], l) for l in levels if score(tune, l)[1] >= 10]
lvl = max(cands)[1] if cands else 0.95
(n_, m_, t_), a_, r_ = score(newset, lvl)
(_, tm, tt), _, _ = score(tune, lvl)
kc3 = score([t for t in newset if t["kind"] == "commod"], lvl)[0]; ko3 = score([t for t in newset if t["kind"] != "commod"], lvl)[0]
say(f"  chosen level {lvl:.2f}. UNSEEN newest 30%: stepped in on {a_} of {n_} trades, right {r_} of {a_} ({(r_ / a_ * 100 if a_ else 0):.0f}%), improvement {m_:+.3f}R a trade (paired t {t_:+.2f})")
say(f"  by market type (unseen): commodities {kc3[1]:+.3f}, others {ko3[1]:+.3f}")
ok3 = t_ >= 2 and tt >= 2 and kc3[1] > 0 and ko3[1] > 0
say(f"  verdict: {'PASS' if ok3 else 'fail'} (needs paired t >= 2 on the tuning and unseen parts, better in both market types)")
if out:
    open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
