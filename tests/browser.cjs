const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright-core");
async function main() {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  const base = "http://127.0.0.1:" + server.httpServer.address().port;
  let browser;
  try {
    const executablePath = [
      process.env.CHROME_PATH,
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ].find((p) => p && fs.existsSync(p));
    if (!executablePath)
      throw Error("Set CHROME_PATH to an installed Chromium browser.");
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--disable-background-networking"],
    });
    for (const width of [360, 390, 1280]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 820 },
        hasTouch: width < 500,
      });
      const page = await ctx.newPage(),
        errors = [],
        outbound = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await ctx.route("**/*", (route) => {
        if (route.request().url().startsWith(base)) return route.continue();
        outbound.push(route.request().url());
        return route.abort();
      });
      await page.goto(base + "?mode=classic");
      await page.screenshot({
        path: ".tools/layout-" + width + ".png",
        fullPage: true,
      });
      const click = (id) => page.locator('[data-id="' + id + '"]').click();
      await click("rules");
      await click("close");
      await click("sound");
      assert.equal(await page.locator(".balance").innerText(), "$1,000.00");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      for (const b of await page.locator(".action").all()) {
        const box = await b.boundingBox();
        assert.ok(box.width > 44 && box.height >= 44);
      }
      await click("a0");
      await page.reload();
      assert.equal(await page.locator(".balance").innerText(), "$1,070.00");
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
        if (!navigator.serviceWorker.controller)
          await new Promise((r) =>
            navigator.serviceWorker.addEventListener("controllerchange", r, {
              once: true,
            }),
          );
      });
      await ctx.setOffline(true);
      await page.reload();
      for (let i = 1; i < 10; i++) await click("a" + (i % 4));
      assert.equal(await page.locator(".action").count(), 0);
      await click("history");
      assert.equal(await page.locator("dialog li").count(), 11);
      await click("close");
      await ctx.setOffline(false);
      await click("wallet");
      await page.getByRole("heading", { name: "Wallet security notice" }).waitFor();
      await click("close");
      await click("submit");
      await page
        .getByText("Wallet connections and score submissions are paused", {
          exact: false,
        })
        .first()
        .waitFor();
      await click("close");
      await click("replay");
      assert.equal(await page.locator(".balance").innerText(), "$1,000.00");
      assert.equal(await page.locator(".action").count(), 4);
      assert.deepEqual(errors, []);
      assert.deepEqual(outbound, []);
      console.log(
        width +
          "px: ten rounds, offline reload, persistence, history, settlement gating and replay passed.",
      );
      await ctx.close();
    }
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
