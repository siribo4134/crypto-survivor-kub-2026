# Neon City · KUB Edition

## Local play

Build with `pnpm run build`, then run `pnpm run serve:neon` and open
[http://127.0.0.1:5173/](http://127.0.0.1:5173/). The loopback server stops after two hours.
Random Market is the default. The title links to KUB Ranked and Classic Mode.
The existing V2 fixed-scenario challenge links still open the legacy city.

## Market version 1

The new engine in `src/kub-market.ts` is separate from `src/engine.ts`. It has 60
event profiles across Adoption, Risk, Macro, DeFi, Social and Black Swan categories.
Each profile carries a directional tilt, volatility, downside skew and protocol risk.
Four regimes influence selection, transitions, return odds and DeFi conditions.
Events are sampled without replacement within a run. Headlines can reverse.

New runs use 128 bits from browser cryptographic randomness. A versioned domain
hash and four-word sfc32 integer PRNG derive separate streams for regime, event,
market direction, magnitude and DeFi draws. Ten days are generated independently
of decisions. The seed, version, decisions and pending-result flag are stored
locally. Refreshing or cancelling a preview cannot reroll the path. A pending
result is restored before the next day can begin.

Local achievements track completed runs, score milestones, exposure to all four
regimes and a challenge victory. They remain on the current device.

The client contains the seed and generation code. Technically skilled players can
inspect or predict outcomes. Shared targets and local results are unverified.
The game provides no trusted global or private competition service.

## Financial rules

Amounts are simulated integer cents of USDT. KUB exposure is its marked value.
Buy spends half of available USDT and deducts a 0.30% trading fee from the spend.
Hodl makes no trade. Sell converts half of KUB and Exit converts all KUB, each
with a 0.30% fee on the amount sold. Values round down to cents.

Farm uses available USDT for one day. It preserves KUB exposure and applies the
separate DeFi outcome only to participating USDT. Outcomes include normal yield,
boost, incentive airdrop, low yield, depeg and exploit. Regime and event risk
adjust their weights. Farm is unavailable with zero USDT. These rates are game
parameters and have no connection to actual assets, wallet balances or live prices.

## Modes and verification

Random Market and seeded Friends Challenge use the new rules. Challenge links
contain the version, seed and target, and use the current site origin. KUB Ranked
and Classic use the original three scenarios, four actions and integer scoring.
Their legacy Farm exits all KUB at a 2% conversion cost and earns 1% on USDT.
Only the original rules can be submitted to the existing contract through the
existing wallet integration. Procedural results have no submission path.
The contract and ABI remain unchanged. Wallet warnings must be respected and
the previous security investigation remains paused.

## Checks

- `pnpm run test:market` exercises seeds, all actions, arithmetic and link validation.
- `pnpm run balance` runs 10,000 seeds across eight strategies and writes
  [MARKET_BALANCE_REPORT.md](MARKET_BALANCE_REPORT.md).
- `pnpm run build` runs TypeScript and the production build.
- `pnpm run test:kub --capture` exercises the new browser flow and captures
  desktop and mobile screenshots under `submission/kub-local/`.
- `pnpm run test:neon`, `pnpm run test:ui`, `pnpm test` and
  `pnpm run test:wallets` cover legacy city, terminal, contract and local wallet fixtures.

Daily Challenge and additional cosmetic effects are deferred. No public release,
contract deployment, real token transfer or wallet transaction was initiated.
