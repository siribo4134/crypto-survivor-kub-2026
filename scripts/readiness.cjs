// Read-only public RPC checks plus gas measurements on an isolated local chain.
const path = require("node:path");
for (const key of [
  "APPDATA",
  "LOCALAPPDATA",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_CACHE_HOME",
])
  process.env[key] = path.resolve(".tools/hardhat");
process.env.HARDHAT_DISABLE_TELEMETRY_PROMPT = "true";
const hre = require("hardhat");
const {
  BrowserProvider,
  ContractFactory,
  Interface,
  formatEther,
} = require("ethers");

async function main() {
  const provider = new BrowserProvider(hre.network.provider);
  const signer = await provider.getSigner();
  const artifact = await hre.artifacts.readArtifact("CryptoSurvivor");
  const factory = new ContractFactory(artifact.abi, artifact.bytecode, signer);
  const deployment = await factory.getDeployTransaction();
  const deployGas = await provider.estimateGas({
    ...deployment,
    from: await signer.getAddress(),
  });
  const game = await factory.deploy();
  await game.waitForDeployment();
  const data = new Interface(artifact.abi).encodeFunctionData("submitRun", [
    1,
    0,
    "0x03030303030303030303",
  ]);
  const firstGas = await provider.estimateGas({
    from: await signer.getAddress(),
    to: await game.getAddress(),
    data,
  });
  await (await game.submitRun(1, 0, "0x03030303030303030303")).wait();
  const repeatGas = BigInt(
    await provider.send("eth_estimateGas", [
      {
        from: await signer.getAddress(),
        to: await game.getAddress(),
        data,
      },
    ]),
  );
  console.log(
    JSON.stringify(
      {
        localIstanbulGas: {
          deployment: String(deployGas),
          firstSubmission: String(firstGas),
          repeatSubmission: String(repeatGas),
        },
      },
      null,
      2,
    ),
  );
  if (!process.argv.includes("--rpc")) return;
  const endpoints = [
    [96, "https://rpc.bitkubchain.io"],
    [25925, "https://rpc-testnet.bitkubchain.io"],
  ];
  for (const [chain, url] of endpoints) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify([
          { jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] },
          { jsonrpc: "2.0", id: 2, method: "eth_gasPrice", params: [] },
        ]),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw Error("HTTP " + response.status);
      const rows = await response.json();
      const id = Number(rows.find((r) => r.id === 1)?.result);
      const price = BigInt(rows.find((r) => r.id === 2)?.result);
      if (id !== chain) throw Error("Unexpected chain ID " + id);
      const cost = (gas) => formatEther(gas * price);
      console.log(
        JSON.stringify(
          {
            chain,
            gasPriceWei: String(price),
            estimatedNative: {
              deployment: cost(deployGas),
              firstSubmission: cost(firstGas),
              repeatSubmission: cost(repeatGas),
            },
            basis:
              "Local Istanbul gas multiplied by current RPC gas price. Wallet overhead and 20% buffer excluded.",
          },
          null,
          2,
        ),
      );
    } catch (error) {
      console.error(
        "RPC " +
          chain +
          " unavailable: " +
          error.message +
          ". Retry after 30 seconds.",
      );
      process.exitCode = 1;
    }
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
