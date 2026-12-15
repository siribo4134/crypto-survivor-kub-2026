# Deployment and verification

## Configuration

Create a project at [Reown Cloud](https://cloud.reown.com). Add the exact localhost and production HTTPS origins to its allowed domains. Put the public Project ID in the ignored `.env.local` at the repository root.

```dotenv
VITE_WALLETCONNECT_PROJECT_ID=your-reown-project-id
VITE_GAME_CONTRACT=your-approved-mainnet-contract-address
```

For Vercel set these same names in Project Settings → Environment Variables for Production. Set the contract address after deployment and rebuild. Both values are public browser configuration. Never put wallet credentials in environment variables or source.

Use Vercel’s Vite preset, root `.`, Node 24, build `pnpm build` and output `dist`. Set `ENABLE_EXPERIMENTAL_COREPACK=1` in Vercel to use the pinned pnpm version. The checked-in `vercel.json` supplies build and cache settings. Link an approved repository or use an authorized CLI deployment. Test the production origin on a phone, including returning from KUB Wallet. [Vercel package manager documentation](https://vercel.com/docs/package-managers)

## Read-only checks

Run `pnpm compile`, `pnpm test` and `node scripts/readiness.cjs --rpc`. The last command reads chain IDs and gas prices and measures local Istanbul gas. It never sends a public transaction. Multiply gas by the current price and allow for the wallet and safety buffer. Actual estimates depend on state and wallet execution.

The initial local measurement used 575,454 gas for creation, 121,853 for a first score and 37,739 for an identical repeat. At the observed 30 gwei, these correspond to 0.01726362, 0.00365559 and 0.00113217 KUB respectively. These are local estimates without the 20% review buffer or smart-account overhead. Fetch fresh prices before approval.

## Testnet rehearsal

After explicit approval for the Testnet transaction, prepare a developer-controlled injected wallet with tKUB from the [faucet](https://faucet.kubchain.com). Select chain 25925. Compile and run `pnpm run deploy:wallet testnet`. Open the loopback URL in the wallet-enabled browser. Review the signer and gas budget. Approve creation in the wallet. Use Check receipt to obtain the hash and contract address. Check runtime code and verify the source on [Testnet KUB Scan](https://testnet.kubscan.com).

After separate approval for the game transaction, run `pnpm run deploy:wallet testnet score <testnet-contract-address>`. Review and approve the score. Check the successful receipt and RunVerified event. This uses the same V1 calldata as the game. KUB Wallet over WalletConnect is reserved for Mainnet.

## Mainnet

After explicit approval for Mainnet creation, select chain 96 in the developer wallet and run `pnpm run deploy:wallet mainnet`. Review the gas budget before wallet approval. Save the successful receipt, creation hash and contract address. Confirm nonempty code and VERSION() = 1 on [KUB Scan](https://www.kubscan.com). Verify Solidity 0.8.24, Istanbul, optimizer enabled with 200 runs and no constructor arguments.

Set the approved contract address in Vercel and rebuild. Confirm the deployed frontend reads the expected version. With separate approval for a real score transaction, connect KUB Wallet, complete ten rounds, review the fee and approve Verify score on KUB. Check the confirmed event, best score and KUB Scan link. Copy the game transaction hash into the submission. The creation hash serves a separate purpose.

The review server binds to loopback and performs read-only RPC calls. Wallet approval sends the transaction. Close the server with Ctrl+C after use. Never share private keys or seed phrases.
