# AI build log · CRYPTO SURVIVOR

**15 December 2026 — OpenAI Codex.** The team supplied the game concept, stack, approval boundary, ten-round format and judging priorities. Codex reviewed the organizer's combined guide and local brief, implemented the game and contract, and ran local checks.

| Contribution | Artifact | How it was checked |
| --- | --- | --- |
| Market signals, integer portfolio rules and three scenario orders | `src/engine.ts` | Compared browser and Solidity outputs on 84 fixed and seeded paths. |
| Mobile trading terminal, original pixel skyline, animated candlesticks and synthesized sound | `src/main.ts`, `src/graphics.ts`, `src/style.css` | Automated ten-round play, reload, history, offline and replay checks at 360, 390 and 1280 px. |
| Score verification, cumulative achievements and top-five ranking | `contracts/CryptoSurvivor.sol` | Local Istanbul tests for malformed decisions, score arithmetic, repeated submissions, ties, promotion and eviction. |
| Wallet connection, legacy fee fields and confirmation | `src/wallet.ts` | Browser test with an injected smart-account fixture. Checked rejection, one successfully forwarded transaction, contract event, restored receipt and leaderboard. |
| Hosting, deploy review and demo preparation | `scripts/deploy.cjs`, `README.md`, `HACKATHON_BRIEF.md` | Production build and isolated configured build. The deployment helper requires a human-controlled signer. |

During development, farming acquired a conversion cost and exits all ARC. Holding therefore preserves exposure during an expected rise, while farming is attractive when the signal points to a crash. The same rounding and order of operations are used in the simulator and verifier.

For the pitch, show one market decision, its portfolio consequence and the verifier's replay test. Add the team's own playtest feedback and any approved explorer evidence before submission. Mainnet, hosting and physical-device checks remain open.

## Phase 2

Codex compared the existing implementation with the official Builder Hub and KUB Wallet kits. The wallet discovery window, session restoration and RPC backoff were refined. The offline cache now includes the HTML and icon in its version hash. Vercel configuration, a loopback wallet review tool, read-only RPC checks and showcase images were prepared.

Local contract, mobile browser, smart-account and deployment-review fixture tests passed. Read-only queries returned chain IDs 96 and 25925 and 30 gwei at the time of the check. The local Istanbul estimates and their limitations are recorded in the deployment runbook. Public deployment and wallet transactions remain pending approval.

## Phase 3B

Codex added direct MetaMask extension discovery and a wallet picker that keeps KUB Wallet and WalletConnect available alongside injected wallets. Independent local fixtures cover the KUB smart account, MetaMask EOA, WalletConnect adapter and selection paths. The Mainnet deployment and source verification evidence are recorded in `MAINNET_VERIFICATION.md`.

## Neon City V2 · local development

Codex began a separate local branch using the existing deterministic engine and Classic Mode. The city uses original procedural pixel art, animated rain, pedestrians, neon storefronts and a courier sprite. The V2 result and challenge flows label local scores as unverified. The unresolved wallet warning is documented in `V2_IMPLEMENTATION.md` and its investigation remains paused. No V2 deployment or contract change is authorized.

Codex refined the four storefront silhouettes, added a mobile camera framing mode, event-specific city effects, original synthesized ambient notes, local dialogue and profit/loss feedback. Browser fixtures exercise movement, action cancellation and confirmation, challenge links, PNG cards, Classic score parity and offline reload. The existing contract and wallet fixture suites remain separate from live transactions. The original asset sources and licensing position are recorded in `NEON_ASSET_LICENSES.md`.

## Neon City V2 · Market clarity and onboarding

Codex implemented daily Breaking News, a dedicated Game Guide, a locally saved and replayable tutorial, immediate allocation previews and a daily result gate. The new explanations derive allocations and outcomes from the existing integer engine. Editorial context is separate from the scenario returns. Event colors, visual cues and optional audio respect the existing motion and mute settings.

The production build and TypeScript checks passed. Local browser tests at 360px, 390px and 1280px covered the ten-day loop, duplicate confirmation and reload recovery, tutorial and guide navigation, Classic score parity, challenges, card downloads and offline play. The existing wallet fixture suite passed against a local in-memory chain. Screenshots are in `submission/v2-local/`. No contract changes, public deployments or live wallet transactions were made.

## Neon City · KUB Edition

Codex added a separate version-one procedural market with 60 event profiles, four regimes and six DeFi outcomes. The implementation uses four-word seeded streams, integer allocations and independent daily market and DeFi draws. The original engine, contract and ABI remain unchanged.

Codex updated the city interface, guide, tutorial, daily reports, local achievements and seeded challenges. Result cards use the KUB-inspired palette and identify local scores as unverified. The 10,000-seed balance report compares eight strategies and records event frequencies, drawdowns and conditional action results.

Local tests covered the new market, browser flows, legacy modes, contract and wallet fixtures. No deployment, live wallet transaction, real transfer or paid service was initiated. Daily Challenge remains deferred for this milestone.

## Final release · 15 December 2026

Codex froze the approved Neon City gameplay and design, ran the release checks and
published the source to GitHub main. The release pauses new wallet requests while
the reported security warning remains unresolved. The adapter is preserved for
isolated fixture tests. No security warning was bypassed and no blockchain
transaction was initiated.

Vercel production deployment `dpl_9RuTWyUbV3wdAvM4ApNFLVURNEk1` is Ready at
https://crypto-survivor-kub-2026.vercel.app from source commit `879702e`.
Production browser smoke tests completed ten-day desktop and mobile runs, guide
and tutorial navigation, share card download, production-origin challenge links,
Classic and Ranked play, the security notice and offline reload. The existing
cache was replaced by the new version. Screenshots are in `submission/production/`.

TypeScript and production builds, contract tests, wallet fixtures, browser tests
and market tests passed. The 10,000-seed balance report covers 80,000 strategy
runs and 100,000 market days. A read-only Mainnet check returned chain ID 96,
contract version 1 and runtime bytecode matching the Istanbul artifact. No
contract was changed or redeployed. The existing deployment receipt is recorded
in `MAINNET_VERIFICATION.md`. New hosted score verification remains paused.
