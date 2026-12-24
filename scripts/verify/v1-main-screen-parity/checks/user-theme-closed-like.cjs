// main: 募集を終了したテーマの論点ページで「気になる」を押すとどうなるか（サーバーが断るのでデータは変わらない）
const { chromium, V, shot, api, newPage } = require('./user-theme-lib.cjs');
(async () => {
  const t = (await api('main', '/themes')).body.find(x => x.title === '終わったテーマ')._id, q = (await api('main', `/themes/${t}/detail`)).body.keyQuestions[0]._id;
  const b = await chromium.launch(), p = await newPage(b, 'main', 'ut-L');
  p.on('response', r => { if (r.url().includes('/likes/')) console.log(r.request().method(), r.status()); });
  await p.goto(`${V.main.user}/themes/${t}/questions/${q}`); const l = p.getByRole('button', { name: /気になる/ }); await p.waitForTimeout(1500);
  console.log('押す前', await l.innerText(), await l.isEnabled()); await l.click(); await p.waitForTimeout(1500);
  console.log('押した後', await l.innerText(), await l.isEnabled(), 'お知らせ', await p.getByText(/終了|失敗|できません/).count()); await b.close();
})();
