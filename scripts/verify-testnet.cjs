// Read-only verification of the Phase 3A deployment and optional score receipt.
const fs = require("node:fs");
const { Interface, keccak256, getAddress } = require("ethers");
const deployment = process.argv[2];
const scoreHash = process.argv[3];
const validHash = h => /^0x[0-9a-f]{64}$/i.test(h || "");
if (!validHash(deployment) || (scoreHash && !validHash(scoreHash)))
  throw Error("Provide the Testnet deployment hash and optionally the score hash.");
const artifact = JSON.parse(fs.readFileSync("artifacts/contracts/CryptoSurvivor.sol/CryptoSurvivor.json"));
const iface = new Interface(artifact.abi);
async function rpc(method, params) {
  const response = await fetch("https://rpc-testnet.bitkubchain.io", {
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
async function main() {
  if (Number(await rpc("eth_chainId", [])) !== 25925) throw Error("Unexpected chain.");
  const receipt = await rpc("eth_getTransactionReceipt", [deployment]);
  if (!receipt || receipt.status !== "0x1" || !receipt.contractAddress) throw Error("Successful creation receipt unavailable.");
  const address = getAddress(receipt.contractAddress);
  const code = await rpc("eth_getCode", [address, "latest"]);
  if (keccak256(code) !== keccak256(artifact.deployedBytecode)) throw Error("Runtime bytecode differs from local artifact.");
  const version = (await view(address, "VERSION"))[0];
  if (version !== 1n) throw Error("Unexpected version.");
  console.log(JSON.stringify({ chain: 25925, deployment, address, version: Number(version), runtimeMatches: true,
    explorer: "https://testnet.kubscan.com/tx/" + deployment }, null, 2));
  if (!scoreHash) return;
  const scoreReceipt = await rpc("eth_getTransactionReceipt", [scoreHash]);
  if (!scoreReceipt || scoreReceipt.status !== "0x1") throw Error("Successful score receipt unavailable.");
  const log = scoreReceipt.logs.filter(l => l.address.toLowerCase() === address.toLowerCase())
    .map(l => { try { return iface.parseLog(l); } catch { return null; } })
    .find(e => e?.name === "RunVerified");
  if (!log) throw Error("RunVerified event missing.");
  const { player, version: v, scenario, score, best, badges } = log.args;
  const decisions = "0x03030303030303030303";
  const expected = (await view(address, "replay", [v, scenario, decisions]))[0];
  const storedBest = (await view(address, "bestScore", [player]))[0];
  const storedBadges = (await view(address, "achievements", [player]))[0];
  const board = (await view(address, "leaderboard"))[0];
  if (v !== 1n || scenario !== 0n || score !== 110459n || score !== expected ||
      storedBest < score || storedBest !== best || storedBadges !== badges ||
      !(badges & 1n) || !board.some(e => e.player === player && e.score === storedBest))
    throw Error("Score, best, achievement or leaderboard mismatch.");
  console.log(JSON.stringify({ scoreHash, player, scoreCents: String(score), bestCents: String(storedBest),
    badges: Number(badges), leaderboardVerified: true,
    explorer: "https://testnet.kubscan.com/tx/" + scoreHash }, null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
