const N="pol";const {chromium}=require(process.env.PW);const fs=require("fs");const T=Date.now();const log=(...a)=>console.log(N,((Date.now()-T)/1000).toFixed(0)+"s",...a);
const watch=(p,n)=>{p.on("console",m=>{if(m.type()=="error")log(n,"console.error",m.text().slice(0,220))});p.on("pageerror",e=>log(n,"pageerror",e.message.slice(0,200)));p.on("response",r=>{if(r.status()>=400)log(n,r.status(),r.request().method(),r.url())})};
const until=async(f,s,n)=>{const e=Date.now()+s*1e3;while(Date.now()<e){const v=await f().catch(()=>null);if(v)return v;await new Promise(r=>setTimeout(r,1500))}log("TIMEOUT",n);return null};
const main=f=>f().catch(e=>{log("FAIL",e.message.slice(0,500));process.exit(1)});

main(async()=>{const b=await chromium.launch({executablePath:process.env.EXE});const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();watch(p,"");
 await p.goto("http://localhost:5174");await p.waitForLoadState("networkidle");await p.screenshot({path:"shots/pol-top.png"});log("top",(await p.innerText("body")).replace(/\s+/g," ").slice(0,400));
 const ls=await p.locator("a").evaluateAll(a=>a.map(x=>x.getAttribute("href")));log("links",JSON.stringify(ls).slice(0,400));
 const md=ls.find(x=>/\.md$/.test(x||""));if(md){await p.goto(new URL(md,"http://localhost:5174").href);await p.waitForLoadState("networkidle")}
 log("textareas",await p.locator("textarea").count(),await p.locator("input").count());await p.screenshot({path:"shots/pol-md.png"});log(p.url(),(await p.innerText("body")).replace(/\s+/g," ").slice(0,300));await b.close();});
