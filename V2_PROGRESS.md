# Neon City V2 progress

## Milestone 1 · Recovery and foundation

Completed

- Recovered the existing `feature/neon-city` working tree without resetting or deleting files.
- Preserved V1 at `5bbd6d0` and the local `v1-neon-city-baseline` tag.
- Recovered the procedural city renderer, title, movement, four destination previews, deterministic decisions, results, challenge links and share cards.
- Kept Classic Mode isolated at `?mode=classic` and retained the existing wallet code and contract.
- Recorded the unresolved wallet warning in [V2_IMPLEMENTATION.md](V2_IMPLEMENTATION.md). Investigation and transactions remain paused.

Tests

- TypeScript and Vite production build passed with Node 24.22.3.
- Local dependencies and lockfile are present. No Node process or listener on port 5173 was found during recovery.

Blockers

- Gameplay, visual review, mobile, offline, and regression tests still need V2-specific verification.

Next task

- Exercise the Arcade and Classic loops, challenge validation, card downloads and offline reload in bounded browser tests. Capture local screenshots and review them.

## Milestone 2 · Playable Neon City and local review

Completed

- Refined the four storefronts with distinct silhouettes and street-level equipment, animated rain, reflections, pedestrians, a courier and market-specific effects.
- Added desktop movement, touch destinations, confirmation and cancellation, compact mobile framing, market HUD, local dialogue, synthesized audio and reduced motion.
- Added cinematic results, portfolio history, local achievements, challenge links, score comparison, PNG cards and a prepared X post.
- Preserved Classic Mode, the deterministic engine, the contract and wallet integrations. V2 score submission remains paused.
- Captured desktop and mobile screenshots and a result card in [submission/v2-local/](submission/v2-local/). Recorded asset provenance in [NEON_ASSET_LICENSES.md](NEON_ASSET_LICENSES.md).
- Started the loopback-only review server at [http://127.0.0.1:5173/](http://127.0.0.1:5173/). It stops after two hours.

Tests

- TypeScript and Vite production build passed. Rollup reported a nonfatal dependency annotation warning.
- `test:neon` passed at 360px, 390px and 1280px. It covered keyboard and touch interaction, all four previews, cancellation, ten-day runs, mixed-decision Classic parity, challenge validation and comparison, PNG downloads and offline reload.
- Classic browser regression passed at 360px, 390px and 1280px.
- Contract regression passed all three tests. Wallet regression passed the KUB, MetaMask, WalletConnect and picker fixtures against a local in-memory chain.
- Host-side HTTP check returned 200 for the local review URL. No public-chain transaction or V2 deployment was initiated.

Blockers

- The production MetaMask warning remains unresolved and its investigation is paused.
- Loopback challenge links cannot be shared with remote friends. Public hosting requires separate approval.
- V2 on-chain submission remains paused. The existing contract cannot provide private rooms or per-scenario verified rankings.

Next task

- Review the local title, a ten-day Arcade run and a friend challenge on a phone and desktop. Use playtest feedback to prioritize any further art or control refinements before considering a separately approved release.

## Milestone 3 · Market clarity and onboarding

Completed

- Added a Breaking News introduction for every day, with existing signals, editorial context, distinct event colors, motion and optional audio. The current story stays above the city during exploration.
- Added a dedicated Game Guide from the title and navigation, covering mechanics, controls, portfolio, ranks, challenges, score verification and simulation limits.
- Added a skippable four-lesson first-time tutorial, local completion and replay from the guide.
- Added immediate allocation previews and a daily result gate showing the action, realized market move, portfolio, cash and ARC changes. A confirmed decision is saved once; continuing reveals the next day. Reloading restores a pending result.
- Preserved the engine, scenario data, Classic Mode, contract, ABI and wallet code. Updated desktop and mobile screenshots in [submission/v2-local/](submission/v2-local/).

Tests

- TypeScript and the Vite production build passed. Rollup reported a nonfatal dependency annotation warning.
- Browser checks covered ten days, all action previews, duplicate confirmation, pending-result reload, tutorial completion and replay, guide navigation, Classic parity, challenge links, PNG cards and offline reload at 360px, 390px and 1280px.
- Existing KUB, MetaMask, WalletConnect and picker wallet fixtures passed on a local in-memory chain. No live wallet transaction was requested.
- The host returned HTTP 200 for the loopback review URL.

Blockers

- The production wallet warning remains unresolved and its investigation stays paused. V2 remains local, with score submission paused.
- Local challenge links require access to the serving machine. A public release requires approval.

Next task

- Review the news, tutorial and daily result on desktop and phone. Collect playtest feedback before any separately approved release.

## Milestone 4 · Neon City KUB Edition

Completed

- Added a separate versioned procedural market with 60 event profiles, four changing regimes, six DeFi outcomes and independent seeded streams.
- Added simulated KUB/USDT allocation, half and full exits, trading fees and USDT-only farming that preserves KUB exposure.
- Made Random Market the default. Seeded Friends Challenge, local achievements, result cards, sharing, news, tutorial and guide use the new rules.
- Preserved the legacy KUB Ranked and Classic rules, contract, ABI and wallet integrations. Procedural results have no on-chain submission path.
- Applied emerald styling to the existing city and added regime lighting and billboards. Daily Challenge and additional cosmetic effects are deferred.
- Recorded 10,000 seeds and 80,000 strategy runs in [MARKET_BALANCE_REPORT.md](MARKET_BALANCE_REPORT.md). Implementation details are in [KUB_EDITION_IMPLEMENTATION.md](KUB_EDITION_IMPLEMENTATION.md).

Balance findings

- Always Farm averaged 1,036.07 USDT and finished above starting capital in 70.56% of runs. Risk-aware averaged 1,027.52 USDT with a 77.04% win rate and lower 95th-percentile drawdown.
- Conditional action comparisons show buying can lead in bullish high-volatility signals, while exiting can protect capital in bearish conditions. Farming remains a strong benchmark with depeg and exploit risk.

Verification

- The market tests cover the version-one fingerprint, all event profiles, regimes and DeFi outcomes, allocation rules and challenge validation.
- TypeScript, production build, legacy city and Classic browser regressions, the three contract tests and the local wallet fixture suite passed.
- KUB Edition browser coverage includes the ten-day loop, tutorial replay, result recovery, challenge links, card downloads, offline use and ranked scoring at 360px, 390px and 1280px. Fresh screenshots are in [submission/kub-local/](submission/kub-local/).

Blockers and next task

- No public release has been approved. Review the local game and balance report before deciding on release.
- Daily Challenge is deferred. Client-side seeds and targets are inspectable and unverified.
- The previous wallet warning investigation remains paused. No contract deployment or live transaction was initiated.
