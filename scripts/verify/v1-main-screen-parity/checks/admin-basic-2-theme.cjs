// テーマの一覧・作成・編集を v1.0.0 と main で見る。書き込みは admin-basic の名前を付けた新しいテーマだけ。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const D=path.resolve(__dirname,'../../../../work/v1-main-screen-parity/data'),S=Date.now().toString(36);
(async()=>{const b=await chromium.launch();
for(const [v,A,F,tk] of [['v1','http://localhost:18181','http://localhost:18180','token-181'],['main','http://localhost:18281','http://localhost:18280','token-182']]){
 const T=fs.readFileSync(D+'/'+tk,'utf8').trim(),H={authorization:'Bearer '+T};
 const log=(k,x)=>console.log(v,'|',k,'|',typeof x==='string'?x.replace(/\s*\n\s*/g,' / '):JSON.stringify(x));
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.addInitScript(t=>localStorage.setItem('auth_token',t),T);
 const p=await c.newPage();p.setDefaultTimeout(6000);p.on('dialog',d=>{log('dialog',d.message());d.dismiss()});
 const shot=n=>p.screenshot({path:`${D}/shots/admin-basic-${v}-${n}.png`,fullPage:true});
 const step=async(n,f)=>{try{await f()}catch(e){log('FAIL '+n,e.message.split('\n')[0]);await shot('fail').catch(()=>{})}};
 const list=async()=>{await p.goto(A+'/themes');await p.locator('table').waitFor()};
 const row=t=>p.locator('tbody tr',{hasText:t});
 const api=async(id)=>(await c.request.get(A+'/api/themes/'+id,{headers:H})).json();
 const pub=async t=>{const q=await b.newContext(),x=await q.newPage();await x.goto(F+'/themes');await x.waitForTimeout(1200);const s=await x.innerText('body');await q.close();return s.includes(t)};
 const name='admin-basic '+S,n2=name+' 改';let id;
 await step('一覧',async()=>{await list();log('見出し',await p.locator('thead').innerText());log('ボタン',await p.locator('main button').allInnerTexts());for(const t of ['駅前の過ごしやすさ','終わったテーマ','無効なテーマ'])log('行 '+t,await row(t).count()?await row(t).first().innerText():'一覧に無い');await shot('themes')});
 await step('作成',async()=>{await p.getByRole('button',{name:'新規テーマ作成'}).click();await p.waitForTimeout(400);
  if(v==='v1'){log('作成画面',[p.url(),await p.innerText('main')]);await p.getByRole('button',{name:'作成'}).click();log('空',await p.innerText('main form'));await p.fill('#title',name);await p.fill('#slug','Bad Slug');await p.getByRole('button',{name:'作成'}).click();log('slug の誤り',await p.locator('p.text-destructive').allInnerTexts());
   await p.fill('#slug','library');await p.getByRole('button',{name:'作成'}).click();await p.waitForTimeout(500);log('slug の重複',await p.innerText('main form'));
   await p.fill('#slug','admin-basic-'+S);await p.fill('#description','説明A');await p.fill('#customPrompt','プロンプトA');await shot('create');await p.getByRole('button',{name:'作成'}).click();await p.waitForURL(/themes$/)}
  else{const d=p.getByRole('dialog');log('作成の窓',await d.innerText());await shot('create');await d.getByRole('textbox').fill('図書館の開館時間');await d.getByRole('button',{name:'作成'}).click();await p.waitForTimeout(500);log('題の重複',await d.innerText());await d.getByRole('textbox').fill(name);await d.getByRole('button',{name:'作成'}).click();await p.waitForURL(/tab=settings/)}
  log('作成後',p.url());await list();log('一覧の行',await row(name).innerText());log('作成直後、利用者の一覧に出る',await pub(name))});
 await step('編集',async()=>{await row(name).getByRole('button',{name:'編集'}).click();await p.waitForURL(/themes\/[0-9a-f]{24}/);id=p.url().match(/[0-9a-f]{24}/)[0];await p.locator('#title').waitFor();await p.waitForTimeout(800);log('編集画面',await p.innerText('main'));log('入力欄',await p.locator('main input:visible,main textarea:visible,main select:visible').evaluateAll(a=>a.map(x=>x.id+':'+x.type)));await shot('edit');
  await p.fill('#title','');await p.getByRole('button',{name:'更新',exact:true}).click();log('空の題',await p.locator('p.text-destructive').allInnerTexts());
  await p.fill('#title','捨てる');await p.getByRole('button',{name:'キャンセル'}).click();await p.waitForURL(/themes$/);log('キャンセル',(await api(id)).title);
  await p.goto(A+'/themes/'+id);await p.locator('#title').waitFor();await p.fill('#title',n2);await p.fill('#description','説明B');
  if(v==='v1'){await p.fill('#customPrompt','プロンプトB');await p.check('#disableNewComment')}
  await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);await p.waitForTimeout(400);const t=await api(id);log('更新後',[t.title,t.description,t.slug,t.isActive,t.disableNewComment,t.customPrompt,t.status]);log('一覧の行',await row(n2).innerText())});
 if(v==='v1'){
  await step('コメントの再開',async()=>{await p.goto(A+'/themes/'+id);await p.locator('#title').waitFor();await p.uncheck('#disableNewComment');await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);const t=await api(id);log('コメントの無効を外した',[t.disableNewComment])});
  await step('非アクティブ',async()=>{await p.goto(A+'/themes/'+id);await p.locator('#title').waitFor();await p.uncheck('#isActive');await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);await p.waitForTimeout(500);log('管理の一覧に残る',await row(n2).count());log('利用者の一覧',await pub(n2));
   await p.goto(A+'/themes/'+id);await p.locator('#title').waitFor();await p.check('#isActive');await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);await p.waitForTimeout(500);log('直打ちで戻した後の一覧',await row(n2).count());
   await p.goto(A+'/themes/'+id);await p.locator('#title').waitFor();await p.uncheck('#isActive');await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/)});
 }else{
  await step('プロンプト',async()=>{await p.goto(A+'/themes/'+id+'?tab=pipeline');await p.waitForTimeout(800);log('パイプライン',await p.locator('[role=tabpanel]:visible').innerText());await p.getByRole('button',{name:/チャット/}).first().click();const t=p.locator('#stage-chat-prompt');await t.fill('プロンプトB');await p.getByRole('button',{name:'AIパイプラインを保存'}).click();await p.waitForTimeout(500);log('保存',[await p.locator('output').allInnerTexts(),(await api(id)).pipelineConfig]);await shot('pipeline')});
  for(const s of ['active','closed','archived','closed'])await step('状態 '+s,async()=>{await p.goto(A+'/themes/'+id);await p.locator('#status').waitFor();log('選べる',await p.locator('#status option').allInnerTexts());await p.selectOption('#status',s);await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);await p.waitForTimeout(500);log('状態 '+s,[await row(n2).innerText(),'利用者の一覧に出る',await pub(n2)]);
   if(s==='active'){await p.goto(A+'/themes/'+id+'?tab=pipeline');await p.waitForTimeout(700);await p.getByRole('button',{name:/チャット/}).first().click();log('公開中のプロンプト欄',[await p.locator('#stage-chat-prompt').isDisabled(),await p.getByRole('button',{name:'緊急修正'}).count()]);await p.getByRole('button',{name:'緊急修正'}).nth(1).click();const d=p.getByRole('dialog');await d.locator('#emergencyNewValue').fill('プロンプトC');log('理由なしで適用できる',await d.getByRole('button',{name:'修正を適用'}).isEnabled());await d.locator('#emergencyReason').fill('admin-basic の確認');await d.getByRole('button',{name:'修正を適用'}).click();await p.waitForTimeout(600);log('緊急修正後',(await api(id)).pipelineConfig);await shot('emergency')}});
  await step('終了の後',async()=>{await p.goto(A+'/themes/'+id);await p.locator('#status').waitFor();log('終了から選べる',await p.locator('#status option').allInnerTexts());for(const s of ['active','draft'])log('API で '+s,await (await c.request.put(A+'/api/themes/'+id,{headers:H,data:{status:s}})).text());await shot('closed')});
 }
 log('削除の API（設定なし）',await (await c.request.delete(A+'/api/themes/'+id,{headers:H})).text());
 await c.close();}
await b.close()})();
