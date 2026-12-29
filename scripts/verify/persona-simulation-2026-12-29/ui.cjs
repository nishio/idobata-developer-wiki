// ペルソナ役の AI が使う、小さなブラウザ操作の道具。1 セッション = 1 人のブラウザ（Cookie と localStorage は別々）
// 外のサイトへは GET / HEAD だけを通す。書き込みは localhost にしかできない
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const DIR = process.env.UI_DIR || process.cwd(), SOCK = path.join(DIR, 's.sock'), LOG = path.join(DIR, 'ui.log'), STATE = path.join(DIR, 'state.json');
const MOBILE = process.env.UI_MOBILE === '1', LANG_ = process.env.UI_LANG || 'ja-JP';
const LOCAL_ONLY = process.env.UI_LOCAL_ONLY === '1';
const isLocal = (u) => { try { return ['localhost', '127.0.0.1'].includes(new URL(u).hostname); } catch { return false; } };
const HELP = `使い方:
  ./ui open URL        ページを開く
  ./ui look            今画面に見えている範囲の文字と、押せるもの（番号つき）
  ./ui read [開始文字]  ページ全体の文字（1 回 6000 字まで）
  ./ui scroll down|up|top|bottom
  ./ui click 番号
  ./ui type 番号 "文字"  入力欄に書く（送信はしない）
  ./ui key Enter       キーを押す
  ./ui select 番号 "選択肢の文字"
  ./ui back / ./ui reload / ./ui wait 秒
  ./ui shot            画面の画像を保存して、パスを返す（Read で見られる）`;
