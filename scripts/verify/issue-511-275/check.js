// run.sh から呼ばれる。参加者 3 人と管理者で画面を操作し、OK / NG を印刷する。「--」の行は判定せず、見えたものを出す。
const {chromium}=require('playwright');const fs=require('fs');const DATA=process.env.DATA;
const F=process.env.FRONT,A=process.env.ADMIN,PW=process.env.ADMIN_PASSWORD,TH=fs.readFileSync(DATA+'/theme','utf8').trim();
let ng=0;const ok=(n,v,x='')=>(v||ng++,console.log((v?'OK  ':'NG  ')+n+(x?' | '+x:'')));
(async()=>{
 const b=await chromium.launch();
 const d=await (await fetch(`${F}/api/themes/${TH}/detail`)).json();
 const [q1,q2]=['論点1','論点2'].map(t=>d.keyQuestions.find(q=>q.tagLine===t)._id);
 const user=async id=>{const c=await b.newContext({viewport:{width:1400,height:1000}});await c.addInitScript(i=>localStorage.setItem('idobataUserId',i),id);const p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>console.log('pageerror',e.message));return p};
 const step=async(n,f)=>{try{await f()}catch(e){ok(n,false,e.message.split('\n')[0])}};
 const B=await user('user-B-0001');
 await step('511 論点ページ',async()=>{
  await B.goto(`${F}/themes/${TH}/questions/${q1}`);await B.getByText('ほかの人の意見').waitFor();await B.waitForTimeout(1500);
  const btn=B.getByRole('button',{name:'私もそう思う'});ok('511 反応ボタンが出る',await btn.count()>0,`私もそう思う×${await btn.count()} 少し違う×${await B.getByRole('button',{name:'自分の場合は少し違う'}).count()}`);
  await B.screenshot({path:DATA+'/1.png',fullPage:true});
  await btn.last().scrollIntoViewIfNeeded();await btn.last().click();
  await B.getByText('【偽AI・起点あり】').first().waitFor();ok('511 反応するとAIが起点つきで応答',true);
  const n=await B.getByText('を起点に話します').first().textContent().catch(()=>'' );ok('511 起点の通知',!!n,n);
  await B.screenshot({path:DATA+'/2.png'});
  const ta=B.getByPlaceholder('ここに入力').first();await ta.fill('毎日3時間の会議で残業している');await ta.press('Enter');
  await B.getByText('【偽AI・起点あり】').nth(1).waitFor();ok('511 続きの発言でも起点が渡る',true);
  await B.waitForTimeout(3000);await B.screenshot({path:DATA+'/3.png'});});
 const C=await user('user-C-0001');
 await step('511 コメント一覧',async()=>{await C.goto(`${F}/themes/${TH}/questions/${q1}/comments`);await C.getByRole('button',{name:'自分の場合は少し違う'}).first().click();await C.waitForURL(u=>!u.pathname.endsWith('comments'));await C.getByText('【偽AI・起点あり】').first().waitFor();ok('511 コメント一覧からの「少し違う」',true)});
 const O=await user('user-A-0001');
 await step('511 本人',async()=>{await O.goto(`${F}/themes/${TH}/questions/${q1}/comments`);await O.getByRole('button',{name:'この意見を直す・足す'}).first().waitFor();ok('511 自分の意見には「直す・足す」',true)});
 await step('275 押す',async()=>{for(const [p,q] of [[B,q2],[C,q2]]){await p.goto(`${F}/themes/${TH}/questions/${q}`);const l=p.getByRole('button',{name:/気になる/}).first();await l.waitFor();await p.waitForTimeout(800);await l.click();await p.waitForTimeout(800);}
  let l=C.getByRole('button',{name:/気になる/}).first();ok('275 2人が押すと2',/2/.test(await l.textContent()),await l.textContent());
  await C.reload();l=C.getByRole('button',{name:/気になる/}).first();await l.waitFor();await C.waitForTimeout(1200);ok('275 再読込後も残る',await l.getAttribute('aria-pressed')==='true'&&/2/.test(await l.textContent()));
  await l.click();await C.waitForTimeout(800);ok('275 もう一度押すと取り消し',/1/.test(await l.textContent()));});
 await step('275 一覧',async()=>{for(const [n,u] of [['top','/top'],['theme','/themes/'+TH]]){await C.goto(F+u);await C.waitForTimeout(2000);const t=await C.locator('body').innerText();console.log(`-- ${n}:`,(t.match(/気になる[^\n]*/g)||[]).join(' / '),'| 論点の順:',(t.match(/論点[12](?!の文)/g)||[]).join(','),'| 並べ替え・絞り込み:',(t.match(/.*(並べ替え|並び替え|絞り込|人気順|新着順|フィルタ|ソート).*/g)||['なし']).join('/'));await C.screenshot({path:`${DATA}/${n}.png`,fullPage:true})}});
 await step('275 管理画面',async()=>{const p=await (await b.newContext({viewport:{width:1600,height:1100}})).newPage();p.setDefaultTimeout(8000);await p.goto(A+'/login');await p.locator('input[type=email]').fill('admin@example.org');await p.locator('input[type=password]').fill(PW);await p.locator('button[type=submit]').click();await p.waitForURL(u=>!u.pathname.includes('login'));await p.goto(`${A}/themes/${TH}`);await p.waitForTimeout(2500);const tab=p.getByRole('tab',{name:/論点/});if(await tab.count())await tab.first().click();await p.waitForTimeout(1500);
  const rows=await p.locator('table:has(th:text("気になる")) tbody tr').evaluateAll(r=>r.map(x=>[...x.querySelectorAll('td')].slice(0,2).map(t=>t.innerText.split('\n')[0]).join('=')));ok('275 管理画面の件数',rows.length>0,rows.join(' / '));
  const h=await p.locator('th:has-text("気になる")').first().innerHTML();ok('275 列見出しで並べ替え',/button/.test(h));
  const t=await p.locator('body').innerText();console.log('-- 管理画面に「私もそう思う」等の件数:',/そう思う|賛同/.test(t));await p.screenshot({path:DATA+'/admin.png',fullPage:true})});
 await b.close();console.log(ng?`NG が ${ng} 件`:'NG なし');process.exitCode=ng?1:0;
})();
