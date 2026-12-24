// v1.0.0 の「AI プロンプト」（customPrompt）を持つテーマを main に持ち込んだとき、管理画面に何が出て、チャットに何が使われるかを見る。
// 駅前のテーマは見るだけ。書き込みは admin-basic の名前を付けた新しいテーマだけ。
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const D=path.resolve(__dirname,'../../../../work/v1-main-screen-parity/data'),S=Date.now().toString(36);
(async()=>{const b=await chromium.launch(),A='http://localhost:18281',F='http://localhost:18280';
 const T=fs.readFileSync(D+'/token-182','utf8').trim(),H={authorization:'Bearer '+T};
 const log=(k,x)=>console.log(k,'|',typeof x==='string'?x.replace(/\s*\n\s*/g,' / '):JSON.stringify(x));
 const c=await b.newContext({viewport:{width:1280,height:900}});await c.addInitScript(t=>localStorage.setItem('auth_token',t),T);
 const p=await c.newPage();p.setDefaultTimeout(6000);
 const chatPrompt=async id=>{const r=await(await c.request.get(`${A}/api/themes/${id}/transparency`)).json();return (r.stages||[]).find(s=>s.id==='chat')?.prompt?.slice(0,60)};
 const open=async id=>{await p.goto(`${A}/themes/${id}?tab=pipeline`);const h=p.getByRole('button',{name:/^チャット対話/});await h.waitFor();log('  見出し',await h.innerText());await h.click();log('  管理画面のプロンプト欄',(await p.locator('#stage-chat-prompt').inputValue()).slice(0,60))};
 const st='6b2ce6b912a1d4d8e6b6955b';log('駅前: DB の customPrompt',(await(await c.request.get(`${A}/api/themes/${st}`,{headers:H})).json()).customPrompt);await open(st);log('駅前: 参加者向けの透明性 API のプロンプト',await chatPrompt(st)??'なし');
 await p.screenshot({path:D+'/shots/admin-basic-main-migrated-prompt.png'});
 await p.getByRole('button',{name:'緊急修正'}).nth(1).click();log('駅前: 緊急修正の窓の初期値',(await p.locator('#emergencyNewValue').inputValue()).slice(0,60));await p.getByRole('dialog').getByRole('button',{name:'キャンセル'}).click();
 // v1.0.0 から来た下書きと同じ形（customPrompt だけを持つ）のテーマ
 const mark='ADMINBASIC旧プロンプト'+S;const t=await(await c.request.post(A+'/api/themes',{headers:H,data:{title:'admin-basic 移行 '+S,customPrompt:mark}})).json();
 log('作ったテーマ',[t._id,t.status,t.customPrompt]);await open(t._id);log('「デフォルトに戻す」の数',await p.getByRole('button',{name:'デフォルトに戻す'}).count());
 await p.getByRole('button',{name:'AIパイプラインを保存'}).click();await p.waitForTimeout(600);const u=await(await c.request.get(`${A}/api/themes/${t._id}`,{headers:H})).json();log('そのまま保存した後',[u.pipelineConfig,u.customPrompt]);
 await p.goto(`${A}/themes/${t._id}`);await p.locator('#status').waitFor();await p.selectOption('#status','active');await p.getByRole('button',{name:'更新',exact:true}).click();await p.waitForURL(/themes$/);
 const msg='admin-basic の発言'+S;const r=await c.request.post(`${F}/api/themes/${t._id}/chat/messages`,{data:{userId:'admin-basic-'+S,message:msg}});log('チャット',[r.status(),(await r.text()).slice(0,200)]);
 await p.waitForTimeout(1500);const L=fs.readFileSync(D+'/llm.log','utf8').trim().split('\n').map(JSON.parse).filter(x=>x.all.includes(msg)&&!x.json);log('LLM に送られた最初の部分',L.map(x=>x.all.slice(0,200)));log('旧プロンプトが使われた',L.some(x=>x.all.includes(mark)));
 await c.request.put(A+'/api/themes/'+t._id,{headers:H,data:{status:'closed'}});await c.request.put(A+'/api/themes/'+t._id,{headers:H,data:{status:'archived'}});
 await b.close()})();
