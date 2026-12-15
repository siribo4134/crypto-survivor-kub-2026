// Independent local fixtures. No wallet relay or public-chain transactions are used.
const { spawnSync } = require("node:child_process");
for (const mode of [
  "com.kubwallet",
  "io.metamask",
  "walletconnect",
  "walletconnect-metamask",
  "both",
]) {
  console.log("Testing wallet fixture:", mode);
  const result = spawnSync(process.execPath, ["tests/wallet.cjs"], {
    stdio: "inherit",
    env: { ...process.env, TEST_WALLET_RDNS: mode },
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
