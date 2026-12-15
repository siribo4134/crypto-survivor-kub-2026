# Wallet restoration · release review

The application-level pause was removed for the existing wallet adapters.
KUB Wallet remains first in the wallet picker. WalletConnect and injected
MetaMask remain available where supported. Guest play needs no connection.

The previously reported malicious-site warning remains unresolved. It may
affect the origin or a provider. No native wallet security checks are disabled,
overridden or bypassed. If a wallet displays a warning, cancel and do not
approve the connection or transaction. No claim of live provider clearance is
made by the fixture tests.

The Ranked flow checks chain ID 96, contract version and replay parity before
estimating a zero-value `submitRun` call. It uses legacy type 0 and a fresh gas
price. The fee must fit both the configured limit and the remaining 0.08273638
KUB ceiling. A fee increase after review requires a new review. The wallet
handles final transaction approval. A matching successful receipt and game
event are required before displaying the KUB Scan link and confirmed score.
Saved hashes are checked before requesting another transaction.

The contract, ABI, scoring and gameplay remain unchanged. Local wallet fixtures
exercise injected and WalletConnect paths against an in-memory chain. They do
not establish physical pairing or a live Mainnet transaction.
