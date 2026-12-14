# 27. Calibration and honest uncertainty display for Viko

Scope: how to turn Viko's rule signals into probabilities that can be checked, and how to show uncertainty so a retail user does not read a score as a promise. Research only; no code or repo files were touched.

Budget note: about 25 searches and 9 page fetches. Several fetches were blocked by a permission request that went unanswered, so I stopped fetching after that. Gaps are marked in section 2 and at the end.

---

## 1. Findings

### 1.1 Calibration: what the words mean
- The scikit-learn calibration guide defines the goal in plain terms: among cases given a probability near 0.8, about 80% should turn out positive. Viko's score fails that test in its lab (90+ scores did worst), so the number is not a probability at all today. <https://scikit-learn.org/1.6/modules/calibration.html>
- Two standard fixes are described there. Sigmoid (Platt) fits a logistic curve with two parameters and is recommended for small samples. Isotonic regression fits a monotone step function, can correct any monotone distortion, but overfits small data. The guide gives roughly 1,000 samples as the point where isotonic matches or beats sigmoid, and says the calibrator should be fitted on data the model did not train on. Both methods keep ranking intact (sigmoid strictly), so they change the numbers, not the order. <https://scikit-learn.org/1.6/modules/calibration.html>
- The same guide says the Brier score is a strictly proper scoring rule that mixes calibration with resolution (how far predictions spread from the base rate). A lower Brier score therefore does not prove good calibration. Viko should report the decomposition, or compare against the base-rate forecast. <https://scikit-learn.org/1.6/modules/calibration.html>
- The reliability diagram (calibration curve, after Wilks 1995) plots observed frequency against mean predicted probability per bin, with a histogram of bin counts underneath. <https://scikit-learn.org/1.6/modules/calibration.html>

### 1.2 Which models are miscalibrated out of the box
- Niculescu-Mizil and Caruana (ICML 2005) found neural nets and bagged trees were well calibrated. Boosted trees and boosted stumps pushed probabilities away from 0 and 1, producing a sigmoid-shaped distortion. Naive Bayes pushed them toward the extremes. Platt and isotonic both correct these, but the abstract does not say which wins. Full paper and numbers were not read. <https://mlanthology.org/icml/2005/niculescumizil2005icml-predicting>
- Relevance for Viko: a rule-score that stacks many weighted conditions behaves like a boosted model, so it is a candidate for systematic over-confidence at the top end. This is an inference, not tested.

### 1.3 Forecasting skill: consistency and ranges
- Mellers, Baker, Chen, Mandel and Tetlock (Judgment and Decision Making, 2017) compared superforecasters with regular forecasters and undergraduates. Superforecasters gave narrower plausible ranges for verbal probability phrases in 10 of 10 comparisons in Survey 2 (n = 67, 90 and 186 across the three groups). Their Bayesian-problem accuracy was 46% versus 19% and 6% on one task. <https://dlab.sauder.ubc.ca/sjdm/journal/17/17408/jdm17408.html>
- The lesson for an app is not that narrower is better. It is that the best forecasters committed to a range that they could defend and checked it. Their correlations between skills were modest (about .08 to .39 across benchmarks), so one trait does not tell you much. Same source.
- Forecasting accuracy in that study is scored against outcomes, not against the forecaster's own confidence. That is the right frame for Viko: judge the probability against what happened.

### 1.4 Communicating uncertainty to lay people
- The Winton Centre (Cambridge) project summary reports that numerical ranges around an estimate did not substantially reduce perceived trustworthiness, and error bars on bar charts did not either. Verbal hedges such as "there may be some uncertainty" may cost more trust than numbers do. Time-series fan charts and error bars kept trust intact, although uncertainty made charts seem harder to read. Lay readers did not come to see central values as more likely than extremes. <https://wintoncentre.maths.cam.ac.uk/projects/communicating-uncertainty>
- The same summary says no display raised trust, and the tests were brief and subtle. Treat this as a summary of the Winton studies, not the papers themselves (the Royal Society Open Science paper rsos.181870 could not be read).
- Spiegelhalter's Bank of England slides describe the Bank's fan chart with 30%, 60% and 90% bands, plus a labelled "something else" band for unmodelled outcomes. Eight pandemic R-estimate teams produced intervals that often did not overlap and were too narrow, because each assumed its own model was right. This is the strongest warning for a single model's range. <https://www.bankofengland.co.uk/-/media/boe/files/events/2025/june/d-spiegelhalter-slides.pdf>
- Spiegelhalter's slides also show mapping words to numbers (the UK intelligence services define "likely" as 55 to 75%). Natural-frequency framing ("N out of 100 similar cases") is a separate, long-standing line of work by Gigerenzer; I found the index but did not read a primary study.

