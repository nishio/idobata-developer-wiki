// main だけの機能: 書き出し→取り込み→違う文の下書きで作り直し・破棄・公開・取り下げ、クラスタリング方式、会話の詳細、取り込みデータのあるテーマの書き出し
const { chromium, V, api, theme, open, text, shot, NAME } = require("./admin-content-lib.cjs"); const fs = require("fs");
(async () => {
  const b = await chromium.launch(); const v = "main"; const say = (...a) => console.log(...a);
  const id = await theme(v, NAME, 8), src = await theme(v, NAME + " 終了", 3); const one = (s) => s.replace(/\s+/g, " ");
  const msg = async (g) => (await text(g)).split("\n").filter((l) => /生成しました|作れません|失敗|件を(公開|破棄)|重要論点一覧/.test(l)).join(" / "); const gen = (g) => g.getByRole("button", { name: /^生成する$|^作り直す$/ }).first();
  let g = await open(b, v, "/themes"); const row = (t) => g.locator("tr").filter({ has: g.locator("td", { hasText: new RegExp("^" + t + "$") }) }).first();
  await row(NAME).getByRole("button", { name: "エクスポート" }).click(); await g.getByRole("button", { name: "エクスポート実行" }).click(); await g.waitForTimeout(1500); say("取り込みデータのあるテーマの書き出し:", g.log.join(" | ")); await g.getByRole("button", { name: "キャンセル" }).click();
  await row(NAME + " 終了").getByRole("button", { name: "エクスポート" }).click(); const [dl] = await Promise.all([g.waitForEvent("download", { timeout: 8000 }), g.getByRole("button", { name: "エクスポート実行" }).click()]);
  const j = JSON.parse(fs.readFileSync(await dl.path(), "utf8")); say("書き出し", dl.suggestedFilename(), Object.entries(j).filter(([, x]) => Array.isArray(x) && x.length).map(([k, x]) => k + ":" + x.length).join(" "));
  j.theme.title = NAME + " 取込"; j.sharpQuestions.forEach((q, i) => { q.questionText = "前からある論点" + i; q.tagLine = "前の見出し" + i; });
  const p = "/tmp/claude-1000/s/578773865295/scratchpad/admin-content-import.json"; fs.writeFileSync(p, JSON.stringify(j)); const D = () => g.getByRole("dialog");
  await g.getByRole("button", { name: "テーマをインポート" }).click(); await g.setInputFiles("input[type=file]", p); await g.waitForTimeout(500); say("取り込み前:", one(await D().innerText())); await g.getByRole("button", { name: "インポート実行" }).click(); await g.waitForTimeout(2500); say("取り込み後:", one(await D().innerText()), g.log.slice(-1)); await g.getByRole("button", { name: "閉じる" }).click();
  await row(NAME + " 取込").getByRole("button", { name: "編集" }).click(); await g.waitForTimeout(1200); const n = g.url().match(/themes\/(\w+)/)[1]; say("公開へ", (await api(v, "PUT", "/themes/" + n, { status: "active" })).s); await g.getByRole("tab", { name: "重要論点" }).click();
  say("直後:", await msg(g)); await gen(g).click(); await g.waitForTimeout(2500); say("作り直し:", await msg(g)); await gen(g).click(); await g.waitForTimeout(400); say("二度目の確認:", one(await D().innerText())); await D().getByRole("button", { name: "キャンセル" }).click();
  await g.getByRole("button", { name: "下書きを破棄" }).click(); await g.getByRole("button", { name: "破棄する" }).click(); await g.waitForTimeout(1500); say("破棄:", await msg(g));
  await gen(g).click(); await g.waitForTimeout(2500); await g.getByRole("button", { name: "下書きをまとめて公開" }).click(); await g.waitForTimeout(300); say("公開の確認:", one(await D().innerText())); await g.getByRole("button", { name: "公開する" }).click(); await g.waitForTimeout(2000); say("公開:", await msg(g)); await shot(g, "main-withdrawn");
  const w = g.locator("tbody tr", { hasText: "取り下げ済み" }).first(); say("取り下げた行:", one(await w.innerText()), "更新ボタン無効", (await w.getByRole("button").evaluateAll((x) => x.map((e) => e.disabled))).join());
  say("参加者の API:", (await (await fetch(`${V.main.user}/api/themes/${n}/questions`)).json()).map((q) => q.questionText.slice(0, 9) + ":" + q.status).join(" "));
  g = await open(b, v, `/themes/${id}/threads`); await g.locator("tbody tr").first().click(); await g.waitForTimeout(800); say("会話の詳細:", one(await D().innerText()), g.log.join(" | ")); await shot(g, "main-thread-detail");
  g = await open(b, v, `/themes/${id}?tab=questions`); say("生成方法の選択:", await g.locator("#questionGenerationMethod").inputValue()); await g.selectOption("#questionGenerationMethod", "clustering"); await g.waitForTimeout(800); await gen(g).click(); await g.waitForFunction(() => !/生成中/.test(document.body.innerText), null, { timeout: 45000 }).catch(() => say("45 秒でも終わらない")); say("クラスタリング方式:", await msg(g), g.log.filter((x) => /generate-q/.test(x)).join());
  await g.selectOption("#questionGenerationMethod", "llm"); await g.waitForTimeout(800); await b.close();
})().catch((e) => { console.log("ERROR", e.message.slice(0, 600)); process.exit(1); });
