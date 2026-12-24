// 使い方の画像と実際のトップの文言、コメント一覧の反応から対話が始まるか、課題の「気になる」が main の画面に残らないか
const { chromium, V, newPage } = require('./user-theme-lib.cjs'); const T = '000000000000000000e0e0a1', Q = '000000000000000000e0e0b2';
(async () => { const b = await chromium.launch();
  for (const v of ['v1', 'main']) { const p = await newPage(b, v, 'verify-user-x'); await p.goto(V[v].user + '/top'); await p.waitForTimeout(1500);
    console.log(v, 'top', (await p.locator('body').innerText()).split('\n').filter(l => /選んで|選択|はじめ/.test(l))); 
    if (v === 'main') { for (const u of ['/howto']) { await p.goto(V[v].user + u); }
      const s = '6b2ce6b912a1d4d8e6b6955b'; const q = (await (await fetch(`${V.main.user}/api/themes/${T}/detail`)).json()).keyQuestions[0]; console.log('main 公開中の論点', q.questionText, '課題', q.issueCount);
      const id = process.env.QID || q._id; await p.goto(`${V.main.user}/themes/${T}/questions/${id}/comments`); await p.waitForTimeout(1500); const k = p.getByRole('button', { name: '私もそう思う' });
      console.log('反応ボタン', await k.count()); if (await k.count()) { p.on('request', r => r.method() === 'POST' && console.log('POST', r.url(), r.postData()?.slice(0, 300))); await k.first().click(); await p.waitForTimeout(3500); console.log(p.url(), '返事', await p.getByText('偽の AI の返事').count()); } } }
  await b.close(); })();
