const { chromium } = require("playwright");
const OUT = __dirname, T = "650000000000000000000001", Q = "650000000000000000000002";
const withdrawal = { reason: "内容を見直すため", withdrawnAt: "2026-12-01T01:00:00.000Z" };
const redaction = { reason: "個人を特定できる内容が含まれていたため", redactedAt: "2026-12-02T01:00:00.000Z" };
const theme = { _id: T, title: "地域の交通を考える", description: "通院や買い物の足をどう保つかを話し合います。", status: "active", tags: [] };
const problems = ["バスの本数が少なく、通院の時間に合わない", "停留所まで遠く、雨の日に歩けない"].map((statement, i) => ({ _id: `p${i}`, statement, relevanceScore: 0.9, isMine: false }));
let ng = 0;
const check = (name, ok) => { if (!ok) ng++; console.log(ok ? "OK" : "NG", name); };
(async () => {
  const browser = await chromium.launch();
  const open = async (port, path, viewport, respond) => {
    const context = await browser.newContext({ viewport });
    await context.addInitScript(() => localStorage.setItem("auth_token", "dummy"));
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.on("pageerror", (e) => check(`画面の例外: ${e.message}`, false));
    await page.route("**/*", (route) => {
      const url = new URL(route.request().url());
      if (url.port !== String(port)) return route.abort();
      if (!url.pathname.startsWith("/api")) return route.continue();
      const json = respond(url.pathname, route.request());
      return route.fulfill(json ? { json } : { status: 404, json: { message: "not found" } });
    });
    await page.goto(`http://localhost:${port}${path}`, { timeout: 40000 });
    return page;
  };
  const participant = (p) => {
    if (p.endsWith("/site-config")) return { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
    if (p.includes("/users/")) return { displayName: "確認", profileImagePath: null };
    if (p.includes("/chat/thread")) return { threadId: null, themeId: T, messages: [] };
    if (p.endsWith("/reference-documents")) return { documents: [] };
    if (p.endsWith("/transparency")) return { enabled: false, stages: [], changeLogs: [] };
    if (p.endsWith("/details")) return { question: { _id: Q, themeId: T, status: "withdrawn", createdAt: withdrawal.withdrawnAt, updatedAt: redaction.redactedAt, withdrawal, redaction, voteCount: 0 }, relatedProblems: problems, relatedSolutions: [], debateData: null, reportExample: null, visualReport: null, participantCount: 2, dialogueCount: 2 };
    if (p.endsWith("/detail")) return { theme, keyQuestions: [{ _id: "q9", questionText: "どうすれば通院の足を保てるか？", tagLine: "通院の足", tags: [], voteCount: 1, issueCount: 2, solutionCount: 0 }], issues: problems, solutions: [], withdrawnQuestions: [{ _id: Q, withdrawal, redaction }, { _id: "q8", tagLine: "買い物の足", questionText: "どうすれば買い物の足を保てるか？", withdrawal: { ...withdrawal, reason: "ほかの論点と重なるため" } }], otherOpinions: null };
    return null;
  };
  const LABEL = "この論点の文は、管理者が伏せました";
  for (const [size, vp] of [["pc", { width: 1400, height: 900 }], ["sp", { width: 390, height: 800 }]]) {
    let page = await open(5596, `/themes/${T}`, vp, participant);
    await page.getByText("管理者が取り下げた論点（2件）").click();
    check(`${size} 一覧: 伏せたことと両方の理由`, await page.getByText(LABEL).isVisible() && await page.getByText(redaction.reason).isVisible() && await page.getByText(withdrawal.reason).isVisible());
    await page.getByText(LABEL).evaluate((e) => e.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/list-${size}.png` });
    await page.getByText(LABEL).click();
    await page.getByText("生成されたレポート").waitFor();
    check(`${size} 論点: 理由と意見が見える`, await page.getByText(redaction.reason).isVisible() && await page.getByText(withdrawal.reason).isVisible() && await page.getByText(problems[0].statement).first().isVisible());
    check(`${size} 論点: undefined が出ない`, !(await page.locator("body").innerText()).includes("undefined"));
    check(`${size} 論点: 横にはみ出さない`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const dl = page.getByRole("button", { name: "ダウンロード" });
    check(`${size} 論点: ダウンロードは押せない`, (await dl.count()) === 4 && (await dl.evaluateAll((b) => b.every((x) => x.disabled))));
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${OUT}/question-${size}.png`, fullPage: true });
    if (size === "pc") {
      await page.goto(`http://localhost:5596/themes/${T}/questions/${Q}/comments`);
      await page.getByRole("heading", { name: "コメント一覧" }).waitFor();
      check("コメント一覧のパンくず", await page.getByText(LABEL).isVisible());
    }
    await page.close();
  }
  let redacted = false; const sent = [];
  const admin = (p, req) => {
    if (req.method() === "POST" && /\/(redact|restore)$/.test(p)) { redacted = p.endsWith("/redact"); sent.push([p, req.postDataJSON()]); return { message: "ok" }; }
    if (p.endsWith("/auth/me")) return { user: { id: "u", name: "運営 花子", email: "hanako@example.com", role: "admin" } };
    if (p.endsWith("/like-counts")) return { likeCounts: { [Q]: 3, q9: 5 } };
    if (p.endsWith("/questions")) return [
      { _id: "q9", themeId: T, tagLine: "通院の足", questionText: "どうすれば通院の足を保てるか？", status: "published", tags: [], createdAt: "2026-12-01T09:00:00.000Z" },
      { _id: Q, themeId: T, tagLine: "送迎の担い手", questionText: "送迎を続けている山田さんを、どう支えればよいか？", status: "withdrawn", withdrawal, tags: ["送迎"], createdAt: "2026-11-30T09:00:00.000Z", ...(redacted ? { redaction } : {}) }];
    if (p.endsWith("/cluster-map")) return { clusterMap: null };
    if (p.endsWith("/detail")) return { otherOpinions: null };
    if (p.endsWith("/pipeline-defaults")) return { stages: [] };
    if (p.endsWith(`/themes/${T}`)) return theme;
    return null;
  };
  const page = await open(5597, `/themes/${T}?tab=questions`, { width: 1500, height: 900 }, admin);
  await page.getByRole("tab", { name: "重要論点" }).click();
  await page.getByRole("button", { name: "「送迎の担い手」の文を伏せる" }).click();
  await page.getByLabel("伏せる理由").fill(redaction.reason);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/admin-dialog.png` });
  await page.getByRole("button", { name: "文を伏せる", exact: true }).click();
  await page.getByText("の文を伏せました。").waitFor();
  check("管理画面: 理由を送る", sent[0][1].redactionReason === redaction.reason);
  await page.getByText("文を伏せています").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/admin-redacted.png` });
  await page.getByRole("button", { name: "「送迎の担い手」の文を元に戻す" }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/admin-restore.png` });
  await page.getByRole("button", { name: "元に戻す", exact: true }).click();
  await page.getByText("の文を元に戻しました。").waitFor();
  check("管理画面: 戻すとバッジが消える", (await page.getByText("文を伏せています").count()) === 0);
  await browser.close();
  console.log(`${ng} NG`); process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
