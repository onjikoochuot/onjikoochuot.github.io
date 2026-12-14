# Copy and social trading: mechanics, evidence, and ideas for Viko

Scope: eToro CopyTrader and Popular Investor (PI), Darwinex (DARWIN risk normalisation and D-Score), ZuluTrade, Bybit copy trading, MQL5 Signals. Collective2 and Binance copy trading were not covered; the search budget for this session ran out before they could be researched. Some pages failed to load (the CEPR column was blocked by robots rules, and one arXiv abstract was refused by the permission system), so those are not used here.

## 1. Findings

### 1a. How the platforms work mechanically

**eToro CopyTrader and Popular Investor.** eToro's PI entry rules ask for at least $2,000 of unrealised equity, at least two months of trading history, a maximum daily risk score of 7, a weekly drawdown no worse than -25%, no single position above 50% of the portfolio, at least 30% profitable months, and at least three instruments traded in the past 12 months. Source: https://etoro.com/popular-investor

Tiers are set by average monthly assets under copy (AUC), average equity and number of copiers. The page lists Champion at $50K AUC, $10k equity and 5 copiers, and Elite at $400K AUC, $50k equity and 10 copiers. Payments start at Champion: 1.5% of average AUC divided by 12 each month, with a floor of $250 and a cap of $500. Payments can be withheld for breaching programme rules. Same source.

Copiers have a mandatory **Copy Stop Loss (CSL)** set between 5% and 95% of the amount allocated. When the copy's value falls below that level, the whole copy closes and the rest goes back to the balance. After opening, a later edit is measured against equity at the time of the edit, not the original allocation. Source: https://www.etoro.com/help/copy-trading-and-smart-portfolios/what-is-copy-stop-loss-us/

**Darwinex.** A DARWIN is a risk-normalised strategy wrapper. The Risk Engine sits on top of the underlying strategy and keeps monthly VaR (95% confidence) at or below 6.5%. Leverage is scaled by the ratio of target VaR to measured strategy VaR. The engine looks back 45 trading days on a spike in risk. Maximum D-Leverage is capped by holding time: 16.25 for positions under 30 minutes, 13 for 30 to 60 minutes, and 9.75 for positions over 60 minutes. Sources: https://help.darwinex.com/risk-adjustment-attribute and https://help.darwinex.com/d-leverage

Darwinex grades each DARWIN on 12 "Investable Attributes", each scored 0 to 10 except Performance, which is a 1 to 99 percentile. They include Experience (which can only grow), Risk Stability (VaR stability over the last 12 D-periods), Risk Adjustment (how rarely the engine had to intervene), entry and exit quality against 10 simulated shifted entries or exits, loss-consistency measures, and Performance, which is compared with 10,000 random strategies at the same risk. Source: https://help.darwinex.com/what-are-investable-attributes

The **D-Score** is the newer headline measure. It judges the quality of the return curve over five years, is updated at least hourly, and is used for investor assessment and default filters. Darwinex also gives commission rebates on it: 20% at a D-Score of 55 and 40% at 60. Since 2020 it uses only the DARWIN's quote data. Darwinex does not publish the formula or weights. Source: https://help.darwinex.com/d-score

**ZuluTrade.** Signal providers are ranked by ZuluRank, which the article describes as sorting by age, number of open positions allowed and drawdown. Source: https://www.financemagnates.com/forex/bloggers/choose-signal-service-addressing-important-criterion/

**Bybit copy trading.** Profit share depends on the Master Trader's rank: 10% for Cadet and Bronze, 12% for Silver, 15% for Gold. The share is taken from daily profit in advance, then trued up in a weekly cycle that runs Saturday 00:00 UTC to Friday 23:59 UTC, with settlement at 03:00 UTC on Monday. No share is paid if the cycle's net closed P&L is a loss, and the pre-deduction is refunded. The help page contains an internal inconsistency: one rule says 10% of overall net profit, while the rank table shows 12% and 15%. The table is treated as the more specific figure here. Source: https://www.bybit.com/en/help-center/article/Copy-Trading-Profit-Sharing-Explained

**MQL5 Signals.** Subscribers pay a monthly fee to the provider, and the provider receives that fee less a 20% commission. Signals are sorted by default by a composite rating built on profit, drawdown and risk. Each signal shows growth, maximum drawdown, profit factor, recovery factor, Sharpe ratio, a "reliability" percentage, deposit load (margin divided by equity) and the share of algorithmic trades. Real accounts only; leverage above 1:500 makes a signal unavailable. Sources: https://www.mql5.com/en/signals/rules and https://www.metatrader5.com/en/terminal/help/signals/signal_monitoring

