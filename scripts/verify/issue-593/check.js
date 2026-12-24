// run.sh から呼ばれる。管理者が論点を 1 件ずつ公開・破棄・取り下げ、参加者の画面にどう出るかを見て、OK / NG を印刷する。
const {chromium}=require('playwright');const fs=require('fs');const DATA=process.env.DATA;
const F=process.env.FRONT,A=process.env.ADMIN,PW=process.env.ADMIN_PASSWORD,TH=fs.readFileSync(DATA+'/theme','utf8').trim();
let ng=0;const ok=(n,v,x='')=>(v||ng++,console.log((v?'OK  ':'NG  ')+n+(x?' | '+x:'')));
(async()=>{
 const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:1700,height:1200}})).newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>console.log('pageerror',e.message));
 const u=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();u.setDefaultTimeout(10000);u.on('pageerror',e=>console.log('pageerror',e.message));
 const step=async(n,f)=>{try{await f()}catch(e){ok(n,false,e.message.split('\n')[0]);await p.screenshot({path:`${DATA}/ng-${ng}.png`,fullPage:true})}};
 const btn=name=>p.getByRole('button',{name,exact:true});
 const dlg=()=>p.getByRole('dialog');
 // 参加者に見える論点を API で、公開中と取り下げに分けて返す
 const seen=async()=>{const d=await (await fetch(`${F}/api/themes/${TH}/detail`)).json();const s=l=>l.map(q=>q.tagLine).sort().join(',');return s(d.keyQuestions)+' / 取り下げ:'+s(d.withdrawnQuestions)};
 const expectSeen=async(n,want)=>{const got=await seen();ok(n,got===want,got)};
 const generate=async(name,first)=>{await btn(name).click();await p.getByText(first,{exact:true}).waitFor()};
 const confirm=async(name,msg)=>{await dlg().getByRole('button',{name,exact:true}).click();await p.getByText(msg).waitFor()};
 await p.goto(A+'/login');await p.locator('input[type=email]').fill('admin@example.org');await p.locator('input[type=password]').fill(PW);await p.locator('button[type=submit]').click();await p.waitForURL(x=>!x.pathname.includes('login'));
 await p.goto(`${A}/themes/${TH}`);
 ok('「取り下げた論点を参加者に見せる」の設定が無い',await p.getByText('取り下げた論点を参加者に見せる').count()===0);
 await p.getByRole('tab',{name:/論点/}).first().click();
 await step('生成',async()=>{await generate('生成する','論点1-1');await expectSeen('生成した論点は、公開するまで参加者に出ない',' / 取り下げ:')});
 await step('1 件の公開',async()=>{await btn('「論点1-1」を公開する').click();await confirm('公開する','「論点1-1」を公開しました。');await expectSeen('1 件だけ公開できる','論点1-1 / 取り下げ:');await p.screenshot({path:DATA+'/admin-1.png',fullPage:true})});
 await step('1 件の破棄',async()=>{await btn('「論点1-2」を破棄する').click();await confirm('破棄する','「論点1-2」の下書きを破棄しました。');ok('破棄した下書きが一覧から消え、ほかの下書きは残る',await p.getByText('論点1-2',{exact:true}).count()===0&&await btn('「論点1-3」を公開する').count()===1)});
 await step('まとめて追加',async()=>{await btn('下書きをまとめて公開').click();ok('「残して追加する」が選ばれている',await dlg().getByRole('radio',{name:/残して/}).isChecked());await p.screenshot({path:DATA+'/admin-bulk.png'});await confirm('公開する','重要論点 1 件を公開しました。');await expectSeen('まとめて公開しても、公開中の論点が残る','論点1-1,論点1-3 / 取り下げ:')});
 await step('追加の生成',async()=>{await generate('さらに生成する','論点2-1');await btn('「論点2-1」を公開する').click();await confirm('公開する','「論点2-1」を公開しました。');await expectSeen('会の途中で論点を足せる','論点1-1,論点1-3,論点2-1 / 取り下げ:')});
 await step('1 件の取り下げ',async()=>{await btn('「論点1-1」を取り下げる').click();ok('理由が空だと取り下げられない',await dlg().getByRole('button',{name:'取り下げる'}).isDisabled());await dlg().getByLabel('取り下げの理由').fill('ほかの論点と重なるため');await p.screenshot({path:DATA+'/admin-withdraw.png'});await confirm('取り下げる','「論点1-1」を取り下げました。');await expectSeen('1 件だけ取り下げ、「見せない」にしていたテーマでも参加者に見える','論点1-3,論点2-1 / 取り下げ:論点1-1');await p.screenshot({path:DATA+'/admin-2.png',fullPage:true})});
 await step('参加者の画面',async()=>{await u.goto(`${F}/themes/${TH}`);const h=u.getByText(/取り下げた(重要)?論点/).first();await h.waitFor();await h.click();const r=u.getByText(/ほかの論点と重なるため/).first();await r.waitFor();ok('テーマのページに、取り下げた論点と理由が出る',true);await u.screenshot({path:DATA+'/user-theme.png',fullPage:true});
  const d=await (await fetch(`${F}/api/themes/${TH}/detail`)).json();await u.goto(`${F}/themes/${TH}/questions/${d.withdrawnQuestions[0]._id}`);await u.getByText(/管理者が取り下げました。理由: ほかの論点と重なるため/).waitFor();ok('取り下げた論点のページに、理由が出る',true);await u.screenshot({path:DATA+'/user-question.png'})});
 await step('入れ替え',async()=>{await btn('下書きをまとめて公開').click();await dlg().getByRole('radio',{name:/入れ替える/}).check();await confirm('公開する','重要論点 2 件を公開し、前の論点 2 件を取り下げました。');await expectSeen('選べば、すべて入れ替えられる','論点2-2,論点2-3 / 取り下げ:論点1-1,論点1-3,論点2-1')});
 await b.close();console.log(ng?`NG が ${ng} 件`:'NG なし');process.exitCode=ng?1:0;
})();
