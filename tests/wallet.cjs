// All RPC requests terminate inside Hardhat. The injected fixture forwards calls like a smart account.
const assert = require("node:assert/strict");
const path = require("node:path"),
  fs = require("node:fs");
for (const k of [
  "APPDATA",
  "LOCALAPPDATA",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "XDG_CACHE_HOME",
])
  process.env[k] = path.resolve(".tools/hardhat");
const hre = require("hardhat"),
  solc = require("solc");
const { BrowserProvider, ContractFactory } = require("ethers");
const { chromium } = require("playwright-core");
async function main() {
  const local = hre.network.provider,
    provider = new BrowserProvider(local),
    signer = await provider.getSigner();
  const gameArtifact = await hre.artifacts.readArtifact("CryptoSurvivor");
  const game = await new ContractFactory(
    gameArtifact.abi,
    gameArtifact.bytecode,
    signer,
  ).deploy();
  await game.waitForDeployment();
  const source =
    "pragma solidity 0.8.24; contract Fixture { address immutable owner = msg.sender; function forward(address target,bytes calldata data) external {require(msg.sender==owner);(bool ok,)=target.call(data);require(ok);} }";
  const output = JSON.parse(
    solc.compile(
      JSON.stringify({
        language: "Solidity",
        sources: { "Fixture.sol": { content: source } },
        settings: {
          evmVersion: "istanbul",
          outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
        },
      }),
    ),
  );
  const a = output.contracts["Fixture.sol"].Fixture;
  const wallet = await new ContractFactory(
    a.abi,
    a.evm.bytecode.object,
    signer,
  ).deploy();
  await wallet.waitForDeployment();
  const mode = process.env.TEST_WALLET_RDNS || "com.kubwallet";
  const isMetaMask = mode === "io.metamask" || mode === "both";
  const isConnect = mode.startsWith("walletconnect");
  const account = isMetaMask
      ? await signer.getAddress()
      : await wallet.getAddress(),
    address = await game.getAddress();
  process.env.VITE_GAME_CONTRACT = address;
  // Non-secret dummy build ID exercises bundling of the WalletConnect adapter. No relay is contacted.
  process.env.VITE_WALLETCONNECT_PROJECT_ID =
    "00000000000000000000000000000000";
  const { build, preview } = await import("vite");
  const buildConfig = {
    build: {
      outDir: ".tools/chain-web", emptyOutDir: true,
      rollupOptions: { input: [path.resolve("index.html"), path.resolve("tests/wallet-fixture.html")] },
    },
    logLevel: "error",
    plugins: isConnect
      ? [
          {
            name: "local-walletconnect-fixture",
            enforce: "pre",
            resolveId(id) {
              if (id === "@walletconnect/ethereum-provider")
                return "\0walletconnect-fixture";
            },
            load(id) {
              if (id !== "\0walletconnect-fixture") return;
              return `export const EthereumProvider = { async init(options) {
          window.wcOptions = options;
          return { session: null, async connect() { this.session = { expiry: 9999999999 }; },
            request(args) { return window.localWallet(args); }, async disconnect() {} };
        } };`;
            },
          },
        ]
      : [],
  };
  await build(buildConfig);
  const server = await preview({
    ...buildConfig,
    preview: { host: "127.0.0.1", port: 0 },
  });
  let browser;
  try {
    const executablePath = [
      process.env.CHROME_PATH,
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ].find((p) => p && fs.existsSync(p));
    browser = await chromium.launch({ executablePath, headless: true });
    const ctx = await browser.newContext({ serviceWorkers: "block" }),
      page = await ctx.newPage();
    const base = "http://127.0.0.1:" + server.httpServer.address().port;
    let attempts = 0,
      sent = 0;
    await page.exposeFunction("localWallet", async ({ method, params }) => {
      if (method === "eth_requestAccounts" || method === "eth_accounts")
        return [account];
      if (method === "eth_chainId") return "0x60";
      assert.equal(method, "eth_sendTransaction");
      const [tx] = params;
      assert.equal(tx.type, "0x0");
      assert.equal(tx.value, "0x0");
      assert.equal(tx.from, account);
      assert.equal(tx.to, address);
      assert.ok(BigInt(tx.gasPrice) > 0n);
      if (++attempts === 1) throw Error("User declined in test wallet");
      sent++;
      if (isMetaMask)
        return (
          await signer.sendTransaction({
            to: tx.to,
            data: tx.data,
            value: 0,
            gasPrice: tx.gasPrice,
            type: 0,
          })
        ).hash;
      return (
        await wallet.forward(tx.to, tx.data, { gasPrice: tx.gasPrice, type: 0 })
      ).hash;
    });
    if (mode !== "walletconnect")
      await page.addInitScript(
        (rdns) =>
          window.addEventListener("eip6963:requestProvider", () =>
            (rdns === "both"
              ? ["com.kubwallet", "io.metamask"]
              : [rdns]
            ).forEach((rdns) =>
              window.dispatchEvent(
                new CustomEvent("eip6963:announceProvider", {
                  detail: {
                    info: { rdns },
                    provider: { request: (args) => window.localWallet(args) },
                  },
                }),
              ),
            ),
          ),
        isConnect ? "io.metamask" : mode,
      );
    await ctx.route("**/*", async (route) => {
      const req = route.request();
      if (req.url().startsWith(base)) return route.continue();
      if (!req.url().startsWith("https://rpc.bitkubchain.io"))
        return route.abort();
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-headers": "*",
      };
      if (req.method() === "OPTIONS")
        return route.fulfill({ status: 204, headers });
      const body = req.postDataJSON();
      async function reply(q) {
        const result =
          q.method === "eth_chainId"
            ? "0x60"
            : await local.request({ method: q.method, params: q.params });
        return { jsonrpc: "2.0", id: q.id, result };
      }
      await route.fulfill({
        headers,
        contentType: "application/json",
        body: JSON.stringify(
          Array.isArray(body)
            ? await Promise.all(body.map(reply))
            : await reply(body),
        ),
      });
    });
    const click = (id) => page.locator('[data-id="' + id + '"]').click();
    await page.goto(base + "/tests/wallet-fixture.html");
    await click("submit");
    if (mode === "both") {
      const picker = page.getByRole("dialog", { name: "Choose a wallet" });
      await picker.waitFor();
      assert.match(
        await picker.getByRole("button").first().innerText(),
        /^KUB Wallet/,
      );
    }
    if (mode === "walletconnect-metamask")
      await page
        .getByRole("button", {
          name: "WalletConnect (KUB Wallet mobile)",
          exact: true,
        })
        .click();
    else if (mode !== "walletconnect")
      await page
        .getByRole("button", {
          name: isMetaMask ? "MetaMask (extension)" : "KUB Wallet (extension)",
          exact: true,
        })
        .click();
    if (isConnect) {
      try {
        await page.getByRole("heading", { name: "Verify this run" }).waitFor();
      } catch (e) {
        console.error(
          "WalletConnect dialog:",
          await page.locator("dialog").allTextContents(),
        );
        throw e;
      }
      const options = await page.evaluate(() => window.wcOptions);
      assert.deepEqual(options.chains, [96]);
      assert.deepEqual(options.methods, ["eth_sendTransaction"]);
      assert.equal(options.metadata.url, base);
      assert.equal(options.showQrModal, true);
    }
    await click("low-fee");
    await page.locator("#errmsg").waitFor();
    assert.match(await page.locator("#errmsg").innerText(), /fee increased/);
    await click("close");
    await click("submit");
    await click("confirm");
    await page.locator("#errmsg").waitFor();
    await click("close");
    assert.equal(sent, 0);
    await click("submit");
    await click("confirm");
    await page.getByRole("heading", { name: "Confirmed on KUB" }).waitFor();
    assert.equal(await game.bestScore(account), 110459n);
    await click("close");
    await page.reload();
    await click("submit");
    await page.getByRole("heading", { name: "Confirmed on KUB" }).waitFor();
    await click("close");
    assert.equal(sent, 1);
    await click("board");
    await page
      .getByRole("heading", { name: "Confirmed leaderboard" })
      .waitFor();
    assert.match(await page.locator("dialog").innerText(), /1,104.59/);
    await page.setViewportSize({ width: mode === "com.kubwallet" ? 360 : mode === "io.metamask" ? 1280 : 390, height: 850 });
    await page.goto(base + "/?mode=ranked");
    const neonClick = id => page.locator('[data-neon="' + id + '"]').click();
    const connectButton = page.getByRole("button", { name: "Connect Wallet", exact: true });
    assert.equal(await connectButton.isVisible(), true);
    await page.locator("#neon-scene").waitFor();
    assert.equal(await page.locator(".neon-hero").count(), 1);
    await neonClick("start");
    if (await page.locator('#modal[data-gate="tutorial"]').count()) await neonClick("lesson-skip");
    await neonClick("enter-city");
    for (let i = 0; i < 10; i++) {
      await neonClick("go3"); await neonClick("decision"); await neonClick("next-day");
      if (i < 9) await neonClick("enter-city");
    }
    const verifyButton = page.getByRole("button", { name: "Verify Score on KUB", exact: true });
    assert.equal(await verifyButton.isVisible(), true);
    const box = await verifyButton.boundingBox();
    assert.ok(box && box.width >= 150 && box.height >= 44, "Verification must be prominent");
    await page.waitForFunction(() => {
      const r = document.querySelector('[data-neon="verify"]')?.getBoundingClientRect();
      return r && r.top >= 0 && r.bottom <= innerHeight;
    });
    const connectFirst = mode === "com.kubwallet";
    if (connectFirst) await connectButton.click();
    else await verifyButton.click();
    if (mode !== "walletconnect") {
      await page.getByRole("button", {
        name: mode === "com.kubwallet" ? "KUB Wallet (extension)" :
          mode === "walletconnect-metamask" ? "WalletConnect (KUB Wallet mobile)" : "MetaMask (extension)",
        exact: true,
      }).click();
    }
    if (connectFirst) {
      await page.getByRole("heading", { name: "Wallet connected" }).waitFor();
      await neonClick("close");
      assert.equal(sent, 1, "Connecting must not send a transaction");
      await verifyButton.click();
    }
    await page.getByRole("heading", { name: "Verify this run" }).waitFor();
    assert.equal(sent, 1, "Review must not send a transaction");
    await neonClick("verify-confirm");
    await page.getByRole("heading", { name: "Confirmed on KUB" }).waitFor();
    assert.match(await page.getByRole("link", { name: /Open receipt on KUB Scan/ }).getAttribute("href"), /^https:\/\/www\.kubscan\.com\/tx\/0x[0-9a-f]{64}$/i);
    assert.equal(sent, 2);
    await neonClick("close");
    assert.match(await page.locator(".confirmed-score").innerText(), /1,104.59/);
    assert.match(await page.locator(".confirmed-score a").innerText(), /^0x[0-9a-f]{64}$/i);
    console.log(
      mode +
        " fixture: settlement, rejection, legacy fees, receipt, refresh recovery and leaderboard passed.",
    );
  } finally {
    await browser?.close();
    await new Promise((r) => server.httpServer.close(r));
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
