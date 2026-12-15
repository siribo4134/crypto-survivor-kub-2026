# Market balance report

Engine version 1. 10,000 deterministic seeds, ten days each, 80,000 strategy runs. Seeds are consecutive 128-bit hexadecimal values starting at zero. These are simulated results.

| Strategy | Mean USDT | Median | Worst | Best | Above 1,000 | Drawdown median | Drawdown p95 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Always Buy | 951.16 | 956.52 | 498.69 | 1406.45 | 34.90% | 9.47% | 26.51% |
| Always Hold | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Sell | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Exit | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Farm | 1036.07 | 1068.32 | 412.01 | 1351.98 | 70.56% | 4.13% | 28.04% |
| Random | 994.38 | 1007.30 | 536.75 | 1254.04 | 56.34% | 1.88% | 16.23% |
| News-aware | 1025.47 | 1028.36 | 501.13 | 1320.63 | 73.23% | 1.42% | 11.55% |
| Risk-aware | 1027.52 | 1033.61 | 509.20 | 1269.53 | 77.04% | 1.14% | 10.89% |

## Regimes

- Bull Market — 30647 (30.65%)
- Bear Market — 28593 (28.59%)
- Sideways Market — 28998 (29.00%)
- Chaos Market — 11762 (11.76%)

## DeFi outcomes

- Normal Yield — 51600 (51.60%)
- Yield Boost — 19741 (19.74%)
- Incentive Airdrop — 9371 (9.37%)
- Low Yield — 11684 (11.68%)
- Stablecoin Depeg — 5799 (5.80%)
- Protocol Exploit — 1805 (1.80%)

## One-day action comparison

Mean change in USDT from a hypothetical 500 USDT / 500 USDT KUB position, grouped by current regime. This is a retrospective diagnostic.

| Regime | Buy | Hold | Sell 50% | Exit | Farm |
|---|---:|---:|---:|---:|---:|
| Bull Market | 5.56 | 4.21 | 1.35 | -1.50 | 7.22 |
| Bear Market | -14.79 | -9.37 | -5.44 | -1.50 | -8.47 |
| Sideways Market | -2.77 | -1.34 | -1.42 | -1.50 | 1.15 |
| Chaos Market | -12.59 | -7.90 | -4.70 | -1.50 | -8.87 |

### Examples by visible signal

Same starting allocation and units. These conditional averages illustrate why the preferred action changes with the signal.

| Regime / sentiment / volatility | Buy | Hold | Sell 50% | Exit | Farm |
|---|---:|---:|---:|---:|---:|
| Bear Market / Bearish / Elevated volatility | -14.56 | -9.21 | -5.36 | -1.50 | -8.31 |
| Bear Market / Bearish / High volatility | -28.96 | -18.82 | -10.16 | -1.50 | -19.57 |
| Bear Market / Bearish / Moderate volatility | -7.18 | -4.28 | -2.89 | -1.50 | -2.42 |
| Bear Market / Mixed / Elevated volatility | -4.79 | -2.69 | -2.10 | -1.50 | -0.74 |
| Bear Market / Mixed / High volatility | -4.02 | -2.18 | -1.84 | -1.50 | -0.16 |
| Bull Market / Bullish / Elevated volatility | 10.47 | 7.49 | 2.99 | -1.50 | 10.98 |
| Bull Market / Bullish / High volatility | 15.79 | 11.04 | 4.77 | -1.50 | 13.98 |
| Bull Market / Bullish / Moderate volatility | 7.28 | 5.36 | 1.93 | -1.50 | 9.07 |
| Bull Market / Mixed / Elevated volatility | -1.20 | -0.29 | -0.90 | -1.50 | 1.82 |
| Bull Market / Mixed / High volatility | -11.26 | -7.01 | -4.26 | -1.50 | -6.50 |
| Chaos Market / Bearish / High volatility | -30.26 | -19.69 | -10.60 | -1.50 | -22.23 |
| Chaos Market / Bullish / Elevated volatility | 2.24 | 2.00 | 0.25 | -1.50 | 2.68 |
| Chaos Market / Bullish / High volatility | 7.87 | 5.75 | 2.12 | -1.50 | 5.97 |
| Chaos Market / Mixed / Elevated volatility | -2.20 | -0.97 | -1.24 | -1.50 | -0.66 |
| Chaos Market / Mixed / High volatility | -12.79 | -8.03 | -4.77 | -1.50 | -9.23 |
| Sideways Market / Bearish / Elevated volatility | -13.71 | -8.65 | -5.07 | -1.50 | -8.24 |
| Sideways Market / Bearish / Moderate volatility | -6.74 | -3.99 | -2.75 | -1.50 | -2.09 |
| Sideways Market / Bullish / Elevated volatility | 5.80 | 4.38 | 1.44 | -1.50 | 8.09 |
| Sideways Market / Bullish / Moderate volatility | 3.02 | 2.52 | 0.51 | -1.50 | 5.84 |
| Sideways Market / Mixed / Moderate volatility | -1.15 | -0.26 | -0.88 | -1.50 | 2.86 |

