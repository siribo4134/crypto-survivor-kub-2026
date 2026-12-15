// Focused Neon City regression. Use --live-board for one read-only Mainnet call.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");
async function main() {
  const { history, total, money } = await import("../src/engine.ts");
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  const origin = "http://127.0.0.1:" + server.httpServer.address().port;
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true, args: ["--disable-background-networking"],
  });
  try {
    for (const width of [360, 390, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: 850 }, reducedMotion: "reduce", serviceWorkers: "block" });
      const page = await ctx.newPage();
      page.setDefaultTimeout(30000);
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await ctx.route("**/*", route => {
        const url = new URL(route.request().url());
        if (url.origin === origin) return route.continue();
        if (process.argv.includes("--live-board") && width === 1280 &&
            ["rpc.bitkubchain.io", "rpc.kubchain.io"].includes(url.hostname)) return route.continue();
        return route.abort();
      });
      const kub = id => page.locator('[data-kub="' + id + '"]').click();
      const neon = id => page.locator('[data-neon="' + id + '"]').click();
      await page.goto(origin);
      await page.getByRole("link", { name: /Ranked Arcade/ }).first().waitFor();
      assert.equal(await page.getByRole("button", { name: "Connect Wallet", exact: true }).isVisible(), true);
      if (width === 1280 && process.argv.includes("--live-board")) {
        await kub("board");
        await page.locator(".global-leaderboard li").first().waitFor({ timeout: 45000 });
        const row = await page.locator(".global-leaderboard li").first().innerText();
        assert.match(row, /#1/); assert.match(row, /0x[0-9a-fA-F]{40}/);
        await kub("close");
        console.log("Mainnet leaderboard rendered without a wallet:", row.replace(/\s+/g, " "));
      }
      await kub("start");
      if (await page.locator('#modal[data-gate="tutorial"]').count()) await kub("lesson-skip");
      await kub("enter");
      await kub("go3"); await kub("confirm-farm"); await kub("next");
      await page.goto(origin + "/?mode=ranked");
      await page.locator(".neon-hero #neon-scene").waitFor();
      await neon("start");
      if (await page.locator('#modal[data-gate="tutorial"]').count()) await neon("lesson-skip");
      await neon("enter-city");
      for (let i = 0; i < 10; i++) {
        await neon("go3"); await neon("decision"); await neon("next-day");
        if (i < 9) await neon("enter-city");
      }
      assert.match(await page.locator(".result-value").innerText(), /1,104.59/);
      assert.equal(await page.getByRole("button", { name: "Verify Score on KUB" }).isVisible(), true);
      await page.waitForFunction(() => {
        const r = document.querySelector('[data-neon="verify"]')?.getBoundingClientRect();
        return r && r.top >= 0 && r.bottom <= innerHeight;
      });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      if (width === 1280) {
        const choices = [0, 1, 2, 3, 0, 2, 1, 3, 2, 0];
        for (const scenario of [1, 2]) {
          await neon("replay"); await neon("enter-city");
          for (let i = 0; i < 10; i++) {
            await neon("go" + choices[i]); await neon("decision"); await neon("next-day");
            if (i < 9) await neon("enter-city");
          }
          assert.ok((await page.locator(".result-value").innerText()).includes(
            money(total(history(scenario, choices)[10])),
          ));
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
      console.log(width + "px Random Market and ten-day Neon Ranked passed.");
    }
  } finally {
    await browser.close();
    await new Promise(resolve => server.httpServer.close(resolve));
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
