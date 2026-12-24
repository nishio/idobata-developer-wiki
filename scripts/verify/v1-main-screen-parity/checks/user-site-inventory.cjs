// 利用者画面の共通部分・トップ・一覧・About・使い方・マイページ・legacy・知らない URL の link とボタンを、PC と携帯の幅で全部拾って比べる
const { chromium } = require("playwright");
const fs = require("fs");
const D = "/home/ubuntu/idobata-developer-wiki/work/v1-main-screen-parity/data/";
const T = "6b2ce6b912a1d4d8e6b6955b";
const paths = ["/top", "/themes", "/about", "/howto", "/mypage", "/legacy", "/legacy/data", "/legacy/xyz", "/old", "/nazo"];
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const [v, base] of [["v1", "http://localhost:18180"], ["main", "http://localhost:18280"]])
    for (const [w, vp] of [["pc", { width: 1280, height: 900 }], ["sp", { width: 390, height: 844 }]]) {
      const c = await b.newContext({ viewport: vp, isMobile: w === "sp", hasTouch: w === "sp" });
      await c.addInitScript((t) => { localStorage.setItem("idobataUserId", "user-a-1"); localStorage.setItem("defaultThemeId", t); localStorage.setItem("currentThemeId", t); }, T);
      for (const p of paths) {
        const g = await c.newPage(); const errs = [];
        g.on("pageerror", (e) => errs.push("pageerror " + e.message.slice(0, 150)));
        g.on("response", (r) => { if (r.status() >= 400) errs.push(r.status() + " " + r.url()); });
        await g.goto(base + p); // 読み込み中の表示が消え、ヘッダーのサイト名が出るまで待つ
        await g.waitForFunction(() => { const t = document.body.innerText; return t.includes("Application Error") || (t.length > 50 && !t.includes("読み込み中") && document.querySelector("header a")?.innerText !== "..."); }, null, { timeout: 20000 }).catch(() => errs.push("読み込みが終わらない")); await g.waitForTimeout(600);
        const r = await g.evaluate(() => {
          const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
          const t = (e) => (e.innerText || e.getAttribute("aria-label") || e.querySelector("title,img")?.outerHTML || e.querySelector("svg")?.getAttribute("class") || "?").replace(/\s+/g, " ").slice(0, 70);
          return { doc: document.title, overflow: document.documentElement.scrollWidth - innerWidth,
            brokenImg: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
            heads: [...document.querySelectorAll("h1,h2,h3")].filter(vis).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 60)),
            items: [...document.querySelectorAll("a,button,select,input,textarea")].filter(vis).map((e) => `${e.tagName} ${t(e)}${e.getAttribute("href") ? " -> " + e.getAttribute("href") : ""}${e.disabled ? " [disabled]" : ""}`) };
        });
        out[`${p} ${w} ${v}`] = { url: g.url().replace(base, ""), errs, ...r };
        await g.screenshot({ path: `${D}shots/user-site-${v}-${w}-${p.replace(/\W+/g, "_")}.png`, fullPage: true });
        await g.close();
      }
      await c.close();
    }
  await b.close();
  const cnt = (a) => a.reduce((m, x) => ((m[x] = (m[x] || 0) + 1), m), {});
  for (const p of paths) for (const w of ["pc", "sp"]) {
    const a = out[`${p} ${w} v1`], m = out[`${p} ${w} main`];
    console.log(`\n#### ${p} ${w}`);
    for (const k of ["url", "doc", "overflow", "brokenImg", "errs"]) console.log(k, JSON.stringify(a[k]), "|", JSON.stringify(m[k]));
    for (const k of ["heads", "items"]) { const x = cnt(a[k]), y = cnt(m[k]);
      for (const q of new Set([...Object.keys(x), ...Object.keys(y)])) { if (x[q] === y[q]) { if (w === "pc" || p === "/top") console.log(`  = ${q} x${x[q]}`); } else console.log(`  ! ${q}: v1 ${x[q] || 0} main ${y[q] || 0}`); } }
  }
})();
