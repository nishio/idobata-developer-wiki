// 論点の作り直し（v1 は足し、main は置き換えと取り下げ）、下書きの破棄、課題の無いテーマ、受付終了のテーマ、キーボード、「残り N 件」、取り込み API、書き出しと取り込み
const { chromium, D, V, sleep, api, theme, open, text, shot, NAME } = require("./admin-content-lib.cjs"); const fs = require("fs");
const pub = async (v, id) => (await (await fetch(`${V[v].user}/api/themes/${id}/questions`)).json());
(async () => {
  const b = await chromium.launch();
  await Promise.all(["v1", "main"].map(async (v) => {
    const o = []; const say = (...a) => o.push(a.join(" ")); const step = async (n, f) => { say("\n## " + n); try { await f(); } catch (e) { say("ERROR", e.message.slice(0, 500)); } };
    const id = await theme(v, NAME, 8); const tab = async (g) => { if (v === "main") { await g.getByRole("tab", { name: "重要論点" }).click(); await g.waitForTimeout(400); } };
    const genBtn = (g) => g.getByRole("button", { name: /^(さらに)?生成する$|^作り直す$/ }).first();
    const msg = async (g) => (await text(g)).split("\n").filter((l) => /開始しました|失敗|生成しました|ありません|作れません|件を|一覧|公開中 \d/.test(l)).join(" / ");
    await step("課題の無いテーマで生成", async () => { const e = await theme(v, NAME + " 空", 0); const g = await open(b, v, "/themes/" + e); await tab(g); await genBtn(g).click(); await g.waitForTimeout(6500); say(await msg(g)); say(g.log.filter((x) => /generate/.test(x)).join("\n")); });
    await step("もう一度生成（同じ文が返る）", async () => { const g = await open(b, v, "/themes/" + id); await tab(g); await genBtn(g).click(); await g.waitForTimeout(6500); say(await msg(g)); say("行", await g.locator("tbody tr").count()); });
    await step("更新ボタンをキーボードで押す", async () => { const g = await open(b, v, "/themes/" + id); await tab(g); const x = g.locator("tbody tr").first().getByRole("button", { name: /更新する/ }).first(); await x.focus(); await g.keyboard.press("Enter"); await g.waitForTimeout(1200); say("Enter の後の通信:", g.log.filter((l) => /visual/.test(l)).join() || "なし"); });
    await step("取り込み API（画面なし）", async () => { const r = await api(v, "POST", `/themes/${id}/import/generic`, { sourceType: "tweet", content: "admin-content 取り込みの文", metadata: {} }); say(r.s, JSON.stringify(r.j).slice(0, 250)); });
    await step("発言を足して K-means 2、残り N 件", async () => {
      for (let i = 11; i <= 16; i++) await api(v, "POST", `/themes/${id}/chat/messages`, { userId: `admin-content-${i}`, message: `admin-content の発言${i}` }); await sleep(2500);
      const g = await open(b, v, `/themes/${id}/embeddings`); await g.getByRole("button", { name: "埋め込み生成" }).click(); await g.waitForTimeout(2500); say((await text(g)).split("\n").filter((l) => /処理済み/.test(l)).join());
      await g.goto(V[v].admin + `/themes/${id}/clustering`); await g.waitForTimeout(1000); await g.fill("#n_clusters", "2"); await g.getByRole("button", { name: "クラスタリング実行" }).click(); await g.waitForTimeout(2500);
      const m = g.getByRole("button", { name: /残り/ }); const cnt = async () => ((await text(g)).match(/ID: /g) || []).length; const n0 = await cnt(); say("残りボタン", await m.allInnerTexts(), "表示", n0); await m.first().click(); await g.waitForTimeout(300); say("押した後", await cnt()); await g.getByRole("button", { name: "一部のみ表示" }).click(); await g.waitForTimeout(300); say("戻した後", await cnt()); });
    await step("受付を終えたテーマで生成", async () => {
      const c = await theme(v, NAME + " 終了", 3); const r = await api(v, "PUT", "/themes/" + c, v === "v1" ? { title: NAME + " 終了", slug: "admin-content-closed", isActive: true, disableNewComment: true } : { status: "closed" }); say("終了にする", r.s);
      const g = await open(b, v, "/themes/" + c); await tab(g); await genBtn(g).click(); await g.waitForTimeout(6500); say(await msg(g));
      if (v === "main") { await g.getByRole("button", { name: "下書きをまとめて公開" }).click(); await g.getByRole("dialog").getByRole("button", { name: "公開する" }).click(); await g.waitForTimeout(1500); say(await msg(g)); }
      await g.locator("tbody tr").first().getByRole("button", { name: /更新する/ }).nth(1).click(); await g.waitForTimeout(1500); say(await msg(g)); });
    if (v === "main") {
      await step("書き出しと取り込み、違う文の下書きでの公開・取り下げ・破棄", async () => {
        const g = await open(b, v, "/themes"); await g.locator("tr", { hasText: NAME }).last().getByRole("button", { name: "エクスポート" }).click(); await g.waitForTimeout(300);
        const [dl] = await Promise.all([g.waitForEvent("download", { timeout: 10000 }), g.getByRole("button", { name: "エクスポート実行" }).click()]);
        const f = await dl.path(); const j = JSON.parse(fs.readFileSync(f, "utf8")); say("書き出し", dl.suggestedFilename(), Object.entries(j).filter(([, x]) => Array.isArray(x)).map(([k, x]) => k + ":" + x.length).join(" "));
        j.theme.title = NAME + " 取込"; j.sharpQuestions.forEach((q, i) => { q.questionText = "前からある論点" + i; q.tagLine = "前の見出し" + i; });
        const p = "/tmp/claude-1000/s/578773865295/scratchpad/admin-content-import.json"; fs.mkdirSync(require("path").dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(j));
        await g.getByRole("button", { name: "テーマをインポート" }).click(); await g.setInputFiles("input[type=file]", p); await g.waitForTimeout(500); say("取り込み前:", (await g.getByRole("dialog").innerText()).replace(/\n+/g, " ")); await g.getByRole("button", { name: "インポート実行" }).click(); await g.waitForTimeout(2500); say("取り込み後:", (await g.getByRole("dialog").innerText()).replace(/\n+/g, " ")); await g.getByRole("button", { name: "閉じる" }).click();
        await g.locator("tr", { hasText: NAME + " 取込" }).first().getByRole("button", { name: "編集" }).click(); await g.waitForTimeout(1200); await tab(g); const n = g.url().match(/themes\/(\w+)/)[1]; await api(v, "PUT", "/themes/" + n, { status: "active" });
        say("取り込んだ直後:", await msg(g)); await genBtn(g).click(); await g.waitForTimeout(2500); say("作り直し:", await msg(g)); await genBtn(g).click(); await g.waitForTimeout(400); say("二度目の確認:", (await g.getByRole("dialog").innerText()).replace(/\n+/g, " ")); await g.getByRole("dialog").getByRole("button", { name: "キャンセル" }).click();
        await g.getByRole("button", { name: "下書きを破棄" }).click(); await g.getByRole("button", { name: "破棄する" }).click(); await g.waitForTimeout(1500); say("破棄:", await msg(g));
        await genBtn(g).click(); await g.waitForTimeout(2500); await g.getByRole("button", { name: "下書きをまとめて公開" }).click(); await g.waitForTimeout(300); say("公開の確認:", (await g.getByRole("dialog").innerText()).replace(/\n+/g, " ")); await g.getByRole("button", { name: "公開する" }).click(); await g.waitForTimeout(2000); say("公開:", await msg(g)); await shot(g, "main-withdrawn");
        const w = g.locator("tbody tr", { hasText: "取り下げ済み" }).first(); say("取り下げた行:", (await w.innerText()).replace(/\s+/g, " "), "更新ボタン無効", (await w.getByRole("button").evaluateAll((x) => x.map((e) => e.disabled))).join());
        say("参加者の API:", (await pub(v, n)).map((q) => q.questionText.slice(0, 12) + ":" + (q.status || "-")).join(" "));
      });
      await step("クラスタリング方式", async () => { const g = await open(b, v, "/themes/" + id + "?tab=questions"); await g.selectOption("#questionGenerationMethod", "clustering"); await g.waitForTimeout(1000); await genBtn(g).click(); await g.waitForTimeout(5000); say(await msg(g)); say(g.log.filter((x) => /generate|PUT/.test(x)).join("\n")); await g.selectOption("#questionGenerationMethod", "llm"); await g.waitForTimeout(800); });
      await step("その他の意見", async () => { const g = await open(b, v, "/themes/" + id + "?tab=opinions"); await g.getByRole("button", { name: "その他の意見を生成" }).click(); await g.waitForTimeout(3500); await g.getByRole("button", { name: "再読み込み" }).click(); await g.waitForTimeout(700); say((await text(g)).slice(-250)); });
      await step("チャットスレッド一覧", async () => { const g = await open(b, v, "/themes/" + id); await g.getByRole("link", { name: "チャットスレッド一覧" }).click(); await g.waitForTimeout(1200); say((await text(g)).slice(0, 400)); await g.locator("tbody tr").first().click(); await g.waitForTimeout(800); say("詳細:", (await g.getByRole("dialog").innerText()).replace(/\n+/g, " ").slice(0, 300)); });
    } else {
      await step("legacy（URL 直打ち）の政策ドラフト・ダイジェスト", async () => {
        for (const token of [false, true]) { const c = await b.newContext({ viewport: { width: 1400, height: 1000 } }); const g = await c.newPage(); const L = []; g.on("response", (r) => { if (r.request().method() === "POST" || r.status() >= 400) L.push(r.request().method() + " " + r.url().slice(22) + " " + r.status()); });
          await c.addInitScript(([t, k]) => { localStorage.setItem("defaultThemeId", t); if (k) localStorage.setItem("auth_token", k); }, [id, token ? V.v1.token : ""]);
          await g.goto(V.v1.user + "/legacy/"); await g.waitForTimeout(1500); const st = await g.evaluate(() => localStorage.getItem("defaultThemeId")); const sel = g.locator("select"); say("トークン", token, "defaultThemeId", st, st === id, "select", await sel.count());
          if (await sel.count()) { const v2 = await sel.first().locator("option").evaluateAll((x) => x.map((e) => e.value).filter(Boolean)[0]); if (st === id) { await sel.first().selectOption(v2); await g.waitForTimeout(1500); const pb = g.getByRole("button", { name: "政策ドラフト生成" }); if (await pb.count()) { await pb.click(); await g.waitForTimeout(1500); } } }
          else say((await g.locator("body").innerText()).slice(0, 600)); say(L.join(" | ")); say((await g.locator("body").innerText()).split("\n").filter((l) => /失敗|開始|政策|ダイジェスト/.test(l)).join(" / ")); await shot(g, "v1-legacy-" + token); }
        const g = await b.newPage(); const L = []; g.on("response", (r) => { if (r.status() >= 400) L.push(r.url().slice(22) + " " + r.status()); }); await g.goto(V.v1.user + "/legacy/data"); await g.waitForTimeout(1500); for (const n of [/^課題/, /^解決策/, /^政策/, "重要論点生成"]) { await g.getByRole("button", { name: n }).first().click(); await g.waitForTimeout(700); say(String(n), (await g.locator("body").innerText()).split("\n").filter((l) => /一覧 \(|失敗|開始/.test(l)).join(" / ")); } say(L.join(" | ")); });
    }
    console.log("\n================ " + v + "\n" + o.join("\n"));
  }));
  await b.close();
})();
