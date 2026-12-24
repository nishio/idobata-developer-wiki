// 埋め込み生成・ベクトル検索・クラスタリングを、編集画面のボタンからたどって端まで動かす
const { chromium, api, theme, open, text, shot, NAME } = require("./admin-content-lib.cjs");
(async () => {
  const b = await chromium.launch();
  await Promise.all(["v1", "main"].map(async (v) => {
    const o = []; const say = (...a) => o.push(a.join(" "));
    try {
      const id = await theme(v, NAME, 8);
      const g = await open(b, v, "/themes/" + id);
      const go = async (n) => { await g.goto(g.url().split("/themes/")[0] + "/themes/" + id); await g.getByRole("link", { name: n }).click(); await g.waitForTimeout(1200); };
      const wait = () => g.waitForFunction(() => !/処理中|検索中/.test(document.body.innerText), null, { timeout: 20000 });
      await go("クラスタリング"); say("--- 生成前のクラスタリング\n" + (await text(g)));
      const cb = g.getByRole("button", { name: "クラスタリング実行" });
      if (await cb.isEnabled()) { await cb.click(); await g.waitForTimeout(500); await wait(); say("生成前に実行:", (await text(g)).slice(-150)); } else say("生成前は実行できない");
      await go("ベクトル検索"); const sb0 = g.getByRole("button", { name: "検索", exact: true }); say("生成前の検索ボタン 有効:", await sb0.isEnabled());
      await go("埋め込み生成"); say("--- 埋め込み生成\n" + (await text(g)));
      for (const t of ["problem", "solution", ""]) { await g.selectOption("#itemType", t); await g.getByRole("button", { name: "埋め込み生成" }).click(); await g.waitForTimeout(400); await wait(); await g.waitForTimeout(500); say(`[${t || "すべて"}]`, (await text(g)).split("\n").filter((l) => /ステータス|処理済み|エラー/.test(l)).join(" ")); }
      await shot(g, v + "-embedding"); say((await text(g)).slice(-250));
      await go("ベクトル検索"); say("--- ベクトル検索\n" + (await text(g)));
      for (const t of ["problem", "solution"]) { await g.fill("#queryText", "発言3"); await g.selectOption("#itemType", t); await g.fill("#k", "3"); await g.getByRole("button", { name: "検索", exact: true }).click(); await g.waitForTimeout(400); await wait(); await g.waitForTimeout(400); say(`[${t}]`, (await text(g)).split("\n").filter((l) => /検索結果|抽出|類似|エラー/.test(l)).join(" / ")); }
      await shot(g, v + "-search");
      await go("クラスタリング");
      for (const t of ["problem", "solution"]) for (const m of ["kmeans", "hierarchical"]) { await g.selectOption("#itemType", t); await g.selectOption("#method", m); if (m === "kmeans") await g.fill("#n_clusters", t === "problem" ? "2" : "3"); await g.getByRole("button", { name: "クラスタリング実行" }).click(); await g.waitForTimeout(500); await wait(); await g.waitForTimeout(400);
        const more = g.getByRole("button", { name: /残り/ }); const c = await more.count(); if (c) await more.first().click();
        await shot(g, `${v}-cluster-${t}-${m}`); say(`[${t} ${m}]`, (await text(g)).split("\n").filter((l) => /結果|クラスター \d|Cluster|アイテム$|エラー/.test(l)).join(" / "), "残りボタン", c, "->", await g.getByRole("button", { name: "一部のみ表示" }).count(), "意見", ((await text(g)).match(/抽出された/g) || []).length); }
      say("通信:\n" + g.log.join("\n"));
    } catch (e) { say("ERROR", e.stack.slice(0, 900)); }
    console.log("\n================ " + v + "\n" + o.join("\n"));
  }));
  await b.close();
})();
