// PR 534・542・544 と Socket.IO を、v1.0.0 と main の画面で同じ手順で確かめる。
// usage: NODE_PATH=<WORK>/pw/node_modules node post-fork-ui.cjs
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");
const WORK = process.env.WORK || path.join(__dirname, "../../../../work/v1-main-screen-parity");
const shot = (n) => path.join(WORK, "data/shots", `post-fork-${n}.png`);
const stamp = Date.now();
const SHARED = "6b2ce6b912a1d4d8e6b6955b";
const only = process.argv[2];
(async () => {
  const browser = await chromium.launch();
  for (const x of [{ v: "v1", port: 181 }, { v: "main", port: 182 }].filter((x) => !only || x.v === only)) {
    const log = (k, r) => console.log(`[${x.v}] ${k}: ${r}`);
    const step = async (k, f) => { try { log(k, await f()); } catch (e) { log(k, `★失敗 ${e.message.split("\n")[0]}`); } };
    const user = `http://localhost:${x.port}80`, admin = `http://localhost:${x.port}81`;
    const token = fs.readFileSync(path.join(WORK, "data", `token-${x.port}`), "utf8").trim();
    const api = async (m, u, b, auth) => { const r = await fetch(user + "/api" + u, { method: m, headers: { "content-type": "application/json", ...(auth ? { authorization: `Bearer ${token}` } : {}) }, body: b && JSON.stringify(b) }); return r.json().catch(() => ({})); };
    const T = (await api("POST", "/themes", { title: `post-fork-ui ${stamp}`, slug: `post-fork-ui-${stamp}`, description: "画面の確認用", isActive: true, customPrompt: "" }, true))._id;
    if (x.v === "main") await api("PUT", `/themes/${T}`, { status: "active" }, true);
    const uid = `post-fork-ui-${stamp}`;
    const open = async (size, url, ls) => { const ctx = await browser.newContext({ viewport: size, locale: "ja-JP" }); await ctx.addInitScript((o) => { for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); window.__prints = 0; window.print = () => { window.__prints++; }; }, ls); const page = await ctx.newPage(); page.setDefaultTimeout(6000); page.frames_ = []; page.posts_ = []; page.on("websocket", (w) => { page.frames_.push("open " + w.url().replace(/sid=.*/, "")); w.on("framereceived", (f) => page.frames_.push(String(f.payload))); }); page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("/chat/messages")) page.posts_.push(r.postData()); }); await page.goto(url, { waitUntil: "networkidle" }); return page; };
    const box = (p) => p.locator("textarea:visible").last();

    for (const s of [{ width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }]) await step(`PR542 意見の無いテーマ ${s.width}x${s.height} で入力欄の手前にあるもの`, async () => {
      const p = await open(s, `${user}/themes/${T}`, { idobataUserId: uid });
      const loc = box(p); await loc.waitFor({ timeout: 4000 }).catch(() => {}); if (!(await loc.count())) { await p.screenshot({ path: shot(`${x.v}-footer-${s.width}`) }); return "入力欄が出ていない（ボタンを押して開く形）"; }
      const r = await loc.evaluate((t) => { const b = t.getBoundingClientRect(); return [0.2, 0.5, 0.8].map((k) => { const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height * k); return e === t ? "入力欄" : `${e?.tagName}.${String(e?.className).slice(0, 40)}`; }).join(","); });
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await p.waitForTimeout(200);
      const r2 = await loc.evaluate((t) => { const b = t.getBoundingClientRect(); const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return e === t ? "入力欄" : `${e?.tagName}.${String(e?.className).slice(0, 40)}`; });
      await p.screenshot({ path: shot(`${x.v}-footer-${s.width}`) }); await p.context().close(); return `${r} / 下まで送ると ${r2}`; });

    const p = await open({ width: 1440, height: 900 }, `${user}/themes/${T}`, { idobataUserId: uid });
    await step("PR544 変換を確定する Enter（keyCode 229）と普通の Enter", async () => {
      await box(p).fill("駅前に日陰がほしい");
      const fire = (code) => box(p).evaluate((t, c) => { const e = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }); Object.defineProperty(e, "keyCode", { get: () => c }); t.dispatchEvent(e); }, code);
      await fire(229); await p.waitForTimeout(500); const a = p.posts_.length;
      await box(p).press("Enter"); await p.waitForTimeout(500); return `229 で送信 ${a} 件、普通の Enter で ${p.posts_.length} 件`; });
    await step("チャットの返事と抽出の通知（Socket.IO）", async () => {
      await p.getByText("偽の AI の返事です").first().waitFor(); await p.waitForTimeout(4000);
      const ev = p.frames_.filter((f) => f.startsWith("42")); if (!ev.length) console.log("   受け取った枠:", p.frames_.slice(0, 8).join(" ").slice(0, 400)); await p.screenshot({ path: shot(`${x.v}-chat`) });
      return `接続 ${p.frames_.filter((f) => f.startsWith("open")).join(" ")}、イベント ${ev.length} 件 ${[...new Set(ev.map((e) => e.slice(2, 22)))]}、sourceOriginId=${ev.some((e) => e.includes("sourceOriginId"))}、画面の通知 ${await p.getByText(/抽出された(課題|解決策)/).count()} 件`; });
    await step("PR534 上限に当たったときの画面の文", async () => {
      for (let i = 0; i < 11; i++) await api("POST", `/themes/${T}/chat/messages`, { userId: uid, message: "" });
      await box(p).fill("もう一度"); await box(p).press("Enter"); await p.waitForTimeout(1200);
      await p.screenshot({ path: shot(`${x.v}-429`) });
      const t = await p.locator("body").innerText(); return (t.match(/.*(多すぎます|エラーが発生しました).*/g) || ["文が出ない"]).join(" | "); });
    await p.context().close();

    await step("PR544 論点のページのダウンロードのボタン", async () => {
      const q = (await api("GET", `/themes/${SHARED}/questions`)).find((q) => q.questionText.startsWith("論点1"))._id;
      const d = await open({ width: 1440, height: 900 }, `${user}/themes/${SHARED}/questions/${q}`, { idobataUserId: uid });
      await d.getByText("生成されたレポート").first().waitFor(); await d.waitForTimeout(800); await d.screenshot({ path: shot(`${x.v}-question`), fullPage: true }); const b = d.locator("button", { hasText: "ダウンロード" }); const names = await b.allInnerTexts(); const n = [];
      for (let i = 0; i < names.length; i++) { const before = await d.evaluate(() => window.__prints); await b.nth(i).click(); await d.waitForTimeout(300); n.push(`${names[i]}→印刷 ${(await d.evaluate(() => window.__prints)) - before} 回`); }
      await d.context().close(); return names.length ? n.join("、") : "ボタンは無い"; });

    await step("PR544 管理画面で 2 行目のイラストまとめを押す（送信は止める）", async () => {
      const a = await open({ width: 1440, height: 1000 }, `${admin}/themes/${SHARED}`, { auth_token: token });
      const sent = []; await a.route("**/generate-visual-report", (r) => { sent.push(r.request().url().split("/").at(-2)); return r.fulfill({ status: 202, contentType: "application/json", body: '{"message":"stub"}' }); });
      await a.locator("th", { hasText: "イラストまとめ" }).waitFor(); const col = await a.locator("th", { hasText: "イラストまとめ" }).evaluate((t) => t.cellIndex); const btn = a.locator(`tbody tr td:nth-child(${col + 1}) button`); const n = await btn.count(); a.on("dialog", (d) => d.accept());
      await btn.nth(1).click(); await a.waitForTimeout(800);
      const row = await btn.nth(1).evaluate((e) => { let x = e; while (x && !/論点\d（a）/.test(x.innerText)) x = x.parentElement; return x?.innerText.match(/論点\d（a）/)?.[0]; });
      const qs = await api("GET", `/themes/${SHARED}/questions`); const hit = sent.map((s) => qs.find((q) => q._id === s)?.questionText.slice(0, 7));
      await a.screenshot({ path: shot(`${x.v}-admin-visual`) }); await a.context().close(); return `ボタン ${n} 個、押した行 ${row}、送られた論点 ${hit}`; });

    await step("PR534 ログインが上限に当たったときの管理画面の文（応答は差し替え）", async () => {
      const a = await open({ width: 1000, height: 800 }, `${admin}/login`, {});
      await a.route("**/api/auth/login", (r) => r.fulfill({ status: 429, contentType: "application/json", body: x.v === "v1" ? '{"error":"ログインの失敗が続いたため、しばらくログインできません。15 分ほど待ってからやり直してください。"}' : '{"message":"リクエストが多すぎます。しばらく待ってから、もう一度お試しください"}' }));
      await a.locator("input").nth(0).fill("post-fork@example.org"); await a.locator("input").nth(1).fill("x"); await a.locator("form button[type=submit]").click(); await a.waitForTimeout(700);
      await a.screenshot({ path: shot(`${x.v}-login-429`) }); const t = await a.locator("body").innerText(); await a.context().close(); return t.replace(/\s+/g, " ").slice(0, 200); });

    await step("埋め込みの生成（backend → python-service → 偽の API）", async () => { const r = await api("POST", `/themes/${T}/embeddings/generate`, { itemType: "problem" }, true); return JSON.stringify(r).slice(0, 200); });
    if (x.v === "main") { await api("PUT", `/themes/${T}`, { status: "closed" }, true); await api("PUT", `/themes/${T}`, { status: "archived" }, true); } else await api("PUT", `/themes/${T}`, { isActive: false }, true);
  }
  await browser.close();
})();
