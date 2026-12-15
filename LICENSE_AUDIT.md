# Source and license audit

The game code, original pixel art and synthesized audio are project-created. The Solidity contract carries an MIT SPDX identifier. The repository has no blanket project license. Publishing source does not grant a blanket reuse license.

The lockfile pins dependency versions. Production notices are collected in [public/third-party-licenses.txt](public/third-party-licenses.txt), including the license texts supplied by the installed packages. Regenerate with `pnpm licenses list --prod --json | node scripts/collect-licenses.cjs` after dependency changes. Development dependencies also include MIT, Apache-2.0, BSD, ISC, MPL and other permissive licenses.

WalletConnect and Reown packages use their respective Community License Agreements. Their distribution terms require the Reown copyright notice and license copies. The notice and copies are included with the application. The integration uses the Reown gateway and WalletConnect protocol. The agreements describe commercial thresholds of 2,500,000 monthly RPC calls and 500 monthly active users. Review the complete terms and applicable thresholds if usage grows.

The initial secret scan checked the tracked tree and current workspace for private-key headers, common GitHub and Vercel token patterns, AWS access keys and credential variable assignments. Public Testnet transaction hashes and addresses appear in the verification report. Local environment files, build caches, credentials and wallet data are excluded from Git and Vercel uploads.
