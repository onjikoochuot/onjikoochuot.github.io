---
name: market-structure-reader
description: Use when improving Viko's wave counting, swing detection, Wyckoff reading or multi-timeframe logic in app/src/engine.
---
# Viko market-structure rules
- Swings come from `monowaves()` (ATR-scaled, Neely monowaves). The last pivot is provisional; never use it as confirmed.
- Neely hard rules (wave 2 < 100% of wave 1, wave 3 not shortest, no wave-4 overlap, similarity/balance, 0-2 line) must stay hard fails.
- Higher-timeframe data must only use COMPLETED higher bars (no look-ahead).
- Structure labels: HH/HL/LH/LL from confirmed pivots; change of character = first close beyond the last HL (uptrend) or LH (downtrend).
- Show ranked alternate counts with their invalidation prices instead of one "certain" count.
- Any change to counting must go through the lab (quant-strategy-builder) before the app uses it to approve trades. Count-only display changes may ship without the lab.
- Losing-trade review: plot the worst trades (50 bars before, 20 after) with swings and levels, look for repeated structural traps, then test a filter in the lab.
