// ログイン・ログアウト・ヘッダー・サイドバー・ダッシュボード・サイト設定（保存はしない）を v1.0.0 と main で見る。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const D=path.resolve(__dirname,'../../../../work/v1-main-screen-parity/data');
const PW=fs.readFileSync(D+'/admin-password','utf8').trim();
(async()=>{const b=await chromium.launch();
for(const [v,port] of [['v1',181],['main',182]]){
 const A=v==='v1'?'http://localhost:18181':'http://localhost:18281';
 const log=(k,x)=>console.log(v,'|',k,'|',typeof x==='string'?x.replace(/\s*\n\s*/g,' / '):JSON.stringify(x));
 const c=await b.newContext({viewport:{width:1280,height:900}}),p=await c.newPage();p.setDefaultTimeout(6000);
 const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{log('dialog',d.message());d.dismiss()});
 const shot=n=>p.screenshot({path:`${D}/shots/admin-basic-${v}-${n}.png`,fullPage:true});
 const step=async(n,f)=>{try{await f()}catch(e){log('FAIL '+n,e.message.split('\n')[0])}};
 await step('未ログイン',async()=>{await p.goto(A+'/themes');await p.waitForURL('**/login');log('未ログインで /themes',p.url());await p.getByRole('button',{name:'ログイン'}).waitFor();log('画面',await p.innerText('body'));await shot('login')});
 await step('空欄',async()=>{await p.getByRole('button',{name:'ログイン'}).click();log('空',await p.getByRole('alert').innerText());await p.fill('#email','admin@example.org');await p.getByRole('button',{name:'ログイン'}).click();log('パスワード空',await p.getByRole('alert').innerText())});
 await step('誤り',async()=>{await p.fill('#password','wrong-admin-basic');const r=p.waitForResponse(/auth\/login/);await p.getByRole('button',{name:'ログイン'}).click();log('誤り status',(await r).status());await p.waitForTimeout(400);log('誤り',await p.getByRole('alert').innerText())});
 await step('成功',async()=>{await p.fill('#password',PW);await p.getByRole('button',{name:'ログイン'}).click();await p.getByRole('button',{name:'ログアウト'}).waitFor();await p.waitForTimeout(800);log('成功',p.url());log('ダッシュボード',await p.innerText('body'));await shot('dashboard')});
 await step('再読込',async()=>{await p.reload();await p.getByRole('button',{name:'ログアウト'}).waitFor();log('再読込しても残る',p.url());await p.goto(A+'/login');await p.getByRole('button',{name:'ログアウト'}).waitFor();log('ログイン中に /login',p.url())});
 await step('サイドバー',async()=>{const ls=await p.locator('aside a').evaluateAll(a=>a.map(x=>[x.textContent,x.getAttribute('href')]));log('サイドバー',ls);
  for(const [t,h] of ls.filter(x=>x[1].startsWith('/'))){await p.locator(`aside a[href="${h}"]`).click();await p.waitForTimeout(600);log('  → '+t,[p.url(),await p.locator('main h1').first().innerText().catch(()=>'h1 なし')])}
  await p.locator('header a').click();log('ヘッダーの題',p.url())});
 await step('サイト設定',async()=>{await p.locator('aside a[href="/siteConfig/edit"]').click();await p.locator('#title').waitFor();log('サイト設定',await p.innerText('main'));log('値',[await p.inputValue('#title'),await p.inputValue('#aboutMessage')]);await shot('siteconfig');
  await p.fill('#title','');await p.getByRole('button',{name:'更新'}).click();log('空の題',await p.innerText('main form'));
  await p.getByRole('button',{name:'キャンセル'}).click();await p.waitForTimeout(500);log('キャンセル後',[p.url(),await p.innerText('main')]);await shot('siteconfig-cancel')});
 await step('サイト設定の保存（同じ値で）',async()=>{await p.locator('aside a[href="/siteConfig/edit"]').click();await p.waitForFunction(()=>document.querySelector('#title')?.value);const r=p.waitForResponse(x=>/site-config/.test(x.url())&&x.request().method()==='PUT');await p.getByRole('button',{name:'更新'}).click();const x=await r;log('保存',[x.status(),x.request().postDataJSON()]);await p.waitForTimeout(500);log('保存後',[p.url(),await p.innerText('main')])});
 await step('ログアウト',async()=>{await p.getByRole('button',{name:'ログアウト'}).click();await p.waitForURL('**/login');log('ログアウト',[p.url(),await p.evaluate(()=>localStorage.getItem('auth_token'))])});
 log('pageerror',errs);await c.close();}
await b.close()})();
