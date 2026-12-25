// 使い方: README を参照。OUT に画像を書く
const { chromium } = require(process.env.PW || "playwright");
(async () => {
  const browser = await chromium.launch(process.env.EXE ? { executablePath: process.env.EXE } : {});
  let failed = false;
  for (const [name, width, height] of [["pc", 1300, 900], ["sp", 390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${process.env.BASE || "http://localhost:5199"}/verify-harness.html`);
    await page.waitForSelector("iframe");
    await page.waitForTimeout(1500);
    // 枠の上端から、中身（iframe）の上端までのずれ。0 なら題名から見える
    const offset = () => page.evaluate(() => {
      const f = document.querySelector("iframe");
      return Math.round(f.getBoundingClientRect().top - f.closest(".overflow-hidden").getBoundingClientRect().top);
    });
    const closed = await offset();
    await page.screenshot({ path: `${process.env.OUT}/${name}-closed.png`, fullPage: true });
    await page.getByRole("button", { name: "すべて読む" }).click();
    const opened = await offset();
    const frame = await page.locator("iframe").boundingBox();
    await page.screenshot({ path: `${process.env.OUT}/${name}-open.png`, fullPage: true });
    const unfinished = (await page.locator("footer").innerText()).includes("未！");
    const ok = closed === 0 && opened === 0 && !unfinished;
    if (!ok) failed = true;
    console.log(ok ? "OK" : "NG", name, { closed, opened, openHeight: frame.height, unfinished });
    await page.close();
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})();
