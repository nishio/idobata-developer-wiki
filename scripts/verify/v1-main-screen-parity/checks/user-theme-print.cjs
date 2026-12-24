// main の PDF ダウンロードで、本文が狭い列に縮む原因を調べる。画面の幅ごとに印刷の列の幅を測り、PDF も出す
const { chromium, V, STATION, WORK, api, newPage } = require('./user-theme-lib.cjs');
(async () => {
  const b = await chromium.launch(), v = 'main';
  const q1 = (await api(v, `/themes/${STATION}/detail`)).body.keyQuestions.find(q => q.tagLine.startsWith('論点1'))._id;
  for (const w of [1440, 1024, 390]) {
    const p = await newPage(b, v, 'ut-P', { width: w, height: 900 }); await p.goto(`${V[v].user}/themes/${STATION}/questions/${q1}`); await p.waitForTimeout(2000);
    await p.evaluate(() => { window.print = () => {}; }); await p.getByRole('button', { name: 'PDFダウンロード' }).first().click();
    await p.pdf({ path: `${WORK}/data/shots/user-theme-print-w${w}.pdf`, format: 'A4', margin: { top: '1cm', bottom: '1cm', left: '1cm', right: '1cm' } });
    await p.evaluate(() => { document.body.dataset.printTarget = 'debate'; }); /* pdf() の afterprint で消えるので付け直す */ await p.emulateMedia({ media: 'print' }); await p.setViewportSize({ width: 718, height: 900 }); await p.waitForTimeout(500);
    console.log('画面の幅', w, await p.evaluate(() => { const r = []; for (let e = document.querySelector('[data-print-section="debate"]'); e; e = e.parentElement) { const c = getComputedStyle(e); r.push(`${e.tagName}.${String(e.className).slice(0, 40)} 幅${Math.round(e.getBoundingClientRect().width)} ${c.display} pad ${c.paddingRight} mar ${c.marginRight} max ${c.maxWidth}`); } return r.join('\n  '); }));
    await p.context().close();
  }
  await b.close();
})();
