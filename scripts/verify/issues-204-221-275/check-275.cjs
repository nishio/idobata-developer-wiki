// 管理画面の「意見への反応」タブと、重要論点の「気になる」の多い順の並べ替えを確かめる
const { chromium } = require("playwright");
const PORT = process.env.PORT || "5275";
const OUT = process.env.OUT || ".";
const T = "650000000000000000000001";
const theme = { _id: T, title: "駅前の広場をどう使うか", description: "", status: "active", tags: [] };
const q = (n, tagLine, day) => ({ _id: `q${n}`, themeId: T, tagLine, questionText: `${tagLine}を、どう進めればよいだろうか？`, status: "published", tags: [], createdAt: `2026-12-0${day}T09:00:00.000Z` });
const questions = [q(3, "駐輪場の置き方", 5), q(2, "夜の明るさ", 4), q(1, "休める場所", 3)];
const op = (id, type, statement, agreeCount, differCount) => ({ id, type, statement, agreeCount, differCount, createdAt: "2026-12-01T09:00:00.000Z" });
const opinions = [
  op("a", "solution", "広場の街灯を増やし、植え込みを低くして見通しをよくする", 4, 1),
  op("b", "problem", "夜になると駅前が暗く、バスを待つ間に一人でいるのが不安だと感じる人がいる。特に冬は夕方の早い時間から暗く、部活動の帰りの生徒が遠回りをしている", 12, 2),
  op("c", "otherOpinion", "イベントの音の大きさについて、事前に知らせてほしいという意見があります。", 2, 5),
];
const respond = (path) => {
  if (path.endsWith("/auth/me")) return { user: { id: "u", name: "運営 花子", email: "hanako@example.com", role: "admin" } };
  if (path.endsWith("/opinion-reactions")) return { opinions };
  if (path.endsWith("/like-counts")) return { likeCounts: { q3: 1, q2: 3, q1: 11 } };
  if (path.endsWith("/questions")) return questions;
  if (path.endsWith("/cluster-map")) return { clusterMap: null };
  if (path.endsWith("/detail")) return { otherOpinions: null };
  if (path.endsWith("/pipeline-defaults")) return { stages: [] };
  if (path.endsWith(`/themes/${T}`)) return theme;
  return null; // 確かめない API は 404 にする
};
(async () => {
  const browser = await chromium.launch();
  let ng = 0;
  const check = (name, ok) => { if (!ok) ng++; console.log(ok ? "OK" : "NG", name); };
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  await context.addInitScript(() => localStorage.setItem("auth_token", "dummy"));
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => check(`画面の例外: ${e.message}`, false));
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.port !== PORT) return route.abort();
    if (!url.pathname.startsWith("/api")) return route.continue();
    const json = respond(url.pathname);
    return route.fulfill(json ? { json } : { status: 404, json: { message: "not found" } });
  });
  const firstCells = () => page.locator("tbody:visible tr td:first-child").allInnerTexts();
  const order = async (...starts) => { const c = await firstCells(); return c.length === starts.length && starts.every((s, i) => c[i].startsWith(s)); };

  await page.goto(`http://localhost:${PORT}/themes/${T}?tab=opinions`, { timeout: 30000 });
  await page.getByRole("tab", { name: "意見への反応" }).click();
  await page.getByRole("table").waitFor();
  check("既定は「私もそう思う」の多い順", await order("夜になると", "広場の街灯", "イベント"));
  check("URL にタブが残る", page.url().endsWith("?tab=reactions"));
  check("正確な人数ではないと書いてある", await page.getByText("正確な人数ではありません").isVisible());
  await page.screenshot({ path: `${OUT}/reactions-agree.png` });
  await page.locator("select:visible", { hasText: "多い順" }).selectOption({ label: "「自分の場合は少し違う」の多い順" });
  check("「少し違う」の多い順", await order("イベント", "夜になると", "広場の街灯"));
  await page.setViewportSize({ width: 390, height: 800 });
  await page.screenshot({ path: `${OUT}/reactions-narrow.png` });
  await page.setViewportSize({ width: 1400, height: 900 });

  await page.getByRole("tab", { name: "重要論点" }).click();
  await page.getByRole("heading", { name: "重要論点一覧" }).waitFor();
  check("重要論点の既定の順は変わらない", await order("駐輪場", "夜の明るさ", "休める場所"));
  await page.locator("select:visible", { hasText: "多い順" }).selectOption({ label: "「気になる」の多い順" });
  check("「気になる」の多い順", await order("休める場所", "夜の明るさ", "駐輪場"));
  await page.locator("select:visible", { hasText: "多い順" }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `${OUT}/questions-likes.png`, fullPage: true });
  await browser.close();
  console.log(`${ng} NG`);
  process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
