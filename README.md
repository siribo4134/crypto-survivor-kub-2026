# CRYPTO SURVIVOR · NEON CITY KUB EDITION

**Survive the Market. Master the Chaos. Beat Your Friends.**

Play [Neon City](https://crypto-survivor-kub-2026.vercel.app) with 1,000
simulated USDT. Random Market uses 60 event profiles, four regimes and
probabilistic KUB and DeFi outcomes. Explore the city, make ten decisions,
review daily results and share a seeded Friends Challenge. Classic Mode and
KUB Ranked retain the original three contract-compatible scenarios.

Procedural results and challenge targets are local and unverified. Simulated
balances are unrelated to wallet balances or live prices. Wallet connections
and score submissions are paused while the reported malicious-site warning
remains unresolved. Respect wallet warnings and do not approve transactions.
The existing contract and wallet adapter are preserved for review.

## Current release

Use Node 24 and pnpm 11.25.0. From the project directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm build
pnpm run test:market
pnpm run test:kub
pnpm run test:neon
pnpm run test:ui
pnpm test
pnpm run test:wallets
```

Browser tests use Chrome or Edge on Windows. Set `CHROME_PATH` to a compatible
Chromium executable elsewhere. Wallet tests use an isolated local fixture and
an in-memory chain. No public wallet connection is required.

See [KUB Edition implementation](KUB_EDITION_IMPLEMENTATION.md),
[balance report](MARKET_BALANCE_REPORT.md), [release security review](RELEASE_SECURITY_REVIEW.md),
[submission checklist](SUBMISSION_CHECKLIST.md) and [AI build log](AI_BUILD_LOG.md).
The sections below record the original V1 implementation and deployment history.

Portions © 2025 Reown, Inc. All Rights Reserved. WalletConnect and Reown license agreements and dependency notices are included in [third-party notices](public/third-party-licenses.txt). See [the license audit](LICENSE_AUDIT.md).

**Can you survive the crypto market?** Read the wire, choose a position, and take $1,000 through ten simulated market rounds. A wallet is optional. Game rules, art, charts and audio run in the browser. After one online visit to the production build, a service worker caches practice play for offline reloads.

## Play locally

Use Node 24.22.3 and pnpm 11.25.0. From the project directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. For the offline-capable production version run `pnpm build` and `pnpm preview`. The game starts immediately. How to play explains the four actions. Sound can be muted. Run history shows the marked portfolio after every decision.

| Decision | Before that round's price move |
| --- | --- |
| Buy | Move half the stable cash into ARC exposure. |
| Hold | Keep both positions. |
| Sell | Move half the ARC exposure back into stable cash. |
| Farm | Convert all ARC to stable cash at a 2% haircut, then earn 1% on cash. |

The score is remaining cash plus ARC exposure in integer cents. Integer divisions round down at each step. Rank thresholds are $1,000 for Survivor, $1,200 for Cycle rider and $1,500 for Market legend. Lower totals rank as Bag holder. Immediate replay rotates among three deterministic V1 scenarios. The browser saves the active run and personal practice best on this device.

## Verified runs

After round ten, **Verify score on KUB** previews the network fee and requests one zero-value transaction. Only the version, scenario index and ten decision bytes are supplied. The contract independently recalculates the result, updates each account's best, and emits a `RunVerified` event. The top five are unique accounts ordered by personal best. Earlier entries retain priority at equal scores. Achievement bits 0–2 mark verified scenarios and bits 3–4 mark the $1,200 and $1,500 milestones. These accumulate across runs.

Local practice results are available immediately. Confirmation requires a successful receipt, a matching game-contract event and an on-chain best-score read. A saved pending hash can be checked again after a reload. The wallet signs only the end-of-run transaction. Gameplay never accepts deposits or distributes prizes.

## Build and test

```sh
pnpm compile
pnpm test
pnpm build
pnpm run test:ui
pnpm run test:wallet
pnpm run test:wallets
```

Hardhat uses the locked solc-js 0.8.24 compiler, optimizer 200 runs, and Istanbul for both compilation and local execution. The contract has no inherited dependencies. Browser tests use an installed Chrome or Edge on Windows. Set `CHROME_PATH` to a compatible Chromium executable elsewhere. UI tests expect a default practice build with both public environment variables empty. The wallet test builds a separate configured fixture under `.tools` and routes every chain request to an in-memory Hardhat provider. Test receipts and addresses are local fixtures.

## Deployment and hosting

These steps describe the approval boundary. The checked-in game has empty public configuration and works in practice mode.

1. Prepare a team-controlled injected deployment wallet, an appropriate gas balance, and a game signer on the target network. Keep all signing inside the wallet. No private-key environment variable or seed phrase is used. Testnet is chain 25925 with tKUB. Mainnet is chain 96 with KUB.
2. After authorization for the target network, run `pnpm compile`, then `pnpm run deploy:wallet testnet` or `pnpm run deploy:wallet mainnet`. The script serves a temporary loopback review page. Open its URL in a wallet-enabled browser, switch to the stated network, review the signer and gas budget, then approve in the wallet. The script retrieves a fresh gas price, estimates gas and sets explicit type 0. Stop the page with Ctrl+C after use.
3. On the appropriate explorer, confirm a successful contract creation and nonempty runtime code. Save the deployment hash and contract address. Verify the source as Solidity 0.8.24, EVM Istanbul, optimizer on with 200 runs, no constructor arguments. Compare the code and query `VERSION()` for 1. The browser settlement flow is intentionally configured for Mainnet only. Testnet rehearsal uses an injected wallet and the verified explorer's contract interface.
4. Create a team Reown project. Allowlist the exact local and production origins. For the production build supply `VITE_WALLETCONNECT_PROJECT_ID` and the approved Mainnet `VITE_GAME_CONTRACT` (see `.env.example`). These values are public. The wallet picker lists KUB Wallet first and offers WalletConnect and MetaMask when available. Handle mobile app approval and return to the same browser tab.
5. After authorization to publish, serve the root of `dist/` over HTTPS. On Vercel select Vite, project root `.`, pnpm install with the lockfile, build command `pnpm build`, output `dist`, and a Node 24 runtime. Set both public variables before building. Redeploy when they change. The service worker requires hosting at the origin root. Allow same-origin assets, KUB RPC, Reown relay and verification resources if applying a CSP.
6. With separate approval for a real game submission, complete a round sequence on the hosted game. Confirm the wallet shows KUB Mainnet and zero transfer value, review the actual fee, and verify the explorer receipt and game event. Save this **game action hash** for submission. The deployment receipt serves a different purpose.

The frontend reads from the official RPC with 12-second receipt checks, batches eligible reads and pauses on throttling. The mobile wallet can submit through a smart account. Its game event identifies the player even if the outer transaction targets a wallet contract. [Official technical kits and event rules](https://builder-hub-three.vercel.app/llms-full.txt)

## Known limitations

- Public scenarios are learnable and their optimal paths can be computed. Verification proves the submitted decisions produce the score. Timing, human input and unseen information are outside that proof.
- Practice progress and pending-hash recovery depend on browser storage. Clearing site data removes local history. Offline use requires the production app to have cached successfully at least once. Wallet pairing and settlement require connectivity.
- Browser simulation covers contract-wallet forwarding and small viewports. A real KUB Wallet QR/deep-link round trip, actual Mainnet fees, deployed bytecode and the public host still require event-day validation.
- The top five combine all three scenarios. Their opportunities differ. Achievement stamps identify how many scenarios an account has verified.
- USDT cosmetics and Solana integration are outside this P0 build. All portfolio values are simulated.

See the [submission and stage checklist](HACKATHON_BRIEF.md#submission-and-stage-checklist) and [AI build log](AI_BUILD_LOG.md).

For Phase 2, see the [compliance audit](COMPLIANCE_AUDIT.md), [deployment runbook](MAINNET_RUNBOOK.md) and [submission checklist](SUBMISSION_CHECKLIST.md). Run `pnpm test:deploy` for the local wallet review fixture and `pnpm capture` to regenerate showcase images.
