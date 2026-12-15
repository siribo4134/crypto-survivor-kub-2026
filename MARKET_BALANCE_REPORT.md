# Market balance report

Engine version 1. 10,000 deterministic seeds, ten days each, 80,000 strategy runs. Seeds are consecutive 128-bit hexadecimal values starting at zero. These are simulated results.

| Strategy | Mean USDT | Median | Worst | Best | Above 1,000 | Drawdown median | Drawdown p95 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Always Buy | 951.72 | 954.41 | 351.83 | 1454.61 | 33.97% | 9.65% | 26.38% |
| Always Hold | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Sell | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Exit | 1000.00 | 1000.00 | 1000.00 | 1000.00 | 0.00% | 0.00% | 0.00% |
| Always Farm | 1034.25 | 1068.12 | 447.09 | 1354.76 | 70.55% | 4.26% | 28.30% |
| Random | 993.95 | 1006.04 | 581.69 | 1213.98 | 55.12% | 2.01% | 15.73% |
| News-aware | 1025.07 | 1028.01 | 472.69 | 1374.14 | 72.58% | 1.43% | 12.01% |
| Risk-aware | 1027.02 | 1034.45 | 514.35 | 1290.70 | 76.70% | 1.15% | 11.28% |

## Regimes

- Bull Market — 30595 (30.59%)
- Bear Market — 28499 (28.50%)
- Sideways Market — 29075 (29.07%)
- Chaos Market — 11831 (11.83%)

## DeFi outcomes

- Normal Yield — 51513 (51.51%)
- Yield Boost — 19919 (19.92%)
- Incentive Airdrop — 9314 (9.31%)
- Low Yield — 11445 (11.45%)
- Stablecoin Depeg — 5955 (5.96%)
- Protocol Exploit — 1854 (1.85%)

## One-day action comparison

Mean change in USDT from a hypothetical 500 USDT / 500 USDT KUB position, grouped by current regime. This is a retrospective diagnostic.

| Regime | Buy | Hold | Sell 50% | Exit | Farm |
|---|---:|---:|---:|---:|---:|
| Bull Market | 5.81 | 4.38 | 1.44 | -1.50 | 7.16 |
| Bear Market | -14.77 | -9.35 | -5.43 | -1.50 | -8.67 |
| Sideways Market | -2.89 | -1.42 | -1.46 | -1.50 | 1.11 |
| Chaos Market | -12.48 | -7.82 | -4.66 | -1.50 | -8.67 |

### Examples by visible signal

Same starting allocation and units. These conditional averages illustrate why the preferred action changes with the signal.

| Regime / sentiment / volatility | Buy | Hold | Sell 50% | Exit | Farm |
|---|---:|---:|---:|---:|---:|
| Bear Market / Bearish / Elevated volatility | -14.36 | -9.08 | -5.29 | -1.50 | -8.38 |
| Bear Market / Bearish / High volatility | -28.78 | -18.70 | -10.10 | -1.50 | -19.80 |
| Bear Market / Bearish / Moderate volatility | -7.05 | -4.20 | -2.85 | -1.50 | -2.54 |
| Bear Market / Mixed / Elevated volatility | -4.85 | -2.73 | -2.12 | -1.50 | -0.91 |
| Bear Market / Mixed / High volatility | -6.97 | -4.15 | -2.83 | -1.50 | -1.81 |
| Bull Market / Bullish / Elevated volatility | 10.43 | 7.46 | 2.98 | -1.50 | 10.62 |
| Bull Market / Bullish / High volatility | 16.32 | 11.39 | 4.94 | -1.50 | 14.32 |
| Bull Market / Bullish / Moderate volatility | 7.34 | 5.40 | 1.95 | -1.50 | 9.18 |
| Bull Market / Mixed / Elevated volatility | 0.15 | 0.60 | -0.45 | -1.50 | 2.39 |
| Bull Market / Mixed / High volatility | -11.59 | -7.23 | -4.37 | -1.50 | -7.21 |
| Chaos Market / Bearish / High volatility | -29.62 | -19.26 | -10.38 | -1.50 | -20.90 |
| Chaos Market / Bullish / Elevated volatility | 2.72 | 2.32 | 0.41 | -1.50 | 1.83 |
| Chaos Market / Bullish / High volatility | 8.01 | 5.85 | 2.17 | -1.50 | 6.08 |
| Chaos Market / Mixed / Elevated volatility | -3.05 | -1.53 | -1.52 | -1.50 | -1.73 |
| Chaos Market / Mixed / High volatility | -12.98 | -8.16 | -4.83 | -1.50 | -8.64 |
| Sideways Market / Bearish / Elevated volatility | -13.77 | -8.68 | -5.09 | -1.50 | -7.97 |
| Sideways Market / Bearish / Moderate volatility | -7.03 | -4.19 | -2.85 | -1.50 | -2.59 |
| Sideways Market / Bullish / Elevated volatility | 5.42 | 4.12 | 1.31 | -1.50 | 7.89 |
| Sideways Market / Bullish / Moderate volatility | 2.77 | 2.35 | 0.42 | -1.50 | 5.84 |
| Sideways Market / Mixed / Moderate volatility | -0.90 | -0.10 | -0.80 | -1.50 | 3.19 |