## Event frequency and realized returns

| Event | Days | Share | Mean bps | Positive | Negative |
|---|---:|---:|---:|---:|---:|
| ETF approval | 2005 | 2.00% | 118.2 | 68.33% | 31.37% |
| Institutional adoption | 2041 | 2.04% | 85.6 | 65.95% | 33.27% |
| Altcoin season | 1957 | 1.96% | 145.2 | 66.68% | 33.11% |
| Exchange listing | 1976 | 1.98% | 111.0 | 66.50% | 33.30% |
| Network growth | 2040 | 2.04% | 60.9 | 64.26% | 35.20% |
| Major partnership | 2044 | 2.04% | 96.4 | 66.19% | 33.46% |
| Merchant rollout | 1971 | 1.97% | 54.1 | 64.49% | 34.91% |
| Custody expansion | 1953 | 1.95% | 46.6 | 62.16% | 37.17% |
| Developer grants | 1999 | 2.00% | 46.1 | 61.18% | 38.37% |
| Settlement milestone | 2025 | 2.02% | 69.0 | 65.04% | 34.57% |
| Exchange hack | 2023 | 2.02% | -276.3 | 32.53% | 67.38% |
| Whale dump | 1957 | 1.96% | -211.8 | 35.36% | 64.23% |
| Liquidation cascade | 1912 | 1.91% | -331.7 | 29.76% | 70.24% |
| Regulatory uncertainty | 1976 | 1.98% | -118.3 | 37.60% | 62.04% |
| Profit-taking | 1965 | 1.97% | -79.7 | 39.08% | 60.46% |
| Liquidity crisis | 2010 | 2.01% | -350.6 | 30.55% | 69.30% |
| Funding squeeze | 2040 | 2.04% | -162.6 | 37.94% | 61.81% |
| Custodian outage | 1993 | 1.99% | -103.6 | 39.89% | 59.66% |
| Treasury unlock | 1949 | 1.95% | -163.7 | 36.07% | 63.67% |
| Credit downgrade | 2073 | 2.07% | -124.8 | 39.12% | 60.54% |
| Rate decision | 2205 | 2.21% | -30.4 | 48.80% | 50.93% |
| Inflation surprise | 2194 | 2.19% | -125.2 | 38.38% | 61.35% |
| Recession fears | 2142 | 2.14% | -135.7 | 38.75% | 60.92% |
| Rate cuts | 2184 | 2.18% | 66.3 | 62.36% | 37.32% |
| Global risk-on | 2286 | 2.29% | 57.3 | 62.55% | 37.01% |
| Global risk-off | 2153 | 2.15% | -112.9 | 38.55% | 61.17% |
| Jobs beat | 2162 | 2.16% | -38.1 | 45.84% | 53.61% |
| Dollar retreat | 2156 | 2.16% | 23.0 | 59.32% | 40.26% |
| Bond yield spike | 2144 | 2.14% | -90.1 | 41.46% | 58.02% |
| Policy pause | 2134 | 2.13% | -0.9 | 52.20% | 47.24% |
| Yield surge | 1736 | 1.74% | 22.5 | 57.20% | 42.28% |
| Stablecoin depeg | 1815 | 1.81% | -218.5 | 36.75% | 63.20% |
| Protocol exploit | 1852 | 1.85% | -254.4 | 34.23% | 65.60% |
| Liquidity incentives | 1807 | 1.81% | 26.9 | 57.94% | 41.62% |
| Incentive airdrop | 1771 | 1.77% | 39.9 | 59.91% | 39.58% |
| Lending stress | 1793 | 1.79% | -119.6 | 41.55% | 58.11% |
| Pool migration | 1790 | 1.79% | -14.2 | 52.29% | 47.43% |
| Collateral expansion | 1768 | 1.77% | 20.1 | 58.48% | 41.23% |
| Oracle delay | 1772 | 1.77% | -143.2 | 40.07% | 59.48% |
| Fee rebate | 1839 | 1.84% | 16.1 | 55.46% | 43.77% |
| Viral influencer post | 1495 | 1.50% | 49.7 | 59.26% | 40.60% |
| Memecoin mania | 1475 | 1.48% | -20.9 | 52.34% | 47.59% |
| Retail FOMO | 1476 | 1.48% | 70.4 | 62.80% | 36.92% |
| Social panic | 1514 | 1.51% | -156.3 | 39.83% | 59.91% |
| Hype cycle | 1453 | 1.45% | 56.7 | 60.15% | 39.57% |
| Community boycott | 1521 | 1.52% | -104.5 | 43.52% | 56.08% |
| Viral explainer | 1440 | 1.44% | 26.0 | 57.99% | 41.46% |
| Rumor reversal | 1485 | 1.49% | -81.8 | 45.12% | 54.48% |
| Creator contest | 1382 | 1.38% | 22.3 | 57.67% | 41.97% |
| Sentiment split | 1476 | 1.48% | -10.9 | 50.81% | 48.92% |
| Flash crash | 558 | 0.56% | -580.9 | 26.52% | 73.48% |
| Network outage | 582 | 0.58% | -433.7 | 27.66% | 72.34% |
| Regulatory shock | 528 | 0.53% | -486.4 | 25.38% | 74.62% |
| Unexpected recovery | 582 | 0.58% | 153.9 | 63.40% | 36.60% |
| Extreme volatility | 566 | 0.57% | -169.2 | 45.76% | 54.24% |
| Bridge failure | 547 | 0.55% | -405.0 | 30.71% | 68.74% |
| Short squeeze | 592 | 0.59% | 182.6 | 64.86% | 35.14% |
| Settlement recovery | 563 | 0.56% | 70.8 | 59.68% | 40.14% |
| Market gap | 580 | 0.58% | -385.3 | 34.66% | 65.34% |
| Liquidity rebound | 573 | 0.57% | 137.7 | 63.18% | 36.82% |

## Interpretation and decisions

Buy and hold carry price risk. Sell and exit start with zero KUB, so blind versions keep USDT idle. Farm uses available USDT and preserves KUB exposure. Trading costs are 0.30% of the traded amount, rounded down to cents. DeFi has positive and negative outcomes, with risk adjusted by regime and event.

In preliminary runs, the initial risk-aware policy sold existing exposure on high-volatility days and had a lower mean than constant farming. We revised the policy to buy selectively on bullish signals in Bull or Sideways regimes and hold existing Bull exposure when appropriate. Constant farming remains a strong benchmark, especially for win rate and variance tradeoffs. Its exploit and depeg losses remain material. Market outcomes can reverse any headline.

News-aware uses only displayed sentiment. Risk-aware uses displayed sentiment, regime, volatility and DeFi risk. Neither reads realized returns or future days. Drawdown measures the largest peak-to-trough portfolio decline in each run. The random strategy uses a separate deterministic draw.

The fixed simulation is a balance diagnostic. It does not establish real-market performance or prevent inspection of client-side seeds. Re-run with `node scripts/market-balance.mjs`.
