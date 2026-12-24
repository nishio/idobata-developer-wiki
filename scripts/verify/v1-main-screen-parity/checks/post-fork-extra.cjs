// 抽出の通知が届くまでの時間と、main の管理画面のイラストまとめのボタンを見る（post-fork-ui.cjs の補い）。
const fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const WORK = process.env.WORK || path.join(__dirname, "../../../../work/v1-main-screen-parity");
const SHARED = "6b2ce6b912a1d4d8e6b6955b";
(async () => {
  const br = await chromium.launch();
  for (const [v, port] of [["v1", 181], ["main", 182]]) {
    const token = fs.readFileSync(path.join(WORK, "data", `token-${port}`), "utf8").trim(), U = `http://localhost:${port}80`, s = Date.now();
    const api = async (m, u, b) => (await fetch(U + "/api" + u, { method: m, headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: b && JSON.stringify(b) })).json();
    const T = (await api("POST", "/themes", { title: `post-fork-ex ${s}`, slug: `post-fork-ex-${s}`, isActive: true }))._id;
    if (v === "main") await api("PUT", `/themes/${T}`, { status: "active" });
    const c = await br.newContext({ viewport: { width: 1440, height: 900 } }); await c.addInitScript((u) => localStorage.setItem("idobataUserId", u), `post-fork-ex-${s}`);
    const p = await c.newPage(); const t0 = {}; let ev = [];
    p.on("websocket", (w) => { w.on("framereceived", (f) => { const x = String(f.payload); if (x.startsWith("42")) ev.push(`${((Date.now() - t0.t) / 1000).toFixed(1)}s ${x.slice(3, 18)}`); }); w.on("framesent", (f) => { const x = String(f.payload); if (x.startsWith("42")) ev.push(`送 ${((Date.now() - (t0.t || Date.now())) / 1000).toFixed(1)}s ${x.slice(3, 22)}`); }); });
    await p.goto(`${U}/themes/${T}`, { waitUntil: "networkidle" });
    for (const m of ["一つ目の意見", "二つ目の意見"]) {
      ev = []; t0.t = Date.now(); await p.locator("textarea:visible").last().fill(m); await p.locator("textarea:visible").last().press("Enter"); await p.waitForTimeout(16000);
      console.log(`[${v}] 「${m}」: ${ev.join(" / ") || "イベントなし"}、画面の「登録しました」など ${await p.getByText(/抽出された(課題|解決策)/).count()} 件`);
    }
    await p.screenshot({ path: path.join(WORK, `data/shots/post-fork-${v}-chat2.png`) });
    const a = await (await br.newContext({ viewport: { width: 1440, height: 1000 } })).newPage(); await a.addInitScript((k) => localStorage.setItem("auth_token", k), token);
    const sent = []; await a.route("**/generate-visual-report", (r) => { sent.push(r.request().url().split("/").at(-2)); return r.fulfill({ status: 202, contentType: "application/json", body: "{}" }); });
    await a.goto(`http://localhost:${port}81/themes/${SHARED}`, { waitUntil: "networkidle" });
    const tab = a.getByRole("tab", { name: /重要論点/ }).or(a.getByRole("button", { name: /^重要論点/ })); if (await tab.count()) { await tab.first().click(); await a.waitForTimeout(800); }
    const h = a.locator("th", { hasText: "イラストまとめ" });
    if (await h.count()) { const i = await h.first().evaluate((x) => x.cellIndex); const b = a.locator(`tbody tr td:nth-child(${i + 1}) button`); const row = await b.nth(1).evaluate((e) => e.closest("tr").innerText.match(/論点\d/)?.[0]); await b.nth(1).click(); await a.waitForTimeout(600); const qs = await api("GET", `/themes/${SHARED}/questions`).catch(async () => (await fetch(`${U}/api/themes/${SHARED}/questions`)).json()); console.log(`[${v}] イラストまとめ: 押した行 ${row} / 送った論点 ${sent.map((x) => qs.find((q) => q._id === x)?.questionText.slice(0, 7))}`); }
    else console.log(`[${v}] イラストまとめの列が見つからない`, await a.getByRole("tab").allInnerTexts());
    await a.screenshot({ path: path.join(WORK, `data/shots/post-fork-${v}-admin-visual.png`) });
    if (v === "main") { await api("PUT", `/themes/${T}`, { status: "closed" }); await api("PUT", `/themes/${T}`, { status: "archived" }); } else await api("PUT", `/themes/${T}`, { isActive: false });
  }
  await br.close();
})();
