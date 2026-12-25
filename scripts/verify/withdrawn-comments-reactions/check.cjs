// 使い方: README.md。引数: <ポート> <画像の名前の頭>
const { chromium } = require("playwright");
const [port, name] = process.argv.slice(2);
const T = "650000000000000000000001", Q = "650000000000000000000002";
const theme = { _id: T, title: "地域の交通を考える", description: "", status: "active", tags: [] };
const problems = ["バスの本数が少なく、通院の時間に合わない", "停留所まで遠く、雨の日に歩けない"].map((statement, i) => ({ _id: `p${i}`, statement, relevanceScore: 0.9, isMine: i === 1 }));
const withdrawal = { reason: "内容を見直すため", withdrawnAt: "2026-12-01T01:00:00.000Z" };
(async () => {
  const browser = await chromium.launch();
  for (const status of ["published", "withdrawn"]) {
    const context = await browser.newContext({ viewport: { width: 1200, height: 640 } });
    await context.addInitScript(() => localStorage.setItem("auth_token", "dummy"));
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => console.log("画面の例外", e.message));
    const posts = [];
    const question = { _id: Q, themeId: T, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院の足", tags: [], voteCount: 1, status, ...(status === "withdrawn" ? { withdrawal } : {}) };
    await page.route("**/*", (route) => {
      const req = route.request(), url = new URL(req.url()), p = url.pathname;
      if (url.port !== String(port)) return route.abort();
      if (!p.startsWith("/api")) return route.continue();
      if (req.method() === "POST" && p.includes("/chat")) posts.push(p);
      let json;
      if (p.endsWith("/site-config")) json = { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
      else if (p.includes("/users/")) json = { displayName: "確認", profileImagePath: null };
      else if (p.endsWith(`/questions/${Q}/details`)) json = { question, relatedProblems: problems, relatedSolutions: [], debateData: null, reportExample: null, visualReport: null, participantCount: 2, dialogueCount: 2 };
      else if (p.endsWith("/detail")) json = { theme, keyQuestions: [], withdrawnQuestions: [], issues: [], solutions: [] };
      return route.fulfill(json ? { json } : { status: 404, json: { message: "not found" } });
    });
    await page.goto(`http://localhost:${port}/themes/${T}/questions/${Q}/comments`, { timeout: 40000 });
    await page.getByText(problems[0].statement).waitFor();
    await page.waitForTimeout(500);
    const labels = ["私もそう思う", "この意見を直す・足す"];
    const states = [];
    for (const l of labels) {
      const button = page.getByRole("button", { name: l });
      states.push(`${l}=${(await button.count()) === 0 ? "出ない" : (await button.first().isDisabled()) ? "押せない" : "押せる"}`);
    }
    console.log(status, states.join(" "));
    await page.screenshot({ path: `${__dirname}/${name}-${status}.png` });
    const b = page.getByRole("button", { name: labels[0] }).first();
    if ((await b.count()) && (await b.isEnabled())) {
      await b.click();
      await page.waitForTimeout(2500);
      console.log("  押した後:", new URL(page.url()).pathname.replace(T, "T").replace(Q, "Q"), "会話の送信", posts.length, "件");
    }
    await context.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
