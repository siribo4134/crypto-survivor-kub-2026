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
