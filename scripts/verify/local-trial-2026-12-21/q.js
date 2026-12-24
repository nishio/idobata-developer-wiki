const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('response', r=>{ if(r.url().includes(':3100') && r.status()>=400) errs.push(r.status()+' '+r.url())});
  p.on('pageerror', e=>errs.push('pageerror '+e.message));
  await p.goto('http://localhost:5173/themes/6b28ce704e20e00135588c3d/questions/6b28d2396edb344d58ac4463'); await p.waitForTimeout(4000);
  await p.screenshot({path:'09-question.png', fullPage:true});
  const t=await p.innerText('body'); console.log(t.slice(0,2500));
  for (const tab of ['イラストまとめ','論点まとめ','市民意見レポート']) { const l=p.getByText(tab, {exact:true}).first(); if (await l.count()) { await l.click(); await p.waitForTimeout(2000); await p.screenshot({path:`10-${tab}.png`, fullPage:true}); } else console.log('no tab', tab); }
  console.log('errors', errs); await b.close();
})();
