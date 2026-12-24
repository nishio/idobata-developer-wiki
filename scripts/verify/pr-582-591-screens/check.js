// up.sh で起動した環境を操作し、PR 582・583・589・591・592 の動きを画面で確かめて OK / NG を印刷する。使い方は README.md。
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const W=process.env.WORK,DATA=W+'/data',F='http://localhost:18380',A='http://localhost:18381',P='idobata-verify-582';
const PW=fs.readFileSync(DATA+'/admin-password','utf8').trim(),SHOT=process.env.SHOT||DATA;
let ng=0;const ok=(n,v,x='')=>(v||ng++,console.log((v?'OK  ':'NG  ')+n+(x?' | '+x:'')));
const mongo=js=>execFileSync('docker',['exec',P+'-mongo-1','mongosh','-quiet','idea_discussion_db','--eval',js]).toString().trim();
let H={'content-type':'application/json'};
const call=async(m,u,b)=>{const r=await fetch(A+'/api'+u,{method:m,headers:H,body:b&&JSON.stringify(b)});return{status:r.status,body:await r.json().catch(()=>null)}};
const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 H.authorization='Bearer '+(await call('POST','/auth/login',{email:'admin@example.org',password:PW})).body.token;
 const b=await chromium.launch();const errs=[];
 const page=async(w,h)=>{const p=await(await b.newContext({viewport:{width:w,height:h},acceptDownloads:true})).newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));return p};
 const p=await page(1500,1000),u=await page(1300,1000);
 const shot=(q,n)=>q.screenshot({path:`${SHOT}/${n}.png`,fullPage:true});
 const step=async(n,q,f)=>{try{await f()}catch(e){ok(n,false,e.message.split('\n').slice(0,3).join(' '));await shot(q,'ng-'+ng)}};
 await p.goto(A+'/login');await p.locator('input[type=email]').fill('admin@example.org');await p.locator('input[type=password]').fill(PW);await p.locator('button[type=submit]').click();await p.waitForURL(x=>!x.pathname.includes('login'));
 const NOTICE='LLM の設定が足りません';
 const dash=async()=>{await p.goto(A+'/');await p.waitForLoadState('networkidle')};

 // --- 用意: テーマ 2 つ（公開中・終了）、論点、取り込みデータ ---
 const tag=Date.now().toString(36);
 const mk=async t=>(await call('POST','/themes',{title:`${t} ${tag}`,description:'確認用',status:'active'})).body._id;
 const T=await mk('駅前の広場'),C=await mk('終わったテーマ');
 await call('PUT','/system-config',{llm:{kind:'openrouter',apiKey:'dummy'}});await call('DELETE','/system-config');
 const q=t=>mongo(`const i=new ObjectId();db.sharpquestions.insertOne({_id:i,questionText:'どうすれば駅前で休みやすくできるだろうか？',tagLine:'休める場所',tags:['福祉'],sourceProblemIds:[],status:'published',themeId:new ObjectId('${t}'),clusteringResults:{},createdAt:new Date(),updatedAt:new Date(),__v:0});print(i.toString())`);
 const QT=q(T),QC=q(C);
 mongo(`db.importeditems.insertOne({themeId:new ObjectId('${T}'),sourceType:'tweet',content:'ベンチが足りない',status:'completed',createdAt:new Date(),processedAt:new Date(),extractedProblemIds:[],extractedSolutionIds:[]})`);
 ok('終了にできる',(await call('PUT','/themes/'+C,{status:'closed'})).status===200);

 // --- PR 582 ---
 await step('582',p,async()=>{
  await dash();ok('582: OpenRouter では案内を出さない',await p.getByText(NOTICE).count()===0);
  await call('PUT','/system-config',{llm:{kind:'openai-compatible',baseUrl:'http://fake-llm:8000',apiKey:'dummy-key'}});
  await dash();await p.getByText(NOTICE).waitFor();ok('582: モデルが無いと、3 つの欄の名前を出す',await p.getByText('標準のモデル・上位のモデル・図表のモデルが登録されていません').count()===1);await shot(p,'582-dashboard');
  await call('DELETE','/system-config');await dash();ok('582: キーを消すと、キーの案内も出る',await p.getByText('API キーが登録されていません。').count()===1);
  await call('PUT','/system-config',{llm:{kind:'openai-compatible',baseUrl:'http://fake-llm:8000',apiKey:'dummy-key'},models:{standard:'社内/標準モデル-2026-10',pro:'社内/上位モデル',visual:'社内/図表モデル'},embedding:{useLlmConnection:true,model:'text-embedding-3-large'}});
  await dash();ok('582: 全部登録すると、案内が消える',await p.getByText(NOTICE).count()===0);
 });

 // --- 会話と意見の抽出 ---
 const say=(id,m)=>fetch(`${F}/api/themes/${T}/chat/messages`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({userId:id,message:m})}).then(r=>r.status);
 const said=[['user-A','ベンチが少なくて座れない'],['user-B','夜は暗くて歩きにくい'],['user-C','自転車が多くて通れない']];
 ok('チャットを送れる',(await Promise.all(said.map(x=>say(...x)))).every(s=>s===200));
 for(let i=0;i<40&&+mongo(`print(db.problems.countDocuments({themeId:new ObjectId('${T}')}))`)<3;i++)await sleep(500);

 // --- PR 589 ---
 await step('589 会話',p,async()=>{
  await p.goto(`${A}/themes/${T}/threads`);await p.getByRole('row',{name:/user-A/}).click();const d=p.getByRole('dialog');await d.getByText('ベンチが少なくて座れない').waitFor();
  ok('589: スレッドの行を押すと、会話を読める',await d.getByText('偽の AI の返事です',{exact:false}).count()>=1);await shot(p,'589-thread');
 });
 await step('589 エクスポート',p,async()=>{
  await p.goto(A+'/themes');await p.getByRole('row',{name:new RegExp('駅前の広場 '+tag)}).getByRole('button',{name:'エクスポート'}).click();
  const [dl]=await Promise.all([p.waitForEvent('download'),p.getByRole('dialog').getByRole('button',{name:'エクスポート実行'}).click()]);
  const j=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));ok('589: 取り込みデータのあるテーマを書き出せる',j.importedItems.length===1&&!!j.importedItems[0].updatedAt,dl.suggestedFilename());
 });
 const like=()=>u.getByRole('button',{name:/^気になる/}).first();
 await step('589 気になる',u,async()=>{
  await u.goto(`${F}/themes/${C}/questions/${QC}`);await like().waitFor();ok('589: 終了したテーマでは「気になる」を押せない',await like().isDisabled());await shot(u,'589-closed');
  await u.goto(`${F}/themes/${T}/questions/${QT}`);await like().waitFor();await u.waitForFunction(()=>[...document.querySelectorAll('button')].some(x=>/^気になる/.test(x.textContent)&&!x.disabled));
  await like().click();await u.waitForFunction(()=>[...document.querySelectorAll('button')].some(x=>/^気になる\s*1$/.test(x.textContent)));ok('589: 公開中のテーマでは押せて、件数が増える',true);
  await u.route('**/api/likes/**',r=>r.request().method()==='POST'?r.fulfill({status:500,body:'{}'}):r.continue());
  await like().click();await u.getByText('「気になる」を変更できませんでした').waitFor();ok('589: 失敗すると知らせが出る',true);await shot(u,'589-like-failed');await u.unroute('**/api/likes/**');
 });

 // --- PR 583 ---
 await step('583 一覧と文言',p,async()=>{
  await p.goto(`${A}/themes/${T}`);await p.getByRole('tab',{name:/論点/}).first().click();await p.getByText('休める場所').first().waitFor();
  ok('583: 「関連するproblem」の列と「取得中」が無い',await p.getByText(/関連する\s*problem|関連データは取得中/).count()===0);await shot(p,'583-questions');
  const r=await call('PUT','/system-config',{embedding:{useLlmConnection:false,kind:'openai-compatible',baseUrl:'http://other:8000'}});ok('583: 「埋め込みのの」になっていない',r.status===400&&!r.body.message.includes('のの'),r.body.message);
 });
 await step('583 類似度',p,async()=>{
  await p.goto(`${A}/themes/${T}/embeddings`);await p.getByRole('button',{name:'埋め込み生成',exact:true}).click();await p.getByText('処理済みアイテム数').waitFor({timeout:60000});
  await p.goto(`${A}/themes/${T}/vector-search`);const text=mongo(`print(db.problems.findOne({themeId:new ObjectId('${T}')}).statement)`);
  await p.locator('#queryText').fill(text);await p.getByRole('button',{name:'検索',exact:true}).click();await p.getByText(/^類似度/).first().waitFor({timeout:30000});
  const s=(await p.getByText(/^類似度/).allTextContents()).map(x=>parseFloat(x.replace(/[^\d.-]/g,'')));
  ok('583: 同じ文の類似度が 100% で先頭、以降は小さくなる（本物の ChromaDB）',s.length===3&&s[0]>99.9&&s.every((v,i)=>!i||v<=s[i-1]),s.join(', '));await shot(p,'583-search');
 });

 // --- PR 591 ---
 await step('591',p,async()=>{
  await p.goto(A+'/systemConfig/edit');const m=p.getByLabel(/^標準/).first();await m.waitFor();await p.waitForLoadState('networkidle');await m.fill('社内/とても長い名前の新しい標準モデル-preview-2026-12-25-instruct');
  await p.getByRole('button',{name:'設定を保存'}).click();await p.getByText(/保存しました/).first().waitFor();await shot(p,'591-system-config');
  await call('POST',`/themes/${T}/pipeline-config/emergency-update`,{stageId:'chat',prompt:'短く尋ねてください。',reason:'質問が長すぎたため'});
  await call('PUT','/system-config',{llm:{kind:'openrouter',apiKey:'dummy'}});
  await u.goto(`${F}/themes/${T}`);const h=u.getByRole('heading',{name:'プロンプトとモデルの変更履歴'});await h.waitFor();const box=h.locator('xpath=..');const t=await box.innerText();
  const n=(t.match(/使用モデルの変更/g)||[]).length;ok('591: モデルの変更が、保存 1 回ごとに 1 件で出る',n>=2,n+' 件');
  ok('591: 前のモデル → 後のモデルが出る',t.includes('社内/標準モデル-2026-10 → 社内/とても長い名前の新しい標準モデル-preview-2026-12-25-instruct'));ok('591: 緊急修正も、処理名と理由とともに出る',/\] チャット対話\s+理由: 質問が長すぎたため/.test(t));ok('591: 同じ変更は 1 行にまとまる',(t.match(/→ 社内\/とても長い名前/g)||[]).length===1);
  await box.screenshot({path:SHOT+'/591-history.png'});fs.writeFileSync(DATA+'/history.txt',t);
  const s=await page(390,844);await s.goto(`${F}/themes/${T}`);const sb=s.getByRole('heading',{name:'プロンプトとモデルの変更履歴'}).locator('xpath=..');await sb.waitFor();
  const over=await sb.evaluate(e=>[...e.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>innerWidth+1).length);ok('591: スマートフォンの幅で、はみ出さない',over===0,over+' 個');await sb.screenshot({path:SHOT+'/591-history-mobile.png'});
 });

 // --- PR 592 ---
 const log=execFileSync('docker',['logs',P+'-idea-backend-1'],{maxBuffer:1e9,stdio:['ignore','pipe','ignore']}).toString().split('\n').filter(l=>l.startsWith('[LLM usage] ')).map(l=>JSON.parse(l.slice(12)));
 const kinds=[...new Set(log.map(l=>l.purpose))];ok('592: トークン数の行が、処理名つきで出る',kinds.includes('chat')&&kinds.includes('extraction_chat')&&!kinds.includes(null),kinds.join(','));
 ok('画面の JavaScript のエラーが無い',errs.length===0,errs.join(' / '));
 await b.close();console.log(ng?`NG が ${ng} 件`:'NG なし');process.exitCode=ng?1:0;
})();
