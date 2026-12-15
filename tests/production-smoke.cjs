// Read-only browser smoke test. Never connects a wallet or submits a transaction.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");
const origin = "https://crypto-survivor-kub-2026.vercel.app";
const profile = path.resolve(".browser/release-smoke-profile");
const baseline = path.resolve(".browser/release-smoke-baseline.json");
const out = path.resolve("submission/production");
const before = process.argv.includes("--baseline");
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function main() {
  fs.mkdirSync(path.dirname(profile), { recursive: true });
  const executablePath = [process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
  ].find(p => p && fs.existsSync(p));
  if (!executablePath) throw Error("Set CHROME_PATH to an installed Chromium browser.");
  const context = await chromium.launchPersistentContext(profile, {
    executablePath, headless: true, viewport: { width: 1280, height: 900 },
    args: ["--disable-background-networking"], serviceWorkers: "allow",
  });
  const errors = [], external = [];
  try {
    await context.route("**/*", route => {
      const u = new URL(route.request().url());
      if (u.origin === origin) return route.continue();
      external.push(u.origin); return route.abort();
    });
    const page = context.pages()[0] || await context.newPage();
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(25000);
    const click = id => page.locator('[data-kub="' + id + '"]').first().click();
    const gate = name => page.locator('#modal[data-gate="' + name + '"]');
    const cacheKeys = () => page.evaluate(() => caches.keys());
    const shot = async name => {
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: path.join(out, name + ".png"), fullPage: true });
    };
    const res = await page.goto(origin, { waitUntil: "networkidle", timeout: 60000 });
    assert.equal(res.status(), 200);
    await page.evaluate(async () => {
      await Promise.race([navigator.serviceWorker.ready,
        new Promise((_, reject) => setTimeout(() => reject(Error("SW timeout")), 30000))]);
    });
    if (before) {
      fs.writeFileSync(baseline, JSON.stringify(await cacheKeys()));
      console.log("Production baseline cached:", JSON.stringify(await cacheKeys()));
      return;
    }
    fs.mkdirSync(out, { recursive: true });
    const oldKeys = fs.existsSync(baseline) ? JSON.parse(fs.readFileSync(baseline, "utf8")) : [];
    await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    });
    let keys = await cacheKeys();
    for (let i = 0; i < 60 && oldKeys.some(k => k.startsWith("crypto-survivor-practice-") && keys.includes(k)); i++) {
      await sleep(1000); keys = await cacheKeys();
    }
    await page.reload({ waitUntil: "networkidle" });
    await page.locator('[data-kub="start"]').waitFor();
    console.log("Production cache before/after:", JSON.stringify(oldKeys), JSON.stringify(keys));
    if (oldKeys.some(k => k.startsWith("crypto-survivor-practice-")))
      assert.ok(oldKeys.every(k => !k.startsWith("crypto-survivor-practice-") || !keys.includes(k)), "Old cache was not retired");
    await shot("title-desktop");
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.screenshot({ path: path.join(out, "cover-16x9.png") });
    await page.setViewportSize({ width: 1280, height: 900 });
    await click("guide"); await page.getByRole("heading", { name: "Game Guide" }).waitFor();
    await click("tutorial"); await gate("tutorial").waitFor(); await click("lesson-skip"); await click("guide-back");
    async function play(width, name) {
      await page.setViewportSize({ width, height: 900 });
      await click("start");
      if (await gate("tutorial").count()) await click("lesson-skip");
      await gate("news").waitFor();
      if (name === "desktop") await shot("breaking-news");
      await click("enter");
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await shot("gameplay-" + name);
      for (let i = 0; i < 10; i++) {
        await click("go3");
        await page.getByRole("heading", { name: "Farm USDT", exact: true }).waitFor();
        await click("confirm-farm"); await gate("result").waitFor(); await click("next");
        if (i < 9) { await gate("news").waitFor(); await click("enter"); }
      }
      await page.getByRole("heading", { name: /SURVIVED/ }).waitFor();
    }
    await play(1280, "desktop"); await shot("results-desktop");
    await click("card"); assert.equal(await page.locator("#card-preview canvas").count(), 1);
    const dl = page.waitForEvent("download"); await click("download");
    assert.equal((await dl).suggestedFilename(), "crypto-survivor-neon-city.png");
    await click("close"); await click("share");
    const link = await page.locator("#seed-link").inputValue();
    assert.equal(new URL(link).origin, origin);
    await click("close");
    await page.goto(origin, { waitUntil: "networkidle" });
    await play(390, "mobile");
    await page.goto(link, { waitUntil: "networkidle" });
    await click("start"); await gate("news").waitFor();
    assert.equal(new URL(page.url()).origin, origin);
    await page.goto(origin + "/?mode=classic");
    for (let i = 0; i < 10; i++) await page.locator('[data-id="a3"]').click();
    assert.equal(await page.locator(".balance").innerText(), "$1,104.59");
    await page.goto(origin + "/?mode=ranked");
    const rankedClick = id => page.locator('[data-neon="' + id + '"]').click();
    await rankedClick("start");
    if (await gate("tutorial").count()) await rankedClick("lesson-skip");
    await rankedClick("enter-city");
    for (let i = 0; i < 10; i++) {
      await rankedClick("go3"); await rankedClick("decision"); await rankedClick("next-day");
      if (i < 9) await rankedClick("enter-city");
    }
    assert.match(await page.locator(".result-value").innerText(), /1,104.59/);
    assert.match(await page.locator('[data-neon="wallet"]').innerText(), /Connect Wallet/);
    assert.match(await page.locator('[data-neon="verify"]').innerText(), /Verify Score on KUB/);
    await context.setOffline(true);
    await page.goto(origin); await click("start"); await gate("news").waitFor(); await click("enter");
    await context.setOffline(false);
    assert.deepEqual(errors, []);
    console.log("Production desktop/mobile ten-day runs, share, guide, legacy modes, security notice and offline cache passed.");
    console.log("Blocked external origins:", JSON.stringify([...new Set(external)]));
  } finally { await context.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
