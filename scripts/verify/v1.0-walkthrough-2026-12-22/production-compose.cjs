const N="prod";const {chromium}=require(process.env.PW);const fs=require("fs");const T=Date.now();const log=(...a)=>console.log(N,((Date.now()-T)/1000).toFixed(0)+"s",...a);
const watch=(p,n)=>{p.on("console",m=>{if(m.type()=="error")log(n,"console.error",m.text().slice(0,220))});p.on("pageerror",e=>log(n,"pageerror",e.message.slice(0,200)));p.on("response",r=>{if(r.status()>=400)log(n,r.status(),r.request().method(),r.url())})};
const until=async(f,s,n)=>{const e=Date.now()+s*1e3;while(Date.now()<e){const v=await f().catch(()=>null);if(v)return v;await new Promise(r=>setTimeout(r,1500))}log("TIMEOUT",n);return null};
const main=f=>f().catch(e=>{log("FAIL",e.message.slice(0,500));process.exit(1)});

main(async()=>{const F="http://localhost:18080",A="http://localhost:18081";const env=Object.fromEntries(fs.readFileSync("v1prod/.env","utf8").split("\n").filter(l=>/^[A-Z_]+=/.test(l)).map(l=>[l.slice(0,l.indexOf("=")),l.slice(l.indexOf("=")+1)]));
 log("themes",await until(async()=>{const r=await fetch(F+"/api/themes");return r.ok?await r.text():null},30,"api"));
 log("init",(await fetch(A+"/api/auth/initialize",{method:"POST",headers:{"content-type":"application/json","x-admin-bootstrap-token":env.ADMIN_BOOTSTRAP_TOKEN},body:JSON.stringify({email:"admin@example.org",password:"SecurePassword123",name:"管理者"})})).status);
 const b=await chromium.launch({executablePath:process.env.EXE});const p=await b.newPage();watch(p,"admin");
 await p.goto(A+"/login");await p.fill("input[type=email]","admin@example.org");await p.fill("input[type=password]","SecurePassword123");await p.click("button[type=submit]");await p.waitForURL(u=>!u.pathname.includes("login"));
 for(const [i,s] of [["1つ目のテーマ","one"],["2つ目のテーマ","two"]]){await p.goto(A+"/themes/new");await p.fill("#title",i);await p.fill("#description","試験");await p.fill("#slug",s);if(!await p.isChecked("#isActive"))await p.check("#isActive");await p.click("button[type=submit]");await p.waitForURL(/themes\/?$/)}
 const t=await(await fetch(F+"/api/themes")).json();log("themes",t.map(x=>x.title).join(","));
 const u=await(await b.newContext({viewport:{width:1400,height:900}})).newPage();watch(u,"user");let ws=0;u.on("websocket",w=>{ws++;log("ws",w.url().slice(0,60))});
 await u.goto(F+"/themes/"+t[0]._id);await u.waitForLoadState("networkidle");const x=u.getByPlaceholder("ここに入力").first();await x.fill("駅前にベンチが足りず、足の悪い父が休めません。木陰にベンチを増やしてほしいです。");const w=u.waitForResponse(r=>/chat/.test(r.url())&&r.request().method()=="POST",{timeout:60000});await x.press("Enter");log("chat",(await w).status());
 const n=await until(async()=>{const j=await(await fetch(F+`/api/themes/${t[0]._id}/problems`)).json();return j.length?j:null},40,"extract");log("extracted",n?.length);await u.waitForTimeout(1500);await u.screenshot({path:"shots/prod-chat.png"});await b.close();});