### 1.5 Backtest overfitting and selection bias
- Bailey, Borwein, Lopez de Prado and Zhu define the probability of backtest overfitting (PBO) and estimate it with combinatorially symmetric cross-validation (CSCV). They argue ordinary hold-out tests are unreliable for investment backtests. Published in the Journal of Computational Finance. <https://papers.ssrn.com/abstract=2326253>, <https://www.risk.net/2471206>
- The Deflated Sharpe Ratio paper says it corrects a selected best result for selection bias, backtest overfitting and non-normal returns. The paper was located, not read. <https://papers.ssrn.com/abstract=2460551>
- For Viko this matters directly: the app has tried many rules and filters, and only the surviving slice is shown. A displayed statistic that ignores the number of variants tested is a predicted over-confidence source, the same way the score is.

### 1.6 Prediction markets and sportsbooks
- Prediction-market and sportsbook prices are probabilities with a margin removed. Standard practice removes the overround (vig) to get a no-vig price. Titles surfaced for recent studies of favourite-longshot bias: "Prices, Probabilities, and Parlays: Systematic Bias in Sports Prediction Markets" (arXiv 2607.14430) and "Time-Varying Favorite-Longshot Bias in Polymarket Weather Markets" (arXiv 2610.13593). These were not read. <https://arxiv.org/pdf/2607.14430>, <https://arxiv.org/pdf/2610.13593>
- Sportsbook pages explain the vig as the built-in margin that makes implied probabilities add up to more than 100%. Users are shown the price, not a verdict. Source: <https://www.sportsbettingdime.com/guides/strategy/removing-the-vig>
- Viko's transferable idea: show the price-equivalent (what the user pays and what must be true for it to break even), not an opinion about direction.

### 1.7 Ranges and sample-size statements
- For a win rate, the Wilson score interval (and Agresti-Coull, "approximate is better than exact") gives honest ranges for small samples. Source: <https://math.unm.edu/~james/Agresti1998.pdf>
- Conformal prediction gives distribution-free coverage guarantees for intervals, assuming exchangeable data. Viko's data is time-ordered and not exchangeable, so a plain conformal guarantee does not apply without care. Source: <https://arxiv.org/abs/2107.07511>
- Own calculation to be confirmed by code: for 43% wins on 975 trades, the normal-approximation 95% interval is about 43 plus or minus 3.1 points. That is narrow, but says nothing about regime change or the 30% newest-data slice.

---

## 2. Evidence quality

| Source | Quality | Limits |
|---|---|---|
| scikit-learn calibration guide | High (authoritative docs) | Thresholds such as 1,000 samples are approximate |
| Niculescu-Mizil and Caruana 2005 | High (peer reviewed) | Abstract only; numbers not read |
| Mellers et al. 2017 | High (peer reviewed) | About forecasters, not trading; calibration not measured directly |
| Winton Centre summary | Medium (secondary summary) | Primary paper not read; effect sizes unknown |
| Bank of England Spiegelhalter slides | Medium (talk slides) | Text extraction garbled some numbers |
| Bailey et al. (PBO) | High (peer reviewed) | Abstract only |
| Prediction-market and sportsbook papers | Low to medium | Titles only |

Gaps: the Royal Society paper rsos.181870 (fetch blocked), Gigerenzer's natural-frequency primary studies, Brier-score decomposition details, the Reddit and forum threads (search returned links only), and any test of score calibration on Viko's own lab output. The last is the most important gap and is cheap to close.

---

## 3. Concrete new ideas for Viko

### Idea A: Replace the 0 to 100 score with a "same-setup record" card
- What the user sees: "In 975 past cases of this setup, 43% reached target 2. Average +0.23R after costs. Middle 80% of outcomes: from -1R to +3R. Newest 30% of data: +0.30R."
- How it works: group every historical trade by the approved rule slice (or a narrower bucket), then show count, hit rate with Wilson interval, average R after costs, and the middle 80% of realised R. Show the newest 30% beside the older 70%, as CLAUDE.md requires.
- Benefit: it states what happened, not what might happen. The owner can see the spread, not only the average.
- Risks: buckets with few trades produce wide, misleading ranges. Hide any bucket under 100 trades in each half, as the lab rule requires. Averages hide fat tails, so always show the percentiles.
- How to test: build the card from the lab output for every existing score band. Check that the displayed hit rates fall within their stated intervals on the newest 30% (coverage test). A card that fails coverage should not ship.

### Idea B: A reliability page built from the lab, shown before any score
- What it is: a table of predicted probability bins (or current score bins) against realised hit rate, drawn as a reliability diagram, with bin counts underneath.
- How it works: fit a Platt or isotonic calibrator on the older 70% only, then report Brier score, expected calibration error and a reliability diagram on the newest 30%. Compare with a base-rate forecast (always predict 43%), because the Brier score alone can flatter a bad model.
- Benefit: it makes the score's failure visible (90+ bins performed worst). If the calibrated probability is flat, the card shows the base rate, and the honest message becomes "this signal has no measurable ranking power."
- Risks: calibration on 975 trades is thin; isotonic can overfit below about 1,000 samples, so start with Platt.
- How to test: run in `lab/` with time-ordered splits. Ship only if the calibrated Brier skill score beats the base-rate forecast on both halves.

