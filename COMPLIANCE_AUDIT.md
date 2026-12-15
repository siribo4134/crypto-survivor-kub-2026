# Builder Hub compliance audit

15 December 2026. Reviewed the [combined official guide](https://builder-hub-three.vercel.app/llms-full.txt) and [KUB Wallet kit](https://builder-hub-three.vercel.app/kits/kub-wallet-connect.md) against the existing source.

| Requirement | Implementation and evidence | Status |
| --- | --- | --- |
| Playable game and UX | Ten decisions, news, charts, history, replay and mobile layouts in `src/`. Browser tests cover 360, 390 and 1280 px. | Local tests passed |
| KUB utility | `CryptoSurvivor.sol` replays versioned decisions, stores best scores and badges, and emits leaderboard events. Browser checks receipt and event. | Local tests passed |
| Wallet | EIP-6963 discovery prefers `com.kubwallet`, then WalletConnect v2 with explicit RPC and chain 96. Smart accounts can call directly. Account and chain changes reset connection. | Local smart-account fixture passed; physical pairing pending |
| Wallet signing | One explicit end-of-run request, zero transfer value, type 0 and live gas price. No message signing. | Local fixture passed |
| Compiler | solc 0.8.24, optimizer 200, Istanbul compiler and local hardfork, Hardhat 2. | Local tests passed |
| RPC | 12-second receipt polling, JSON-RPC batching, alternate Mainnet RPC and 30–120 second backoff on rate limits. | Implemented; public browser test pending |
| Hosting | Vite static output, Vercel configuration, versioned practice cache including HTML and icon. | Production build and offline browser tests available; public URL pending |
| Submission | Mainnet address, actual game transaction, playable URL and project links required for a complete entry. | Pending external actions |

The kit recommends a separate WalletConnect storage prefix when multiple WalletConnect clients share a page. This app uses one client and has no Privy integration. The KUB Wallet kit reports WalletConnect Mainnet support and recommends an injected wallet for Testnet.

The DeFi Master, KUBLERX and KAP20 launchpad kits cover swaps, liquidity and token creation. Durian Entropy covers verifiable randomness. Privy covers embedded wallets, and the multi-wallet kit offers a React/wagmi alternative. These features are outside this game’s current scope. USDT and Solana remain deferred. The deterministic scenario design needs no randomness service.

The official judging criteria award 350 points for KUB utility, 250 for gameplay, 250 for AI-assisted build and 150 for UX and demo. Optional USDT and Solana integrations each add up to 250. The public scenarios can be optimized in advance, so verification establishes score arithmetic and submitted decisions. The AI build log documents the actual development work.
