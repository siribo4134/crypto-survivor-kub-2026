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
          await page.screenshot({
            path: path.join(out, name + ".png"),
            fullPage: true,
          });
        }
      };
      const gate = (name) => page.locator('#modal[data-gate="' + name + '"]');
      const enterNews = async () => {
        await gate("news").waitFor();
        assert.match(await gate("news").innerText(), /Market context/i);
        await click("enter-city");
      };
      const finishDecision = async (last = false) => {
        await click("decision");
        await gate("result").waitFor();
        assert.match(await gate("result").innerText(), /Portfolio/);
        await click("next-day");
        if (!last) await enterNews();
      };
      await page.goto(base + "?mode=legacy");
      await page
        .getByRole("heading", { name: /CRYPTO.*SURVIVOR.*NEON CITY/ })
        .waitFor();
      await page.waitForTimeout(350);
      if (width === 1280 || width === 390) await shot("title-" + width);
      await click("guide");
      await page.getByRole("heading", { name: "Game Guide" }).waitFor();
      assert.equal(await page.locator(".guide-districts article").count(), 4);
      if (width === 1280 || width === 390) await shot("guide-" + width);
      await click("guide-back");
      if (width === 1280) await click("motion");
      await click("start");
      await gate("tutorial").waitFor();
      if (width === 1280)
        assert.equal(
          await gate("tutorial").evaluate((el) =>
            el.classList.contains("reduce"),
          ),
          true,
        );
      if (width === 1280 || width === 390) await shot("tutorial-" + width);
      for (let i = 0; i < 4; i++) await click("lesson-next");
      await gate("news").waitFor();
      assert.doesNotMatch(await gate("news").innerText(), /\+14\.00%/);
      if (width === 1280 || width === 390) await shot("breaking-news-" + width);
      await enterNews();
      if (width === 1280) await click("motion");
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
      await page
        .getByRole("heading", { name: "Street conversation" })
        .waitFor();
      await click("close");
      await click("guide");
      await click("tutorial-replay");
      await gate("tutorial").waitFor();
      await click("lesson-skip");
      await page.getByRole("heading", { name: "Game Guide" }).waitFor();
      await click("guide-back");
      assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
      assert.ok(
        (await page.locator(".round-news").boundingBox()).y <
          (await page.locator("#neon-scene").boundingBox()).y,
      );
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
        if (i === 0 && width === 1280) {
          // Repeated confirmation and a reload must retain exactly one decision.
          await page.locator('[data-neon="decision"]').evaluate((b) => {
            b.click();
            b.click();
          });
          await gate("result").waitFor();
          assert.match(await gate("result").innerText(), /\+\$10\.00/);
          assert.match(await page.locator(".neon-hud").innerText(), /01 \/ 10/);
          assert.match(await page.locator(".round-news").innerText(), /ETF fever/);
          assert.match(
            await gate("result").innerText(),
            /\$1,000\.00 → \$1,010\.00/,
          );
          assert.equal(
            await page.evaluate(
              () =>
                JSON.parse(localStorage.getItem("cs2.run")).decisions.length,
            ),
            1,
          );
          if (capture) await shot("daily-result-" + width);
          await page.reload();
          await click("resume");
          await gate("result").waitFor();
          await click("next-day");
          await enterNews();
        } else {
          await click("decision");
          await gate("result").waitFor();
          if (i === 0 && width === 390 && capture)
            await shot("daily-result-" + width);
          await click("next-day");
          if (i < 9) await enterNews();
        }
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
      await enterNews();
      for (let i = 0; i < 10; i++) {
        await click("go3");
        await page.getByRole("heading", { name: "DeFi Farm" }).waitFor();
        await finishDecision(i === 9);
      }
      assert.match(
        await page.locator(".challenge-note").innerText(),
        /Challenge defeat/,
      );
      await click("replay");
      await enterNews();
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
        await enterNews();
        for (const [i, a] of choices.entries()) {
          await click("go" + a);
          await page
            .getByRole("heading", {
              name: ["Exchange", "Safe House", "Cash Out Station", "DeFi Farm"][
                a
              ],
            })
            .waitFor();
          await finishDecision(i === 9);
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
      await enterNews();
      await click("go3");
      await page.getByRole("heading", { name: "DeFi Farm" }).waitFor();
      await finishDecision();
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
