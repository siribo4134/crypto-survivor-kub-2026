# Neon City implementation and verification

The current KUB Edition architecture, procedural rules and test commands are
documented in [KUB_EDITION_IMPLEMENTATION.md](KUB_EDITION_IMPLEMENTATION.md).

## Baseline and safety

V1 was checkpointed at `5bbd6d0` with the local tag `v1-neon-city-baseline`. V2 work stays on `feature/neon-city`. The existing Mainnet contract, ABI and wallet integration remain unchanged. Classic Mode remains available locally.

MetaMask displayed **Malicious site** for the production origin during the proposed score submission. The cause is unresolved. The transaction was not approved in the evidence provided. The investigation is paused at the team's request. Do not bypass or suppress the warning, switch wallets to evade it, or initiate transactions during V2 work. No V2 production deployment is authorized.

## Local architecture

- `src/app.ts` selects Neon City by default and Classic Mode with `?mode=classic`.
- `src/neon-city.ts` draws original pixel scenery, storefronts, pedestrians, rain, event effects and the courier. The phone viewport frames one storefront at a time.
- `src/neon.ts` owns the local title, movement, action confirmation, HUD, results, dialogue and accessibility settings. Only confirmed actions call the unchanged `src/engine.ts` rules.
- `src/neon-share.ts` validates scenario links and draws local result cards. URL targets and local achievements are explicitly unverified.
- Classic retains its existing wallet integration. Neon City provides a read-only leaderboard and a paused score-verification entry while the security warning remains unresolved. The contract and ABI are unchanged.
- The offline cache includes the built Classic and Neon City chunks. Asset provenance is recorded in [NEON_ASSET_LICENSES.md](NEON_ASSET_LICENSES.md).
- `src/neon-learning.ts` derives action previews and daily outcomes from the existing engine and supplies editorial context for each signal. The daily result is persisted until the player continues.
- The Game Guide and replayable tutorial are available from the title or navigation. Tutorial completion is saved locally.

## Local review

Build with `pnpm run build`, then run `pnpm run serve:neon` to open [http://127.0.0.1:5173/](http://127.0.0.1:5173/). The loopback-only review server stops after two hours. Classic is available at [http://127.0.0.1:5173/?mode=classic](http://127.0.0.1:5173/?mode=classic).

Run `pnpm run test:neon` after building. Add `--capture` to save local screenshots and a result-card PNG under `submission/v2-local/`. Existing checks are `pnpm test`, `pnpm run test:wallets`, and `pnpm run test:ui`. Wallet regression tests use local fixtures and an in-memory chain.

## Limitations

- Challenge URLs use the current origin. A loopback URL is reachable only on the machine serving it. Public sharing requires a separately approved deployment.
- Challenge targets are editable and unverified. The existing contract ranks personal bests and does not provide private rooms or per-scenario verified rankings.
- The V2 score-verification control explains the pause. No V2 transaction flow is enabled.
- The city is a compact side-view district. Ambient pedestrians are cosmetic and do not affect decisions or scores.
