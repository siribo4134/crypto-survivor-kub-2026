// Submit the exact Hardhat compiler input to the documented KUB Scan API.
const fs = require("node:fs");
const path = require("node:path");
const address = "0x4aC88757c07a4a3c84Bb2b24205a16f358Fcf18F";
const api = "https://www.kubscan.com/api";
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function main() {
  if (!process.argv.includes("--submit")) throw Error("Pass --submit to publish the compiler input to KUB Scan.");
  const dir = "artifacts/contracts/CryptoSurvivor.sol";
  const debug = JSON.parse(fs.readFileSync(path.join(dir, "CryptoSurvivor.dbg.json")));
  const build = JSON.parse(fs.readFileSync(path.resolve(dir, debug.buildInfo)));
  if (build.solcVersion !== "0.8.24" || build.input.settings.evmVersion !== "istanbul" ||
      Object.keys(build.input.sources).some(s => s !== "contracts/CryptoSurvivor.sol"))
    throw Error("Unexpected compiler input.");
  const form = new URLSearchParams({
    module: "contract", action: "verifysourcecode", contractaddress: address,
    sourceCode: JSON.stringify(build.input), codeformat: "solidity-standard-json-input",
    contractname: "contracts/CryptoSurvivor.sol:CryptoSurvivor",
    compilerversion: "v" + build.solcLongVersion, optimizationUsed: "1", runs: "200",
  });
  const response = await fetch(api, { method: "POST", body: form, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw Error("Verification HTTP " + response.status);
  const result = await response.json();
  if (result.status !== "1") throw Error(String(result.message) + ": " + String(result.result));
  console.log("Verification request accepted.");
  for (let i = 0; i < 6; i++) {
    await pause(8000);
    const query = new URLSearchParams({ module: "contract", action: "checkverifystatus", guid: result.result });
    const status = await (await fetch(api + "?" + query, { signal: AbortSignal.timeout(15000) })).json();
    if (status.status === "1") { console.log("Source verified on KUB Scan."); return; }
    if (!/pending|queue/i.test(String(status.result))) throw Error(String(status.result));
  }
  console.log("Verification is still pending. Check the contract page on KUB Scan.");
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