MQL5 also warns that copied volume depends on the follower's balance ratio, deposit percentage and leverage. Its example: a provider trades 0.10 lot while the follower receives 0.01 or 0.04 lot. If the proportional size is 0.003 lot but the broker minimum is 0.01 lot, the executed trade is about three times the intended size. Its warning on fixed fees: a signal that averaged about $19 a month before its fee can cost $30 or $93 a month, and the fee then exceeds the past profit. Source: https://www.mql5.com/en/blogs/post/775297

### 1b. Published research on outcomes

**Apesteguia, Oechssler and Weidenholzer (Management Science, 2020, vol. 66, no. 12).** A laboratory asset market with three treatments: no information, seeing others' choices, and seeing others plus the option to copy them automatically. Showing others' results significantly increased risk-taking, and the option to copy increased it further. The authors conclude that copy trading leads to excessive risk-taking. The abstract gives no sample size or numbers. Source: https://bse.eu/research/publications/copy-trading and the BSE policy summary at https://focus.bse.eu/copy-trading-risk-taking/

The BSE summary says about a third of participants chose to copy, and most copiers had earlier picked the riskiest assets. Lab evidence, not field data.

**Deng, Yang, Pelster and Tan (Information Systems Research, working paper 2022, revised 2023).** Uses eToro social and trading histories for 2016 and 2017, with a sample of 1,057 investors. The model looks at why followers form and drop links. Findings: a leader's average profit raises both link formation and retention, while profit volatility lowers both (coefficient about -3.1). Positive comments help and negative comments hurt, with the negative effect larger. The authors note the data cover only a bullish period (January 2016 to December 2017). Source: https://wiwi.uni-paderborn.de/fileadmin-wiwi/cetar/TAF_Working_Paper_Series/TAF_WP_074_DengYangPelsterTan2023_rev.pdf

**150-provider study (EFMA 2015 full paper; authors not confirmed from the fetched text).** Uses 2012 weekly track records from 150 signal providers: 52 on eToro, 76 on ZuluTrade, 14 on ayondo and 8 on Currensee, each with 52 weeks of net-of-fees returns. Findings:
- Median weekly mean return was 0.07% for providers versus 0.27% for mutual funds. Standard deviations were similar (1.79% versus 1.76%).
- The authors say only the top half of providers kept up with mutual funds net of fees. The top half averaged 0.48% a week, and the bottom half 0.00%.
- Returns were fat-tailed: excess kurtosis 1.98 versus 0.29 for funds.
- Historical 95% weekly VaR was -2.78% versus -2.46% for funds.
- Mean leverage was 1.55 on eToro, 3.38 on ZuluTrade, 9.06 on ayondo and 1.82 on Currensee.
- Style-fit R-squared was low (median 0.02 to 0.26) against about 0.90 for funds, so most providers are directional rather than market-neutral.
Source: https://www.efmaefm.org/0EFMAMEETINGS/EFMA%20ANNUAL%20MEETINGS/2015-Amsterdam/papers/EFMA2015_0306_fullpaper.pdf

**Lu (MIT Master of Engineering thesis, 2017).** Uses eToro trades from August 2011 to December 2013, with over 87.5 million trades and 18.5 million mirror relationships. The thesis finds that models can predict whether a leader gains or loses followers on a given day with about 80 to 90% accuracy. It also finds that foraging across trader types "is essentially equivalent to diversification": it limits losses but does not produce outstanding gains, and the performance differences between trader types were not significant. The author reports herding conceptually but does not measure it. Source: https://dspace.mit.edu/bitstream/handle/1721.1/112852/1015683926-MIT.pdf

**Which? consumer test (February 2026).** A ten-person test. The article reports that one leader's profile showed a 155% two-year return but a 7% fall over the previous six months, with 34,000 copiers. This is anecdote, not a sample. Source: https://www.which.co.uk/news/article/will-copying-someone-elses-investments-make-you-better-off-advNh8r7dYMT

**Platform disclosures on copier outcomes.** Searches did not turn up independent, audited figures on the share of eToro copiers who lose money. The regulatory risk warnings for CFDs remain the nearest public source.