## Event frequency and realized returns

| Event | Days | Share | Mean bps | Positive | Negative |
|---|---:|---:|---:|---:|---:|
| ETF approval | 1991 | 1.99% | 121.7 | 68.46% | 31.14% |
| Institutional adoption | 1962 | 1.96% | 87.6 | 67.38% | 32.16% |
| Altcoin season | 2103 | 2.10% | 129.0 | 65.76% | 34.09% |
| Exchange listing | 2020 | 2.02% | 112.5 | 66.44% | 33.32% |
| Network growth | 2047 | 2.05% | 58.1 | 63.51% | 35.52% |
| Major partnership | 1989 | 1.99% | 88.4 | 66.82% | 32.78% |
| Merchant rollout | 2027 | 2.03% | 58.6 | 64.28% | 35.32% |
| Custody expansion | 1982 | 1.98% | 44.0 | 60.70% | 38.50% |
| Developer grants | 2008 | 2.01% | 48.4 | 61.90% | 37.50% |
| Settlement milestone | 2003 | 2.00% | 79.1 | 66.30% | 33.45% |
| Exchange hack | 2039 | 2.04% | -294.7 | 31.68% | 68.17% |
| Whale dump | 1989 | 1.99% | -223.7 | 33.13% | 66.42% |
| Liquidation cascade | 1909 | 1.91% | -330.6 | 31.01% | 68.83% |
| Regulatory uncertainty | 1950 | 1.95% | -117.5 | 39.23% | 60.41% |
| Profit-taking | 1963 | 1.96% | -81.9 | 40.40% | 59.14% |
| Liquidity crisis | 2039 | 2.04% | -338.9 | 30.21% | 69.74% |
| Funding squeeze | 2010 | 2.01% | -159.1 | 36.87% | 62.69% |
| Custodian outage | 2084 | 2.08% | -101.7 | 39.16% | 60.51% |
| Treasury unlock | 2023 | 2.02% | -159.2 | 36.78% | 62.68% |
| Credit downgrade | 1986 | 1.99% | -133.2 | 37.41% | 62.44% |
| Rate decision | 2173 | 2.17% | -38.6 | 47.95% | 51.82% |
| Inflation surprise | 2172 | 2.17% | -102.1 | 41.07% | 58.52% |
| Recession fears | 2151 | 2.15% | -128.7 | 37.89% | 61.74% |
| Rate cuts | 2198 | 2.20% | 61.5 | 61.37% | 38.22% |
| Global risk-on | 2151 | 2.15% | 61.8 | 63.55% | 35.98% |
| Global risk-off | 2108 | 2.11% | -113.8 | 39.23% | 60.53% |
| Jobs beat | 2198 | 2.20% | -37.0 | 46.54% | 52.96% |
| Dollar retreat | 2169 | 2.17% | 26.8 | 58.09% | 41.12% |
| Bond yield spike | 2204 | 2.20% | -104.1 | 41.15% | 58.39% |
| Policy pause | 2231 | 2.23% | 0.9 | 53.70% | 45.58% |
| Yield surge | 1760 | 1.76% | 28.5 | 57.95% | 41.76% |
| Stablecoin depeg | 1753 | 1.75% | -213.0 | 36.05% | 63.83% |
| Protocol exploit | 1780 | 1.78% | -261.8 | 33.65% | 66.18% |
| Liquidity incentives | 1730 | 1.73% | 30.3 | 59.60% | 40.06% |
| Incentive airdrop | 1777 | 1.78% | 30.8 | 58.24% | 41.19% |
| Lending stress | 1770 | 1.77% | -129.4 | 40.17% | 59.49% |
| Pool migration | 1830 | 1.83% | -14.8 | 52.19% | 47.32% |
| Collateral expansion | 1776 | 1.78% | 14.5 | 57.38% | 41.89% |
| Oracle delay | 1757 | 1.76% | -126.5 | 42.34% | 57.48% |
| Fee rebate | 1885 | 1.89% | 21.5 | 56.66% | 42.55% |
| Viral influencer post | 1463 | 1.46% | 44.2 | 60.63% | 39.17% |
| Memecoin mania | 1469 | 1.47% | -13.7 | 54.32% | 45.47% |
| Retail FOMO | 1499 | 1.50% | 69.0 | 60.51% | 38.89% |
| Social panic | 1507 | 1.51% | -149.5 | 39.95% | 59.65% |
| Hype cycle | 1467 | 1.47% | 41.9 | 58.35% | 41.51% |
| Community boycott | 1430 | 1.43% | -82.9 | 44.90% | 54.55% |
| Viral explainer | 1473 | 1.47% | 38.3 | 58.93% | 40.26% |
| Rumor reversal | 1442 | 1.44% | -98.1 | 44.31% | 55.41% |
| Creator contest | 1444 | 1.44% | 20.0 | 56.93% | 42.38% |
| Sentiment split | 1446 | 1.45% | -13.7 | 51.18% | 48.48% |
| Flash crash | 626 | 0.63% | -498.7 | 28.43% | 71.57% |
| Network outage | 566 | 0.57% | -388.0 | 28.45% | 71.20% |
| Regulatory shock | 583 | 0.58% | -471.1 | 27.62% | 72.38% |
| Unexpected recovery | 565 | 0.56% | 152.0 | 62.48% | 37.17% |
| Extreme volatility | 572 | 0.57% | -176.5 | 47.38% | 52.27% |
| Bridge failure | 558 | 0.56% | -395.9 | 30.65% | 69.18% |
| Short squeeze | 528 | 0.53% | 150.2 | 61.74% | 38.26% |
| Settlement recovery | 540 | 0.54% | 113.7 | 61.67% | 38.15% |
| Market gap | 566 | 0.57% | -298.7 | 36.75% | 62.90% |
| Liquidity rebound | 559 | 0.56% | 105.3 | 57.96% | 41.68% |

## Interpretation and decisions

Buy and hold carry price risk. Sell and exit start with zero KUB, so blind versions keep USDT idle. Farm uses available USDT and preserves KUB exposure. Trading costs are 0.30% of the traded amount, rounded down to cents. DeFi has positive and negative outcomes, with risk adjusted by regime and event.

The initial risk-aware policy sold in every high-volatility day and had a lower mean than constant farming. We revised the policy to buy selectively on bullish signals in Bull or Sideways regimes and hold existing Bull exposure when appropriate. Constant farming remains a strong benchmark, especially for win rate and variance tradeoffs. Its exploit and depeg losses remain material. Market outcomes can reverse any headline.

News-aware uses only displayed sentiment. Risk-aware uses displayed sentiment, regime, volatility and DeFi risk. Neither reads realized returns or future days. Drawdown measures the largest peak-to-trough portfolio decline in each run. The random strategy uses a separate deterministic draw.

The fixed simulation is a balance diagnostic. It does not establish real-market performance or prevent inspection of client-side seeds. Re-run with `node scripts/market-balance.mjs`.
