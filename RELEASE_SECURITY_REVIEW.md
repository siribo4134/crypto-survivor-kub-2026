# KUB Edition release security review

## Scope and result

The reported MetaMask malicious-site warning remains unresolved. No attempt was
made to bypass, suppress or investigate the wallet's security mechanism. The
release pauses wallet connection and score-submission prompts in Classic and
KUB Ranked. The existing wallet adapter remains in the source for isolated
fixture testing. Neon City procedural scores have no transaction path.

Guest gameplay and read-only leaderboard access remain available. Users should
respect wallet warnings and avoid approving transactions. Reopening the wallet
flow requires independent resolution of the warning and a separate review.

## Checks

- Inspected tracked file names and scanned tracked text and release-history
  patches for common private-key headers and GitHub, npm and AWS credential
  patterns with `node scripts/release-audit.mjs`. The scan reports names and
  rule categories only. It found no matches.
- This pattern scan cannot establish that every possible secret is absent.
  Local environment files are ignored by Git and excluded from Vercel uploads.
- Production Vercel configuration lists the existing contract, WalletConnect
  project ID and gas-limit variable names. Their values were not printed or
  changed.
- The existing Solidity source, ABI and legacy scoring engine remain unchanged.
  Wallet tests use a local in-memory chain and intercepted RPC responses.
- No live wallet connection or blockchain transaction was initiated in this
  release review.

## Release limitation

The existing KUB contract supports the three legacy scenarios. Its previously
recorded deployment and source-verification evidence is in
[MAINNET_VERIFICATION.md](MAINNET_VERIFICATION.md). Random Market scores and
friend targets remain local and unverified. Client-side seeds can be inspected.
The unresolved wallet warning blocks a new hosted score-verification demo.
