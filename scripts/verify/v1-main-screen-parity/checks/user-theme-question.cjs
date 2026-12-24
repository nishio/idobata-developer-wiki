// user-theme-chat.cjs が作ったテーマで、論点のチャット・気になる・意見への反応・携帯の幅のチャットを見る。v1 | main を引数に取る
const { chromium, V, WORK, shot, api, newPage } = require('./user-theme-lib.cjs');
const fs = require('fs'); const v = process.argv[2];
const log = (...a) => console.log(`[${v}]`, ...a);
const st = JSON.parse(fs.readFileSync(`${WORK}/data/shots/user-theme-state-${v}.json`));
const chat = p => p.locator('h2:has-text("AIチャット対話")').locator('xpath=../..').first().innerText().then(t => t.replace(/\n+/g, ' / '));
const cnt = async p => (await p.locator('h2:has-text("ほかの人の意見")').locator('xpath=../..').innerText()).replace(/\n+/g, ' ');
const U = V[v].user;
const step = async (n, f) => { try { await f(); } catch (e) { log('失敗', n, e.message.split('\n').slice(0, 3).join(' ')); } };
(async () => {
  let qs = (await api(v, `/themes/${st.id}/detail`)).body.keyQuestions;
  if (!qs.length) { const r = await api(v, `/themes/${st.id}/questions/drafts/publish`, { admin: 1, method: 'POST', body: {} }); log('下書きの公開', r.status, JSON.stringify(r.body)); qs = (await api(v, `/themes/${st.id}/detail`)).body.keyQuestions; }
  const q = qs[0]._id, Q = `${U}/themes/${st.id}/questions/${q}`; log('論点', qs.length, qs.map(x => [x.issueCount, x.solutionCount].join('/')).join(' '));
  const b = await chromium.launch();
  const pa = await newPage(b, v, st.A), pb = await newPage(b, v, st.B);
  const box = pa.getByPlaceholder('ここに入力');
  await step('論点のチャット', async () => {
    await pa.goto(`${U}/themes/${st.id}`); await pa.locator(`a[href$="/questions/${q}"]`).click();
    await pb.goto(Q); await pa.waitForTimeout(2500);
    log('論点ページ', await chat(pa), '|', await cnt(pa));
    await box.fill('論点への発言その2'); await box.press('Enter'); await pa.waitForTimeout(7000);
    log('送信後 A', await chat(pa), '|', await cnt(pa)); log('送信後 B', await chat(pb), '|', await cnt(pb));
    await shot(pa, `qchat-pc-${v}`); await pa.reload(); await pa.waitForTimeout(2500); log('再読み込み', await chat(pa), '|', await cnt(pa));
  });
  await step('論点の気になる', async () => {
    const l = pa.getByRole('button', { name: /気になる/ }); log('論点ページの気になるボタン', await l.count());
    if (await l.count()) { await l.click(); await pa.waitForTimeout(800); log('押した後', (await l.innerText()).replace(/\n/g, ' ')); await pa.reload(); await pa.waitForTimeout(1500); log('再読み込み', (await l.innerText()).replace(/\n/g, ' '), await l.getAttribute('aria-pressed')); }
    const c = (await api(v, `/themes/${st.id}/detail`)).body.keyQuestions.find(x => x._id === q).voteCount; log('テーマ側の件数', c);
  });
  await step('コメント一覧', async () => {
    await pb.goto(Q); await pb.waitForTimeout(500); await pb.goto(Q + '/comments'); await pb.waitForTimeout(1500);
    const l = pb.getByRole('button', { name: /気になる/ }); log('コメント一覧の気になる', await l.count());
    if (await l.count()) { await l.first().click(); await pb.waitForTimeout(800); log('押した後', (await l.first().innerText()).replace(/\n/g, ' ')); await pb.reload(); await pb.waitForTimeout(1500); log('再読み込み', (await l.first().innerText()).replace(/\n/g, ' ')); await l.first().click(); await pb.waitForTimeout(500); log('もう一度', (await l.first().innerText()).replace(/\n/g, ' ')); }
    await pb.getByRole('button', { name: /解決策 \(/ }).click(); log('解決策タブ', (await pb.locator('p.text-base').allInnerTexts()).slice(0, 3).join(' | '));
    await pb.getByRole('button', { name: '質問ページに戻る' }).click(); await pb.waitForTimeout(1000); log('戻り先', pb.url().replace(st.id, 'T').replace(q, 'Q'));
    if (v === 'main') { await pb.goto(Q + '/comments'); await pb.getByRole('button', { name: '私もそう思う' }).first().click(); await pb.waitForTimeout(3000); log('反応から', pb.url().endsWith(q), await chat(pb)); }
  });
  await step('もっと見る', async () => {
    const m = pa.getByRole('button', { name: /もっと見る/ }); log('もっと見る', await m.innerText()); const card = pa.locator('div.w-full.rounded-2xl:has(span:text-matches("^ユーザー"))'); const n0 = await pa.locator('span:text-matches("^ユーザー\\d")').count(); await m.click(); const n1 = await pa.locator('span:text-matches("^ユーザー\\d")').count(); await pa.getByRole('button', { name: '折りたたむ' }).click(); log('枚数', n0, '->', n1, '->', await pa.locator('span:text-matches("^ユーザー\\d")').count());
  });
  await step('携帯', async () => {
    const ps = await newPage(b, v, st.A, { width: 390, height: 844 }, { hasTouch: true, isMobile: true });
    await ps.goto(Q); await ps.waitForTimeout(2500); await shot(ps, `q-sp-closed-${v}`);
    await ps.getByRole('button', { name: /AIと対話を開始する/ }).tap(); await ps.waitForTimeout(1000);
    const bx = ps.getByPlaceholder('ここに入力'); await bx.fill('携帯からの発言'); await ps.getByRole('button', { name: '↑' }).tap(); await ps.waitForTimeout(5000);
    log('携帯', await chat(ps)); await shot(ps, `q-sp-open-${v}`);
    log('閉じるボタン', await ps.locator('[role=dialog] button').evaluateAll(e => e.map(x => x.innerText || x.getAttribute('aria-label')).join('|')));
    await ps.touchscreen.tap(195, 60); await ps.waitForTimeout(700); log('外を触ると閉じる', await ps.locator('[role=dialog]').count() === 0);
    await ps.goto(`${U}/themes/${st.id}`); await ps.waitForTimeout(2000); await ps.getByRole('button', { name: /AIと対話を開始する/ }).tap(); await ps.waitForTimeout(800); log('携帯 テーマ', (await chat(ps)).slice(0, 160));
  });
  await b.close();
})();
