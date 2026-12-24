// 共有テーマの表示を、v1.0.0 と main、PC と携帯で並べて見る（読むだけ）
const { chromium, V, STATION, shot, api, newPage } = require('./user-theme-lib.cjs');
(async () => {
  const b = await chromium.launch();
  const themes = {}, qs = {};
  for (const v of ['v1', 'main']) {
    themes[v] = (await api(v, '/themes')).body.map(t => [t.title, t._id]);
    qs[v] = (await api(v, `/themes/${STATION}/detail`)).body.keyQuestions;
    console.log(v, 'themes', themes[v].map(x => x[0]).join(' / '), 'q', qs[v].map(q => q.tagLine).join('|'));
  }
  const q1 = qs.v1.find(q => q.tagLine.startsWith('論点1'))._id, q4 = qs.v1.find(q => q.tagLine.startsWith('論点4'))._id;
  const closed = themes.v1.find(t => t[0] === '終わったテーマ')[1];
  const pages = { theme: `/themes/${STATION}`, q1: `/themes/${STATION}/questions/${q1}`, q4: `/themes/${STATION}/questions/${q4}`, comments: `/themes/${STATION}/questions/${q1}/comments`, closed: `/themes/${closed}`, bad: '/themes/000000000000000000000000' };
  for (const [size, vp] of [['pc', { width: 1440, height: 900 }], ['sp', { width: 390, height: 844 }]])
    for (const [name, url] of Object.entries(pages))
      for (const v of ['v1', 'main']) {
        const p = await newPage(b, v, 'user-a-1', vp);
        await p.goto(V[v].user + url); await p.waitForTimeout(1500);
        const t = (await p.locator('body').innerText()).split('\n').filter(x => x.trim());
        const buttons = await p.locator('button:visible, a:visible').evaluateAll(e => e.map(x => (x.innerText.trim() || x.getAttribute('aria-label') || '?').replace(/\n/g, '/').slice(0, 40)));
        const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (size === 'pc') console.log(`\n##### ${name} ${size} ${v} 横あふれ${over}\n` + t.join('\n').slice(0, 2600));
        console.log(`-- ${name} ${size} ${v} 横あふれ${over} 操作:`, [...new Set(buttons)].join(' | '));
        await shot(p, `${name}-${size}-${v}`, { fullPage: true });
        await p.context().close();
      }
  await b.close();
})();
