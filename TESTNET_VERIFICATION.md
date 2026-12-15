# Phase 3A · KUB Testnet verification

15 December 2026. Read-only RPC checks confirmed chain ID 25925 and successful deployment and score receipts.

| Evidence | Result |
| --- | --- |
| Contract | [0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F](https://testnet.kubscan.com/address/0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F) |
| Creation | [Successful deployment](https://testnet.kubscan.com/tx/0xb4ff0d3a89c4d6fd511b706b281f02935e0ccde8e93b2d1c0d77100e2f46bf37) |
| Runtime | Bytecode matches the local Istanbul artifact, VERSION() = 1 |
| Score | [Successful score transaction](https://testnet.kubscan.com/tx/0x538c674900ff4811a28ec95fd1075b0bec92f03c1f23305368b7eebd9c01db3d) |
| Player | 0xd168D8077f38D042CF17A4d9986f6AC7eCf7BB73 |
| Calculation | Ten Farm actions in scenario 0 yield 110459 cents, or $1,104.59 |
| Storage | Best score 110459 cents, badge mask 1, matching top-five leaderboard entry |

Run `node scripts/verify-testnet.cjs <deployment-hash> <score-hash>` to repeat the read-only checks. The script expects the specific ten-Farm scenario 0 rehearsal.

The rehearsal used the dedicated Testnet wallet. Mainnet deployment, public hosting, source publication and physical KUB Wallet Mainnet pairing remain pending approval or setup.
