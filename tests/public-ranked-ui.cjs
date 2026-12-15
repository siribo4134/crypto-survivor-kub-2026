// Production UI smoke test. The injected wallet always declines transactions.
// RPC responses are local fixtures. No wallet relay or chain write is contacted.
const { chromium } = require("playwright-core");
const { Interface } = require("ethers");
const assert = require("node:assert/strict");
const iface = new Interface([
  "function VERSION() view returns(uint8)",
  "function replay(uint8,uint8,bytes) pure returns(uint256)",
  "function submitRun(uint8,uint8,bytes)",
]);
const origin = "https://crypto-survivor-kub-2026.vercel.app";
const contract = "0x4ac88757c07a4a3c84bb2b24205a16f358fcf18f";
const account = "0x0000000000000000000000000000000000001234";
async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true, args: ["--disable-background-networking"],
  });
  try {
    for (const width of [360, 390, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: 850 }, serviceWorkers: "block" });
      const page = await ctx.newPage();
      page.setDefaultTimeout(30000);
      await page.addInitScript(({ account }) => {
        window.__walletCalls = [];
        const provider = {
          async request({ method, params }) {
            window.__walletCalls.push({ method, params });
            if (method === "eth_requestAccounts" || method === "eth_accounts") return [account];
            if (method === "eth_chainId") return "0x60";
            if (method === "eth_sendTransaction") {
              const e = Error("Fixture declined"); e.code = 4001; throw e;
            }
            throw Error("Unexpected wallet method " + method);
          },
        };
        window.addEventListener("eip6963:requestProvider", () => window.dispatchEvent(
          new CustomEvent("eip6963:announceProvider", { detail: { info: { rdns: "com.kubwallet" }, provider } }),
        ));
      }, { account });
      await ctx.route("**/*", async route => {
        const req = route.request(), url = new URL(req.url());
        if (url.origin === origin) return route.continue();
        if (!["rpc.bitkubchain.io", "rpc.kubchain.io"].includes(url.hostname)) return route.abort();
        const headers = {
          "access-control-allow-origin": "*", "access-control-allow-headers": "*",
          "access-control-allow-methods": "POST, OPTIONS",
        };
        if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
        const body = req.postDataJSON();
        function reply(q) {
          let result;
          if (q.method === "eth_call") {
            assert.equal(q.params[0].to.toLowerCase(), contract);
            const parsed = iface.parseTransaction({ data: q.params[0].data });
            result = iface.encodeFunctionResult(parsed.name, [parsed.name === "VERSION" ? 1 : 110459]);
          } else if (q.method === "eth_estimateGas") result = "0x1dc6d";
          else if (q.method === "eth_gasPrice") result = "0x6fc23ac00";
          else throw Error("Unexpected RPC " + q.method);
          return { jsonrpc: "2.0", id: q.id, result };
        }
        return route.fulfill({ headers, contentType: "application/json",
          body: JSON.stringify(Array.isArray(body) ? body.map(reply) : reply(body)) });
      });
      try {
        await page.goto(origin + "/?mode=ranked", { waitUntil: "networkidle" });
        assert.equal(await page.getByRole("button", { name: "Connect Wallet", exact: true }).isVisible(), true);
        await page.locator(".neon-hero #neon-scene").waitFor();
        const click = id => page.locator('[data-neon="' + id + '"]').click();
        await click("start");
        if (await page.locator('#modal[data-gate="tutorial"]').count()) await click("lesson-skip");
        await click("enter-city");
        for (let i = 0; i < 10; i++) {
          await click("go3"); await click("decision"); await click("next-day");
          if (i < 9) await click("enter-city");
        }
        const verify = page.getByRole("button", { name: "Verify Score on KUB", exact: true });
        assert.equal(await verify.isVisible(), true);
        await page.waitForFunction(() => {
          const r = document.querySelector('[data-neon="verify"]').getBoundingClientRect();
          return r.top >= 0 && r.bottom <= innerHeight;
        });
        await verify.click();
        const kub = page.getByRole("button", { name: "KUB Wallet (extension)", exact: true });
        try { await kub.waitFor({ state: "visible", timeout: 5000 }); await kub.click(); }
        catch (e) { if (e.name !== "TimeoutError") throw e; }
        await page.getByRole("heading", { name: "Verify this run" }).waitFor();
        assert.equal(await page.evaluate(() => window.__walletCalls.filter(x => x.method === "eth_sendTransaction").length), 0);
        await page.getByRole("button", { name: "Continue to wallet" }).click();
        await page.locator("#errmsg").filter({ hasText: "Wallet request declined. Your practice run is saved." }).waitFor();
        const txs = await page.evaluate(() => window.__walletCalls.filter(x => x.method === "eth_sendTransaction"));
        assert.equal(txs.length, 1);
        const tx = txs[0].params[0];
        assert.equal(tx.to.toLowerCase(), contract);
        assert.equal(tx.value, "0x0"); assert.equal(tx.type, "0x0"); assert.equal(tx.chainId, "0x60");
        const parsed = iface.parseTransaction({ data: tx.data });
        assert.equal(parsed.name, "submitRun"); assert.equal(parsed.args[0], 1n);
        assert.equal(parsed.args[1], 0n); assert.equal(parsed.args[2], "0x" + "03".repeat(10));
        console.log(width + "px production UI passed with mocked wallet and RPC.");
      } catch (e) {
        console.error("Visible dialogs:", await page.locator("dialog").allTextContents());
        throw e;
      } finally { await ctx.close(); }
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
