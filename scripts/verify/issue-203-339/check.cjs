const { chromium } = require("playwright");
const PORT = process.env.PORT || "5199",
  OUT = process.env.OUT || ".";
const T = "650000000000000000000001",
  Q = "650000000000000000000002",
  D = "650000000000000000000101";
const md = `いくつかの案を**比べて**みます。朝は10~20人、夕方は30~40人が使っています。

| 案 | 費用 | 良い点 | 困る点 |
|---|---|---|---|
| 予約制バス | 中くらい | 必要なときだけ走る | 電話が苦手な方には使いにくい |
| 路線の延長 | 高い | 今の使い方のまま | 運転手が足りない |

次の点はいかがですか。
1. 朝の便を増やす
2. 予約を**電話でも**受ける
   - 平日のみ
   - 『制度要領.pdf』にも書かれています

[資料1-段落1]: 市内在住の方が対象です
![図](https://img.invalid/leak.png)
どれが近いですか？`;
const plain =
  "一行目の返事です。\n二行目も、続けて読めます。\n\n段落を分けた文です。";
const results = [];
const check = (n, ok, extra = "") => {
  results.push(ok);
  console.log(ok ? "OK" : "NG", n, extra);
};
(async () => {
  const b = await chromium.launch();
  for (const [name, vp, status] of [
    ["pc", { width: 1400, height: 900 }, "active"],
    ["sp", { width: 375, height: 740 }, "active"],
    ["closed", { width: 1400, height: 900 }, "closed"],
    ["closed-sp", { width: 375, height: 740 }, "closed"],
  ]) {
    const p = await b.newPage({ viewport: vp });
    const ext = [];
    const sent = [];
    await p.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.port === PORT && !u.pathname.startsWith("/api"))
        return r.continue();
      if (u.hostname === "img.invalid") ext.push(u.href);
      if (!u.pathname.startsWith("/api")) return r.abort();
      const j = (x) =>
        r.fulfill({
          status: 200,
          contentType: "application/json",
          headers: {
            "access-control-allow-origin": "*",
            "access-control-allow-headers": "*",
          },
          body: JSON.stringify(x),
        });
      if (r.request().method() === "OPTIONS") return j({});
      if (r.request().method() === "POST") {
        sent.push(u.pathname);
        return j({ response: "はい", threadId: "t", userId: "u" });
      }
      const a = u.pathname;
      const theme = {
        _id: T,
        title: "地域の交通を考える",
        description: "バスの減便について",
        status,
        tags: [],
      };
      if (a.endsWith("/site-config"))
        return j({
          _id: "c",
          title: "確認用サイト",
          aboutMessage: "",
          requireLogin: false,
        });
      if (a.includes("/users/"))
        return j({ displayName: "確認", profileImagePath: null });
      if (a.includes("/chat/thread"))
        return j({
          threadId: "t",
          messages: [
            { role: "user", content: "バスが**減って**困っています" },
            { role: "assistant", content: plain },
            { role: "assistant", content: md },
          ],
        });
      if (a.endsWith("/reference-documents"))
        return j({
          documents: [
            {
              _id: D,
              fileName: "制度要領.pdf",
              fileType: "pdf",
              charCount: 60,
              updatedAt: "2026-12-02T09:00:00.000Z",
              sourceGuide: null,
            },
          ],
        });
      if (a.endsWith("/transparency"))
        return j({ enabled: false, stages: [], changeLogs: [] });
      if (a.endsWith("/details"))
        return j({
          question: {
            _id: Q,
            questionText: "どうすれば通院の足を保てるか？",
            tagLine: "通院の足",
            tags: [],
            voteCount: 1,
          },
          debateData: {
            axes: [
              {
                title: "費用",
                options: [{ label: "税で", description: "説明" }],
              },
            ],
            agreementPoints: ["a"],
            disagreementPoints: ["b"],
          },
          relatedProblems: [],
          relatedSolutions: [],
          reportExample: null,
          visualReport: null,
          participantCount: 1,
          dialogueCount: 1,
        });
      if (a.endsWith("/detail"))
        return j({
          theme,
          keyQuestions: [
            {
              _id: Q,
              questionText: "どうすれば通院の足を保てるか？",
              tagLine: "通院の足",
              tags: [],
              voteCount: 1,
              issueCount: 1,
              solutionCount: 1,
            },
          ],
          issues: [{ _id: "i1", statement: "便が減った", isMine: false }],
          solutions: [],
          withdrawnQuestions: [],
          otherOpinions: null,
        });
      if (a === `/api/themes/${T}`) return j(theme);
      return j([]);
    });
    await p.addInitScript(() => {
      window.__printed = 0;
      window.print = () => {
        window.__printed++;
      };
    });
    await p.goto(`http://localhost:${PORT}/themes/${T}`);
    await p.getByText("寄せられた意見").first().waitFor({ timeout: 8000 });
    if (name === "sp")
      await p.getByRole("button", { name: "AIと対話を開始する" }).click();
    await p.waitForTimeout(1500);
    if (status === "active") {
      const table = p.locator("table");
      check(name + ": 表になる", (await table.count()) === 1);
      check(
        name + ": 番号付きと入れ子の箇条書き",
        (await p.locator("ol li").count()) === 4
      );
      check(
        name + ": 参加者の発言の ** はそのまま",
        (await p.getByText("バスが**減って**困っています").count()) === 1
      );
      check(name + ": 画像を取りに行かない", ext.length === 0);
      check(
        name + ": 引用で始まる行が残る",
        (await p.getByText("[資料1-段落1]: 市内在住の方が対象です").count()) ===
          1
      );
      check(
        name + ": 資料名がボタン",
        (await p
          .getByRole("button", { name: "参考資料「制度要領.pdf」を開く" })
          .count()) >= 1
      );
      check(
        name + ": 入力欄と送信に名前",
        (await p.getByRole("textbox", { name: "AIへのメッセージ" }).count()) ===
          1 && (await p.getByRole("button", { name: "送信" }).count()) === 1
      );
      const over =
        (await table.count()) === 0
          ? {}
          : await table.evaluate((t) => {
              const w = t.parentElement.getBoundingClientRect();
              const bubble = t.closest(".rounded-2xl").getBoundingClientRect();
              return {
                wrap: Math.round(w.width),
                bubble: Math.round(bubble.width),
                right: Math.round(bubble.right),
                vw: innerWidth,
                doc: document.documentElement.scrollWidth,
              };
            });
      check(
        name + ": 表が画面からはみ出さない",
        over.right <= over.vw &&
          over.doc <= over.vw &&
          over.wrap <= over.bubble,
        JSON.stringify(over)
      );
      check(
        name + ": lang と拡大",
        await p.evaluate(
          () =>
            document.documentElement.lang === "ja" &&
            !document
              .querySelector("meta[name=viewport]")
              .content.includes("maximum-scale")
        )
      );
    } else {
      check(
        name + ": 477 終了したテーマに定型ボタンも入力欄も無い",
        (await p
          .getByRole("button", { name: /を変える|対話を終わる|AIと対話/ })
          .count()) === 0 &&
          (await p.getByRole("textbox").count()) === 0 &&
          (await p.getByText(/無効化されています/).count()) > 0 &&
          sent.length === 0
      );
    }
    await p.screenshot({ path: `${OUT}/${name}.png` });
    if (name === "pc") {
      await p.goto(`http://localhost:${PORT}/themes/${T}/questions/${Q}`);
      const nav = p
        .getByRole("navigation")
        .filter({ hasText: "テーマ一覧" })
        .first();
      await nav.waitFor({ timeout: 8000 });
      check(
        "336 論点ページのパンくずにテーマ名",
        (await nav.innerText()).includes("地域の交通を考える"),
        (await nav.innerText()).replace(/\n/g, " ")
      );
      await p.getByRole("button", { name: "すべてダウンロード" }).click();
      await p.waitForTimeout(1500);
      check(
        "217 ダウンロードで印刷画面を開く",
        (await p.evaluate(() => window.__printed)) === 1
      );
    }
    await p.close();
  }
  await b.close();
  console.log(results.filter((x) => !x).length + " NG / " + results.length);
  if (results.includes(false)) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