## 2. Evidence quality

- **Strongest:** the 150-provider study. It is real track-record data across four platforms, with net-of-fee returns and risk measures. Its weakness is age (2012 data) and sample size (150, of which only 52 are eToro).
- **Good:** Deng et al. (ISR). Large sample and a proper panel model, but a single bull period and a question about link formation, not returns.
- **Moderate:** Apesteguia et al. (Management Science). Peer-reviewed and clean, but lab-only. Its finding is that showing others' trades raises risk. It is not evidence of copier losses in the field.
- **Weak:** Lu (MIT thesis). Unreviewed and descriptive for returns, though the data volume is large.
- **Not evidence:** platform rules, rankings and marketing pages (eToro, Darwinex, Bybit, MQL5). They describe mechanics, not outcomes, and they are written by parties paid when copiers trade. Darwinex's D-Score is a self-published ranking with no published formula.
- **Gaps:** no persistence study on leader performance was found in this session (whether past winners keep winning out of sample), and no herding measure on eToro was found. Both are the most important missing pieces for Viko's question.

## 3. New ideas for Viko

Each idea is written as a lab test under Viko's rules: 70/30 time-ordered split per market, costs included, at least 100 trades per half, and the audit (Monte Carlo, report card, regime breakdown) before anything reaches the app.

**Idea 1. Fixed-VaR position sizing instead of fixed 0.5% per trade.**
- How it works: Darwinex scales each DARWIN's exposure so its monthly VaR sits at a target (6.5%). Viko could size each new approval so its estimated loss at the 95th percentile, from recent ATR and stop distance, is the same across markets, and then cap total open VaR across all positions.
- Benefit: a volatile market no longer carries the same notional as a calm one, and the whole book has a known risk ceiling. This is the feature most directly borrowed from Darwinex.
- Risks: ATR-based sizing can shrink positions on the best-trending setups, and the cap may cut the approval count, which the owner's one-a-day target dislikes.
- Test: replay the 975-trade set with (a) fixed 0.5% risk and (b) VaR-normalised sizing. Compare after-cost R per trade, 95th-percentile drawdown and approvals per day on both halves. Keep only if the newest 30% also improves.

**Idea 2. A DARWIN-style scorecard for each rule and market, used for ranking but not for filtering.**
- How it works: a 0 to 10 score per market-rule pair across a few measurable attributes: sample size, stability of rolling 6-month expectancy, drawdown stability, how often the stop was hit against a gap, and cost-adjusted expectancy. Darwinex's experience and risk-stability attributes are the template.
- Benefit: gives the owner a short, reproducible explanation of why a signal ranks where it does, and gives the lab a way to rank markets without a hand-tuned threshold.
- Risks: a composite score invites overfitting. Darwinex does not publish its weights, and a score that is not validated out of sample is just another filter.
- Test: pre-register the attributes and weights on the 70% half only. Then check whether the top-quartile markets in the older half stay above the median in the newer 30%, compared with a random ranking. Report the rank correlation and the spread in after-cost R.

**Idea 3. Persistence test on market selection, run before any "best markets" list is shown.**
- How it works: the copy-trading evidence suggests that a leader's past profit predicts followers only weakly, and that copiers often hold the wrong style. Viko's equivalent is a "best markets" shortlist from recent performance.
- Benefit: tests a claim the app may already be making, cheaply, before it affects the owner's decisions.
- Risks: a null result could still be noisy, given 300 markets and small samples per market.
- Test: rank markets by after-cost R in the first 70%, then measure whether that rank predicts the last 30%. Use a random-ranking baseline and bootstrap the rank correlation. If persistence is not clearly above random, remove any "top markets" emphasis from the app.

**Idea 4. Show the owner the worst case next to every approval, like MQL5's risk tabs.**
- How it works: each approval card shows the rule's worst 12-month drawdown, its maximum consecutive losses, and the expectancy in the newest 30% alongside the headline numbers. MQL5 displays drawdown, deposit load and loss streaks on every signal, and the Which? example shows how a strong two-year return can hide a recent slump.
- Benefit: no change to the trading rule, so no lab threshold is needed. It reduces the chance that the owner trades on a headline figure.
- Risks: more numbers on a phone screen. Keep it to three figures.
- Test: a browser check on the approval card, plus a lab report that shows the same three numbers per market. This is a presentation change, so the usual testing still applies to the numbers shown.

