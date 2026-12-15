# AI Arcade on KUB Chain · 15 December 2026

**Submit by 17:40 Bangkok time.** One entry per team of one to three. Build a playable game at the event using AI and run it on KUB Mainnet. Any genre qualifies. AI can contribute to development, art, audio or testing. The game can run entirely without an AI service. The final 30 pitch from 18:00, with awards at 20:30. [Official event brief, submission form text and complete agent kits](https://builder-hub-three.vercel.app/llms-full.txt)

| Judging area | Points | Evidence to prepare |
| --- | ---: | --- |
| KUB on-chain design and utility | 350 | Show a player action, its confirmed state change and how that state affects play. |
| Gameplay and fun | 250 | Let a judge learn, finish and replay a round on a phone. |
| AI-assisted build and technical execution | 250 | Save a concrete AI contribution, the team's refinement and a working result. |
| User experience and live demo | 150 | Open the URL directly into play. Rehearse the wallet round trip. |
| Partner bonuses | 250 each | Demonstrate Solana cross-chain integration or USDT in-game utility. Bonuses count once the four base criteria are in place. Maximum 1,500. |

## Stack and workspace

The workspace started empty, including hidden entries. PowerShell can run Node 24.22.3, pnpm 11.25.0, Git 2.53.0 and ripgrep. npm, standalone solc, Forge, Docker and the Vercel CLI were absent from command lookup. Package installation, compiler downloads, wallet pairing and hosting access still need verification.

**Recommended default pending the concept:** Vite, TypeScript, Canvas 2D for gameplay and HTML for touch controls, results and wallet actions. Build static assets with pnpm. Use one ethers v6 public reader and lazy-load the WalletConnect v2 provider on Connect. This keeps the first round independent of wallet sessions and RPC latency. Add a game engine only if the concept needs its physics or scene tools.

Use a separate CommonJS contract package with the kit-tested Hardhat 2.30.0, toolbox 5.0.0 and Solidity 0.8.24. Pin OpenZeppelin Contracts 5.0.2 if imported. Lock dependencies and check install, peer dependencies, compile and a local contract call early. Compatibility of the complete toolchain with this host's Node/pnpm combination is untested. [Contract tooling kit](https://builder-hub-three.vercel.app/kits/defi-kap20-launchpad.md)

## Wallet, contract and hosting prerequisites

- **Wallet.** Have a signed-in KUB Wallet on a real phone and a testnet-capable injected wallet such as MetaMask. Create a team Reown project, set its public ID as `VITE_WALLETCONNECT_PROJECT_ID`, and allowlist the exact local and deployed origins. Set the chain and RPC mapping explicitly. Discover injected providers with EIP-6963 (`com.kubwallet` when available). Offer WalletConnect QR on desktop and same-device linking on mobile. A restrictive CSP must allow the RPC, wallet relay, verification frame and modal assets. [Reown dashboard](https://cloud.reown.com) · [Wallet kit](https://builder-hub-three.vercel.app/kits/kub-wallet-connect.md)
- **Connection lifecycle.** Check the wallet's actual chain before each write. Offer switch/add network from a user click. Handle rejection, disconnect, account changes and return from the wallet app. Restore pending state and allow time for reconnection before issuing a fresh pairing. KUB Wallet over WalletConnect supports Mainnet only for KUB. Its smart accounts use ERC-1271 signatures. Use ordinary transaction requests, accept contract callers and identify the player by the connected account. [Multi-wallet kit](https://builder-hub-three.vercel.app/kits/tougue-wallet-kit.md)
- **Deployment.** Prepare compiled artifacts, ABI, constructor arguments, a team-controlled wallet signer, RPC access and native gas funds for both deployment and the demo player. Keep signing inside the owner's wallet. Estimate gas and show chain, action, value and estimated fee before approval. Explicit team approval is required before any deployment, transaction, spend or token creation, including testnet transactions. Record the deployment receipt and chain-specific address, confirm deployed code, and verify source on the matching explorer using the original compiler settings and arguments. [Deployment guide](https://docs.kubchain.com/quickstart/deploy-smart-contracts-on-kub)
- **Hosting.** Suggested default is Vercel with a team-owned account, an authorized Git repo, its lockfile and a stable HTTPS production URL. Configure the frontend root, compatible Node/pnpm versions, build command `pnpm run build`, output `dist`, and public Reown ID, chain ID, RPC and game contract address. Match Reown metadata and allowed origins to this URL. Check anonymous access, assets, reloads, pairing and mobile return on the production build. Cloudflare Pages and EdgeOne Pages are organizer-listed alternatives. [Hosting options](https://builder-hub-three.vercel.app/llms-full.txt)

## KUB compatibility

| Setting | Mainnet submission | Testnet rehearsal |
| --- | --- | --- |
| Chain / gas currency | 96 (`0x60`), KUB | 25925 (`0x6545`), tKUB from the [faucet](https://faucet.kubchain.com) |
| RPC | `https://rpc.bitkubchain.io` · fallback `https://rpc.kubchain.io` | `https://rpc-testnet.bitkubchain.io` |
| Explorer | [KUB Scan](https://www.kubscan.com) | [Testnet KUB Scan](https://testnet.kubscan.com) |

- **Compiler.** Set `evmVersion: "istanbul"` explicitly, optimizer enabled with 200 runs, and local Hardhat network `hardfork: "istanbul"`. Check executable bytecode for unsupported opcodes including PUSH0, MCOPY, TSTORE and BASEFEE. Keep runtime code within 24,576 bytes. Testnet accepts newer opcodes, so retain the local compatibility check even after a successful testnet deployment.
- **Fees.** For every Mainnet deployment and write, explicitly send legacy type 0, estimate gas and fetch `gasPrice` from `eth_gasPrice` at send time. Omit EIP-1559 fields and access lists. Testnet supports EIP-1559 and requires a legacy gas price covering its current base fee. The kit observed 30 gwei. Fetch it live.
- **Shared venue RPC.** Configure a 12-second polling interval, including receipt waits. Batch calls, cache stable reads and suspend background polling when hidden. On 403/1006 or 429, pause and back off. Use the fallback for Mainnet reads and look up pending hashes before retrying a write. Keep one transaction in flight. Unlock confirmed state only after a successful receipt and readback. [RPC and compiler kit](https://builder-hub-three.vercel.app/kits/privy-kub.md)

## Implementation order after concept selection

1. Agree on the core round and one contract rule that affects a player decision. For example, a player could commit a persistent upgrade choice that changes the next round. Define what the contract can validate before choosing the mechanic. Client-reported scores alone cannot prove skill.
2. Build one complete touch-and-keyboard round with immediate replay. Publish a playable HTTPS preview early once hosting is authorized. Make the game usable during wallet rejection, slow confirmation or venue network loss.
3. Exercise the chosen rule locally, including duplicate actions and reload. With approval, rehearse on testnet with an injected wallet. With Mainnet approval, deploy the same artifacts and test one normal in-game action from the hosted game using KUB Wallet. Save its hash, decode the game event and reload to demonstrate the resulting state. A smart wallet may route the outer transaction through wallet infrastructure, so check the internal call or event against the game address.
4. Freeze the core once the hosted round, Mainnet evidence and demo recording are ready. Add a bonus only if time covers implementation, proof and another mobile rehearsal.

**Optional kits.** For USDT, the kit identifies Mainnet USDT as `0x21CdC3706B8C7B1836Df0E533Dd884069521350B`. Verify code and read decimals at runtime (kit reports 6; kUSDT is a different asset). Check balance and allowance, reset a stale insufficient nonzero allowance to zero if needed, approve the exact amount, then collect via SafeERC20 and unlock after confirmation. Save the KUB payment hash. A direct purchase keeps swaps, liquidity and launchpads off the critical path. For Solana, agree on a verifiable Solana action or state that changes the KUB game, prepare the appropriate wallet/RPC and any required SOL, and capture proof of the connection in play. The guide gives no specific Solana cluster requirement. [DeFi Master](https://builder-hub-three.vercel.app/kits/defi-master.md) · [KUBLERX kit](https://builder-hub-three.vercel.app/kits/kublerx-swap.md) · [Solana quick start](https://solana.com/docs/intro/quick-start)

Privy adds an app ID and login integration if embedded wallets become essential. Its SIWE login rejects KUB Wallet signatures. Durian Entropy adds fee funding and asynchronous settlement if verifiable randomness is central. It has no testnet deployment and requires a local mock. Use network-specific addresses for all partner contracts. [Privy kit](https://builder-hub-three.vercel.app/kits/privy-kub.md) · [Durian Entropy kit](https://builder-hub-three.vercel.app/kits/durian-entropy.md)

## Submission and stage checklist

The form describes its fields as optional and stars the evidence judges look for. Aim to submit early and use the edit window until **17:40 Bangkok**. Any teammate can edit the single entry. [Official submission and pitch instructions](https://builder-hub-three.vercel.app/llms-full.txt)

- [ ] Sign in with the correct team. Prepare name, one-line pitch, genre, how to play, what makes it fun, a 16:9 cover and one to three screenshots.
- [ ] Supply the mobile-playable HTTPS URL, accessible source (public repo preferred), and link-viewable demo video (under three minutes preferred). Register and submit the project in the [KUB Developer Center](https://developers.kubchain.com/) and copy its project link. Check all four links signed out. Pitch deck is optional.
- [ ] Supply the chain-96 game contract address and a successful **game action** hash. Explain what changed on-chain, why players care and where to see it in the game. Keep the deployment hash separately.
- [ ] List AI tools actually used, what each helped build and one concrete example to show. Include the Solana feature and proof or USDT use and KUB payment hash for each claimed bonus.
- [ ] Confirm the game was built at AI Arcade 2026, runs on KUB Mainnet, and the team agrees to public display of its team name, game name and game link. Submit and check the saved entry before close.
- [ ] Rehearse with a timer. Pitch in order: hook, one live round, Mainnet transaction on KUB Scan, AI contribution, earned bonuses, next step. Pre-open the game and explorer, connect a funded demo wallet, and have a phone hotspot and recorded round ready.
