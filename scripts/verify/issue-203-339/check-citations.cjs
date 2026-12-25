// AI の発言の引用のラベルがボタンになり、押すと資料の引用した段落が開くことを確かめる
const { chromium } = require("playwright");
const PORT = process.env.PORT || "5199";
const OUT = process.env.OUT || ".";
const T = "650000000000000000000001";
const Q = "650000000000000000000002";
const D = "650000000000000000000101";
const paragraphs = ["第1条 目的を定める。", "第2条 対象は市内在住の方とする。", "第3条 郵送でも受け付ける。"];
const referenceCitations = [
  { label: "資料1-段落1", documentId: D, fileName: "制度要領.pdf", textRevision: 1, paragraphIndex: 1 },
];
const doc = { _id: D, fileName: "制度要領.pdf", fileType: "pdf", charCount: 60, updatedAt: "2026-12-02T09:00:00.000Z", sourceGuide: null };
const answer = "対象は**市内在住の方**です[資料1-段落1]。";
const theme = { _id: T, title: "地域の交通を考える", description: "", status: "active", tags: [] };
const question = { _id: Q, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院の足", tags: [], voteCount: 0 };
const respond = (path, method) => {
  if (method === "POST") return { response: answer, threadId: "t", userId: "u", referenceCitations };
  if (path.endsWith("/site-config")) return { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
  if (path.includes("/users/")) return { displayName: "確認", profileImagePath: null };
  if (path.includes("/chat/thread")) return { threadId: "t", messages: [{ role: "user", content: "対象は？" }, { role: "assistant", content: answer, referenceCitations }] };
  if (path.endsWith("/reference-documents")) return { documents: [doc] };
  if (path.endsWith(`/reference-documents/${D}`)) return { ...doc, text: paragraphs.join("\n"), textRevision: 1, paragraphs };
  if (path.endsWith("/transparency")) return { enabled: false, stages: [], changeLogs: [] };
  if (path.endsWith("/details")) return { question, relatedProblems: [], relatedSolutions: [], debateData: null, reportExample: null, visualReport: null };
  if (path.endsWith("/detail")) return { theme, keyQuestions: [question], issues: [], solutions: [], withdrawnQuestions: [], otherOpinions: null };
  return [];
};

(async () => {
  const browser = await chromium.launch();
  let ng = 0;
  const check = (name, ok) => {
    if (!ok) ng++;
    console.log(ok ? "OK" : "NG", name);
  };
  for (const [name, path] of [["テーマ", `/themes/${T}`], ["重要論点", `/themes/${T}/questions/${Q}`]]) {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    page.setDefaultTimeout(8000);
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.port !== PORT) return route.abort();
      if (!url.pathname.startsWith("/api")) return route.continue();
      return route.fulfill({ json: respond(url.pathname, route.request().method()) });
    });
    await page.goto(`http://localhost:${PORT}${path}`);
    await page.getByText("対象は？").waitFor();
    await page.waitForTimeout(700);
    const buttons = page.getByRole("button", { name: "参考資料「制度要領.pdf」の引用した箇所を開く" });
    check(`${name}: 保存された会話の引用がボタン`, (await buttons.count()) === 1);
    await page.getByRole("button", { name: "テーマを変える" }).click();
    await page.waitForTimeout(700);
    check(`${name}: 届いた返事の引用もボタン`, (await buttons.count()) === 2);
    if (await buttons.count()) {
      await buttons.first().click();
      await page.waitForTimeout(1000);
      const marked = await page.locator('[aria-current="true"]').allInnerTexts();
      check(`${name}: 引用した段落だけが強調される`, marked.length === 1 && marked[0].includes("第2条"));
    }
    await page.screenshot({ path: `${OUT}/citation-${name === "テーマ" ? "theme" : "question"}.png` });
    await page.close();
  }
  await browser.close();
  console.log(`${ng} NG`);
  process.exitCode = ng ? 1 : 0;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
