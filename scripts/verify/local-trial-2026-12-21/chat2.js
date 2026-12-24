const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('response', r=>{ if(r.url().includes(':3100') && r.status()>=400) errs.push(r.status()+' '+r.url())});
  await p.goto('http://localhost:5173/themes/6b28ce704e20e00135588c3d'); await p.waitForTimeout(3000);
  const msgs = ['広場にベンチと日よけを増やしてほしい。夏は暑くて座れない。',
    '自転車が広場に勝手に停められていて、ベビーカーで通りにくい。駐輪場を駅の近くに作ってほしい。',
    '休日にマルシェやフリーマーケットをやれる場所にしたい。'];
  for (const m of msgs) {
    const ta = p.locator('textarea:visible').first();
    await ta.fill(m); await ta.press('Enter');
    await p.waitForTimeout(25000);
  }
  await p.screenshot({path:'06-chat-ok.png', fullPage:true});
  const t = await p.innerText('body'); const i=t.indexOf('AIチャット対話'); console.log(t.slice(i, i+3000));
  console.log('errors:', errs);
  await b.close();
})();
