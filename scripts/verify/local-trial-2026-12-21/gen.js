const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const errs=[]; p.on('response', r=>{ if(r.url().includes(':3100') && r.status()>=400) errs.push(r.status()+' '+r.url())});
  await p.goto('http://localhost:5175/login');
  await p.fill('#email','admin@example.com'); await p.fill('#password','SecurePassword123');
  await p.click('button[type=submit]'); await p.waitForTimeout(2000);
  await p.goto('http://localhost:5175/themes/6b28ce704e20e00135588c3d'); await p.waitForTimeout(2500);
  const bt = p.locator('div.flex:has(h3:text-is("重要論点生成")) > button'); console.log('btn:', await bt.innerText()); await bt.click(); await p.waitForTimeout(3000); console.log('msg:', (await p.innerText('body')).match(/重要論点の生成を[^\n]*/)?.[0]);
  for (let i=0;i<12;i++){ await p.waitForTimeout(10000);
    await p.reload(); await p.waitForTimeout(2500);
    const t=await p.innerText('body'); if(!t.includes('重要論点がありません') && /重要論点.*\n.*？/.test(t)) break; }
  await p.screenshot({path:'07-questions.png', fullPage:true});
  const t=await p.innerText('body'); const i=t.indexOf('重要論点'); console.log(t.slice(i, i+1500));
  console.log('errors', errs); await b.close();
})();
