const {chromium}=require(process.env.PW); const fs=require("fs");
const A="http://localhost:5175",F="http://localhost:5173",B="http://localhost:3100";
const env=Object.fromEntries(fs.readFileSync("v1/.env","utf8").split("\n").filter(l=>/^[A-Z_]+=/.test(l)).map(l=>[l.slice(0,l.indexOf("=")),l.slice(l.indexOf("=")+1)]));
const log=(...a)=>console.log(((Date.now()-T)/1000).toFixed(0)+"s",...a); const T=Date.now();
const watch=(p,n)=>{p.on("console",m=>{if(m.type()=="error")log(n,"console.error",m.text().slice(0,200))});p.on("pageerror",e=>log(n,"pageerror",e.message.slice(0,200)));p.on("response",r=>{if(r.status()>=400)log(n,r.status(),r.request().method(),r.url())})};
(async()=>{
 for(let i=0;i<40;i++){try{const r=await Promise.all([A,F,B+"/api/health"].map(u=>fetch(u)));if(r.every(x=>x.ok))break}catch{}await new Promise(r=>setTimeout(r,1500))}
 log("servers up");
 const init=await fetch(B+"/api/auth/initialize",{method:"POST",headers:{"content-type":"application/json","x-admin-bootstrap-token":env.ADMIN_BOOTSTRAP_TOKEN},body:JSON.stringify({email:"admin@example.com",password:"SecurePassword123",name:"Admin User"})}); log("init",init.status);
 const b=await chromium.launch({executablePath:process.env.EXE}); const c=await b.newContext({viewport:{width:1400,height:1000}}); const p=await c.newPage(); watch(p,"admin");
 await p.goto(A+"/login"); await p.fill("input[type=email]","admin@example.com"); await p.fill("input[type=password]","SecurePassword123"); await p.click("button[type=submit]"); await p.waitForURL(u=>!u.pathname.includes("login")); log("login ok");
 await p.goto(A+"/themes/new"); await p.fill("#title","駅前の広場をどう使うか"); await p.fill("#description","駅前の広場を、いろいろな人が使いやすい場所にするには何が必要かを話し合います。"); await p.fill("#slug","ekimae"); if(!await p.isChecked("#isActive"))await p.check("#isActive"); await p.click("button[type=submit]"); await p.waitForURL(/themes\/?$/); log("theme created");
 await p.screenshot({path:"shots/admin-themes.png"});
 const th=(await (await fetch(B+"/api/themes")).json())[0]; log("theme",th._id,th.title);
 const msgs=["駅前の広場は夏にとても暑く、ベンチも日陰もないので、高齢の母が休めず困っています。木を植えて日よけのあるベンチを置いてほしいです。","自転車が点字ブロックの上に停められていて、目の不自由な友人が通れません。広場の端に無料の駐輪場を作るべきです。","休日に人がいなくて寂しいです。月に一度、地元の農家のマルシェを開いて、人が集まるようにしたいです。"];
 await Promise.all(msgs.map(async(m,i)=>{const c2=await b.newContext({viewport:{width:1400,height:1000}});const q=await c2.newPage();watch(q,"user"+i);await q.goto(F+"/themes/"+th._id);await q.waitForLoadState("networkidle");
  const t=q.getByPlaceholder("ここに入力").first();await t.fill(m);const w=q.waitForResponse(r=>/chat/.test(r.url())&&r.request().method()=="POST",{timeout:60000});await t.press("Enter");const r=await w;const j=await r.json();log("chat"+i,r.status(),JSON.stringify(j).slice(0,220));await q.waitForTimeout(1500);await q.screenshot({path:`shots/chat${i}.png`});}));
 fs.writeFileSync("theme.txt",th._id); await c.storageState({path:"admin.json"}); await b.close(); log("done");
})().catch(e=>{console.log("FAIL",e.message.slice(0,600));process.exit(1)});
