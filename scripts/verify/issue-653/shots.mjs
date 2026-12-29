// 入力欄の文字数の知らせを、PC とスマートフォンの幅で撮る。使い方は README.md
import { createRequire } from "node:module";
const [repo, base, out] = process.argv.slice(2);
const { chromium } = createRequire(`${repo}/package.json`)("@playwright/test");
const theme = { _id: "650000000000000000000001", title: "駅前の公園をどう使うか", description: "架空のテーマ", status: "active" };
const reply = (url) => {
  if (url.includes("/detail")) return { theme, keyQuestions: [], issues: [], solutions: [], withdrawnQuestions: [] };
  if (url.includes("reference-documents")) return { documents: [] };
  if (url.includes("/site-config")) return { title: "いどばた", aboutMessage: "", requireLogin: false };
  if (url.includes("/chat/thread")) return { threadId: null, messages: [] };
  if (url.includes("/chat/messages")) return null;
  if (url.includes("/users/")) return { displayName: "ヤマガラ", profileImagePath: null };
  return [];
};
const browser = await chromium.launch();
for (const [name, viewport] of [["pc", { width: 1280, height: 720 }], ["mobile", { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  await page.route((u) => u.pathname.startsWith("/api/"), (r) => {
    const body = reply(r.request().url());
    return body === null
      ? r.fulfill({ status: 429, json: { message: "1日に送れる回数の上限に達しました。最初に送ってから24時間たつと、また送れます。" } })
      : r.fulfill({ json: body });
  });
  page.on("pageerror", (e) => console.log("pageerror", e.message));
  await page.goto(`${base}/themes/${theme._id}`);
  const box = page.getByLabel("AIへのメッセージ");
  if (!(await box.isVisible().catch(() => false))) {
    await page.waitForTimeout(6000);
    if (!(await box.isVisible())) await page.locator("button.fixed, .fixed button").last().click({ timeout: 5000 }).catch(async (e) => { await page.screenshot({ path: `${out}/debug.png` }); console.log(await page.locator("body").innerText()); throw e; });
  }
  await box.fill("公園のベンチを増やしてほしいです。".repeat(130));
  await page.getByText("1回に送れるのは").waitFor();
  console.log(name, "送信ボタンが押せない:", await page.getByRole("button", { name: "送信" }).isDisabled());
  await page.waitForTimeout(1500); // 開くときの動きが終わるのを待つ
  await page.screenshot({ path: `${out}/${name}-too-long.png` });
  await box.fill("公園のベンチを増やしてほしいです。");
  await page.getByRole("button", { name: "送信" }).click();
  await page.getByText("1日に送れる回数の上限").waitFor();
  await page.waitForTimeout(1500); // 開くときの動きが終わるのを待つ
  await page.screenshot({ path: `${out}/${name}-daily-limit.png` });
}
await browser.close();
