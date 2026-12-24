const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('response', r=>{ if(r.url().includes(':3100') && r.status()>=400) errs.push(r.status()+' '+r.url())});
  await p.goto('http://localhost:5173/'); await p.waitForTimeout(3000);
  const opts = await p.locator('select option').allInnerTexts(); console.log('TOP dropdown:', opts.length, opts.slice(0,3));
  await p.screenshot({path:'08-top-after.png', fullPage:true});
  await p.goto('http://localhost:5175/login');
  await p.fill('#email','admin@example.com'); await p.fill('#password','SecurePassword123');
  await p.click('button[type=submit]'); await p.waitForTimeout(2000);
  await p.goto('http://localhost:5175/themes/6b28ce704e20e00135588c3d'); await p.waitForTimeout(3000);
  const row = p.locator('tr', {hasText:'ベビーカーの安全な通行の実現'});
  const btns = row.getByRole('button', {name:'更新する'});
  console.log('row buttons', await btns.count());
  for (let i=0;i<await btns.count();i++){ await btns.nth(i).click(); await p.waitForTimeout(2000);
    console.log('msg', i, (await p.innerText('body')).match(/(生成を開始|失敗)[^\n]*/)?.[0]); }
  console.log('errors', errs); await b.close();
})();