async function serve() {
  const { chromium } = require('playwright');
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: MOBILE ? { width: 390, height: 800 } : { width: 1280, height: 850 }, isMobile: MOBILE, hasTouch: MOBILE, locale: LANG_, timezoneId: 'Asia/Tokyo', ...(fs.existsSync(STATE) ? { storageState: STATE } : {}) });
  let blocked = 0, dialogs = [], net = [];
  await ctx.route('**/*', (r) => { const q = r.request(), local = isLocal(q.url()); if (!local && (LOCAL_ONLY || !['GET', 'HEAD'].includes(q.method()))) { blocked++; return r.abort(); } return r.continue(); });
  let p = await ctx.newPage(); const wire = (x) => { x.setDefaultTimeout(15000); x.on('dialog', (d) => { dialogs.push(`${d.type()}: ${d.message()}`); d.accept().catch(() => {}); }); x.on('response', (r) => { if (isLocal(r.url()) && r.status() >= 400) net.push(`${r.status()} ${r.request().method()} ${new URL(r.url()).pathname}`); }); };
  wire(p); ctx.on('page', (x) => { wire(x); p = x; });
  let els = [], shots = 0;
  const look = async () => {
    await p.waitForLoadState('domcontentloaded').catch(() => {});
    const hs = await p.$$('a,button,input,textarea,select,summary,[role=button],[role=tab],[role=menuitem],[role=switch],[role=option],[role=checkbox],[contenteditable=true],[tabindex="0"]');
    els = []; const lines = [];
    for (const h of hs) {
      const d = await h.evaluate((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); if (r.width < 2 || r.height < 2 || s.visibility === 'hidden' || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return null; const x = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1), t = document.elementFromPoint(x, y); if (t && !(e.contains(t) || t.contains(e))) return null; const l = e.labels && e.labels[0] ? e.labels[0].innerText : ''; return { k: e.tagName.toLowerCase() + (e.type && e.tagName === 'INPUT' ? ':' + e.type : ''), t: (e.tagName === 'SELECT' ? [...e.options].map((o) => (o.selected ? '*' : '') + o.text).join(' | ') : (e.innerText || '')).trim().replace(/\s+/g, ' ').slice(0, 90), l: (l || e.getAttribute('aria-label') || e.placeholder || e.title || '').slice(0, 80), v: e.value && !['BUTTON', 'SELECT'].includes(e.tagName) ? String(e.value).slice(0, 80) : '', dis: !!e.disabled, on: e.checked || e.getAttribute('aria-selected') === 'true' }; }).catch(() => null);
      if (d) { els.push(h); lines.push(`[${els.length}] ${d.k} ${d.t || d.l || '（文字の無いもの）'}${d.t && d.l && d.l !== d.t ? ` <${d.l}>` : ''}${d.v ? ` 入力済み="${d.v}"` : ''}${d.dis ? '（押せない）' : ''}${d.on ? '（選択中）' : ''}`); }
      if (els.length >= 80) break;
    }
    const v = await p.evaluate(() => { const out = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n, last = null; while ((n = w.nextNode())) { const t = n.textContent.trim(); if (!t) continue; const e = n.parentElement; if (!e || ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(e.tagName)) continue; const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight || r.left > innerWidth || r.right < 0 || getComputedStyle(e).visibility === 'hidden') continue; if (last !== null && Math.abs(last - r.top) < 6) out[out.length - 1] += ' ' + t; else out.push(t); last = r.top; } return { t: out.join('\n').slice(0, 5000), y: Math.round(scrollY), h: document.documentElement.scrollHeight, i: innerHeight }; });
    const d = dialogs.splice(0), e = net.splice(0);
    return `URL: ${p.url()}\n題名: ${await p.title()}\n位置: ${v.y}〜${v.y + v.i} / 全体 ${v.h} px\n${d.length ? '出たダイアログ（OK を押した）: ' + d.join(' / ') + '\n' : ''}${e.length ? '（記録用・人には見えない: ' + e.join(', ') + '）\n' : ''}--- 見えている文字 ---\n${v.t}\n--- 押せるもの ---\n${lines.join('\n')}`;
  };
  const el = (n) => { const h = els[Number(n) - 1]; if (!h) throw new Error('その番号はありません。./ui look をやり直してください'); return h; };
  const run = async ([c, ...a]) => {
    switch (c) {
      case 'open': { let u = a[0]; if (!/^https?:/.test(u)) u = 'https://' + u; await p.goto(u, { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(1500); return look(); }
      case 'look': return look();
      case 'read': { const t = await p.evaluate(() => document.body.innerText), s = Number(a[0] || 0); return `URL: ${p.url()}\n全 ${t.length} 字のうち ${s}〜${Math.min(t.length, s + 6000)}\n${t.slice(s, s + 6000)}`; }
      case 'scroll': await p.evaluate((d) => { const m = { down: innerHeight * 0.85, up: -innerHeight * 0.85 }; let s = document.scrollingElement; const inner = [...document.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > 150); if (s.scrollHeight <= innerHeight + 5 && inner.length) s = inner.sort((x, y) => y.clientHeight - x.clientHeight)[0]; if (d === 'top') s.scrollTop = 0; else if (d === 'bottom') s.scrollTop = s.scrollHeight; else s.scrollBy(0, m[d] || m.down); }, a[0]); await p.waitForTimeout(400); return look();
      case 'click': await el(a[0]).click({ timeout: 6000 }); await p.waitForTimeout(1500); return look();
      case 'type': await el(a[0]).fill(a.slice(1).join(' ')); return look();
      case 'select': await el(a[0]).selectOption({ label: a.slice(1).join(' ') }); await p.waitForTimeout(500); return look();
      case 'key': await p.keyboard.press(a[0]); await p.waitForTimeout(1500); return look();
      case 'back': await p.goBack(); await p.waitForTimeout(1000); return look();
      case 'reload': await p.reload(); await p.waitForTimeout(1500); return look();
      case 'wait': await p.waitForTimeout(Math.min(Number(a[0] || 3), 90) * 1000); return look();
      case 'shot': { const f = path.join(DIR, `shot-${String(++shots).padStart(2, '0')}.png`); await p.screenshot({ path: f }); return f; }
      case 'quit': await ctx.storageState({ path: STATE }); setTimeout(() => process.exit(0), 100); return 'bye';
      default: return HELP;
    }
  };
  let q = Promise.resolve(); fs.rmSync(SOCK, { force: true });
  http.createServer((req, res) => { let s = ''; req.on('data', (d) => s += d); req.on('end', () => { q = q.then(async () => { const a = JSON.parse(s); let o; const b0 = blocked; try { o = await run(a); } catch (e) { o = 'できませんでした: ' + String(e.message).split('\n')[0]; } if (blocked > b0 && !LOCAL_ONLY && /できません|click|key/.test(a[0] + o)) o += '\n（実験の都合で、外のサイトへの送信は止めてあります）'; fs.appendFileSync(LOG, JSON.stringify({ t: new Date().toISOString(), a, o }) + '\n'); res.end(o); }); }); }).listen(SOCK);
  setTimeout(() => process.exit(0), 3 * 3600e3);
}
const send = (a) => new Promise((ok, ng) => { const r = http.request({ socketPath: SOCK, method: 'POST' }, (s) => { let t = ''; s.on('data', (d) => t += d); s.on('end', () => ok(t)); }); r.on('error', ng); r.end(JSON.stringify(a)); });
(async () => {
  const a = process.argv.slice(2); if (a[0] === '--serve') return serve(); if (!a.length || a[0] === 'help') return console.log(HELP);
  try { console.log(await send(a)); } catch {
    if (a[0] === 'quit') return;
    spawn(process.execPath, [__filename, '--serve'], { detached: true, stdio: ['ignore', fs.openSync(path.join(DIR, 'daemon.err'), 'a'), fs.openSync(path.join(DIR, 'daemon.err'), 'a')], env: process.env }).unref();
    for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 500)); try { return console.log(await send(a)); } catch {} } console.log('ブラウザを起動できませんでした');
  }
})();
