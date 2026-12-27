const fs=require('fs');const {execFileSync}=require('child_process');const W=process.env.WORK||__dirname+'/../../../work/verify-hide-opinion',F='http://localhost:18512/api',A='http://localhost:18513/api';
const mongo=js=>execFileSync('docker',['exec','idobata-hide512-mongo-1','mongosh','-quiet','idea_discussion_db','--eval',js]).toString().trim();const sleep=t=>new Promise(r=>setTimeout(r,t));
(async()=>{const J={'content-type':'application/json'};const tok=(await(await fetch(A+'/auth/login',{method:'POST',headers:J,body:JSON.stringify({email:'admin@example.org',password:fs.readFileSync(W+'/data/admin-password','utf8').trim()})})).json()).token;const H={...J,authorization:'Bearer '+tok};
const ths=JSON.parse(mongo('print(JSON.stringify(db.themes.find({}).toArray().map(t=>[String(t._id),t.status,t.title])))'));console.log(ths);
const imp=ths.find(t=>t[1]==='draft');const r=await fetch(A+'/themes/'+imp[0],{method:'PUT',headers:H,body:JSON.stringify({status:'active'})});const d=await fetch(F+`/themes/${imp[0]}/detail`);const t=await d.text();const j=JSON.parse(t);
console.log('取り込んだテーマを公開',r.status,'detail',d.status,'印',t.includes('00-0000-5120')||t.includes('5121'),JSON.stringify(j.hiddenOpinions),'課題',(j.issues||j.problems).length);
const qs=await(await fetch(F+`/themes/${imp[0]}/questions`)).json();for(const q of qs){const x=await(await fetch(F+`/themes/${imp[0]}/questions/${q._id}/details`)).text();const y=JSON.parse(x);console.log(q.questionText,JSON.stringify(y.withheldOutputs),!!y.debateData,!!y.reportExample,!!y.visualReport,'印',x.includes('00-0000-5120'))}
// 対照: 抽出済みの一覧から外すと、偽の LLM は同じ意見をもう一度出す
const T=ths.find(t=>t[1]==='active')[0];mongo(`db.chatthreads.updateOne({userId:'user-A',themeId:new ObjectId('${T}')},{$set:{extractedProblemIds:[]}})`);
await fetch(F+`/themes/${T}/chat/messages`,{method:'POST',headers:J,body:JSON.stringify({userId:'user-A',message:'対照です'})});await sleep(2500);
console.log('対照: 一覧から外すと',mongo(`print(JSON.stringify(db.problems.find({themeId:new ObjectId('${T}'),statement:/5120/}).toArray().map(p=>[p.visibility||'(無し)',p.statement])))`));
})()
