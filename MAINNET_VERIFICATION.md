# Phase 3B · Mainnet verification

## Public launch

- Game URL: https://crypto-survivor-kub-2026.vercel.app
- Source repository: https://github.com/siribo4134/crypto-survivor-kub-2026
- Production practice mode passed desktop and mobile viewport smoke tests.
- Production deployment includes the Reown Project ID, Mainnet contract and remaining gas budget. Reown allowed-origin and physical-wallet checks are pending.

## Mainnet evidence

- Chain ID: 96
- Contract address: [0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F](https://www.kubscan.com/address/0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F)
- [Deployment transaction](https://www.kubscan.com/tx/0xfa5c2a78c6ef7ff9c29f57420cec2fae16fdcb11d623df387d6bf3abdea76335) used 575,454 gas at 30 gwei, costing 0.01726362 KUB.
- Hosted-game score hash and actual gas cost: pending
- Runtime bytecode matches the local Istanbul artifact. VERSION() returns 1.
- Source verification succeeded on KUB Scan using the exact Hardhat compiler input.
- Personal best, achievement and leaderboard: pending
- Physical KUB Wallet and injected wallet compatibility: pending

The authorized combined gas budget is 0.1 KUB. The remaining budget is 0.08273638 KUB. Record each receipt's gas used and effective gas price and calculate the total before confirming the score transaction. Review the wallet's final fee estimate for smart-account overhead.

Run `node scripts/verify-mainnet.cjs <deployment-hash> [score-hash] [decision-bytes]` for read-only verification. The default decisions are ten Farm actions.
