// 印刷の列が縮むのが、幅の広い画面の xl:pr-[480px] によるものか、Playwright の画面の幅の擬似によるものかを分ける
const { chromium, V, STATION, WORK, api, newPage } = require('./user-theme-lib.cjs');
const { execFileSync } = require('child_process');
(async () => {
  const q1 = (await api('main', `/themes/${STATION}/detail`)).body.keyQuestions.find(q => q.tagLine.startsWith('論点1'))._id;
  const go = async (name, args, vp, before, pre, anc) => {
    const b = await chromium.launch({ args }); const p = await newPage(b, 'main', 'ut-P', vp);
    await p.goto(`${V.main.user}/themes/${STATION}/questions/${q1}`); await p.waitForTimeout(1500);
    const iw = await p.evaluate(() => innerWidth); if (before) await p.addStyleTag({ content: before });
    await p.evaluate(() => { window.print = () => {}; }); await p.getByRole('button', { name: 'PDFダウンロード' }).first().click();
    if (anc) console.log(await p.evaluate(k => { let e = document.querySelector('[data-print-section="debate"]'); for (let i = 0; i < k; i++) e = e.parentElement; for (const [a, z] of [['padding', '0'], ['margin', '0'], ['width', '100%'], ['display', 'block']]) e.style.setProperty(a, z, 'important'); return e.tagName + '.' + e.className; }, anc));
    await p.evaluate(() => { window.__m = []; new MutationObserver(l => { for (const m of l) for (const n of m.addedNodes) { if (n.tagName === 'STYLE') window.__m.push(n.textContent.replace(/\s+/g, ' ').slice(0, 260)); if (n.getAttribute && (n.getAttribute('role') === 'dialog')) window.__m.push('携帯用のチャットのシートが開いた'); } }).observe(document, { childList: true, subtree: true }); });
    if (pre) await p.waitForTimeout(pre);
    const f = `${WORK}/data/shots/user-theme-print-${name}.pdf`; await p.pdf({ path: f, format: 'A4', margin: { top: '1cm', bottom: '1cm', left: '1cm', right: '1cm' } });
    const x = [...execFileSync('pdftotext', ['-bbox', f, '-']).toString().matchAll(/xMax="([\d.]+)"/g)].map(m => +m[1]);
    console.log(name, 'innerWidth', iw, '文字の右端 pt', Math.round(Math.max(...x)), '/ 用紙 596'); console.log('  印刷中に加わったもの', JSON.stringify(await p.evaluate(() => window.__m))); await b.close();
  };
  await go('emu1440', [], { width: 1440, height: 900 });
  await go('emu1440-wait', [], { width: 1440, height: 900 }, null, 2000);
  await go('emu1279', [], { width: 1279, height: 900 });
  await go('real1440', ['--window-size=1440,900'], null);
  await go('real1100', ['--window-size=1100,900'], null);
  await go('nopad1440', [], { width: 1440, height: 900 }, '@media print{.xl\\:pr-\\[480px\\]{padding-right:0!important}}');
  await go('nochat1440', [], { width: 1440, height: 900 }, '.fixed{display:none!important}');
  // 印刷中だけ祖先の要素を 1 つずつ直し、どれが列を縮めているかを見る
  for (let k = 1; k <= 7; k++) await go('anc' + k, [], { width: 1440, height: 900 }, null, 0, k);
})();
