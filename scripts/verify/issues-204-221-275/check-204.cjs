// 会話の始め方の案内（issue 204）を、本物の画面で確かめる。API だけを差し替える
const { chromium } = require("playwright");
const PORT = process.env.PORT || "5204";
const OUT = process.env.OUT || ".";
const T = "650000000000000000000001";
const Q = "650000000000000000000002";
const GUIDE = "思いついたことを、そのまま書いて大丈夫です。";
const STARTERS = ["何から話せばいいか教えて", "困っていることを話したい", "アイデアを話したい"];
const THEME = `/themes/${T}`;
const QUESTION = `${THEME}/questions/${Q}`;
const PC = { width: 1400, height: 900 };
const SP = { width: 375, height: 667 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ng = 0;
const check = (name, ok, extra = "") => {
  if (!ok) ng++;
  console.log(ok ? "OK" : "NG", name, ok ? "" : extra);
};

(async () => {
  const browser = await chromium.launch();
  const open = async (path, viewport, o = {}) => {
    const { status = "active", history = [], historyDelay = 0, historyFails = false, themeDelay = 0, withdrawn = false, state } = o;
    const page = await browser.newPage({ viewport });
    page.setDefaultTimeout(20000);
    const sent = [];
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    // 一瞬でも案内が出たかを記録する
    await page.addInitScript(([guide, st]) => {
      if (st && !history.state) history.replaceState({ usr: st, key: "k", idx: 0 }, "");
      window.guideSeen = 0;
      new MutationObserver(() => {
        if (document.body?.textContent.includes(guide)) window.guideSeen++;
      }).observe(document, { childList: true, subtree: true, characterData: true });
    }, [GUIDE, state]);
    const theme = { _id: T, title: "地域の交通を考える", description: "通院や買い物の足をどう保つかを話し合います。", status, tags: [] };
    const question = { _id: Q, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院の足", tags: [], voteCount: 0, ...(withdrawn ? { status: "withdrawn", withdrawal: { reason: "重複のため", withdrawnAt: "2026-12-01T01:00:00.000Z" } } : {}) };
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.port !== PORT) return route.abort();
      const p = url.pathname;
      if (!p.startsWith("/api")) return route.continue();
      const json = (x, s = 200) => route.fulfill({ status: s, json: x }).catch(() => {});
      if (route.request().method() === "POST") {
        sent.push(route.request().postDataJSON());
        await sleep(300);
        return json({ response: "ありがとうございます。普段の移動で気になることはありますか？", threadId: "t", userId: "u" });
      }
      if (p.endsWith("/site-config")) return json({ _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false });
      if (p.includes("/users/")) return json({ displayName: "確認", profileImagePath: null });
      if (p.includes("/chat/thread") || /\/thread/.test(p)) {
        await sleep(historyDelay);
        if (historyFails) return json({ message: "x" }, 500);
        return json({ threadId: history.length ? "t" : null, themeId: T, messages: history });
      }
      if (p.endsWith("/reference-documents")) return json({ documents: [] });
      if (p.endsWith("/transparency")) return json({ enabled: false, stages: [], changeLogs: [] });
      if (p.endsWith("/details")) return json({ question, relatedProblems: [], relatedSolutions: [], debateData: null, reportExample: null, visualReport: null });
      if (p.endsWith("/detail")) {
        await sleep(themeDelay);
        return json({ theme, keyQuestions: [question], issues: [], solutions: [], withdrawnQuestions: [], otherOpinions: null });
      }
      return json([]);
    });
    await page.goto(`http://localhost:${PORT}${path}`);
    return { page, sent, errors, guide: page.getByText(GUIDE), seen: () => page.evaluate(() => window.guideSeen) };
  };
  // Vite の最初の変換を済ませておく
  await (await open(THEME, PC)).page.close();
  const shot = (page, name) => page.screenshot({ path: `${OUT}/${name}.png` });

  await Promise.all([["theme", THEME], ["question", QUESTION]].flatMap(([id, path]) => [["pc", PC], ["sp", SP]].map(async ([size, vp]) => {
    const n = `${id}-${size}`;
    const { page, sent, errors, guide, seen } = await open(path, vp, { historyDelay: 1200 });
    const launcher = page.getByRole("button", { name: "AIと対話を開始する" });
    if (size === "sp") await launcher.click();
    await page.getByLabel("AIへのメッセージ").waitFor();
    check(`${n}: 読み込み中は出ない`, (await seen()) === 0);
    await guide.waitFor();
    await page.waitForTimeout(700);
    await shot(page, `${n}-1-start`);
    for (const s of STARTERS) {
      const box = await page.getByRole("button", { name: s, exact: true }).boundingBox();
      check(`${n}: 「${s}」が画面の中にある`, box && box.x >= 0 && box.x + box.width <= vp.width && box.y + box.height <= vp.height, JSON.stringify(box));
    }
    await page.getByLabel("AIへのメッセージ").fill("書きかけ");
    const target = page.getByRole("button", { name: STARTERS[1], exact: true });
    await target.hover();
    await page.waitForTimeout(200);
    if (n === "theme-pc") await shot(page, `${n}-hover`);
    await target.dblclick({ noWaitAfter: true });
    check(`${n}: 押したらすぐ消える`, (await guide.count()) === 0);
    await page.getByText("普段の移動で気になること").waitFor();
    check(`${n}: 続けて2回押しても1回だけ送る`, sent.length === 1 && sent[0].message === STARTERS[1], JSON.stringify(sent));
    check(`${n}: 書きかけの文が残る`, (await page.getByLabel("AIへのメッセージ").inputValue()) === "書きかけ");
    await page.waitForTimeout(1100);
    await shot(page, `${n}-2-sent`);
    if (size === "sp") {
      await page.keyboard.press("Escape");
      await launcher.click();
      check(`${n}: 閉じて開き直しても出ない`, (await guide.count()) === 0);
    }
    check(`${n}: 例外なし`, errors.length === 0, errors.join());
    await page.close();
  })));

  const spoken = [{ role: "user", content: "送迎が足りません" }, { role: "assistant", content: "どの時間帯ですか？" }];
  const opinionStart = { origin: { type: "problem", id: "650000000000000000000009", reaction: "agree" }, opinionText: "送迎が足りない" };
  await Promise.all([
    ["theme-履歴あり", THEME, { history: spoken, historyDelay: 300 }, "送迎が足りません"],
    ["question-履歴あり", QUESTION, { history: spoken, historyDelay: 300 }, "送迎が足りません"],
    ["theme-募集終了", THEME, { status: "closed" }, "無効化されています"],
    ["question-募集終了（テーマの取得が遅い）", QUESTION, { status: "closed", themeDelay: 1000 }, "無効化されています"],
    ["question-取り下げ", QUESTION, { withdrawn: true }, "管理者が取り下げました"],
    ["question-意見を起点（テーマの取得が遅い）", QUESTION, { state: { opinionStart }, themeDelay: 800 }, "私もそう思う"],
  ].map(async ([n, path, o, text]) => {
    const { page, seen } = await open(path, PC, o);
    await page.getByText(text).first().waitFor();
    await page.waitForTimeout(1000);
    check(`${n}: 一瞬も出ない`, (await seen()) === 0, `${await seen()} 回`);
    if (n === "theme-募集終了") await shot(page, "theme-pc-closed");
    await page.close();
  }));

  for (const [id, path] of [["theme", THEME], ["question", QUESTION]]) {
    const { page, sent, guide } = await open(path, PC, { historyFails: true });
    await guide.waitFor({ timeout: 20000 });
    await page.getByRole("button", { name: STARTERS[0], exact: true }).click();
    await page.getByText("普段の移動で気になること").waitFor();
    check(`${id}: 履歴の取得に失敗しても始められる`, sent.length === 1);
    await page.close();
  }
  await browser.close();
  console.log(`${ng} NG`);
  process.exitCode = ng ? 1 : 0;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
