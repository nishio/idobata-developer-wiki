// 自分のテーマで、管理画面から論点を作って参加者の画面に出るまでと、チャットの定型ボタン・会話の続き方を見る
const { chromium, V, WORK, token, newPage } = require('./user-theme-lib.cjs');
const T = '000000000000000000e0e0a1', Q1 = '000000000000000000e0e0b1';
const shot = (p, n) => p.screenshot({ path: `${WORK}/data/shots/verify-user-${n}.png`, fullPage: true });
(async () => {
  const b = await chromium.launch();
  for (const v of ['v1', 'main']) {
    const say = (...a) => console.log(`[${v}]`, ...a), U = V[v].user;
    try {
      const p = await newPage(b, v, 'verify-user-chat'), sent = [];
      p.on('request', r => r.method() === 'POST' && sent.push(r.url().replace(U, '') + ' ' + r.postData()));
      await p.goto(`${U}/themes/${T}/questions/${Q1}`); await p.waitForTimeout(1500);
      const k = p.getByRole('button', { name: /(お題|テーマ)を変える/ }), old = await p.getByText('偽の AI の返事').count();
      say('ボタン', await k.innerText()); await k.click(); await p.waitForTimeout(4000);
      say('送信', sent, '返事', old, '->', await p.getByText('偽の AI の返事').count());
      await p.reload(); await p.waitForTimeout(1500); say('再読み込み後の返事', await p.getByText('偽の AI の返事').count(), '新しい会話の操作', await p.getByRole('button', { name: /新しい|リセット|履歴|クリア|消/ }).count());
    } catch (e) { say('ERR chat', e.message.split('\n')[0]); }
    try {
      const c = await b.newContext({ viewport: { width: 1400, height: 1000 } }); await c.addInitScript(t => localStorage.setItem('auth_token', t), token(v));
      const a = await c.newPage(); a.setDefaultTimeout(8000); a.on('dialog', d => d.accept()); a.on('response', r => r.request().method() === 'POST' && say(r.url().replace(V[v].admin, ''), r.status()));
      const u = await newPage(b, v, 'verify-user'); const seen = async n => { await u.goto(`${U}/themes/${T}`); await u.waitForTimeout(1500); const x = await u.locator('body').innerText(); say(n, '参加者に見える:', x.match(/重要論点（\d+件）/)?.[0], '生成論点', new Set(x.match(/生成論点\d/g)).size); };
      await seen('生成前');
      await a.goto(`${V[v].admin}/themes/${T}`); await a.waitForTimeout(1500);
      if (v === 'main') await a.getByRole('tab', { name: '重要論点' }).click();
      await a.getByRole('button', { name: /^(さらに)?生成する$|^作り直す$/ }).first().click(); await a.waitForTimeout(700);
      const d = a.getByRole('dialog'); if (await d.count()) { say('確認', (await d.innerText()).replace(/\n/g, ' ')); await d.getByRole('button', { name: '作り直す' }).click(); }
      await a.waitForTimeout(7000); await seen('生成後'); await shot(a, `${v}-admin-drafts`);
      if (v === 'main') { say('案内', (await a.locator('main').innerText()).split('\n').filter(l => /下書き|公開/.test(l))); await a.getByRole('button', { name: '下書きをまとめて公開' }).click(); await a.waitForTimeout(500); say('公開の確認', (await d.innerText()).replace(/\n/g, ' ')); const ta = d.locator('textarea,input[type=text]'); if (await ta.count()) await ta.first().fill('verify-user の確認'); await d.getByRole('button', { name: /公開する/ }).click(); await a.waitForTimeout(2000); await seen('公開後'); }
    } catch (e) { say('ERR admin', e.message.split('\n')[0]); }
  }
  await b.close();
})();
