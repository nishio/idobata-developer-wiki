// この環境は API_BASE_URL が無く、画像の URL が http://localhost:3000 になる。同じサイトの /uploads に読み替えて、上げた画像が出るかを見る
const { chromium } = require("playwright");
const D = "/home/ubuntu/idobata-developer-wiki/work/v1-main-screen-parity/data/shots/";
(async () => { const b = await chromium.launch();
  for (const [v, base] of [["v1", "http://localhost:18180"], ["main", "http://localhost:18280"]]) {
    const g = await b.newPage({ viewport: { width: 390, height: 844 } });
    await g.route("http://localhost:3000/**", async (r) => r.fulfill({ response: await r.fetch({ url: r.request().url().replace("http://localhost:3000", base) }) }));
    await g.goto(base + "/mypage"); await g.locator("input[type=file]").waitFor({ state: "attached", timeout: 15000 });
    const [ch] = await Promise.all([g.waitForEvent("filechooser"), g.getByRole("button", { name: "画像を変更" }).click()]);
    await ch.setFiles(`${D}user-site-v1-sp-menu.png`); const i = g.locator('img[alt="プロフィール"]'); await i.waitFor({ timeout: 8000 }); await g.waitForTimeout(800);
    const w = await i.evaluate((e) => e.naturalWidth); await g.reload(); await i.waitFor({ timeout: 15000 }); await g.waitForTimeout(500);
    console.log(v, "上げた直後の幅", w, "再読み込みの後", await i.evaluate((e) => e.naturalWidth)); await g.screenshot({ path: `${D}user-site-${v}-sp-mypage-image.png` });
  } await b.close(); })();
