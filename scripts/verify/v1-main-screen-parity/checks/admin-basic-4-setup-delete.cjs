// 最初の管理者の作成と、テーマの削除を見る。先に admin-basic-4-own-stack.sh up を動かす。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto');
const W=path.resolve(__dirname,'../../../../work/v1-main-screen-parity'),D=W+'/data';
(async()=>{const b=await chromium.launch(),PW='Aa1-'+crypto.randomBytes(9).toString('hex');
for(const [v,A] of [['v1','http://localhost:18381'],['main','http://localhost:18481']]){
 const BOOT=fs.readFileSync(`${W}/${v}/.env`,'utf8').match(/^ADMIN_BOOTSTRAP_TOKEN=(.*)$/m)[1];
 const log=(k,x)=>console.log(v,'|',k,'|',typeof x==='string'?x.replace(/\s*\n\s*/g,' / '):JSON.stringify(x));
 const c=await b.newContext({viewport:{width:1280,height:900}}),p=await c.newPage();p.setDefaultTimeout(6000);
 let accept=false;p.on('dialog',d=>{log('dialog',d.message());accept?d.accept():d.dismiss()});
 const shot=n=>p.screenshot({path:`${D}/shots/admin-basic-${v}-${n}.png`,fullPage:true});
 const step=async(n,f)=>{try{await f()}catch(e){log('FAIL '+n,e.message.split('\n')[0])}};
 const go=()=>p.getByRole('button',{name:'セットアップ実行'}).click();
 await step('管理者なし',async()=>{await p.goto(A+'/');await p.waitForTimeout(1500);log('管理者なしで開く',[p.url(),await p.innerText('body')]);await shot('setup')});
 await step('作成',async()=>{if(v==='v1'){const r=await c.request.post(A+'/api/auth/initialize',{headers:{'x-admin-bootstrap-token':BOOT},data:{name:'x',email:'a@example.org',password:PW}});log('画面が無いので API で作成',r.status());await p.goto(A+'/login')}
  else{await go();log('空',await p.getByRole('alert').innerText());await p.fill('#name','x');await p.fill('#email','a@example.org');await p.fill('#password',PW);await go();log('トークン空',await p.getByRole('alert').innerText());await p.fill('#bootstrapToken','ng');await go();await p.waitForTimeout(500);log('トークン違い',await p.getByRole('alert').innerText());await p.fill('#bootstrapToken',BOOT);await go();await p.waitForTimeout(500);log('正しい',await p.getByRole('alert').innerText());await p.waitForURL('**/login');await p.goto(A+'/setup');await p.waitForURL('**/login');log('作成後の /setup',p.url())}
  await p.fill('#email','a@example.org');await p.fill('#password',PW);await p.getByRole('button',{name:'ログイン'}).click();await p.getByRole('button',{name:'ログアウト'}).waitFor();log('ログイン',p.url())});
 await step('削除',async()=>{const tk=await p.evaluate(()=>localStorage.getItem('auth_token'));const t=await(await c.request.post(A+'/api/themes',{headers:{authorization:'Bearer '+tk},data:{title:'admin-basic 削除',slug:'admin-basic-del'}})).json();
  const mongo=js=>cp.execFileSync('docker',['exec',`admin-basic-${v}-mongo`,'mongosh','--quiet','idea_discussion_db','--eval',js]).toString().trim();
  mongo(`db.problems.insertOne({themeId:ObjectId('${t._id}'),statement:'x'});db.chatthreads.insertOne({themeId:ObjectId('${t._id}'),userId:'u',messages:[]})`);
  await p.goto(A+'/themes');const r=p.locator('tbody tr',{hasText:'admin-basic 削除'});await r.waitFor();log('行',await r.innerText());await shot('delete');
  await r.getByRole('button',{name:'削除'}).click();await p.waitForTimeout(400);log('取り消し後の行',await r.count());accept=true;await r.getByRole('button',{name:'削除'}).click();await p.waitForTimeout(1000);log('削除後の画面',await p.innerText('main'));
  log('残ったデータ',mongo(`print(JSON.stringify([db.themes.countDocuments(),db.problems.countDocuments(),db.chatthreads.countDocuments()]))`))});
 await c.close();}
await b.close()})();
