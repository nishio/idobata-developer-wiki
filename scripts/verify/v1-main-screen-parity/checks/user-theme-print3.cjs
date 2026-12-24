// 本物の window.print() を通す。Xvfb の上の Chromium を --kiosk-printing（既定の送り先「PDF に保存」）で動かす。xvfb-run -a node で起動する。引数は窓の幅。環境変数 CHROME に画面付きの chromium の場所を渡す
const { chromium, V, STATION, WORK, api } = require('./user-theme-lib.cjs');
const fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
(async () => {
  const w = +process.argv[2], out = `${WORK}/data/shots/user-theme-kiosk-${w}`; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ut-')); fs.mkdirSync(prof + '/Default');
  const q1 = (await api('main', `/themes/${STATION}/detail`)).body.keyQuestions.find(q => q.tagLine.startsWith('論点1'))._id;
  fs.writeFileSync(prof + '/Default/Preferences', JSON.stringify({ savefile: { default_directory: out }, printing: { print_preview_sticky_settings: { appState: JSON.stringify({ version: 2, recentDestinations: [{ id: 'Save as PDF', origin: 'local', account: '' }], selectedDestinationId: 'Save as PDF' }) } } }));
  const c = await chromium.launchPersistentContext(prof, { headless: false, executablePath: process.env.CHROME, viewport: null, args: ['--kiosk-printing', `--window-size=${w},900`] });
  const p = c.pages()[0]; await p.goto(`${V.main.user}/themes/${STATION}/questions/${q1}`); await p.waitForTimeout(2500);
  await p.getByRole('button', { name: 'PDFダウンロード' }).first().click(); await p.waitForTimeout(5000);
  const f = fs.readdirSync(out); console.log('窓', await p.evaluate(() => innerWidth), 'できたファイル', f);
  for (const x of f) console.log('文字の右端 pt', Math.round(Math.max(...[...execFileSync('pdftotext', ['-bbox', `${out}/${x}`, '-']).toString().matchAll(/xMax="([\d.]+)"/g)].map(m => +m[1]))), execFileSync('pdfinfo', [`${out}/${x}`]).toString().match(/Page size.*/)[0]);
  await p.screenshot({ path: `${out}.png` });
  await c.close(); fs.rmSync(prof, { recursive: true, force: true });
})();
