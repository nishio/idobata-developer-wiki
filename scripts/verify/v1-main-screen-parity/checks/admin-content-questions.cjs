// 論点の生成・一覧・3 種のレポート生成のボタンを、v1 と main で一覧→編集の順に画面から押し、結果が API に出るまで見る
const { chromium, V, sleep, api, theme, open, text, shot, NAME } = require("./admin-content-lib.cjs");
(async () => {
  const b = await chromium.launch();
  await Promise.all(["v1", "main"].map(async (v) => {
    const o = []; const say = (...a) => o.push(a.join(" "));
    try {
      const id = await theme(v, NAME, 8);
      say("theme", id, "problems", (await api(v, "GET", `/themes/${id}/problems`)).j.length, "solutions", (await api(v, "GET", `/themes/${id}/solutions`)).j.length);
      const g = await open(b, v, "/themes");
      await g.locator("tr", { hasText: NAME }).first().getByRole("button", { name: "編集" }).click();
      await g.waitForTimeout(1500);
      if (v === "main") await g.getByRole("tab", { name: "重要論点" }).click();
      await g.waitForTimeout(500);
      say("--- 生成前\n" + (await text(g)));
      const gen = g.getByRole("button", { name: /^(さらに)?生成する$|^作り直す$/ });
      say("生成ボタン:", await gen.innerText());
      await gen.click(); await g.waitForTimeout(600);
      const dlg = g.getByRole("dialog"); if (await dlg.count()) { say("確認:", (await dlg.innerText()).replace(/\n/g, " ")); await dlg.getByRole("button", { name: "作り直す" }).click(); }
      await g.waitForTimeout(1500); say("--- 生成直後\n" + (await text(g)).slice(-1800)); await g.waitForTimeout(6000);
      await shot(g, v + "-questions"); say("--- 7 秒後\n" + (await text(g)).slice(-1500));
      const before = (await (await fetch(`${V[v].user}/api/themes/${id}/questions`)).json());
      say("参加者の API に出る論点:", before.length);
      if (v === "main") {
        const row = g.locator("tbody tr").first(); say("下書きの行の更新ボタン無効:", await row.getByRole("button").evaluateAll((x) => x.map((e) => e.disabled)));
        await g.getByRole("button", { name: "下書きをまとめて公開" }).click(); await g.waitForTimeout(500);
        const d = g.getByRole("dialog"); say("公開の確認:", (await d.innerText()).replace(/\n/g, " ")); await d.getByRole("button", { name: "公開する" }).click(); await g.waitForTimeout(2000);
        say("--- 公開後\n" + (await text(g)).slice(-1500)); await shot(g, "main-questions-published");
      }
      const qs = await (await fetch(`${V[v].user}/api/themes/${id}/questions`)).json(); say("公開後に参加者の API に出る論点:", qs.length);
      const tr = g.locator("tbody tr").first(); const tag = await tr.innerText();
      const q = qs.find((x) => tag.includes(x.questionText));
      if (v === "v1") { await tr.getByRole("button", { name: "表示" }).click(); }
      const ups = tr.getByRole("button", { name: /更新する/ }); say("更新する の数", await ups.count());
      for (const [i, k] of ["イラストまとめ", "論点まとめ", "市民意見レポート"].entries()) { await ups.nth(i).click(); await g.waitForTimeout(700); say(k, "->", (await text(g)).split("\n").filter((l) => /開始しました|失敗/.test(l)).join("/")); }
      await sleep(4000);
      const d = (await (await fetch(`${V[v].user}/api/themes/${id}/questions/${q._id}/details`)).json());
      say("生成物: visual", JSON.stringify(d.visualReport)?.slice(0, 80), "| debate", JSON.stringify(d.debateData)?.slice(0, 160), "| report", JSON.stringify(d.reportExample)?.slice(0, 160), "| 関連", d.relatedProblems?.length, d.relatedSolutions?.length);
      const u = await b.newPage(); await u.goto(`${V[v].user}/themes/${id}/questions/${q._id}`); await u.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {}); await u.waitForTimeout(800); const ut = await u.locator("body").innerText(); say("参加者の画面に出る生成物:", ["生成されたイラストまとめ", "生成された対立軸", "生成された導入", "生成された合意点"].map((x) => x + (ut.includes(x) || false)).join(" ")); await shot(u, v + "-question-user");
      say("通信:\n" + g.log.join("\n"));
    } catch (e) { say("ERROR", e.stack.slice(0, 900)); }
    console.log("\n================ " + v + "\n" + o.join("\n"));
  }));
  await b.close();
})();
