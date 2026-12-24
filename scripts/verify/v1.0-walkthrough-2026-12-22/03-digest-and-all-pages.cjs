const N="vis";const {chromium}=require(process.env.PW);const fs=require("fs");const T=Date.now();const log=(...a)=>console.log(N,((Date.now()-T)/1000).toFixed(0)+"s",...a);
const watch=(p,n)=>{p.on("console",m=>{if(m.type()=="error")log(n,"console.error",m.text().slice(0,220))});p.on("pageerror",e=>log(n,"pageerror",e.message.slice(0,200)));p.on("response",r=>{if(r.status()>=400)log(n,r.status(),r.request().method(),r.url())})};
const until=async(f,s,n)=>{const e=Date.now()+s*1e3;while(Date.now()<e){const v=await f().catch(()=>null);if(v)return v;await new Promise(r=>setTimeout(r,1500))}log("TIMEOUT",n);return null};
const main=f=>f().catch(e=>{log("FAIL",e.message.slice(0,500));process.exit(1)});

main(async()=>{const B="http://localhost:3100",F="http://localhost:5173";const th=fs.readFileSync("theme.txt","utf8"),q=fs.readFileSync("q.txt","utf8");
 const tok=(await (await fetch(B+"/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:"admin@example.com",password:"SecurePassword123"})})).json()).token;const h={authorization:"Bearer "+tok};
 const dg=(async()=>{log("generate-digest",(await fetch(`${B}/api/themes/${th}/questions/${q}/generate-digest`,{method:"POST",headers:h})).status);const d=await until(async()=>{const j=await(await fetch(`${B}/api/themes/${th}/digest-drafts`,{headers:h})).json();return j.length?j:null},80,"digest");log("digest",d?.[0]?.title,d?.[0]?.content?.length)})();
 const b=await chromium.launch({executablePath:process.env.EXE});
 for(const [n,vp] of [["pc",{width:1400,height:1000}],["sp",{width:390,height:844}]]){const c=await b.newContext({viewport:vp});const p=await c.newPage();watch(p,n);
  for(const [k,u] of [["top","/"],["themes","/themes"],["theme","/themes/"+th],["question",`/themes/${th}/questions/${q}`],["about","/about"],["howto","/howto"],["comments",`/themes/${th}/comments`],["mypage","/mypage"]]){await p.goto(F+u);await p.waitForLoadState("networkidle");await p.waitForTimeout(400);const t=await p.innerText("body");log(n,k,t.length,/404|Unexpected|エラー/.test(t)?"!! "+t.slice(0,150).replace(/\s+/g," "):"ok");await p.screenshot({path:`shots/${n}-${k}.png`,fullPage:true})}
 }
 await dg; await b.close();});