**Idea 5. Pre-trade check on real lot size and minimum lot, with the risk actually taken.**
- How it works: MQL5's examples show that a proportional lot can be rounded up to the broker minimum, which can make a small account take several times the intended risk. For a Kenya-based small account with 0.5% risk per trade, this matters. Before an order is sent, Viko computes the risk after rounding to the broker's lot step and minimum, and skips or flags the trade if it exceeds the set limit by more than a fixed margin.
- Benefit: this is a safety fix, not a new edge. It protects the daily loss limit and keeps the stated risk true.
- Risks: it may skip some approvals on small accounts, reducing the one-a-day count.
- Test: replay the approved signals with each broker's real minimum lot and step, and measure how often realised risk exceeds 1.5 times the intended risk. This is a data check, not an edge test, but it should run before real-money use.

**Idea 6. Cluster cap on simultaneous approvals.**
- How it works: Apesteguia et al. found that seeing others' trades raised risk-taking, and the same logic applies to Viko when many correlated markets (for example, several indices or several stocks in one sector) fire the same day. The existing cap of 5 open positions counts names, not exposure. Add a cap on open trades per correlation cluster, using a fixed mapping such as index, sector or commodity group.
- Benefit: limits the correlated losses that a single market shock produces across many open positions.
- Risks: a cluster cap may remove valid, uncorrelated trades, and the mapping must be fixed in advance to avoid look-ahead.
- Test: in the lab, measure drawdown and after-cost R on days when two or more same-cluster trades open together, compared with days when they do not. If the correlated days are materially worse on both halves, test the cap.

**Idea 7 (lower priority). Fee-versus-edge floor per market.**
- How it works: MQL5 warns that a fixed monthly fee can exceed a signal's past profit. For Viko, the equivalent is a data or broker subscription, or a spread on a small account, that exceeds the rule's average after-cost R. Compute the break-even account size for each market and flag markets where the costs eat the edge.
- Test: a lab report column, not a new rule. Check whether any market in the 975-trade set has after-cost R below its own fixed cost.

## 4. Sources

- eToro Popular Investor: https://etoro.com/popular-investor
- eToro Copy Stop Loss: https://www.etoro.com/help/copy-trading-and-smart-portfolios/what-is-copy-stop-loss-us/
- eToro social trading requirements (2016 article, thresholds not published): https://www.financemagnates.com/forex/products/etoro-updates-social-trading-requirements/
- Darwinex D-Score: https://help.darwinex.com/d-score
- Darwinex risk adjustment (Risk Engine): https://help.darwinex.com/risk-adjustment-attribute
- Darwinex D-Leverage: https://help.darwinex.com/d-leverage
- Darwinex Investable Attributes: https://help.darwinex.com/what-are-investable-attributes
- Bybit profit sharing: https://www.bybit.com/en/help-center/article/Copy-Trading-Profit-Sharing-Explained
- MQL5 signal rules: https://www.mql5.com/en/signals/rules
- MQL5 signal monitoring (MetaTrader help): https://www.metatrader5.com/en/terminal/help/signals/signal_monitoring
- MQL5 "8 checks before subscribing": https://www.mql5.com/en/blogs/post/775297
- ZuluTrade and platform comparison (Finance Magnates): https://www.financemagnates.com/forex/bloggers/choose-signal-service-addressing-important-criterion/
- Apesteguia, Oechssler, Weidenholzer, Management Science 2020: https://bse.eu/research/publications/copy-trading
- BSE summary of the experiment: https://focus.bse.eu/copy-trading-risk-taking/
- Deng, Yang, Pelster, Tan, Social trading, communication and networks: https://wiwi.uni-paderborn.de/fileadmin-wiwi/cetar/TAF_Working_Paper_Series/TAF_WP_074_DengYangPelsterTan2023_rev.pdf
- 150-provider copy-trading study (EFMA 2015): https://www.efmaefm.org/0EFMAMEETINGS/EFMA%20ANNUAL%20MEETINGS/2015-Amsterdam/papers/EFMA2015_0306_fullpaper.pdf
- Lu, To Mirror or Not to Mirror (MIT thesis, 2017): https://dspace.mit.edu/bitstream/handle/1721.1/112852/1015683926-MIT.pdf
- Which? copy-trading article (2026): https://www.which.co.uk/news/article/will-copying-someone-elses-investments-make-you-better-off-advNh8r7dYMT
