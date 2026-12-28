// 意見を非公開にした後、反応から抽出した意見が案内に出て、そこから非公開にできるかを見る（API は差し替える）
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const T='650000000000000000000001', o=(n,s,v='public')=>({_id:'65000000000000000000001'+n,type:'problem',statement:s,createdAt:`2026-12-0${n}T09:00:00.000Z`,visibility:v});
const a=o(1,'山田さんの病歴が心配だ'),b1=o(2,'山田さんの病歴は、私も心配だと感じている'),c=o(3,'ベンチが足りない');
(async()=>{
 const b=await chromium.launch(); const p=await b.newPage({viewport:{width:1400,height:900}});
 p.on('pageerror',e=>{console.log('PAGEERROR',e.message);process.exitCode=1});
 await p.addInitScript(()=>localStorage.setItem('auth_token','x'));
 await p.route('**/api/**',r=>{const u=new URL(r.request().url()).pathname; if(!u.startsWith('/api/'))return r.continue();
  const j=(b,s=200)=>r.fulfill({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*'},body:JSON.stringify(b)});
  if(r.request().method()==='OPTIONS')return j({});
  if(u.endsWith('/auth/me'))return j({user:{_id:'1',name:'管理者',email:'a@example.com',role:'admin'}});
  if(u.endsWith('/setup-status'))return j({needsSetup:false,initialized:true});
  const m=u.match(/opinions\/problem\/(\w+)\/hide$/);
  if(m){const x=[a,b1,c].find(x=>x._id===m[1]);return j({...x,visibility:'hidden',hiding:{reason:'personal_info',hiddenAt:'2026-12-28T04:00:00.000Z'},staleOutputs:[],otherOpinionsStale:x===a,derivedOpinions:x===a?[b1]:[]})}
  if(u.endsWith('/opinions'))return j({opinions:[c,b1,a]});
  if(u===`/api/themes/${T}`)return j({_id:T,title:'広場の使い方',description:'',status:'active'});
  return j({message:'not mocked'},404)});
 await p.goto(`${process.env.BASE}/themes/${T}?tab=all-opinions`);
 const hide=async(btn)=>{await btn.click();const d=p.getByRole('dialog');await d.getByRole('radio',{name:'個人情報'}).click();await d.getByRole('button',{name:'非公開にする'}).click();await d.waitFor({state:'detached'})};
 await hide(p.getByRole('button',{name:`「${a.statement}」を非公開にする`,exact:true}));
 const n=p.getByRole('region',{name:'内容を確かめてほしい意見'}); await n.waitFor();
 await p.screenshot({path:process.env.OUT||'out.png'});
 await hide(n.getByRole('button',{name:/病歴は、私も/}));
 console.log('案内が消えた:',await n.count()===0,'/ 非公開 2 件:',await p.getByText('うち非公開 2 件').count()===1);
 await b.close();
})().catch(e=>{console.error(e.message);process.exit(1)});
