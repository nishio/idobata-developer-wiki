// OpenAI 互換の偽の LLM。決まった文を返し、届いた内容を /data/llm.log に残す。
// 「起点の意見」がプロンプトに入っていれば応答を変えるので、反応の起点が LLM まで渡ったかを画面から判定できる。
let n=0; // 論点を生成した回数
const http=require('http'),fs=require('fs');
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 r.setHeader('content-type','application/json');
 if(q.url.endsWith('/models'))return r.end(JSON.stringify({object:'list',data:[{id:'fake',object:'model'}]}));
 let j={};try{j=JSON.parse(b)}catch{}
 const all=(j.messages||[]).map(m=>`[${m.role}] ${typeof m.content==='string'?m.content:JSON.stringify(m.content)}`).join('\n');
 fs.appendFileSync('/data/llm.log',JSON.stringify({t:Date.now(),json:!!j.response_format,all})+'\n');
 const last=(j.messages||[]).filter(m=>m.role==='user').pop()?.content||'';
  let c;
 if(j.response_format){
  if(/LATEST USER MESSAGE/.test(all)){const m=all.match(/user \[LATEST USER MESSAGE\]: (.*)/);const u=m?m[1]:'';
   c=JSON.stringify(/そう思う$|少し違う$/.test(u)||!u?{additions:[],updates:[]}:{additions:[{type:'problem',statement:'抽出: '+u}],updates:[]});}
  else if(/Based on the following problem statements/.test(last)){n++;c=JSON.stringify({questions:[1,2,3].map(i=>({question:'生成'+n+'の論点'+i+'の文はこれでよいか？',tagLine:'論点'+n+'-'+i,tags:['確認']}))});}
  else c=JSON.stringify({is_relevant:true,link_type:'prompts_question',relevanceScore:0.8,rationale:'fake'});
 } else c=/起点の意見/.test(all)?'【偽AI・起点あり】そう思った理由や、ご自身の経験を1つ教えてください。':'【偽AI・起点なし】もう少し教えてください。';
 r.end(JSON.stringify({id:'x',object:'chat.completion',created:1,model:'fake',choices:[{index:0,finish_reason:'stop',message:{role:'assistant',content:c}}],usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}}));
})}).listen(8000);
