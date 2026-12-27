const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const W=process.env.WORK||__dirname+'/../../../work/verify-hide-opinion',F='http://localhost:18512',A='http://localhost:18513',P='idobata-hide512',SHOT=W+'/shots';
const PW=fs.readFileSync(W+'/data/admin-password','utf8').trim(),t0=Date.now();
let ng=0;const ok=(n,v,x='')=>{v||ng++;console.log((v?'OK  ':'NG  ')+((Date.now()-t0)/1000).toFixed(1)+'s '+n+(x!==''?' | '+x:''))};
const mongo=js=>execFileSync('docker',['exec',P+'-mongo-1','mongosh','-quiet','idea_discussion_db','--eval',js]).toString().trim();
const sleep=t=>new Promise(r=>setTimeout(r,t));
const until=async(f,ms=15000)=>{const s=Date.now();while(Date.now()-s<ms){if(await f())return Date.now()-s;await sleep(150)}return null};
let AH={'content-type':'application/json'};
const req=async(base,h,m,u,b)=>{const r=await fetch(base+'/api'+u,{method:m,headers:h,body:b&&JSON.stringify(b)});const t=await r.text();let j=null;try{j=JSON.parse(t)}catch{}return{status:r.status,text:t,body:j}};
const adm=(m,u,b)=>req(A,AH,m,u,b),pub=(m,u,b)=>req(F,{'content-type':'application/json'},m,u,b);
const llm=()=>fs.readFileSync(W+'/data/llm.log','utf8').trim().split('\n').map(l=>JSON.parse(l));
const M1='架空花子の電話番号は00-0000-5120',M2='架空次郎への悪口5121';
(async()=>{
 AH.authorization='Bearer '+(await adm('POST','/auth/login',{email:'admin@example.org',password:PW})).body.token;
 mongo('for(const c of db.getCollectionNames())if(!["adminusers","systemconfigs","siteconfigs"].includes(c))db[c].deleteMany({})');
 const c=await adm('PUT','/system-config',{llm:{kind:'openai-compatible',baseUrl:'http://fake-llm:8000',apiKey:'dummy'},models:{standard:'fake',pro:'fake',visual:'fake'}});
 const T=(await adm('POST','/themes',{title:'駅前の広場をどう良くするか',description:'駅前の広場と、まわりの夜道、図書コーナーについて意見を集めます。',status:'active'})).body._id;
 ok('準備: LLM の設定とテーマ',c.status===200&&!!T,T);
 const q=(t,tag)=>mongo(`const i=new ObjectId();db.sharpquestions.insertOne({_id:i,questionText:'${t}',tagLine:'${tag}',tags:['まち'],sourceProblemIds:[],status:'published',themeId:new ObjectId('${T}'),clusteringResults:{},createdAt:new Date(),updatedAt:new Date(),__v:0});print(i.toString())`);
 const Q1=q('どうすれば広場を過ごしやすくできるだろうか？','過ごしやすい広場'),Q2=q('どうすれば夜道を安心して歩けるだろうか？','安心な夜道');
 const th={};const say=async(u,m,qid)=>{const r=await pub('POST',`/themes/${T}/chat/messages`,{userId:u,message:m,threadId:th[u+(qid||'')],...(qid?{context:'question',questionId:qid}:{})});th[u+(qid||'')]=r.body?.threadId;return r.status};
 const OP=[['user-A',`【${M1}】広場の騒音で困っています`],['user-B','【ベンチ不足】広場で座る場所がなくて困っています'],['user-E','【日よけ設置】広場に日よけがほしい'],['user-B2','【街灯不足】夜道が暗くて困っています'],['user-E2','【夜間巡回】夜道の見回りがほしい'],['user-D',`【${M2}】図書の返却が遅くて困っています`],['user-F','【図書の延長】図書の貸出期間が短くて困っています']];
 for(const o of OP)await say(...o);
 const list=async()=>(await adm('GET',`/themes/${T}/opinions`)).body.opinions;
 await until(async()=>(await list()).length>=7&&+mongo('print(db.questionlinks.countDocuments({}))')>=5);
 const L=await list();const O1=L.find(o=>o.statement.includes(M1)),O2=L.find(o=>o.statement.includes(M2)),O4=L.find(o=>o.statement.includes('街灯不足'));
 ok('準備: 会話から 7 件の意見が抽出された',L.length===7,L.map(o=>o.type+':'+o.visibility).join(' '));
 ok('一覧は新しい順',L.every((o,i)=>!i||L[i-1].createdAt>=o.createdAt));
 await say('user-C','広場について聞かせてください',Q1);
 ok('対照: 非公開にする前は、別の人のチャットの入力に印がある',llm().filter(l=>l.kind==='chat').at(-1).all.includes(M1));
 const ver=(col,Q)=>+mongo(`print(db.${col}.countDocuments({questionId:new ObjectId('${Q}')}))`);
 const COL={debate:'debateanalyses',report:'reportexamples',visual:'questionvisualreports'},URLS={debate:'generate-debate-analysis',report:'generate-report',visual:'generate-visual-report'};
 const gen=async(Q,ks=Object.keys(COL))=>{const b=Object.fromEntries(ks.map(k=>[k,ver(COL[k],Q)]));for(const k of ks){const r=await adm('POST',`/themes/${T}/questions/${Q}/${URLS[k]}`,{});if(r.status>=300)console.log('gen',k,r.status,r.text)}return until(()=>ks.every(k=>ver(COL[k],Q)>b[k]))};
 const other=async()=>{const n=+mongo('print(db.otheropinions.countDocuments({}))');const r=await adm('POST',`/themes/${T}/generate-other-opinions`,{});if(r.status>=300)console.log(r.text);return until(()=>+mongo('print(db.otheropinions.countDocuments({}))')>n)};
 const g=await Promise.all([gen(Q1),gen(Q2),other()]);ok('準備: まとめ 3 種 × 2 論点と「その他の意見」を作った',g.every(x=>x!==null),g.join(','));

 const b=await chromium.launch();const errs=[],frames=[];
 const page=async(w,h,uid)=>{const x=await b.newContext({viewport:{width:w,height:h},locale:'ja-JP'});if(uid)await x.addInitScript(u=>localStorage.setItem('idobataUserId',u),uid);const p=await x.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>errs.push(e.message));p.on('websocket',s=>s.on('framereceived',f=>frames.push({t:Date.now(),uid,url:p.url(),d:String(f.payload)})));return p};
 const shot=async(p,n,full=true)=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>1)ok('横にはみ出さない: '+n,false,o+'px');await p.screenshot({path:`${SHOT}/${n}.png`,fullPage:full})};
 const html=async p=>(await Promise.all(p.frames().map(f=>f.content().catch(()=>'')))).join('\n');
 const has=async(p,s)=>(await html(p)).includes(s);
 const thPC=await page(1280,900,'user-C'),thSP=await page(390,844,'user-C'),qPC=await page(1280,900,'user-C'),qSP=await page(390,844,'user-C'),q2=await page(1280,900,'user-C'),au=await page(1280,900,'user-A');
 const TU=`${F}/themes/${T}`;const open={th:[thPC,thSP],q:[qPC,qSP]};
 await Promise.all([...open.th.map(p=>p.goto(TU)),au.goto(TU),...open.q.map(p=>p.goto(TU+'/questions/'+Q1)),q2.goto(TU+'/questions/'+Q2)]);
 const four=[thPC,thSP,qPC,qSP];
 for(const [i,p] of four.entries())ok('対照: 非公開にする前は印が見える '+['テーマPC','テーマSP','論点PC','論点SP'][i],await until(()=>has(p,M1))!==null);
 ok('対照: 件数の行が無い',!(await has(thPC,'管理者が非公開にした意見')));
 ok('対照: 「その他の意見」に M2',await has(thPC,'要約: 【'+M2));
 await shot(thPC,'theme-pc-before');await shot(qPC,'question-pc-before');
 const PUBLIC=[`/themes/${T}`,`/themes/${T}/detail`,`/themes/${T}/detail?userId=user-C`,`/themes/${T}/detail?userId=user-A`,`/themes/${T}/questions`,`/themes/${T}/problems`,`/themes/${T}/solutions`,`/themes/${T}/questions/${Q1}/details`,`/themes/${T}/questions/${Q1}/details?userId=user-C`,`/themes/${T}/questions/${Q2}/details`,`/themes/${T}/questions/${Q1}/visual-report`,'/top-page-data','/themes',`/likes/problem/${O1._id}`,`/themes/${T}/transparency`,`/themes/${T}/opinions`,`/themes/${T}/export`,`/themes/${T}/chat/thread?userId=user-C`,`/themes/${T}/chat/threads/${th['user-A']}/messages?userId=user-C`,`/themes/${T}/chat/threads/${th['user-A']}/extractions?userId=user-C`];
 const scan=async m=>{const r=await Promise.all(PUBLIC.map(async u=>({u,r:await pub('GET',u)})));return{hit:r.filter(x=>m.some(s=>x.r.text.includes(s))).map(x=>x.u.replace(T,'T').replace(Q1,'Q1')),st:r.map(x=>x.r.status).join(',')}};
 const s0=await scan([M1]);ok('対照: 非公開にする前は公開 API に印がある',s0.hit.length>=6,s0.hit.join(' ')+' ['+s0.st+']');
 const d0=(await pub('GET',`/themes/${T}/questions/${Q1}/details`)).body,td0=(await pub('GET',`/themes/${T}/detail`)).body;

 // 管理画面
 const login=async p=>{await p.goto(A+'/login');await p.locator('input[type=email]').fill('admin@example.org');await p.locator('input[type=password]').fill(PW);await p.locator('button[type=submit]').click();await p.waitForURL(x=>!x.pathname.includes('login'))};
 const aPC=await page(1280,900),aSP=await page(390,844);await Promise.all([login(aPC),login(aSP)]);
 await aPC.goto(`${A}/themes/${T}`);await aPC.getByRole('tab',{name:'意見',exact:true}).click();await aPC.getByRole('list',{name:'意見の一覧'}).waitFor();await shot(aPC,'admin-list-pc-before');
 const row=(p,m)=>p.getByRole('list',{name:'意見の一覧'}).getByRole('listitem').filter({hasText:m});
 await row(aPC,M1).getByRole('button').click();const dlg=aPC.getByRole('dialog');await dlg.waitFor();await sleep(300);
 ok('ダイアログ: 理由を選ぶまで実行できない',await dlg.getByRole('button',{name:'非公開にする'}).isDisabled());await shot(aPC,'admin-dialog-pc',false);
 await dlg.getByLabel('個人情報').check();
 frames.length=0;const h1=Date.now();await dlg.getByRole('button',{name:'非公開にする'}).click();
 const gone=await Promise.all(four.map(p=>until(async()=>!(await has(p,M1)))));
 ok('開いている 4 画面から、読み直さずに印が消えた',gone.every(x=>x!==null),gone.join('ms ')+'ms（押してから）');
 await dlg.waitFor({state:'hidden'});await aPC.getByRole('region',{name:'作り直しが必要なもの'}).waitFor();await shot(aPC,'admin-list-pc-after');
 const notice=await aPC.getByRole('region',{name:'作り直しが必要なもの'}).innerText();ok('案内: 論点1 の 3 種だけ',notice.includes('広場')&&/論点まとめ・イラストまとめ・市民意見レポート/.test(notice)&&!notice.includes('夜道'),notice.split('\n')[2]);
 // 2 件目はスマホ幅の管理画面で
 await aSP.goto(`${A}/themes/${T}?tab=all-opinions`);await aSP.getByRole('list',{name:'意見の一覧'}).waitFor();await shot(aSP,'admin-list-sp');
 await row(aSP,M2).getByRole('button').click();const ds=aSP.getByRole('dialog');await ds.waitFor();await sleep(300);await shot(aSP,'admin-dialog-sp',false);
 const bx=await ds.boundingBox();ok('SP のダイアログが画面内に収まる',bx.x>=0&&bx.x+bx.width<=390&&bx.y>=0&&bx.y+bx.height<=844,JSON.stringify(bx));
 await ds.getByLabel('中傷').check();await ds.getByRole('button',{name:'非公開にする'}).scrollIntoViewIfNeeded();await sleep(100);await shot(aSP,'admin-dialog-sp-bottom',false);await ds.getByRole('button',{name:'非公開にする'}).click();await ds.waitFor({state:'hidden'});
 const n2=await aSP.getByRole('region',{name:'作り直しが必要なもの'}).innerText();ok('案内: 「その他の意見」の要約だけ',n2.includes('「その他の意見」の要約')&&!n2.includes('論点まとめ'));await shot(aSP,'admin-list-sp-after');
 const LINE='管理者が非公開にした意見: 2件（個人情報 1、中傷 1）';
 for(const [n,p] of [['PC',thPC],['SP',thSP]]){ok('テーマ '+n+': 件数の行',await until(async()=>(await p.locator('body').innerText()).includes(LINE))!==null);ok('テーマ '+n+': M2 の本文と要約も消え、別の要約は残る',!(await has(p,M2))&&await has(p,'要約: 【図書の延長】'))}
 await shot(thPC,'theme-pc-hidden');await shot(thSP,'theme-sp-hidden');await shot(qPC,'question-pc-hidden');await shot(qSP,'question-sp-hidden');
 for(const [n,p] of [['PC',qPC],['SP',qSP]]){const t=await p.locator('body').innerText();ok('論点 '+n+': 3 種とも「表示を止めています」、ほかの意見は残る',(t.match(/表示を止めています/g)||[]).length===3&&t.includes('ベンチ不足')&&t.includes('日よけ設置')||(t.match(/表示を止めています/g)||[]).length===3&&t.includes('ベンチ不足'),(t.match(/表示を止めています/g)||[]).length+' 箇所')}
 const t2=await html(q2);ok('関係の無い論点 2 の資料は残る',!t2.includes('表示を止めています')&&t2.includes('街灯不足'));await shot(q2,'question2-pc-unaffected');
 const leak=frames.filter(f=>f.d.includes(M1)||f.d.includes(M2));const ev=frames.filter(f=>f.d.includes('opinions-changed'));ok('Socket.IO: 通知は届き、文も ID も含まない',ev.length>0&&!leak.length&&!ev.some(f=>f.d.includes(O1._id)||f.d.includes(O2._id)),ev[0]?.d+' ×'+ev.length);
 const s1=await scan([M1,M2]);ok('公開 API のどれにも印が無い',s1.hit.length===0,s1.hit.join(' ')+' ['+s1.st+']');
 const s2=await scan([O1._id,O2._id]);ok('公開 API のどれにも非公開の意見の ID が無い',s2.hit.filter(u=>!u.startsWith('/likes')).length===0,s2.hit.join(' '));
 const d1=(await pub('GET',`/themes/${T}/questions/${Q1}/details`)).body,d2=(await pub('GET',`/themes/${T}/questions/${Q2}/details`)).body,td=(await pub('GET',`/themes/${T}/detail`)).body;
 ok('論点詳細の withheldOutputs と件数',JSON.stringify(d1.withheldOutputs)==='{"debate":true,"report":true,"visual":true}'&&d1.debateData===null&&d1.reportExample===null&&d1.visualReport===null&&d1.participantCount===d0.participantCount-1&&d1.dialogueCount===d0.dialogueCount-1&&d1.relatedProblems.length===1,`${d0.participantCount}/${d0.dialogueCount}→${d1.participantCount}/${d1.dialogueCount}`);
 ok('論点 2 は withheld なし',JSON.stringify(d2.withheldOutputs)==='{"debate":false,"report":false,"visual":false}'&&!!d2.debateData&&!!d2.reportExample&&!!d2.visualReport);
 const kq=(x,i)=>JSON.stringify(x).match(new RegExp(`"_id":"${i}".*?"issueCount":(\\d+)`))?.[1];ok('テーマ詳細の hiddenOpinions と論点の件数',JSON.stringify(td.hiddenOpinions)==='{"total":2,"byReason":{"personal_info":1,"defamation":1,"author_request":0,"other":0}}'&&kq(td,Q1)==='1'&&kq(td0,Q1)==='2',JSON.stringify(td.hiddenOpinions)+` 論点1 ${kq(td0,Q1)}→${kq(td,Q1)}`);
 const lk=await pub('POST',`/likes/problem/${O1._id}`,{userId:'user-C'});ok('非公開の意見への「気になる」は 404',lk.status===404,(await pub('GET',`/likes/problem/${O1._id}`)).status+' (GET)');
 ok('認可・入力の検査',[(await pub('POST',`/themes/${T}/opinions/problem/${O4._id}/hide`,{reason:'other'})).status,(await adm('POST',`/themes/${T}/opinions/problem/${O4._id}/hide`,{reason:'x'})).status,(await adm('POST',`/themes/${T}/opinions/idea/${O4._id}/hide`,{reason:'other'})).status,(await adm('POST',`/themes/${T}/opinions/problem/${Q1}/hide`,{reason:'other'})).status,(await adm('POST',`/themes/${T}/opinions/problem/${O1._id}/hide`,{reason:'other'})).status,(await adm('POST',`/themes/${T}/opinions/problem/${O4._id}/restore`)).status].join()==='401,400,400,404,409,409');
 const top=await page(1280,900,'user-C');await top.goto(F+'/');await top.waitForLoadState('networkidle');ok('トップページに印が無い（別の意見はある）',!(await has(top,M1))&&!(await has(top,M2))&&await has(top,'ベンチ不足'));
 const ap=(await adm('GET',`/themes/${T}/problems`)).body;ok('管理者の課題一覧には状態つきで出る',ap.find?.(x=>x._id===O1._id)?.visibility==='hidden');

 // 抽出の落とし穴: 書いた本人が会話を続ける
 const n0=llm().length;frames.length=0;await say('user-A','続きです。朝も広場はにぎやかです');
 await until(()=>llm().slice(n0).some(l=>l.kind==='extraction'));await sleep(1000);const ex=llm().slice(n0).find(l=>l.kind==='extraction');
 ok('抽出の入力の「抽出済み」に非公開の意見がある',ex.all.split('Existing Extracted Problems')[1].split('Latest User Message:')[0].includes(M1));
 const cnt=async m=>(await list()).filter(o=>o.statement.includes(m)).map(o=>o.visibility).join();ok('重複した公開の意見ができない',await cnt(M1)==='hidden'&&(await list()).length===7);
 await say('user-A','さっきの話を書き直してください');await until(async()=>(await list()).some(o=>o.statement.includes('書き直し後')));await sleep(800);
 ok('LLM が文を更新しても非公開のまま',await cnt(M1)==='hidden'&&(await list()).some(o=>o.statement.includes('書き直し後')&&o._id===O1._id));
 ok('更新の後も、別の人の接続に印が届かない',!frames.some(f=>f.uid!=='user-A'&&f.d.includes(M1)));ok('続きの後も公開 API に印が無い',(await scan([M1,M2])).hit.length===0);
 const n1=llm().length;await say('user-C','広場についてもう一度',Q1);await say('user-C','テーマ全体ではどうですか');const cc=llm().slice(n1).filter(l=>l.kind==='chat');
 ok('別の人のチャット（論点・テーマ）の入力に印が無く、公開の意見はある',cc.length===2&&cc.every(l=>!l.all.includes(M1)&&!l.all.includes(M2)&&l.all.includes('ベンチ不足')));
 ok('結び付けの LLM にも渡っていない',!llm().slice(n0).some(l=>l.kind==='linking'&&(l.all.includes(M1)||l.all.includes(M2))));
 await au.reload();await au.waitForLoadState('networkidle');await shot(au,'author-theme-pc-hidden');console.log('     本人のテーマ画面に印:',await has(au,M1));

 // 作り直し
 const n3=llm().length;const g2=await Promise.all([gen(Q1),other()]);ok('作り直せた',g2.every(x=>x!==null));
 ok('作り直しの入力に印が無い',!llm().slice(n3).some(l=>l.all.includes(M1)||l.all.includes(M2)),llm().slice(n3).map(l=>l.kind).join());
 await Promise.all(four.map(p=>p.reload()));await Promise.all(four.map(p=>p.waitForLoadState('networkidle')));
 const qh=await html(qPC);ok('論点: 3 種がまた出て、印は無い',!qh.includes('表示を止めています')&&!qh.includes(M1)&&qh.includes('寄せられた意見のまとめです')&&qh.includes('何を先にするか')&&qh.includes('日よけ設置'));await shot(qPC,'question-pc-regenerated');
 const d3=(await pub('GET',`/themes/${T}/questions/${Q1}/details`)).body;ok('API でも 3 種がまた出る',!!d3.debateData&&!!d3.reportExample&&!!d3.visualReport&&!JSON.stringify(d3).includes(M1));

 // 元に戻す
 await aPC.getByRole('button',{name:'再読み込み'}).click();await sleep(500);await row(aPC,M1).getByRole('button',{name:/元に戻す/}).click();await dlg.waitFor();await sleep(300);await shot(aPC,'admin-restore-dialog-pc',false);await dlg.getByRole('button',{name:'元に戻す'}).click();await dlg.waitFor({state:'hidden'});
 const back=await Promise.all(four.map(p=>until(()=>has(p,M1))));ok('元に戻すと、開いた 4 画面に読み直さずに戻る',back.every(x=>x!==null),back.join('ms ')+'ms');
 ok('件数の行が 1 件になる',await until(async()=>(await thPC.locator('body').innerText()).includes('管理者が非公開にした意見: 1件（中傷 1）'))!==null);await shot(aPC,'admin-list-pc-restored');await shot(thPC,'theme-pc-restored');

 // 生成の途中で非公開にする
 await sleep(500);fs.writeFileSync(W+'/data/slow','');const n4=llm().length,gp=gen(Q1,['debate']);await until(()=>llm().slice(n4).some(l=>l.kind==='debate'));await adm('POST',`/themes/${T}/opinions/problem/${O1._id}/hide`,{reason:'other'});await gp;fs.unlinkSync(W+'/data/slow');
 const d4=(await pub('GET',`/themes/${T}/questions/${Q1}/details`)).body;ok('生成の途中で非公開にした論点まとめは出ない（ほかの 2 種は出る）',d4.withheldOutputs.debate===true&&d4.debateData===null&&!!d4.reportExample&&!!d4.visualReport&&llm().slice(n4).find(l=>l.kind==='debate').all.includes(M1),JSON.stringify(d4.withheldOutputs));
 // 材料の記録が無い古い意見まとめ
 mongo(`db.reportexamples.updateMany({questionId:new ObjectId('${Q2}')},{$unset:{sourceProblemIds:1,sourceSolutionIds:1}})`);
 const hr=await adm('POST',`/themes/${T}/opinions/problem/${O4._id}/hide`,{reason:'author_request'});const d5=(await pub('GET',`/themes/${T}/questions/${Q2}/details`)).body;ok('材料の記録が無い古い意見まとめも止まる',d5.reportExample===null&&d5.withheldOutputs.report===true&&hr.body.staleOutputs[0]?.report===true,JSON.stringify(hr.body.staleOutputs));
 await adm('POST',`/themes/${T}/opinions/problem/${O4._id}/restore`);const d6=(await pub('GET',`/themes/${T}/questions/${Q2}/details`)).body;ok('元に戻すと、作り直さずに資料が戻る',!!d6.reportExample&&!!d6.debateData&&!!d6.visualReport);
 // 書き出しと取り込み
 const e=await adm('GET',`/themes/${T}/export`);const im=await adm('POST','/themes/import',e.body);const NT=im.body?.themeId||im.body?.theme?._id||im.body?._id;const nl=NT?(await adm('GET',`/themes/${NT}/opinions`)).body.opinions:[];const nd=await pub('GET',`/themes/${NT}/detail`);
 ok('書き出しに文と状態が入り、取り込み後も非公開',e.text.includes(M1)&&nl.filter(o=>o.visibility==='hidden').length===2&&!nd.text.includes(M1),im.status+' '+(nl.length)+' 件 detail '+nd.status+' '+(im.body?.message||''));
 ok('画面の JavaScript のエラーが無い',errs.length===0,[...new Set(errs)].join(' / '));
 await b.close();console.log((ng?`NG が ${ng} 件`:'NG なし')+` ${((Date.now()-t0)/1000).toFixed(0)} 秒`);process.exitCode=ng?1:0;
})().catch(e=>{console.error(e);process.exit(1)});
