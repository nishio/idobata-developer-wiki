// v2.0 の前の 5 つの変更（PR 611・613・614・615 と、論点の会話の履歴の修正）を合わせ、本番用の構成で確かめる。使い方は README.md
const { chromium } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const http = require('http');
const DATA = process.env.WORK + '/data', FP = 18480, F = `http://localhost:${FP}`, A = 'http://localhost:18481';
const PW = fs.readFileSync(DATA + '/admin-password', 'utf8').trim();
const SECRET = '山田太郎さんの病歴', USER = 'uuid-kakunin', OLD = '前に話した内容です';
let ng = 0; const ok = (n, v, x = '') => { if (!v) ng++; console.log((v ? 'OK  ' : 'NG  ') + n + (v || !x ? '' : ' | ' + x)); };
const H = { 'content-type': 'application/json' };
const call = async (m, u, b) => { const r = await fetch(A + '/api' + u, { method: m, headers: H, body: b && JSON.stringify(b) }); return { status: r.status, body: await r.json().catch(() => null) }; };
const mongo = (js) => execFileSync('docker', ['exec', 'idobata-verify-transparency-mongo-1', 'mongosh', '--quiet', 'idea_discussion_db', '--eval', js]).toString().trim();
const get = (path, headers = {}) => new Promise((res, rej) => http.get({ port: FP, path, headers }, (r) => { let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => res({ status: r.statusCode, text: t })); }).on('error', rej));
(async () => {
  H.authorization = 'Bearer ' + (await call('POST', '/auth/login', { email: 'admin@example.org', password: PW })).body.token;
  const T = (await call('POST', '/themes', { title: '駅前の広場 ' + Date.now().toString(36), description: '確認用', status: 'active' })).body._id;
  const Q = mongo(`const t=ObjectId('${T}'),q=new ObjectId(),n=new Date(),c={createdAt:n,updatedAt:n};
    db.sharpquestions.insertOne({_id:q,themeId:t,questionText:'${SECRET}をどう考えるか？',tagLine:'${SECRET}',tags:['${SECRET}'],status:'published',...c});
    db.debateanalyses.insertOne({questionId:q,questionText:'${SECRET}',axes:[{title:'${SECRET}の軸',options:[{label:'a',description:'b'}]}],agreementPoints:['${SECRET}の合意'],disagreementPoints:[],version:1,...c});
    db.reportexamples.insertOne({questionId:q,introduction:'${SECRET}の意見',issues:[{title:'i',description:'d'}],version:1,...c});
    db.chatthreads.insertOne({userId:'${USER}',themeId:t,questionId:q,messages:[{role:'user',content:'${OLD}',timestamp:n},{role:'assistant',content:'AI の返事です',timestamp:n}],extractedProblemIds:[],extractedSolutionIds:[],...c});
    print(q.toString())`);
  const b = await chromium.launch(); const errs = [];
  const open = async (path, viewport = { width: 1300, height: 1000 }) => {
    const c = await b.newContext({ viewport }); await c.addInitScript((u) => localStorage.setItem('idobataUserId', u), USER);
    await c.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: F });
    const p = await c.newPage(); p.setDefaultTimeout(10000); p.on('pageerror', (e) => errs.push(e.message));
    p.api = []; p.on('response', (r) => { if (r.url().includes('/api/')) p.api.push(r.text().catch(() => '')); });
    await p.goto(F + path); await p.waitForLoadState('networkidle'); return p;
  };
  const qp = `/themes/${T}/questions/${Q}`;
  const card = (p, s) => p.locator(`[data-print-section="${s}"]`), md = (p, s) => card(p, s).getByRole('button', { name: 'Markdownをコピー' });

  // 1. 会話の履歴
  let p = await open(qp);
  ok('履歴: 開き直すと前の会話が出る', (await p.locator('body').textContent()).includes(OLD));
  const any = await get(`/api/themes/any/chat/thread-by-question?userId=${USER}&questionId=${Q}`);
  ok('履歴: 直す前の URL（any）は断られる', any.status >= 400, String(any.status));
  // 2. Markdown
  for (const s of ['debate', 'opinion']) { await md(p, s).click(); await card(p, s).getByText('コピーしました').waitFor(); const t = await p.evaluate(() => navigator.clipboard.readText()); ok(`Markdown: 公開中の ${s} をコピーできる`, t.includes(SECRET) && t.includes(qp), t); }
  // 3. 取り下げ → 伏せる
  ok('取り下げる', (await call('POST', `/themes/${T}/questions/${Q}/withdraw`, { withdrawalReason: '見直すため' })).status === 200);
  p = await open(qp); await md(p, 'debate').click(); await card(p, 'debate').getByText('コピーしました').waitFor();
  let t = await p.evaluate(() => navigator.clipboard.readText()); ok('取り下げ: Markdown に理由が入る', t.includes('理由: 見直すため'), t);
  ok('伏せる', (await call('POST', `/themes/${T}/questions/${Q}/redact`, { redactionReason: '個人情報のため' })).status === 200);
  for (const [name, path, vp] of [['論点', qp], ['論点（スマホ）', qp, { width: 390, height: 844 }], ['テーマ', `/themes/${T}`]]) {
    p = await open(path, vp); const html = await p.content(), api = (await Promise.all(p.api)).join('\n');
    ok(`伏せた: ${name}の画面に文が無く、理由がある`, !html.includes(SECRET) && html.includes('個人情報のため')); ok(`伏せた: ${name}で受け取った応答に文が無い`, p.api.length > 0 && !api.includes(SECRET));
    await p.screenshot({ path: `${DATA}/redacted-${name}.png`, fullPage: true });
    if (path === qp && !vp) {
      for (const s of ['debate', 'opinion']) ok(`伏せた: ${s} の Markdown のボタンを押せない`, await md(p, s).isDisabled());
      await p.emulateMedia({ media: 'print' }); ok('伏せた: 印刷にも文が無い', !(await p.locator('body').innerText()).includes(SECRET));
    }
  }
  ok('元に戻す', (await call('POST', `/themes/${T}/questions/${Q}/restore`)).status === 200);
  p = await open(qp); ok('戻した: 文と Markdown が戻る', (await p.locator('body').innerText()).includes(SECRET) && await md(p, 'debate').isEnabled());
  // 4. OGP
  const og = (x) => (x.text.match(/property="og:image"\s+content="([^"]*)"/) || [])[1];
  for (const path of ['/', qp]) { const r = await get(path, { host: 'idobata.example.org', 'x-forwarded-proto': 'https' }); ok(`OGP: ${path === '/' ? 'トップ' : '論点'}の画像が絶対 URL`, og(r) === 'https://idobata.example.org/images/ogp.png', og(r)); }
  const img = await fetch(F + '/images/ogp.png'); ok('OGP: 画像を配れる', img.status === 200 && img.headers.get('content-type') === 'image/png');
  ok('画面の JavaScript のエラーが無い', errs.length === 0, errs.join(' / '));
  await b.close(); console.log(ng ? `NG が ${ng} 件` : 'NG なし'); process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
