// Read-only Mainnet verification. No signing or transaction submission.
const fs = require("node:fs");
const { Interface, keccak256, getAddress, formatEther } = require("ethers");
const deployment = process.argv[2], scoreHash = process.argv[3];
const valid = h => /^0x[0-9a-f]{64}$/i.test(h || "");
if (!valid(deployment) || (scoreHash && !valid(scoreHash)))
  throw Error("Provide a deployment hash and optionally a score hash.");
const artifact = JSON.parse(fs.readFileSync("artifacts/contracts/CryptoSurvivor.sol/CryptoSurvivor.json"));
const iface = new Interface(artifact.abi);
async function rpc(method, params) {
  const response = await fetch("https://rpc.bitkubchain.io", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw Error("RPC HTTP " + response.status + ". Wait before retrying.");
  const json = await response.json();
  if (json.error) throw Error(json.error.message);
  return json.result;
}
async function view(address, name, args = []) {
  const result = await rpc("eth_call", [{ to: address, data: iface.encodeFunctionData(name, args) }, "latest"]);
  return iface.decodeFunctionResult(name, result);
}
async function receipt(hash) {
  const r = await rpc("eth_getTransactionReceipt", [hash]);
  if (!r || r.status !== "0x1") throw Error("Successful receipt unavailable.");
  const tx = await rpc("eth_getTransactionByHash", [hash]);
  const cost = BigInt(r.gasUsed) * BigInt(r.effectiveGasPrice || tx.gasPrice);
  return { r, tx, cost, evidence: { hash, gasUsed: String(BigInt(r.gasUsed)),
    gasPriceWei: String(BigInt(r.effectiveGasPrice || tx.gasPrice)), costKUB: formatEther(cost),
    explorer: "https://www.kubscan.com/tx/" + hash } };
}
async function main() {
  if (Number(await rpc("eth_chainId", [])) !== 96) throw Error("Unexpected chain.");
  const d = await receipt(deployment);
  if (!d.r.contractAddress) throw Error("Creation address missing.");
  const address = getAddress(d.r.contractAddress);
  const code = await rpc("eth_getCode", [address, "latest"]);
  if (keccak256(code) !== keccak256(artifact.deployedBytecode)) throw Error("Runtime differs from local artifact.");
  if ((await view(address, "VERSION"))[0] !== 1n) throw Error("Unexpected version.");
  console.log(JSON.stringify({ chain: 96, address, version: 1, runtimeMatches: true,
    deployment: d.evidence, remainingBudgetKUB: formatEther(100000000000000000n - d.cost) }, null, 2));
  if (!scoreHash) return;
  const s = await receipt(scoreHash);
  const event = s.r.logs.filter(l => l.address.toLowerCase() === address.toLowerCase())
    .map(l => { try { return iface.parseLog(l); } catch { return null; } })
    .find(e => e?.name === "RunVerified");
  if (!event) throw Error("Game event missing.");
  const { player, version, scenario, score, best, badges } = event.args;
  const decisions = process.argv[4] || "0x03030303030303030303";
  const replayed = (await view(address, "replay", [version, scenario, decisions]))[0];
  const storedBest = (await view(address, "bestScore", [player]))[0];
  const storedBadges = (await view(address, "achievements", [player]))[0];
  const board = (await view(address, "leaderboard"))[0];
  if (version !== 1n || replayed !== score || storedBest < score || storedBest !== best || storedBadges !== badges ||
      !board.some(e => e.player === player && e.score === storedBest)) throw Error("Stored score or leaderboard mismatch.");
  console.log(JSON.stringify({ score: s.evidence, player, scenario: Number(scenario),
    scoreCents: String(score), bestCents: String(storedBest), badges: Number(badges),
    replayMatches: true, leaderboardVerified: true, totalKUB: formatEther(d.cost + s.cost) }, null, 2));
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
