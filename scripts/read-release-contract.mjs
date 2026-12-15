// Read-only release check. No wallet, signer or transaction methods.
import { readFileSync } from "node:fs";
import { Interface, keccak256 } from "ethers";
const address = "0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F";
const artifact = JSON.parse(readFileSync("artifacts/contracts/CryptoSurvivor.sol/CryptoSurvivor.json", "utf8"));
const abi = new Interface(artifact.abi);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let last = 0;
async function rpc(method, params) {
  if (!["eth_chainId", "eth_getCode", "eth_call"].includes(method)) throw Error("Read-only methods only");
  await sleep(Math.max(0, 12000 - (Date.now() - last)));
  const response = await fetch("https://rpc.bitkubchain.io", {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    signal: AbortSignal.timeout(15000),
  });
  last = Date.now();
  if (!response.ok) throw Error("RPC HTTP " + response.status + "; stop and retry later.");
  const body = await response.json();
  if (body.error) throw Error("RPC rejected read: " + body.error.code);
  return body.result;
}
const chain = Number(await rpc("eth_chainId", []));
if (chain !== 96) throw Error("Unexpected chain");
const code = await rpc("eth_getCode", [address, "latest"]);
const runtimeMatches = keccak256(code) === keccak256(artifact.deployedBytecode);
const raw = await rpc("eth_call", [{ to: address, data: abi.encodeFunctionData("VERSION") }, "latest"]);
const version = Number(abi.decodeFunctionResult("VERSION", raw)[0]);
if (!runtimeMatches || version !== 1) throw Error("Contract mismatch");
console.log(JSON.stringify({ chain, address, version, runtimeMatches, readOnly: true }, null, 2));
