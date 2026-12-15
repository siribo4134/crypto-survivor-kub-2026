// Local browser checks only. No wallet connections or transactions are made.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");
const capture = process.argv.includes("--capture");
const out = path.resolve("submission/v2-local");
if (capture) fs.mkdirSync(out, { recursive: true });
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
      throw Error("Set CHROME_PATH to a Chromium executable.");
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ["--disable-background-networking"],
    });
    for (const width of [1280, 390, 360]) {
      const ctx = await browser.newContext({
        viewport: { width, height: 900 },
        hasTouch: width < 500,
        acceptDownloads: true,
      });
      const page = await ctx.newPage(),
        errors = [];
      page.setDefaultTimeout(15000);
      page.on("pageerror", (e) => errors.push(e.message));
      await ctx.route("**/*", (route) =>
        route.request().url().startsWith(base)
          ? route.continue()
          : route.abort(),
      );
      const click = (id) =>
        page
          .locator('[data-neon="' + id + '"]')
          .first()
          .click();
      const shot = async (name) => {
        if (capture) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({ path: path.join(out, name + ".png"), fullPage: true });
        }
      };
      await page.goto(base);
      await page
        .getByRole("heading", { name: /CRYPTO.*SURVIVOR.*NEON CITY/ })
        .waitFor();
      await page.waitForTimeout(350);
      if (width === 1280 || width === 390) await shot("title-" + width);
      await click("start");
      assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
      assert.equal(await page.locator(".destination").count(), 4);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      if (width === 1280) {
        await page.locator("#neon-scene").focus();
        await page.keyboard.down("ArrowLeft");
        await page.waitForTimeout(530);
        await page.keyboard.up("ArrowLeft");
        await page.keyboard.down("ArrowUp");
        await page.waitForTimeout(450);
        await page.keyboard.up("ArrowUp");
        await page.getByRole("heading", { name: "Exchange" }).waitFor();
        await click("close");
        assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
      } else {
        const box = await page.locator("#neon-scene").boundingBox();
        await page.touchscreen.tap(
          box.x + box.width * 0.216,
          box.y + box.height * 0.4,
        );
        await page.getByRole("heading", { name: "Exchange" }).waitFor();
        await click("close");
        await page.touchscreen.tap(
          box.x + box.width * 0.55,
          box.y + box.height * 0.88,
        );
      }
      await click("talk");
      await page.getByRole("heading", { name: "Street conversation" }).waitFor();
      await click("close");
      assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
      if (width === 1280 || width === 390) await shot("arcade-" + width);
      // Preview and cancel each destination without consuming a day.
      for (let i = 0; i < 4; i++) {
        await click("go" + i);
        await page
          .getByRole("heading", {
            name: ["Exchange", "Safe House", "Cash Out Station", "DeFi Farm"][
              i
            ],
          })
          .waitFor();
        await click("close");
      }
      for (let i = 0; i < 10; i++) {
        await click("go3");
        await page.getByRole("heading", { name: "DeFi Farm" }).waitFor();
        await click("decision");
      }
      await page.getByRole("heading", { name: /VICTORY/ }).waitFor();
      assert.match(await page.locator(".result-value").innerText(), /1,104.59/);
      if (width === 1280 || width === 390) {
        if (capture) await page.waitForTimeout(1900);
        await shot("results-" + width);
      }
      await click("history");
      assert.equal(await page.locator("#modal li").count(), 11);
      await click("close");
      await click("card");
      assert.equal(await page.locator("#card-preview canvas").count(), 1);
      const downloadPromise = page.waitForEvent("download");
      await click("download");
      const download = await downloadPromise;
      assert.equal(download.suggestedFilename(), "neon-city-result.png");
      if (capture && width === 1280)
        await download.saveAs(path.join(out, "result-card.png"));
      await click("close");
      await click("share");
      const url = await page.locator("#challenge-url").inputValue();
      assert.equal(new URL(url).searchParams.get("target"), "110459");
      assert.equal(new URL(url).searchParams.get("scenario"), "0");
      await click("close");
      await click("verify");
      assert.match(await page.locator("#modal").innerText(), /paused/);
      await click("close");
      await page.goto(base + "?challenge=1&scenario=2&target=120000");
      await click("start");
      for (let i = 0; i < 10; i++) {
        await click("go3");
        await page.getByRole("heading", { name: "DeFi Farm" }).waitFor();
        await click("decision");
      }
      assert.match(
        await page.locator(".challenge-note").innerText(),
        /Challenge defeat/,
      );
      await click("replay");
      assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
      await page.goto(base + "?challenge=1&scenario=99&target=120000");
      assert.match(
        await page.locator(".challenge-note").innerText(),
        /Invalid/,
      );
      await page.goto(base + "?mode=classic");
      for (let i = 0; i < 10; i++) await page.locator('[data-id="a3"]').click();
      assert.equal(await page.locator(".balance").innerText(), "$1,104.59");
      if (width === 1280) {
        // Classic replay advances to Whale Season, matching the challenge below.
        const choices = [0, 1, 2, 3, 3, 3, 3, 3, 3, 3];
        await page.locator('[data-id="replay"]').click();
        for (const a of choices)
          await page.locator('[data-id="a' + a + '"]').click();
        const classicScore = await page.locator(".balance").innerText();
        await page.goto(base + "?challenge=1&scenario=1&target=120000");
        await click("start");
        for (const a of choices) {
          await click("go" + a);
          await page
            .getByRole("heading", {
              name: ["Exchange", "Safe House", "Cash Out Station", "DeFi Farm"][a],
            })
            .waitFor();
          await click("decision");
        }
        assert.equal(
          (await page.locator(".result-value").innerText()).split(" ")[0],
          classicScore,
        );
      }
      await page.evaluate(() =>
        Promise.race([
          navigator.serviceWorker.ready.then(() => true),
          new Promise((_, reject) =>
            setTimeout(() => reject(Error("Service worker timeout")), 15000),
          ),
        ]),
      );
      await ctx.setOffline(true);
      await page.goto(base + "?challenge=1&scenario=0&target=110459");
      await click("start");
      await click("go3");
      await page.getByRole("heading", { name: "DeFi Farm" }).waitFor();
      await click("decision");
      assert.match(await page.locator(".neon-hud").innerText(), /02 \/ 10/);
      assert.deepEqual(errors, []);
      await ctx.close();
      console.log(
        width +
          "px: movement, four previews, ten days, Classic parity, challenge, card and offline passed.",
      );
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
