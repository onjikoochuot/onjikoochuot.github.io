# Outside scanner test: "Day Trader skill" (github.com/maverickmaltin/day-trader-skill, MIT, commit b85c173)
Written 2027-01-01 before the test was run. Its rules, unchanged: 4 setups, its 0-100 score, one pick per sector, top 3 each day, buy stop at its level next day.
- **D1 swing**: its stop, target 2x risk, out after 10 days. Daily bars, 10 years, today's S&P 500 + Nasdaq 100.
- **D2 day trade** (its default): stop at 0.4 of a normal day, target 2x, out at the close. Hourly bars, about 2 years. When order inside an hour is unknown we report worst and best case; the worst case is the verdict.
Costs 0.05% a side (0.10% for double). R = amount risked. Gates: 100+ trades in older 70% and newer 30%; net above 0 in both; above 0 at double costs; t >= 2 clustered by week; beats random stocks bought the same day with the same stop size, target and holding limit (p < 0.05).
Known bias in its favour: only companies that are in the index today. The live scan also nudges scores by pre-market moves; no history exists for that, so it is left out.
