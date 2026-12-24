const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({executablePath: process.env.HOME+'/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/chrome'});
  const p = await b.newPage({viewport:{width:1280,height:900}});
  const reqs=[]; p.on('request', r=>{ if(r.url().includes('generate-visual-report')) reqs.push(r.url().split('/questions/')[1])});
  await p.goto('http://localhost:5175/login');
  await p.fill('#email','admin@example.com'); await p.fill('#password','SecurePassword123');
  await p.click('button[type=submit]'); await p.waitForTimeout(2000);
  await p.goto('http://localhost:5175/themes/6b28ce704e20e00135588c3d'); await p.waitForTimeout(3000);
  const btn = t => p.locator('tr', {hasText:t}).getByRole('button', {name:'更新する'}).first();
  await btn('ベビーカーの安全な通行の実現').click(); await p.waitForTimeout(2000); console.log('after 1st click:', reqs);
  await btn('ベビーカーの安全な通行の実現').click(); await p.waitForTimeout(2000); console.log('after 2nd click:', reqs);
  await btn('自転車の完全排除は正解か').click(); await p.waitForTimeout(2000); console.log('after clicking another row:', reqs);
  await b.close();
})();
