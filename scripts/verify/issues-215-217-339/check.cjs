// 論点まとめ・意見まとめの Markdown のコピーと保存を、本物の Chromium のクリップボードとダウンロードで確かめる（Issue 217）
const { chromium } = require("playwright");
const fs = require("fs");
const PORT = process.env.PORT || "5217", OUT = process.env.OUT || ".", SHOTS = process.env.SHOTS || OUT;
const T = "650000000000000000000001", Q = "650000000000000000000002";
const debateData = {
  createdAt: "2026-12-24T16:05:00.000Z",
  axes: [{ title: "便を増やすか、予約制にするか", options: [
    { label: "便を増やす", description: "予約が苦手な人も使える。" },
    { label: "予約制にする", description: "費用を抑えられる。" } ] }],
  agreementPoints: ["通院の足は欠かせない。"], disagreementPoints: ["付き添いの人の運賃を無料にするか。"],
};
const reportExample = { createdAt: "2026-12-26T03:30:00.000Z", introduction: "通院の足についての声が集まりました。", issues: [{ title: "便の少なさ", description: "午前の便が 1 本しかない。\n# 見出しではない" }] };
const visualReport = `<!DOCTYPE html><html><body style="background:linear-gradient(#def,#fff);font-family:sans-serif"><h1>通院の足</h1><p>便の少なさ</p></body></html>`;
// 関連度は API の順とわざと変える。画面で最初に見えるのは 4 件だけ
const op = (id, statement, relevanceScore, o = {}) => ({ _id: `65000000000000000000a${id}`, statement, relevanceScore, ...o });
const problems = [op("001", "午前の便が 1 本しかない", 0.82), op("002", "# 停留所まで *坂道* で遠い", 0.95), op("003", "雪の日は歩けない", 0.81), op("004", "付き添いの家族が仕事を休む", 0.9, { isMine: true })];
const solutions = [op("011", "予約制の乗り合いタクシーを走らせる", 0.84), op("012", "病院の予約と便の時刻を合わせる", 0.97), op("013", "1. 近所で車を出し合う", 0.83)];
const WANT_LIST = "### 課題（4件）\n\n- \\# 停留所まで \\*坂道\\* で遠い\n- 付き添いの家族が仕事を休む\n- 午前の便が 1 本しかない\n- 雪の日は歩けない\n\n### 対策（3件）\n\n- 病院の予約と便の時刻を合わせる\n- 予約制の乗り合いタクシーを走らせる\n- 1\\. 近所で車を出し合う\n";
const doc = { _id: "650000000000000000000d01", fileName: "交通計画.pdf", fileType: "pdf", charCount: 1234, updatedAt: "2026-12-01T00:00:00.000Z", sourceGuide: { summary: "バスの計画の要約", topics: ["バス"] } };
const stage = { id: "s", name: "課題の抽出", description: "対話から課題を取り出す", defaultModel: "m", defaultPrompt: "p", sourceFile: "f", order: 1, model: "m", prompt: "あなたは抽出をします" };
const topOpinions = [...Array(8)].map((_, i) => ({ id: `o${i}`, type: "problem", text: `意見 ${i}`, authorName: "匿名", questionTagline: "通院の足", questionId: Q, themeId: T, themeName: "地域の交通", createdAt: "2026-12-20T00:00:00.000Z" }));
const topQuestions = [...Array(8)].map((_, i) => ({ _id: `65000000000000000000b00${i}`, questionText: `論点 ${i} をどうするか？`, tagLine: `論点 ${i}`, tags: [], themeId: T, issueCount: 1, solutionCount: 1, likeCount: 0, createdAt: "2026-12-20T00:00:00.000Z" }));
const redaction = { reason: "個人情報が入っていたため", redactedAt: "2026-12-24T16:00:00.000Z" };
const theme = { _id: T, title: "地域の交通を考える", description: "", status: "active", tags: [] };
const base = { _id: Q, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院/足", tags: [], voteCount: 0 };
const respond = (path, o) => {
  const withdrawal = { reason: "重複していたため", withdrawnAt: "2026-12-24T16:00:00.000Z" };
  // 文を伏せた論点では、API が文・見出し・タグとレポートを返さない（questionController.ts と同じ形）
  if (o.redacted && path.endsWith("/details")) return { question: { _id: Q, themeId: T, status: "withdrawn", withdrawal, redaction, voteCount: 0 }, relatedProblems: problems, relatedSolutions: solutions, debateData: null, reportExample: null, visualReport: null, visualReportCreatedAt: null };
  if (path.endsWith("/top-page-data")) return { latestThemes: [theme], latestQuestions: topQuestions, latestOpinions: topOpinions };
  if (path.endsWith("/transparency")) return { showTransparency: true, stages: [stage], changeLogs: [], documentChangeLogs: [] };
  if (o.docs && path.endsWith("/reference-documents")) return { documents: [doc] };
  const question = o.withdrawn ? { ...base, status: "withdrawn", withdrawal: { reason: "重複していたため", withdrawnAt: "2026-12-24T16:00:00.000Z" } } : base;
  if (path.endsWith("/site-config")) return { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
  if (path.includes("/users/")) return { displayName: "確認", profileImagePath: null };
  if (path.includes("/chat/thread")) return { threadId: "t", messages: [] };
  if (path.endsWith("/reference-documents")) return { documents: [] };
  if (path.endsWith("/details")) return { question, relatedProblems: o.empty ? [] : problems, relatedSolutions: o.empty ? [] : solutions, debateData: o.empty ? { axes: [], agreementPoints: [], disagreementPoints: [] } : debateData, reportExample: o.empty ? null : reportExample, visualReport: o.empty ? null : visualReport, visualReportCreatedAt: o.empty ? null : "2026-12-27T15:00:00.000Z" };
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
    const context = await browser.newContext({ viewport: o.viewport || { width: 1400, height: 1000 }, acceptDownloads: true, timezoneId: o.tz });
    if (!o.insecure) await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: host });
    const page = await context.newPage();
    page.setDefaultTimeout(8000); page.setDefaultNavigationTimeout(25000);
    page.on("pageerror", (e) => check("例外", false, e.message));
    page.messages = [];
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) page.messages.push(m.text()); });
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.startsWith("/api")) return route.fulfill({ json: respond(url.pathname, o), headers: { "access-control-allow-origin": "*" } });
      if (url.hostname === "idobata.test") return route.fulfill({ response: await route.fetch({ url: `http://localhost:${PORT}${url.pathname}${url.search}`, headers: { ...route.request().headers(), host: `localhost:${PORT}` } }) });
      return url.port === PORT ? route.continue() : route.abort();
    });
    await page.goto(`${host}${o.path || `/themes/${T}/questions/${Q}`}`);
    await page.locator(o.ready || '[data-print-section="debate"]').first().waitFor();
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
  // ---- 意見の一覧のコピーと保存（Issue 217 の続き） ----
  const opinions = (page) => page.locator("div.mb-8").filter({ has: page.getByRole("heading", { name: "ほかの人の意見" }) });
  const copyList = async (page) => {
    await button(opinions(page), "Markdownをコピー").click();
    await opinions(page).getByText("コピーしました").waitFor();
    return paste(page);
  };
  {
    const { page } = await open();
    const s = opinions(page);
    check("意見一覧: 畳んだ画面には 4 件だけ", (await s.locator("p").count()) === 4, await s.locator("p").allTextContents());
    const text = await copyList(page);
    check("意見一覧: 畳んでいても全件が関連度の順", text === `# どうすれば通院の足を保てるか？\n\n- テーマ: 地域の交通を考える\n- 元のページ: <http://localhost:${PORT}/themes/${T}/questions/${Q}>\n\n## 意見一覧\n\n${WANT_LIST}`, text);
    const [d] = await Promise.all([page.waitForEvent("download"), button(s, "Markdownで保存").click()]);
    check("意見一覧: ファイル名", d.suggestedFilename() === "通院_足_意見一覧.md", d.suggestedFilename());
    const saved = fs.readFileSync(await d.path(), "utf8");
    check("意見一覧: 保存した中身がコピーと同じ", saved === text, saved);
    fs.writeFileSync(`${OUT}/opinion-list.md`, saved);
    await s.screenshot({ path: `${SHOTS}/opinions-pc.png` });
    await button(s, /もっと見る/).click();
    // 画面のカードの順と、課題・対策それぞれの順が合うか
    const shown = await s.locator("p").allTextContents();
    const pick = (list) => shown.filter((t) => list.some((x) => x.statement === t));
    const md = (h) => text.split(h)[1].split("###")[0].split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2).replace(/\\/g, ""));
    check("意見一覧: 開いた画面の順と同じ", shown.length === 7 && pick(problems).join() === md("### 課題（4件）").join() && pick(solutions).join() === md("### 対策（3件）").join(), shown);
    check("意見一覧: 開いてもコピーの中身は同じ", (await copyList(page)) === text);
  }
  {
    const { page } = await open({ insecure: true });
    check("意見一覧: HTTP のホスト名でもコピーできる", (await copyList(page)).endsWith(WANT_LIST));
  }
  {
    const { page } = await open({ withdrawn: true });
    const text = await copyList(page);
    check("意見一覧: 取り下げた論点の注記", text.includes("> この論点は、2026年12月25日に管理者が取り下げました。理由: 重複していたため") && text.endsWith(WANT_LIST), text);
  }
  {
    const { page } = await open({ redacted: true });
    const text = await copyList(page);
    check("意見一覧: 伏せた論点", text.startsWith("# この論点の文は、管理者が伏せました\n") && text.includes("取り下げました") && text.endsWith(WANT_LIST), text);
    const [d] = await Promise.all([page.waitForEvent("download"), button(opinions(page), "Markdownで保存").click()]);
    check("意見一覧: 伏せた論点のファイル名", d.suggestedFilename() === "この論点の文は、管理者が伏せました_意見一覧.md", d.suggestedFilename());
    check("作成日時: 伏せた論点では出ない", (await page.locator("[data-print-section] time").count()) === 0);
    await page.screenshot({ path: `${SHOTS}/redacted-pc.png`, fullPage: true });
  }
  {
    const { page } = await open({ empty: true });
    for (const n of ["Markdownをコピー", "Markdownで保存"]) check(`意見一覧: 0 件なら「${n}」を押せない`, await button(opinions(page), n).isDisabled());
    check("作成日時: 未生成なら出ない", (await page.locator("[data-print-section] time").count()) === 0);
    await page.screenshot({ path: `${SHOTS}/empty-pc.png`, fullPage: true });
  }

  // ---- レポートを作った日時（Issue 215）。端末の時間帯が違っても日本時間 ----
  const DATES = { debate: "2026年12月25日 01:05 に作成", opinion: "2026年12月26日 12:30 に作成", illustration: "2026年12月28日 00:00 に作成" };
  for (const [label, o] of [["PC", { tz: "America/New_York" }], ["mobile", { viewport: { width: 390, height: 844 } }]]) {
    const { page, card } = await open(o);
    for (const [s, want] of Object.entries(DATES)) {
      const got = await card(s).locator("time").allTextContents();
      check(`作成日時: ${label} ${s}`, got.length === 1 && got[0] === want, got);
      await card(s).screenshot({ path: `${SHOTS}/card-${s}-${label}.png` });
    }
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(`横にはみ出さない: ${label}`, over <= 0, over);
    if (label === "mobile") {
      await button(opinions(page), "Markdownをコピー").click();
      await opinions(page).getByText("コピーしました").waitFor();
      await opinions(page).screenshot({ path: `${SHOTS}/opinions-mobile.png` });
    }
    await page.screenshot({ path: `${SHOTS}/page-${label}.png`, fullPage: true });
  }

  // ---- 印刷。window.print だけ止め、同じ状態を本物の PDF にする ----
  const printing = [["PDFダウンロード", "debate"], ["PDFダウンロード", "illustration"], ["すべてダウンロード", "all"]].map(async ([name, target]) => {
    const { page, card } = await open();
    await page.evaluate(() => { window.print = () => {}; });
    await button(target === "all" ? page : card(target), name).click();
    check(`印刷 ${target}: 対象`, (await page.evaluate(() => document.body.dataset.printTarget)) === target);
    await page.emulateMedia({ media: "print" });
    check(`印刷 ${target}: 意見の一覧とボタンが写らない`, !(await opinions(page).isVisible()) && (await page.locator("button:visible").count()) === 0);
    await page.pdf({ path: `${OUT}/print-${target}.pdf`, format: "A4" });
  });

  // ---- 読み上げソフト向けの名前（Issue 339）。スマホの幅 ----
  const phone = { viewport: { width: 390, height: 844 }, docs: true };
  const unnamed = async (page, where) => {
    const snap = await page.locator("body").ariaSnapshot();
    const bad = snap.split("\n").filter((l) => /^\s*- (button|link|dialog|textbox)(:| \[|$)/.test(l));
    check(`名前の無いボタン等が無い: ${where}`, bad.length === 0, bad);
  };
  // 名前がちょうど want で、名前の元の見出しが 1 つだけか。説明の参照先が欠けていないか。Radix の警告が出ていないか
  const dialog = async (page, want, where) => {
    const d = page.getByRole("dialog", { name: want, exact: true });
    await d.waitFor();
    const got = await d.evaluate((e) => {
      const id = e.getAttribute("aria-labelledby"), desc = e.getAttribute("aria-describedby");
      return { titles: document.querySelectorAll(`[id="${id}"]`).length, h2: [...e.querySelectorAll("h2")].map((h) => h.textContent), old: e.textContent.includes("Sheet Dialog"), brokenDesc: !!desc && !document.getElementById(desc) };
    });
    check(`${where}: 名前「${want}」、題は 1 つ`, (await page.getByRole("dialog").count()) === 1 && got.titles === 1 && got.h2.length === 1 && !got.old && !got.brokenDesc, got);
    const warned = page.messages.filter((m) => /DialogTitle|DialogContent|Description/.test(m));
    check(`${where}: Radix の警告が無い`, warned.length === 0, warned);
    await unnamed(page, where);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${SHOTS}/${where}-mobile.png` });
    return d;
  };
  const named = [async () => {
    const { page } = await open({ ...phone, path: "/top", ready: 'h2:text("新着の意見")' });
    const next = page.getByRole("button", { name: /^次の(重要論点|意見)へ$/ }), prev = page.getByRole("button", { name: /^前の(重要論点|意見)へ$/ });
    check("トップ: 「次の重要論点へ」「次の意見へ」があり、「前の…」はまだ無い", (await page.getByRole("button", { name: "次の重要論点へ", exact: true }).count()) === 1 && (await page.getByRole("button", { name: "次の意見へ", exact: true }).count()) === 1 && (await prev.count()) === 0, [await next.count(), await prev.count()]);
    await unnamed(page, "トップ");
    for (const i of [0, 1]) { await next.nth(i).click(); await prev.nth(i).waitFor(); }
    check("トップ: 送ると「前の重要論点へ」「前の意見へ」が出る", (await prev.count()) === 2);
    await page.evaluate(() => scrollTo(0, 0));
    await page.getByRole("button", { name: "メニューを開く", exact: true }).click();
    const d = await dialog(page, "メニュー", "menu");
    await d.getByRole("button", { name: "メニューを閉じる", exact: true }).click();
    await d.waitFor({ state: "hidden" });
    check("menu: 閉じるとボタンに戻る", await page.evaluate(() => document.activeElement?.getAttribute("aria-label") === "メニューを開く"));
  }, async () => {
    const { page } = await open(phone);
    await unnamed(page, "論点のページ");
    check("対話参加人数のボタンの名前", (await page.getByRole("button", { name: "対話参加人数について", exact: true }).count()) === 1);
    await page.getByRole("button", { name: "AIと対話を開始する" }).click();
    await dialog(page, "AIチャット対話", "chat");
  }, async () => {
    const { page } = await open({ ...phone, path: `/themes/${T}`, ready: 'button:has-text("交通計画.pdf")' });
    await page.getByRole("button", { name: /交通計画\.pdf/ }).click();
    const d = await dialog(page, "交通計画.pdf", "reference");
    await d.getByRole("button", { name: "閉じる", exact: true }).click();
    await d.waitFor({ state: "hidden" });
    await page.getByRole("button", { name: /パイプラインの詳細を見る/ }).click();
    await page.getByRole("button", { name: "プロンプトを見る" }).click();
    const p = await dialog(page, "課題の抽出 - プロンプト", "prompt");
    await p.getByRole("button", { name: "閉じる", exact: true }).click();
    await p.waitFor({ state: "hidden" });
  }].map((f) => f());
  await Promise.all([...printing, ...named]);
  await browser.close();
  console.log(`${ng} NG`); process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
