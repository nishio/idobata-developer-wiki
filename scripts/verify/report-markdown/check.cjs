// 論点まとめ・意見まとめの Markdown のコピーと保存を、本物の Chromium のクリップボードとダウンロードで確かめる（Issue 217）
const { chromium } = require("playwright");
const fs = require("fs");
const PORT = process.env.PORT || "5217", OUT = process.env.OUT || ".";
const T = "650000000000000000000001", Q = "650000000000000000000002";
const debateData = {
  axes: [{ title: "便を増やすか、予約制にするか", options: [
    { label: "便を増やす", description: "予約が苦手な人も使える。" },
    { label: "予約制にする", description: "費用を抑えられる。" } ] }],
  agreementPoints: ["通院の足は欠かせない。"], disagreementPoints: ["付き添いの人の運賃を無料にするか。"],
};
const reportExample = { introduction: "通院の足についての声が集まりました。", issues: [{ title: "便の少なさ", description: "午前の便が 1 本しかない。\n# 見出しではない" }] };
const theme = { _id: T, title: "地域の交通を考える", description: "", status: "active", tags: [] };
const base = { _id: Q, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院/足", tags: [], voteCount: 0 };
const respond = (path, o) => {
  const question = o.withdrawn ? { ...base, status: "withdrawn", withdrawal: { reason: "重複していたため", withdrawnAt: "2026-12-24T16:00:00.000Z" } } : base;
  if (path.endsWith("/site-config")) return { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
  if (path.includes("/users/")) return { displayName: "確認", profileImagePath: null };
  if (path.includes("/chat/thread")) return { threadId: "t", messages: [] };
  if (path.endsWith("/reference-documents")) return { documents: [] };
  if (path.endsWith("/details")) return { question, relatedProblems: [], relatedSolutions: [], debateData: o.empty ? { axes: [], agreementPoints: [], disagreementPoints: [] } : debateData, reportExample: o.empty ? null : reportExample, visualReport: null };
  if (path.endsWith("/detail")) return { theme, keyQuestions: [question], issues: [], solutions: [], withdrawnQuestions: [], otherOpinions: null };
  return [];
};
let ng = 0;
const check = (name, ok, got) => { if (!ok) ng++; console.log(ok ? "OK" : "NG", name, ok ? "" : JSON.stringify(got)); };
(async () => {
  const browser = await chromium.launch();
  // insecure: HTTPS でも localhost でもないホスト名で開く。navigator.clipboard が無い環境の再現
  const open = async (o = {}) => {
    const host = o.insecure ? "http://idobata.test" : `http://localhost:${PORT}`;
    const context = await browser.newContext({ viewport: o.viewport || { width: 1400, height: 1000 }, acceptDownloads: true });
    if (!o.insecure) await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: host });
    const page = await context.newPage();
    page.setDefaultTimeout(8000); page.setDefaultNavigationTimeout(25000);
    page.on("pageerror", (e) => check("例外", false, e.message));
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/api")) return route.fulfill({ json: respond(url.pathname, o), headers: { "access-control-allow-origin": "*" } });
      if (url.hostname === "idobata.test") return route.fulfill({ response: await route.fetch({ url: `http://localhost:${PORT}${url.pathname}${url.search}`, headers: { ...route.request().headers(), host: `localhost:${PORT}` } }) });
      return url.port === PORT ? route.continue() : route.abort();
    });
    await page.goto(`${host}/themes/${T}/questions/${Q}`);
    await page.locator('[data-print-section="debate"]').waitFor();
    return { page, card: (s) => page.locator(`[data-print-section="${s}"]`) };
  };
  // 貼り付けて、クリップボードに本当に入ったかを見る
  const paste = async (page) => {
    await page.evaluate(() => { const t = document.createElement("textarea"); t.id = "paste"; document.body.prepend(t); t.focus(); });
    await page.keyboard.press("Control+V");
    return page.evaluate(() => { const t = document.querySelector("#paste"); const v = t.value; t.remove(); return v; });
  };
  const button = (c, n) => c.getByRole("button", { name: n });

  for (const insecure of [false, true]) {
    const label = insecure ? "HTTP のホスト名" : "localhost";
    const { page, card } = await open({ insecure });
    check(`${label}: navigator.clipboard の有無`, (await page.evaluate(() => !!navigator.clipboard)) === !insecure);
    for (const [section, title, want] of [["debate", "論点まとめ", "- **便を増やす**: 予約が苦手な人も使える。"], ["opinion", "意見まとめ", "### 便の少なさ\n\n午前の便が 1 本しかない。 # 見出しではない"]]) {
      await button(card(section), "Markdownをコピー").click();
      await card(section).getByText("コピーしました").waitFor();
      if (!insecure) await card(section).screenshot({ path: `${OUT}/${section}-pc.png` });
      const text = await paste(page);
      check(`${label}: ${title}を貼り付けられる`, text.startsWith("# どうすれば通院の足を保てるか？") && text.includes(`## ${title}`) && text.includes(want), text);
      const [download] = await Promise.all([page.waitForEvent("download"), button(card(section), "Markdownで保存").click()]);
      check(`${label}: ${title}のファイル名`, download.suggestedFilename() === `通院_足_${title}.md`, download.suggestedFilename());
      const saved = fs.readFileSync(await download.path(), "utf8");
      check(`${label}: 保存した中身がコピーと同じ`, saved === text, saved);
      if (!insecure) fs.writeFileSync(`${OUT}/${section}.md`, saved);
    }
    await page.context().close();
  }
  {
    const { page, card } = await open({ withdrawn: true });
    await button(card("debate"), "Markdownをコピー").click();
    await card("debate").getByText("コピーしました").waitFor();
    const text = await paste(page);
    check("取り下げた論点: 理由が入る", text.includes("2026年12月25日に管理者が取り下げました。理由: 重複していたため"), text);
  }
  {
    const { card } = await open({ empty: true });
    for (const s of ["debate", "opinion"]) for (const n of ["Markdownをコピー", "Markdownで保存"]) check(`未生成: ${s} の「${n}」を押せない`, await button(card(s), n).isDisabled());
  }
  for (const width of [390, 768, 1100]) {
    const { page, card } = await open({ viewport: { width, height: 844 } });
    const over = await card("debate").evaluate((e) => [...e.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().right > e.getBoundingClientRect().right).length);
    check(`幅 ${width}: ボタンがはみ出さない`, over === 0, over);
    await card("debate").screenshot({ path: `${OUT}/debate-${width}.png` });
    if (width === 768) {
      await page.addScriptTag({ content: "window.print = () => {}" });
      await button(card("debate"), "PDFダウンロード").click();
      await page.emulateMedia({ media: "print" });
      check("印刷: ボタンが写らない", (await card("debate").locator("button:visible").count()) === 0);
      await page.screenshot({ path: `${OUT}/print.png`, fullPage: true });
    }
  }
  await browser.close();
  console.log(`${ng} NG`); process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
