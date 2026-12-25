// OpenAI 互換の偽の LLM。どの処理の JSON にも当てはまるよう、全部入りの JSON を返す（pr-582-591-screens のものに、資料の概要を足した）
const http=require('http'),fs=require('fs'),crypto=require('crypto');
const vec=(s,n)=>{const h=crypto.createHash('sha512').update(String(s)).digest();const v=[...Array(n)].map((_,i)=>(h[i%64]-128)/128+Math.sin(i+h[0]));const l=Math.hypot(...v);return v.map(x=>x/l)};
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',()=>{
 r.setHeader('content-type','application/json');
 let j={};try{j=JSON.parse(b)}catch{}
 if(q.url.includes('/models'))return r.end(JSON.stringify({object:'list',data:[{id:'fake',object:'model'},{id:'text-embedding-3-large',object:'model'}]}));
 if(q.url.includes('/embeddings')){const a=[].concat(j.input||'');return r.end(JSON.stringify({object:'list',model:j.model,data:a.map((s,i)=>({object:'embedding',index:i,embedding:vec(s,j.dimensions||(/small|ada/.test(j.model||'')?1536:3072))})),usage:{prompt_tokens:1,total_tokens:1}}))}
 const all=(j.messages||[]).map(m=>`[${m.role}] ${typeof m.content==='string'?m.content:JSON.stringify(m.content)}`).join('\n');
 fs.appendFileSync('/data/llm.log',JSON.stringify({t:Date.now(),from:q.socket.remoteAddress,json:!!j.response_format,all})+'\n');
 let c;
 if(j.response_format){
  const m=all.match(/user \[LATEST USER MESSAGE\]: (.*)/);
  c=JSON.stringify({additions:m?[{type:'problem',statement:'抽出された課題: '+m[1]},{type:'solution',statement:'抽出された解決策: '+m[1]}]:[],updates:[],
   is_relevant:true,link_type:/解決策|solution/i.test(all.slice(-600))?'answers_question':'prompts_question',relevanceScore:0.8,rationale:'偽の理由',
   questions:[1,2,3].map(i=>({question:`生成された論点${i}: どうすれば駅前を過ごしやすくできるだろうか？`,questionText:`生成された論点${i}: どうすれば駅前を過ごしやすくできるだろうか？`,tagLine:`生成論点${i}`,tags:['交通','福祉']})),
   title:'生成された文書の題',content:'## 生成された見出し\n\n生成された本文。',introduction:'生成された導入',issues:[{title:'生成された課題',description:'生成された説明'}],
   axes:[{title:'生成された対立軸',options:[{label:'賛成',description:'賛成の説明'},{label:'慎重',description:'慎重の説明'}]}],agreementPoints:['生成された合意点'],disagreementPoints:['生成された対立点'],overallAnalysis:'生成された分析',summary:'生成された要約',topics:['生成された話題']});
 } else c=/html|ビジュアル|visual/i.test(all)?'<div><h1>生成されたイラストまとめ</h1></div>':'偽の AI の返事です。もう少し詳しく教えてください。';
 const id='x',model='fake';
 if(j.stream){r.setHeader('content-type','text/event-stream');r.write('data: '+JSON.stringify({id,object:'chat.completion.chunk',created:1,model,choices:[{index:0,delta:{role:'assistant',content:c},finish_reason:null}]})+'\n\n');r.write('data: '+JSON.stringify({id,object:'chat.completion.chunk',created:1,model,choices:[{index:0,delta:{},finish_reason:'stop'}]})+'\n\n');return r.end('data: [DONE]\n\n')}
 r.end(JSON.stringify({id,object:'chat.completion',created:1,model,choices:[{index:0,finish_reason:'stop',message:{role:'assistant',content:c}}],usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}}));
})}).listen(8000);
