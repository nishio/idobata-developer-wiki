// レポートのカード（すべて読む・イラスト・印刷）、送信の失敗の文言、コメントを止めたテーマ、無効なテーマを見る。v1 | main を引数に取る
const { chromium, V, STATION, WORK, shot, api, newPage } = require('./user-theme-lib.cjs');
const fs = require('fs'); const v = process.argv[2], U = V[v].user;
const log = (...a) => console.log(`[${v}]`, ...a);
const chat = p => p.locator('h2:has-text("AIチャット対話")').locator('xpath=../..').first().innerText().then(t => t.replace(/\n+/g, ' / '));
const step = async (n, f) => { try { await f(); } catch (e) { log('失敗', n, e.message.split('\n').slice(0, 3).join(' ')); } };
(async () => {
  const b = await chromium.launch();
  const st = JSON.parse(fs.readFileSync(`${WORK}/data/shots/user-theme-state-${v}.json`));
  const q1 = (await api(v, `/themes/${STATION}/detail`)).body.keyQuestions.find(q => q.tagLine.startsWith('論点1'))._id;
  const p = await newPage(b, v, 'ut-R');
  // 種のイラストは <html> の無い断片で、どちらの版も <img> として扱う。実際の生成物と同じ HTML 文書に差し替えて見る
  await p.route('**/details*', async r => { const x = await r.fetch(); const j = await x.json(); j.visualReport = '<!DOCTYPE html><html><body><h1>イラストまとめの中身</h1><div style="height:900px;background:#cde"></div><p>末尾</p></body></html>'; await r.fulfill({ response: x, json: j }); });
  await p.goto(`${U}/themes/${STATION}/questions/${q1}`); await p.waitForTimeout(2000);
  await step('カード', async () => {
    for (let i = 0; i < 3; i++) await p.getByRole('button', { name: 'すべて読む' }).first().click();
    log('全部開いた', await p.getByRole('button', { name: '閉じる', exact: true }).count(), '合意点', await p.getByText('休む場所は要る').isVisible(), '対立点', await p.getByText('置く場所').isVisible());
    log('イラスト', await p.frameLocator('iframe[title="イラスト要約"]').locator('h1').innerText());
    await shot(p, `report-pc-${v}`, { fullPage: true });
    await p.getByRole('button', { name: '閉じる', exact: true }).first().click(); log('閉じた', await p.getByRole('button', { name: 'すべて読む' }).count());
    await p.getByText('対話参加人数について').hover(); await p.waitForTimeout(600); log('説明の吹き出し', await p.getByText('アカウントはお使いの端末ごとに').first().isVisible());
  });
  await step('印刷', async () => {
    const names = await p.getByRole('button', { name: /ダウンロード/ }).allInnerTexts(); log('ダウンロードのボタン', names.length, names.join('|'));
    for (let i = 0; i < names.length; i++) { await p.getByRole('button', { name: /ダウンロード/ }).nth(i).click(); await p.waitForTimeout(500); }
    log('window.print', JSON.stringify(await p.evaluate(() => window.__printed || null)));
    if (names.length) { await p.evaluate(() => { document.body.dataset.printTarget = 'all'; }); await p.pdf({ path: `${WORK}/data/shots/user-theme-print-${v}.pdf`, format: 'A4' }); }
  });
  await step('失敗の文言', async () => {
    const e = await newPage(b, v, 'ut-E'); let s = 500;
    await e.route('**/chat/messages', r => r.fulfill({ status: s, json: s === 429 ? { error: '送信が多すぎます（試験）', message: '送信が多すぎます（試験）' } : { error: 'x' } }));
    await e.goto(`${U}/themes/${st.id}`); await e.waitForTimeout(1500); const bx = e.getByPlaceholder('ここに入力');
    for (s of [500, 429]) { await bx.fill('失敗' + s); await bx.press('Enter'); await e.waitForTimeout(s === 500 ? 6000 : 6000); }
    log('失敗の文言', await chat(e));
  });
  await step('コメント停止', async () => {
    const r = await api(v, `/themes/${st.id}`, { admin: 1, method: 'PUT', body: v === 'v1' ? { disableNewComment: true } : { status: 'closed' } }); log('停止', r.status, r.body.status, r.body.disableNewComment);
    for (const [n, vp] of [['pc', { width: 1440, height: 900 }], ['sp', { width: 390, height: 844 }]])
      for (const [k, url] of [['theme', `/themes/${st.id}`], ['question', `/themes/${st.id}/questions/${st.q || (await api(v, `/themes/${st.id}/detail`)).body.keyQuestions[0]._id}`]]) {
        const c = await newPage(b, v, st.A, vp); await c.goto(U + url); await c.waitForTimeout(3000);
        if (n === 'pc') log('停止', k, await chat(c)); else { const f = c.getByRole('button', { name: /AIと|無効|対話/ }); log('停止 携帯', k, await f.count(), await f.evaluateAll(e => e.map(x => x.innerText + ':' + x.disabled).join('|'))); }
        const l = c.getByRole('button', { name: /気になる/ }), m = c.getByRole('button', { name: /そう思う/ });
        log(' 気になる', await l.count() && await l.isEnabled(), ' 反応', await m.count() && await m.first().isEnabled(), ' バナー', await c.getByText('意見募集は終了').count());
        await shot(c, `disabled-${k}-${n}-${v}`); await c.context().close();
      }
    const x = await api(v, `/themes/${st.id}/chat/messages`, { method: 'POST', body: { userId: 'ut-X', message: 'API を直に呼ぶ' } }); log('停止したテーマへ API で送る', x.status, JSON.stringify(x.body).slice(0, 120));
  });
  await step('無効なテーマ', async () => {
    const all = await api(v, '/themes', { admin: 1 }); let off = Array.isArray(all.body) && all.body.find(t => t.title === '無効なテーマ'); const id = off ? off._id : process.argv[3];
    const n = await newPage(b, v, 'ut-R'); await n.goto(`${U}/themes/${id}`); await n.waitForTimeout(6000); log('無効なテーマの直打ち', id, (await n.locator('main').innerText()).replace(/\n+/g, ' / ').slice(0, 160));
  });
  await b.close();
})();
