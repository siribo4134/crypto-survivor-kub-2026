const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { chromium } = require("playwright-core");
const fs = require("node:fs");
async function main() {
  const executablePath = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find((p) => p && fs.existsSync(p));
  if (!executablePath) throw Error("Set CHROME_PATH.");
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    for (const [network, chain, mode] of [
      ["testnet", 25925, "deploy"],
      ["mainnet", 96, "score"],
    ]) {
      const address = "0x1111111111111111111111111111111111111111";
      const args = [
        "--require",
        "./tests/fixtures/rpc.cjs",
        "scripts/deploy.cjs",
        network,
      ];
      if (mode === "score") args.push("score", address);
      const server = spawn(process.execPath, args);
      try {
        const url = await new Promise((resolve, reject) => {
          server.stdout.once("data", (data) =>
            resolve(String(data).match(/http:\/\/127\.0\.0\.1:\d+\//)[0]),
          );
          server.once("error", reject);
          server.once("exit", (code) =>
            reject(Error("Review server exited " + code)),
          );
        });
        const page = await browser.newPage();
        let sent = 0;
        await page.exposeFunction("mockWallet", async ({ method, params }) => {
          if (method === "eth_requestAccounts") return [address];
          if (method === "eth_chainId") return "0x" + chain.toString(16);
          assert.equal(method, "eth_sendTransaction");
          assert.equal(params[0].type, "0x0");
          assert.equal(params[0].chainId, "0x" + chain.toString(16));
          assert.equal(params[0].value, "0x0");
          assert.ok(BigInt(params[0].gasPrice) > 0n);
          sent++;
          return "0x" + "a".repeat(64);
        });
        await page.addInitScript(() => {
          window.ethereum = { request: (args) => window.mockWallet(args) };
        });
        await page.goto(url);
        await page.locator("#review").click();
        await page
          .getByText("Estimated gas budget", { exact: false })
          .waitFor();
        assert.equal(sent, 0);
        await page.locator("#sign").click();
        await page.locator("#check").click();
        await page.getByText('"Success"', { exact: false }).waitFor();
        assert.equal(sent, 1);
        await page.close();
      } finally {
        server.kill();
      }
    }
    console.log(
      "Local fixture: deployment and score review, legacy fields, approval and receipt passed.",
    );
  } finally {
    await browser.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
