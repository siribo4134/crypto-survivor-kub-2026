// Read-only production UI smoke test with injected discovery fixtures. Never signs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");

async function main() {
  const url = process.argv[2];
  if (!url || !/^https:\/\//.test(url)) throw Error("Provide the public HTTPS game URL.");
  const executablePath = [process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ].find(p => p && fs.existsSync(p));
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.addEventListener("eip6963:requestProvider", () => {
        for (const rdns of ["com.kubwallet", "io.metamask"]) {
          window.dispatchEvent(new CustomEvent("eip6963:announceProvider", {
            detail: { info: { rdns }, provider: { request() { throw Error("No wallet calls permitted in this smoke test."); } } },
          }));
        }
      });
    });
    await page.goto(url);
    const click = id => page.locator('[data-id="' + id + '"]').click();
    for (let i = 0; i < 10; i++) await click("a3");
    await click("submit");
    const picker = page.getByRole("dialog", { name: "Choose a wallet" });
    await picker.waitFor();
    assert.deepEqual(await picker.getByRole("button").allTextContents(), [
      "KUB Wallet (extension)", "WalletConnect (KUB Wallet mobile)", "MetaMask (extension)",
    ]);
    await page.keyboard.press("Escape");
    console.log("Public wallet picker passed with discovery fixtures; no wallet or chain transaction contacted.");
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
