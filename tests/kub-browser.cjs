// Browser-only practice tests. All external requests are blocked.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");
const capture = process.argv.includes("--capture");
const out = path.resolve("submission/kub-local");
if (capture) fs.mkdirSync(out, { recursive: true });
async function main() {
  const { preview } = await import("vite");
  const market = await import("../src/kub-market.ts");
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
      });
      const page = await ctx.newPage(),
        errors = [];
      page.setDefaultTimeout(20000);
      page.on("pageerror", (e) => errors.push(e.message));
      await ctx.route("**/*", (route) =>
        route.request().url().startsWith(base)
          ? route.continue()
          : route.abort(),
      );
      const click = (id) =>
        page
          .locator('[data-kub="' + id + '"]')
          .first()
          .click();
      const gate = (name) => page.locator('#modal[data-gate="' + name + '"]');
      const shot = async (name) => {
        if (capture && width !== 360) {
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.screenshot({
            path: path.join(out, name + "-" + width + ".png"),
            fullPage: true,
          });
        }
      };
      const news = async () => {
        await gate("news").waitFor();
        await click("enter");
      };
      await page.goto(base);
      await page
        .getByRole("heading", { name: /CRYPTO.*SURVIVOR.*NEON CITY/ })
        .waitFor();
      await shot("title");
      await click("guide");
      await page.getByRole("heading", { name: "Game Guide" }).waitFor();
      await shot("guide");
      await click("guide-back");
      await click("start");
      await gate("tutorial").waitFor();
      await shot("tutorial");
      for (let i = 0; i < 4; i++) await click("lesson-next");
      await gate("news").waitFor();
      await shot("breaking-news");
      const initial = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("cs3.run")),
      );
      assert.equal(initial.decisions.length, 0);
      assert.ok(market.validSeed(initial.seed));
      await page.reload();
      await click("resume");
      await gate("news").waitFor();
      assert.deepEqual(
        await page.evaluate(() => JSON.parse(localStorage.getItem("cs3.run"))),
        initial,
      );
      await click("enter");
      await click("guide");
      await click("tutorial");
      await gate("tutorial").waitFor();
      await click("lesson-skip");
      await click("guide-back");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await shot("city");
      const choices = [
        "buy",
        "farm",
        "sell",
        "exit",
        "hodl",
        "buy",
        "farm",
        "hodl",
        "sell",
        "farm",
      ];
      for (const [i, action] of choices.entries()) {
        const place = { buy: 0, hodl: 1, sell: 2, exit: 2, farm: 3 }[action];
        await click("go" + place);
        if (place === 2) await click("preview-" + action);
        await page
          .getByRole("heading", {
            name: market.actionNames[action],
            exact: true,
          })
          .waitFor();
        if (i === 0) await shot("preview");
        if (i === 0 && width === 1280) {
          await page.locator('[data-kub="confirm-buy"]').evaluate((b) => {
            b.click();
            b.click();
          });
        } else await click("confirm-" + action);
        await gate("result").waitFor();
        const state = await page.evaluate(() =>
          JSON.parse(localStorage.getItem("cs3.run")),
        );
        assert.equal(state.decisions.length, i + 1);
        assert.equal(state.pending, true);
        if (i === 0) {
          await shot("daily-result");
          await page.reload();
          await click("resume");
          await gate("result").waitFor();
          assert.deepEqual(
            await page.evaluate(() =>
              JSON.parse(localStorage.getItem("cs3.run")),
            ),
            state,
          );
        }
        await click("next");
        if (i < 9) await news();
      }
      await page.getByRole("heading", { name: /SURVIVED/ }).waitFor();
      assert.match(
        await page.locator(".kub-achievements").innerText(),
        /First Survivor · Earned/,
      );
      const score = market.portfolio(
        market.replayMarket(market.generateMarket(initial.seed), choices)[10],
      );
      assert.match(
        await page.locator(".result-value").innerText(),
        new RegExp(
          (score / 100)
            .toLocaleString("en-US", { minimumFractionDigits: 2 })
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        ),
      );
      await shot("results");
      await click("card");
      assert.equal(await page.locator("#card-preview canvas").count(), 1);
      await shot("share-card");
      const download = page.waitForEvent("download");
      await click("download");
      const png = await download;
      assert.equal(png.suggestedFilename(), "crypto-survivor-neon-city.png");
      if (capture && width === 1280)
        await png.saveAs(path.join(out, "result-card.png"));
      await click("close");
      await click("share");
      const url = await page.locator("#seed-link").inputValue();
      assert.equal(new URL(url).searchParams.get("seed"), initial.seed);
      assert.equal(new URL(url).searchParams.get("target"), String(score));
      await click("close");
      await page.goto(url);
      await click("start");
      await news();
      const shared = await page.evaluate(() =>
        JSON.parse(localStorage.getItem("cs3.run")),
      );
      assert.equal(shared.seed, initial.seed);
      assert.equal(shared.target, score);
      await page.goto(
        base + "?challenge=2&v=999&seed=" + initial.seed + "&target=100000",
      );
      await page.getByText(/Invalid challenge link/).waitFor();
      await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await ctx.setOffline(true);
      await page.goto(url);
      await click("start");
      await news();
      await ctx.setOffline(false);
      // Recover a completed challenge fixture and check the comparison and badge.
      const winningUrl = new URL(url);
      winningUrl.searchParams.set("target", "1");
      await page.goto(winningUrl.toString());
      await click("start");
      await news();
      await page.evaluate(() => {
        const r = JSON.parse(localStorage.getItem("cs3.run"));
        r.decisions = Array(10).fill("hodl");
        r.pending = true;
        localStorage.setItem("cs3.run", JSON.stringify(r));
      });
      await page.reload();
      await click("resume");
      await gate("result").waitFor();
      await click("next");
      await page.getByRole("heading", { name: /VICTORY/ }).waitFor();
      assert.match(
        await page.locator(".kub-achievements").innerText(),
        /Challenge Victor · Earned/,
      );
      if (width === 1280) {
        await page.goto(base + "?mode=ranked");
        await page.locator(".neon-hero").waitFor();
        const rankedClick = id => page.locator('[data-neon="' + id + '"]').click();
        await rankedClick("start");
        if (await gate("tutorial").count()) await rankedClick("lesson-skip");
        await rankedClick("enter-city");
        for (let i = 0; i < 10; i++) {
          await rankedClick("go3"); await rankedClick("decision"); await rankedClick("next-day");
          if (i < 9) await rankedClick("enter-city");
        }
        await page.getByRole("button", { name: "Verify Score on KUB" }).waitFor();
        assert.match(await page.locator(".result-value").innerText(), /1,104.59/);
      }
      assert.deepEqual(errors, []);
      await ctx.close();
      console.log(
        width +
          "px: seeded ten-day game, all actions, recovery, guide, challenge, card and offline passed.",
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
