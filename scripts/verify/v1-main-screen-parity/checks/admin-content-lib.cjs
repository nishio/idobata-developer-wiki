// admin-content の共通部分。自分用のテーマ「admin-content 確認」を v1 と main に 1 つずつ用意し、管理画面を開く
const { chromium } = require("playwright"); const fs = require("fs");
const D = "/home/ubuntu/idobata-developer-wiki/work/v1-main-screen-parity/data/";
const V = { v1: { admin: "http://localhost:18181", user: "http://localhost:18180", tok: "token-181" }, main: { admin: "http://localhost:18281", user: "http://localhost:18280", tok: "token-182" } };
for (const v of Object.values(V)) v.token = fs.readFileSync(D + v.tok, "utf8").trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(v, m, p, body) { const r = await fetch(V[v].admin + "/api" + p, { method: m, headers: { "content-type": "application/json", authorization: "Bearer " + V[v].token }, body: body && JSON.stringify(body) }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t; } return { s: r.status, j }; }
// 発言から課題・解決策を n 件ずつ作ったテーマ（既にあれば使う）
async function theme(v, name, n) {
  const all = (await api(v, "GET", "/themes?includeInactive=true")).j; let t = all.find((x) => x.title === name);
  if (!t) {
    const r = await api(v, "POST", "/themes", { title: name, description: "admin-content の確認用", slug: "admin-content-" + Date.now(), isActive: true }); t = r.j;
    if (!t._id) throw Error(JSON.stringify(r));
    if (v === "main") { const p = await api(v, "PUT", "/themes/" + t._id, { status: "active" }); if (p.s !== 200) throw Error(JSON.stringify(p)); }
    for (let i = 1; i <= n; i++) { const r = await api(v, "POST", `/themes/${t._id}/chat/messages`, { userId: `admin-content-${i}`, message: `admin-content の発言${i}` }); if (r.s !== 200) console.log("chat", r.s, JSON.stringify(r.j).slice(0, 200)); }
  }
  for (let i = 0; i < 20; i++) { const a = (await api(v, "GET", `/themes/${t._id}/problems`)).j.length; if (a >= n) break; await sleep(500); }
  return t._id;
}
async function open(b, v, path) {
  const c = await b.newContext({ viewport: { width: 1400, height: 1000 }, acceptDownloads: true });
  await c.addInitScript((t) => localStorage.setItem("auth_token", t), V[v].token);
  const g = await c.newPage(); g.log = [];
  g.on("pageerror", (e) => g.log.push("pageerror " + e.message.slice(0, 200)));
  g.on("response", async (r) => { const q = r.request(); if (/\/api\//.test(r.url()) && (q.method() !== "GET" || r.status() >= 400 || /search\?/.test(r.url()))) g.log.push(`${q.method()} ${r.url().replace(V[v].admin, "").slice(0, 140)} ${r.status()}` + (r.status() >= 400 ? " " + (await r.text().catch(() => "")).slice(0, 200) : "")); });
  g.on("dialog", (d) => { g.log.push("dialog " + d.message()); d.accept(); });
  await g.goto(V[v].admin + path); await g.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return g;
}
const text = async (g) => (await g.locator("main").innerText().catch(() => g.locator("body").innerText())).replace(/\n\s*\n/g, "\n");
const shot = (g, n) => g.screenshot({ path: `${D}shots/admin-content-${n}.png`, fullPage: true });
module.exports = { chromium, D, V, sleep, api, theme, open, text, shot, NAME: "admin-content 確認" };
