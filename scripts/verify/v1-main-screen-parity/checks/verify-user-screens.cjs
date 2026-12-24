// 報告された項目の反証。v1 と main を同じ手順で見る。先に verify-user-seed.js を両方の DB に流す
const { chromium, V, STATION, WORK, api, newPage } = require('./user-theme-lib.cjs');
const T = '000000000000000000e0e0a1', Q1 = '000000000000000000e0e0b1';
const shot = (p, n, o) => p.screenshot({ path: `${WORK}/data/shots/verify-user-${n}.png`, ...o });
const PC = { width: 1440, height: 900 }, SP = { width: 390, height: 844 };
const lines = async (p, re) => (await p.locator('body').innerText()).split('\n').filter(l => re.test(l));
(async () => {
  const b = await chromium.launch();
  for (const v of ['v1', 'main']) await (async () => {
    const say = (...a) => console.log(`[${v}]`, ...a), U = V[v].user;
    const step = async (n, f) => { try { await f(); } catch (e) { say('ERR', n, e.message.split('\n')[0]); } };
    const go = async (p, u) => { await p.goto(U + u); await p.waitForLoadState('networkidle', { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(500); };
    for (const [w, vp] of [['pc', PC], ['sp', SP]]) {
      const p = await newPage(b, v, 'verify-user', vp);
      await step('footer', async () => { await go(p, '/top'); for (const n of [/利用規約/, /免責/]) { const k = p.getByRole('button', { name: n }), t0 = await p.locator('body').innerText(); await k.click(); await p.waitForTimeout(300); say(w, await k.innerText(), 'URL', p.url().replace(U, ''), '変化', t0 !== await p.locator('body').innerText()); } say(w, 'top の自分の論点', JSON.stringify((await p.locator('body').innerText()).match(/verify-user 論点1[\s\S]{0,140}/)?.[0])); });
      await step('themes', async () => { await go(p, '/themes'); say(w, '/themes 入力欄', await p.locator('textarea').count(), 'AI ボタン', await p.getByRole('button', { name: /AI/ }).count()); if (v === 'v1' && w === 'sp') { await p.getByRole('button', { name: /AI/ }).click(); await p.waitForTimeout(500); } if (await p.locator('textarea:visible').count()) { const r = []; p.on('request', q => q.method() === 'POST' && r.push(q.url())); await p.locator('textarea:visible').fill('verify-user です'); await p.keyboard.press('Enter'); await p.waitForTimeout(1500); say(w, 'POST', r.length, await lines(p, /受け取り/)); } });
      for (const u of ['/legacy', '/legacy/data', '/legacy/xyz', '/nazo']) await step(u, async () => { await go(p, u); say(w, u, '->', p.url().replace(U, ''), (await p.locator('body').innerText()).slice(0, 90).replace(/\n/g, ' ')); });
      await step('theme', async () => { await go(p, `/themes/${T}`); say(w, 'テーマの数と順', JSON.stringify(await lines(p, /verify-user 論点|課題.*\d|^\d+$|件/))); await shot(p, `${v}-${w}-theme`, { fullPage: true }); });
      await step('q', async () => { await go(p, `/themes/${T}/questions/${Q1}`); say(w, '論点', JSON.stringify(await lines(p, /課題|対話|件|人$|気になる/))); say(w, 'comments へのリンク', await p.locator('a[href*=comments]').count()); if (w === 'sp') { const k = p.getByRole('button', { name: /AI/ }); if (await k.count()) await k.first().click(); await p.waitForTimeout(500); } say(w, 'ボタン', JSON.stringify(await p.getByRole('button').allInnerTexts())); await shot(p, `${v}-${w}-q`); });
      await step('comments', async () => { await go(p, `/themes/${T}/questions/${Q1}/comments`); say(w, 'comments', JSON.stringify(await lines(p, /関連度|課題点|気になる|思う/))); });
      await p.context().close();
    }
    const p = await newPage(b, v, 'verify-user-closed', PC);
    await step('closed', async () => { const t = (await api(v, '/themes')).body.find(x => x.title === '終わったテーマ')._id, q = (await api(v, `/themes/${t}/detail`)).body.keyQuestions.find(x => x.voteCount)._id; await go(p, `/themes/${t}/questions/${q}`); const st = []; p.on('response', r => r.request().method() === 'POST' && st.push(r.status())); const l = p.getByRole('button', { name: /気になる/ }); say('closed 気になる', await l.count()); if (await l.count()) { say(await l.innerText(), await l.isEnabled()); await l.click(); await p.waitForTimeout(1200); say('後', await l.innerText(), await l.isEnabled(), st, 'toast', await p.locator('[role=status],[role=alert],[data-sonner-toast]').allInnerTexts()); await shot(p, `${v}-closed`); }
      say('反応ボタン', JSON.stringify(await p.getByRole('button', { name: /思う/ }).evaluateAll(x => x.slice(0, 2).map(e => e.disabled)))); });
    if (v === 'v1') await step('like', async () => { await go(p, `/themes/${T}/questions/${Q1}/comments`); const l = p.getByRole('button', { name: /気になる/ }); say('v1 気になる', await l.count(), await l.first().innerText()); await l.first().click(); await p.waitForTimeout(700); await go(p, `/themes/${T}/questions/${Q1}/comments`); say('押して再読み込み', await l.first().innerText()); });
    await step('order', async () => { await go(p, `/themes/${STATION}`); say('station の論点の順', JSON.stringify(await lines(p, /^論点\d/))); });
    await go(p, '/howto'); for (const i of await p.locator('main img, img').all()) await i.scrollIntoViewIfNeeded().catch(() => {}); await shot(p, `${v}-howto`, { fullPage: true });
  })();
  await b.close();
})();
