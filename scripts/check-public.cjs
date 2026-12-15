const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");
const url = process.argv[2];
if (!url || new URL(url).protocol !== "https:") throw Error("Provide the public HTTPS URL.");
async function main() {
  const executablePath = [process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(p => p && fs.existsSync(p));
  if (!executablePath) throw Error("Set CHROME_PATH.");
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    for (const width of [390, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 850 }, hasTouch: width < 500 });
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      const response = await page.goto(url, { waitUntil: "networkidle" });
      assert.equal(response.status(), 200);
      await page.getByRole("heading", { name: "CRYPTO SURVIVOR" }).waitFor();
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      for (let i = 0; i < 10; i++) await page.locator('[data-id="a3"]').click();
      await page.getByText("$1,104.59", { exact: true }).first().waitFor();
      assert.deepEqual(errors, []);
      console.log(width + "px public practice run passed.");
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e.message); process.exitCode = 1; });
