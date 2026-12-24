const {chromium}=require(process.env.PW);(async()=>{const b=await chromium.launch({executablePath:process.env.EXE});const p=await (await b.newContext({viewport:{width:1400,height:1000}})).newPage();
p.on("dialog",d=>{console.log("dialog",d.type(),d.message());d.type()=="prompt"?d.accept("テスト"):d.accept()});p.on("response",async r=>{if(/:3001/.test(r.url())&&r.request().method()=="POST")console.log(r.status(),r.url(),(await r.text()).slice(0,500))});
await p.goto("http://localhost:5174/view/"+encodeURIComponent("おやつ時間基本方針.md"));await p.waitForLoadState("networkidle");
const t=p.locator("textarea").first();console.log("disabled",await t.isDisabled(),await t.getAttribute("placeholder"));await p.screenshot({path:"shots/pol-before.png"});
if(await t.isDisabled()){console.log((await p.getByRole("button").allInnerTexts()).join("|"));await b.close();return}
await t.fill("おやつの時間を30分のばす案について、短く意見をください");await t.press("Enter");await p.waitForTimeout(1500);await p.screenshot({path:"shots/pol-mid.png"});
const inp=p.locator("input[type=text]");if(await inp.count()){await inp.first().fill("テスト");await inp.first().press("Enter")}
await p.waitForTimeout(25000);await p.screenshot({path:"shots/pol-after.png"});console.log((await p.innerText("body")).slice(-500));await b.close()})().catch(e=>{console.log("FAIL",e.message.slice(0,400));process.exit(1)})
