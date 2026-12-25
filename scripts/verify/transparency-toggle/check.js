// サイト設定の「AI のプロンプトとモデルを参加者に見せる」を画面で切り替え、参加者の画面が変わることを確かめる。使い方は README.md。
const {chromium}=require('playwright');const fs=require('fs');
const DATA=process.env.WORK+'/data',F='http://localhost:18480',A='http://localhost:18481';
const PW=fs.readFileSync(DATA+'/admin-password','utf8').trim();
const LABEL='AI のプロンプトとモデルを参加者に見せる',PROMPT='参加者に見せたくないプロンプト',REASON='言い回しを直したため';
let ng=0;const ok=(n,v,x='')=>(v||ng++,console.log((v?'OK  ':'NG  ')+n+(x?' | '+x:'')));
let H={'content-type':'application/json'};
const call=async(m,u,b)=>{const r=await fetch(A+'/api'+u,{method:m,headers:H,body:b&&JSON.stringify(b)});return{status:r.status,body:await r.json().catch(()=>null)}};
(async()=>{
 H.authorization='Bearer '+(await call('POST','/auth/login',{email:'admin@example.org',password:PW})).body.token;
 const T=(await call('POST','/themes',{title:'駅前の広場 '+Date.now().toString(36),description:'確認用',status:'active'})).body._id;
 ok('公開中のプロンプトを変える',(await call('POST',`/themes/${T}/pipeline-config/emergency-update`,{stageId:'chat',prompt:PROMPT,reason:REASON})).status===200);
 const b=await chromium.launch();const errs=[];
 const page=async()=>{const p=await(await b.newContext({viewport:{width:1300,height:1000}})).newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));return p};
 const p=await page(),u=await page();
 await p.goto(A+'/login');await p.locator('input[type=email]').fill('admin@example.org');await p.locator('input[type=password]').fill(PW);await p.locator('button[type=submit]').click();await p.waitForURL(x=>!x.pathname.includes('login'));
 const box=async()=>{await p.goto(A+'/siteConfig/edit');const c=p.getByLabel(LABEL);await c.waitFor();await p.waitForFunction(()=>document.querySelector('#title')?.value);return c};
 const save=async()=>{await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(A+'/')};
 // 参加者の画面と API の両方を見る
 const seen=async n=>{await u.goto(`${F}/themes/${T}`);await u.getByRole('heading',{name:/駅前の広場/}).first().waitFor();await u.waitForLoadState('networkidle');
  const btn=u.getByRole('button',{name:/パイプラインの詳細を見る/});const has=await btn.count()>0;if(has)await btn.click();
  const t=await u.locator('body').innerText();await u.screenshot({path:`${DATA}/${n}.png`,fullPage:true});
  const api=await(await fetch(`${F}/api/themes/${T}/transparency`)).text();return{has,reason:t.includes(REASON),api:api.includes(PROMPT)||api.includes(REASON)}};
 const js=JSON.stringify;
 let c=await box();ok('既定は ON',await c.isChecked());let s=await seen('on');ok('ON: 参加者に見える',s.has&&s.reason&&s.api,js(s));
 await c.uncheck();await p.screenshot({path:DATA+'/admin-off.png',fullPage:true});await save();
 s=await seen('off');ok('OFF: 画面からも API からも見えない',!s.has&&!s.reason&&!s.api,js(s));
 c=await box();ok('OFF が保存されている',!await c.isChecked());await c.check();await save();
 s=await seen('on-again');ok('ON に戻すと、また見える',s.has&&s.reason&&s.api,js(s));
 ok('画面の JavaScript のエラーが無い',errs.length===0,errs.join(' / '));
 await b.close();console.log(ng?`NG が ${ng} 件`:'NG なし');process.exitCode=ng?1:0;
})();
