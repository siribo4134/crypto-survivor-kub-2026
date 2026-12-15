// Generate showcase artwork and real gameplay screenshots from the production build.
const fs = require("node:fs");
const { chromium } = require("playwright-core");
async function main() {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  let browser;
  try {
    const executablePath = [
      process.env.CHROME_PATH,
      "C:/Program Files/Google/Chrome/Application/chrome.exe",
      "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    ].find((p) => p && fs.existsSync(p));
    if (!executablePath) throw Error("Set CHROME_PATH to a Chromium browser.");
    browser = await chromium.launch({ executablePath, headless: true });
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
    });
    fs.mkdirSync("submission", { recursive: true });
    await page.goto("http://127.0.0.1:" + server.httpServer.address().port);
    await page.screenshot({ path: "submission/01-market.png" });
    for (const action of [0, 1, 0, 3, 0, 3, 0, 3, 1, 2]) {
      await page.locator('[data-id="a' + action + '"]').click();
      await page.waitForTimeout(260);
    }
    await page.screenshot({ path: "submission/02-results.png" });
    const art = (await page.screenshot()).toString("base64");
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.setContent(`<!doctype html><style>
      *{box-sizing:border-box}body{margin:0;background:#0b100e;color:#eef1e8;font-family:Arial,sans-serif}
      .cover{height:900px;width:1600px;padding:75px;overflow:hidden;position:relative;
      background:radial-gradient(ellipse at 85% 20%,#263c27,#0b100e 65%)}
      .tag{font:700 24px monospace;color:#a7ed84;letter-spacing:5px}
      h1{font:900 104px/.96 'Arial Black',Arial;letter-spacing:-6px;margin:50px 0 20px}
      em{color:#a7ed84;font-style:normal}p{font-size:36px;color:#bdcbbf}
      img{position:absolute;width:850px;right:42px;bottom:85px;border:2px solid #486249;
      border-radius:20px;box-shadow:0 24px 90px #0009;transform:rotate(-2deg)}
      .foot{position:absolute;bottom:65px;font:700 22px monospace;letter-spacing:3px;color:#a7ed84}
      </style><div class="cover"><div class="tag">SURVIVOR / ARCADE</div>
      <h1>CRYPTO<br><em>SURVIVOR</em></h1><p>Can you survive<br>the crypto market?</p>
      <img src="data:image/png;base64,${art}"><div class="foot">10 ROUNDS · MARKET SIMULATOR</div></div>`);
    await page.screenshot({ path: "submission/cover-16x9.png" });
    await page.setViewportSize({ width: 512, height: 512 });
    await page.setContent(
      "<style>html,body{margin:0;width:512px;height:512px}svg{display:block;width:512px;height:512px}</style>" +
        fs.readFileSync("public/mark.svg", "utf8"),
    );
    await page.screenshot({ path: "public/icon-512.png" });
    console.log(
      "Saved 1600×900 cover and two gameplay screenshots in submission/.",
    );
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
}
main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
