const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('console', m=>{ if(m.type()==='error') errs.push(m.text())});
  p.on('response', r=>{ if(r.url().includes(':3100') && r.status()>=400) errs.push(r.status()+' '+r.url())});
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(3000);
  await p.screenshot({path:'03-top.png', fullPage:true});
  const body=await p.innerText('body'); console.log('TOP has theme:', body.includes('駅前の広場'));
  await p.goto('http://localhost:5173/themes'); await p.waitForTimeout(2000);
  await p.getByText('駅前の広場をどう使うか').first().click(); await p.waitForTimeout(3000);
  console.log('theme url', p.url());
  await p.screenshot({path:'04-theme.png', fullPage:true});
  const ta = p.locator('textarea:visible').first();
  console.log('textarea visible:', await ta.count());
  if (await ta.count()) {
    await ta.fill('広場にベンチと日よけを増やしてほしい。夏は暑くて座れない。');
    await ta.press('Enter'); await p.waitForTimeout(15000);
    await p.screenshot({path:'05-chat.png', fullPage:true});
    const t = await p.innerText('body'); const i=t.indexOf('ベンチ'); console.log('CHAT:', t.slice(Math.max(0,i-100), i+600));
  }
  console.log('errors:', errs);
  await b.close();
})();
