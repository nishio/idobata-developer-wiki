const { chromium } = require('playwright');
const DOC = process.argv[2];
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const log=[]; p.on('console', m=>{ if(m.type()==='error') log.push('console: '+m.text())});
  p.on('pageerror', e=>log.push('pageerror: '+e.message));
  p.on('response', r=>{ if(r.url().includes(':8000') && r.status()>=400) log.push(r.status()+' '+r.request().method()+' '+r.url())});
  await p.goto('http://localhost:8000/'); await p.waitForTimeout(2500);
  await p.screenshot({path:'b01-top.png', fullPage:true});
  console.log('TOP:', (await p.innerText('body')).slice(0,400).replace(/\n+/g,' | '));
  await p.goto('http://localhost:8000/d/'+DOC); await p.waitForTimeout(3000);
  await p.screenshot({path:'b02-doc.png', fullPage:true});
  console.log('DOC:', (await p.innerText('body')).slice(0,600).replace(/\n+/g,' | '));
  await p.getByText('夏の日差しを避けられるよう').click(); await p.waitForTimeout(1500);
  console.log('URL after click:', p.url());
  await p.screenshot({path:'b03-select.png', fullPage:false});
  const btns = await p.locator('button:visible').allInnerTexts(); console.log('buttons:', btns);
  const ai = p.getByRole('button', {name: /AI と対話/}).first();
  if (await ai.count()) { await ai.click(); await p.waitForTimeout(1500);
    const ta = p.locator('textarea:visible, input[type=text]:visible').first();
    if (await ta.count()) { await ta.fill('ベンチを増やすのは賛成ですが、日よけの素材が気になります。'); await ta.press('Enter'); await p.waitForTimeout(8000); }
    await p.screenshot({path:'b04-chat.png', fullPage:false});
    const t = await p.innerText('body'); const i=t.indexOf('日よけの素材'); console.log('CHAT:', t.slice(i-50, i+400).replace(/\n+/g,' | '));
  }
  console.log(log);
  await b.close();
})();
