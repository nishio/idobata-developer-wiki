const {chromium}=require(process.env.PW); const fs=require("fs");
const A="http://localhost:5175",F="http://localhost:5173",B="http://localhost:3100"; const T=Date.now(); const log=(...a)=>console.log(((Date.now()-T)/1000).toFixed(0)+"s",...a);
const watch=(p,n)=>{p.on("console",m=>{if(m.type()=="error")log(n,"console.error",m.text().slice(0,200))});p.on("pageerror",e=>log(n,"pageerror",e.message.slice(0,200)));p.on("response",r=>{if(r.status()>=400)log(n,r.status(),r.request().method(),r.url())})};
const th=fs.readFileSync("theme.txt","utf8"); const J=async u=>(await fetch(B+u)).json();
const until=async(f,s,n)=>{const e=Date.now()+s*1e3;while(Date.now()<e){const v=await f().catch(()=>null);if(v)return v;await new Promise(r=>setTimeout(r,1500))}log("TIMEOUT",n);return null};
(async()=>{
 const tok=(await (await fetch(B+"/api/auth/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:"admin@example.com",password:"SecurePassword123"})})).json()).token; const H={authorization:"Bearer "+tok};
 log("problems",(await J(`/api/themes/${th}/problems`)).length,"solutions",(await J(`/api/themes/${th}/solutions`)).length);
 const b=await chromium.launch({executablePath:process.env.EXE}); const c=await b.newContext({storageState:"admin.json",viewport:{width:1600,height:1200}}); const p=await c.newPage(); watch(p,"admin"); p.on("dialog",d=>{log("dialog",d.message());d.accept()});
 p.on("request",r=>{if(r.method()=="POST")log("POST",r.url().replace(B,""))});
 await p.goto(A+"/themes/"+th); await p.waitForLoadState("networkidle"); log(p.url());
 await p.getByRole("button",{name:/生成する/}).first().click();
 const qs=await until(async()=>{const q=await J(`/api/themes/${th}/questions`);return q.length?q:null},60,"questions"); log("questions",qs?.length); qs?.forEach(q=>log(" -",q.questionText));
 await p.waitForTimeout(12000); await p.reload(); await p.waitForLoadState("networkidle"); await p.screenshot({path:"shots/admin-questions.png",fullPage:true});
 const row=p.locator("tbody tr").first(); const txt=(await row.innerText()).slice(0,60); const q=qs.find(x=>txt.startsWith(x.questionText.slice(0,20)))||qs[0]; log("row",txt.replace(/\s+/g," "));
 const btn=row.getByRole("button",{name:/更新する/}); log("buttons",await btn.count());
 await row.locator("td").first().click(); await p.waitForTimeout(500);
 await btn.nth(2).click(); await btn.nth(1).click().catch(()=>{}); await row.getByRole("button",{name:/更新する/}).first().click().catch(()=>{});
 for(const k of ["generate-policy","generate-digest"]){} 
 const g=async k=>(await fetch(`${B}/api/themes/${th}/questions/${q._id}/${k}`,{method:"POST",headers:H})).status;
 log("generate-policy",await g("generate-policy"));
 const pd=await until(async()=>{const r=await fetch(`${B}/api/themes/${th}/policy-drafts`,{headers:H});const j=await r.json();return j.length?j:null},105,"policy draft"); log("policy",pd?.length,pd?.[0]?.title,pd?.[0]?.content?.length);
 fs.writeFileSync("q.txt",q._id); await c.storageState({path:"admin.json"}); await b.close(); log("done");
})().catch(e=>{console.log("FAIL",e.message.slice(0,600));process.exit(1)});
