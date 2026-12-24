// 残り: 印刷の幅、吹き出し、もっと見る、無効なテーマ、終わったテーマの通知、中くらいの幅、寄せられた意見への反応、参加者の URL の食い違い
const { chromium, V, STATION, WORK, shot, api, newPage } = require('./user-theme-lib.cjs');
const OFF = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const det = (await api('v1', `/themes/${STATION}/detail`)).body, q1 = det.keyQuestions.find(q => q.tagLine.startsWith('論点1'))._id;
  const closed = (await api('v1', '/themes')).body.find(t => t.title === '終わったテーマ')._id;
  await Promise.all(['v1', 'main'].map(async v => {
    const log = (...a) => console.log(`[${v}]`, ...a), U = V[v].user;
    const p = await newPage(b, v, 'user-a-2'); await p.goto(`${U}/themes/${STATION}/questions/${q1}`); await p.waitForTimeout(1500);
    await p.getByText('対話参加人数について').click(); await p.waitForTimeout(300); log('吹き出し', await p.getByRole('tooltip').innerText());
    const n = () => p.getByText(/^ユーザー\d+$/).count(); const a = await n(); await p.getByRole('button', { name: /もっと見る/ }).click(); const c = await n(); await p.getByRole('button', { name: '折りたたむ' }).click(); log('もっと見る', a, c, await n());
    if (v === 'main') { // 実際の printReport を通して、印刷中の状態で PDF にする
      await p.evaluate(() => { window.print = () => {}; }); await p.getByRole('button', { name: 'PDFダウンロード' }).first().click(); await p.pdf({ path: `${WORK}/data/shots/user-theme-print-debate.pdf`, format: 'A4' });
    }
    await p.goto(`${U}/themes/${OFF}`); await p.waitForTimeout(3000); log('無効なテーマ', (await p.locator('main').innerText()).replace(/\n+/g, ' / ').slice(0, 150));
    await p.goto(`${U}/themes/${closed}`); await p.waitForTimeout(4000); log('終わったテーマ', (await p.locator('h2:has-text("AIチャット対話")').locator('xpath=../..').first().innerText()).replace(/\n+/g, ' / '));
    const sp = await newPage(b, v, 'user-a-2', { width: 390, height: 844 }); await sp.goto(`${U}/themes/${closed}`); await sp.waitForTimeout(1500); log('終わったテーマ 携帯の下の帯', await sp.getByText('コメントが無効化されています').count()); await shot(sp, `closed-sp-view-${v}`);
    const m = await newPage(b, v, 'user-a-2', { width: 1024, height: 768 }); await m.goto(`${U}/themes/${STATION}`); await m.waitForTimeout(1500); await shot(m, `theme-1024-${v}`); log('1024 幅の本文の幅', await m.locator('h2').first().evaluate(e => Math.round(e.getBoundingClientRect().width)));
    await m.getByRole('button', { name: /解決策 \(/ }).click(); log('解決策タブ', await m.getByText(/^解決策\d+（a）/).count());
  }));
  await b.close();
})();
