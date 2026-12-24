// user-theme の確認で共通に使う部分。NODE_PATH=work/v1-main-screen-parity/pw/node_modules で動かす。
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const WORK = path.resolve(__dirname, '../../../../work/v1-main-screen-parity');
const V = {
  v1: { user: 'http://localhost:18180', admin: 'http://localhost:18181', token: 'token-181' },
  main: { user: 'http://localhost:18280', admin: 'http://localhost:18281', token: 'token-182' },
};
const STATION = '6b2ce6b912a1d4d8e6b6955b';
const token = v => fs.readFileSync(`${WORK}/data/${V[v].token}`, 'utf8').trim();
const shot = (page, name, opt = {}) => page.screenshot({ path: `${WORK}/data/shots/user-theme-${name}.png`, ...opt });
const api = async (v, p, { admin, ...o } = {}) => {
  const r = await fetch(V[v][admin ? 'admin' : 'user'] + '/api' + p, { ...o, body: o.body && JSON.stringify(o.body), headers: { 'content-type': 'application/json', ...(admin ? { authorization: `Bearer ${token(v)}` } : {}) } });
  const t = await r.text(); let j; try { j = JSON.parse(t); } catch { j = t.slice(0, 200); }
  return { status: r.status, body: j };
};
const newPage = async (browser, v, userId, vp = { width: 1440, height: 900 }, extra = {}) => {
  const c = await browser.newContext({ viewport: vp, ...extra });
  await c.addInitScript(u => { if (!localStorage.getItem('idobataUserId')) localStorage.setItem('idobataUserId', u); window.print = () => { window.__printed = (window.__printed || []); window.__printed.push([document.body.dataset.printTarget, document.title]); window.dispatchEvent(new Event('afterprint')); }; }, userId);
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', e => console.log(`[${v}] pageerror`, e.message.slice(0, 200)));
  return p;
};
module.exports = { chromium, V, STATION, WORK, token, shot, api, newPage };
