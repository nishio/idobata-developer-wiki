// 担当のテーマを新しく作り、チャットの送信・返事・抽出の通知・再読み込み後の履歴・論点のチャットを見る。v1 | main を引数に取る
const { chromium, V, WORK, shot, api, newPage } = require('./user-theme-lib.cjs');
const fs = require('fs'); const v = process.argv[2];
const log = (...a) => console.log(`[${v}]`, ...a);
const chat = p => p.locator('h2:has-text("AIチャット対話")').locator('xpath=../..').first().innerText().then(t => t.replace(/\n+/g, ' / '));
const opinions = p => p.locator('button:has-text("課題点 (")').innerText();
(async () => {
  const name = 'user-theme-' + Date.now();
  const t = await api(v, '/themes', { admin: 1, method: 'POST', body: { title: name, slug: name, description: 'user-theme の確認用', isActive: true, status: 'active' } });
  const id = t.body._id; log('theme', t.status, id);
  const b = await chromium.launch(), A = 'ut-A-' + Date.now(), B = 'ut-B-' + Date.now();
  const pa = await newPage(b, v, A), pb = await newPage(b, v, B);
  for (const p of [pa, pb]) await p.goto(`${V[v].user}/themes/${id}`);
  await pa.waitForTimeout(2500);
  log('開いた直後', await chat(pa));
  const box = pa.getByPlaceholder('ここに入力');
  await box.fill('一行目'); await box.press('Shift+Enter'); await box.pressSequentially('二行目');
  log('Shift+Enter で改行', JSON.stringify(await box.inputValue()));
  await box.press('Enter'); await pa.waitForTimeout(1500);
  log('Enter で送信', await chat(pa));
  await pa.waitForTimeout(5000);
  log('抽出後 A', await chat(pa), await opinions(pa)); log('抽出後 B', await chat(pb), await opinions(pb));
  await shot(pa, `chat-pc-${v}`);
  if (v === 'main') { const d = pa.locator('details summary').first(); if (await d.count()) { await d.click(); log('通知を開く', (await chat(pa)).slice(-250)); } }
  await box.fill('送信ボタンで送る'); await pa.getByRole('button', { name: '↑' }).click(); await pa.waitForTimeout(1500);
  await pa.getByRole('button', { name: /(お題|テーマ)を変える/ }).click(); await pa.waitForTimeout(1500);
  await pa.getByRole('button', { name: '対話を終わる' }).click(); await pa.waitForTimeout(1500);
  log('ボタン 2 つの後', await chat(pa));
  await pa.reload(); await pa.waitForTimeout(3000);
  log('再読み込み後 A', await chat(pa), await opinions(pa));
  // 論点を作る
  const g = await api(v, `/themes/${id}/generate-questions`, { admin: 1, method: 'POST', body: {} }); log('論点の生成', g.status, JSON.stringify(g.body).slice(0, 200));
  let qs = [];
  for (let i = 0; i < 12 && !qs.length; i++) { await pa.waitForTimeout(1500); qs = (await api(v, `/themes/${id}/detail`)).body.keyQuestions; }
  log('論点', qs.length);
  fs.writeFileSync(`${WORK}/data/shots/user-theme-state-${v}.json`, JSON.stringify({ id, name, A, B, q: qs[0] && qs[0]._id }));
  if (qs.length) {
    await pa.waitForTimeout(4000); await pa.reload(); await pa.waitForTimeout(2000);
    await pa.locator(`a[href$="/questions/${qs[0]._id}"]`).click(); await pa.waitForTimeout(2500);
    const cnt = async p => (await p.locator('h2:has-text("ほかの人の意見")').locator('xpath=../..').innerText()).replace(/\n+/g, ' ');
    log('論点ページ', await chat(pa), '|', await cnt(pa));
    await box.fill('論点への発言'); await box.press('Enter'); await pa.waitForTimeout(8000);
    log('論点で送信後', await chat(pa), '|', await cnt(pa)); await shot(pa, `qchat-pc-${v}`);
    await pa.reload(); await pa.waitForTimeout(2500); log('論点 再読み込み', await chat(pa), '|', await cnt(pa));
    await pa.goto(`${V[v].user}/themes/${id}`); await pa.waitForTimeout(2500); log('テーマに戻る', await chat(pa));
  }
  await b.close();
})();