### Idea C: Natural-frequency "100 similar trades" view
- What the user sees: "Out of 100 trades like this: about 43 reach target 2, about 40 hit the trailing stop, the rest are unclear. Costs take about X of a 1R trade." Plot the distribution as dots or a unit chart, not a bar of averages.
- Benefit: frequency framing is easier to read than percentages and matches how the owner thinks about losing streaks.
- Risks: unit charts can make a 43% system look "mostly losing," which is accurate but may discourage a real edge. Pair it with the expected value line.
- How to test: a short comprehension check with 10 to 20 people, measuring whether they can say the probability of a losing run of 5 trades. Compute that run probability from code (binomial), not by hand.

### Idea D: Honest "no edge" and "too few cases" states
- What it does: when a setup fails the 70/30 test, or has fewer than 100 trades in either half, the app shows "no measured edge here" instead of a verdict. This matches the lab rule and also reduces approvals, since the owner wants about one a day.
- Benefit: removes the false comfort of a high number. A rule that does not pass should not produce a green verdict.
- Risks: this cuts frequency. The owner explicitly wants trades to stay findable, so measure how many approvals remain per day before shipping.
- How to test: count daily approvals across the historical period with and without the gate, and check the 0.23R figure stays intact on the newest 30%.

### Idea E: Show the variants count next to every statistic
- What it does: each stat carries "tested against N variants" (the number of rules, filters and settings tried). Optionally show a PBO or deflated-Sharpe figure for the chosen rule.
- Benefit: the owner sees how much selection was involved. The slice looked good partly because others were tried and dropped.
- Risks: a large variant count can scare users into distrust of everything. Keep the message factual.
- How to test: compute PBO for the lab's candidate set using CSCV. If PBO is high, the displayed edge needs a bigger haircut.

### Idea F: Drawdown fan instead of a target line
- What it shows: a fan of equity paths from `lab/audit.py` Monte Carlo at 0.5% risk, with the 5th, 50th and 95th percentile drawdown labelled. Add a band that says "the newest 30% of data sits here."
- Benefit: this answers "the prediction was north, then south." It shows the bad path before the user starts, which is what the owner missed.
- Risks: a fan can look reassuring if the middle band is shown alone. Always label the worst band and the 20% drawdown flag from CLAUDE.md.
- How to test: confirm the displayed percentile matches the audit output, and check that the realised newest-30% path falls within the fan.

### Idea G: Ranges, not targets, in the trade plan
- Replace one target with a band from the historical R distribution (for example, the 25th to 75th percentile of realised R for this setup), and show the stop and the costs. Keep the plan's exit rule unchanged (whole position at target 2 or trailing stop).
- Benefit: avoids anchoring the user to a single price that the rule rarely reaches.
- Risks: it can read as a second verdict; keep it inside the OpenTradeNote pattern so an open trade follows its own plan.

---

## 4. Sources

- scikit-learn, Probability calibration: https://scikit-learn.org/1.6/modules/calibration.html
- Niculescu-Mizil and Caruana, Predicting Good Probabilities with Supervised Learning (ICML 2005): https://mlanthology.org/icml/2005/niculescumizil2005icml-predicting
- Mellers, Baker, Chen, Mandel, Tetlock, How generalizable is good judgment? (JDM 2017): https://dlab.sauder.ubc.ca/sjdm/journal/17/17408/jdm17408.html
- Winton Centre, Communicating uncertainty: https://wintoncentre.maths.cam.ac.uk/projects/communicating-uncertainty
- Spiegelhalter, Bank of England slides (2025): https://www.bankofengland.co.uk/-/media/boe/files/events/2025/june/d-spiegelhalter-slides.pdf
- Bailey, Borwein, Lopez de Prado, Zhu, The Probability of Backtest Overfitting: https://papers.ssrn.com/abstract=2326253
- Bailey and Lopez de Prado, The Deflated Sharpe Ratio (title located): https://papers.ssrn.com/abstract=2460551
- Agresti and Coull, Approximate is better than exact (1998): https://math.unm.edu/~james/Agresti1998.pdf
- Angelopoulos and Bates, Conformal Prediction: A Gentle Introduction (arXiv 2107.07511): https://arxiv.org/abs/2107.07511
- Prediction-market bias (titles located): https://arxiv.org/pdf/2607.14430 ; https://arxiv.org/pdf/2610.13593
- Sportsbook vig and no-vig explainer: https://www.sportsbettingdime.com/guides/strategy/removing-the-vig
- Not read (blocked or not fetched): Royal Society Open Science rsos.181870; Gigerenzer natural-frequency studies (index: https://pmc.ncbi.nlm.nih.gov/articles/PMC4604268).
