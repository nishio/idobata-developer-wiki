// OpenAI 互換の偽の LLM。どの処理かをプロンプトから見分け、材料の【…】の印をそのまま出力に写す。
// 抽出は「会話の全体を読み、既存の一覧に無いものを新しい意見にする」ように動く（一覧から漏れると必ず重複する）。
const http=require('http'),fs=require('fs');
const marks=s=>[...new Set(s.match(/【[^】]+】/g)||[])];
http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{
 r.setHeader('content-type','application/json');let j={};try{j=JSON.parse(b)}catch{}
 if(q.url.includes('/models'))return r.end(JSON.stringify({object:'list',data:[{id:'fake',object:'model'}]}));
 const all=(j.messages||[]).map(m=>typeof m.content==='string'?m.content:JSON.stringify(m.content)).join('\n');
 let kind='chat',c='';try{var src=[...new Set(all.match(/\b[PS]\d+\b/g)||[])];
 if(all.includes('Existing Extracted Problems')){kind='extraction';
  const hist=all.split('Conversation History:')[1].split('Existing Extracted Problems')[0],ex=all.split('Existing Extracted Problems')[1].split('Latest User Message:')[0];
  const lines=hist.split('\n').filter(l=>/^user/.test(l)).map(l=>l.replace(/^user[^:]*: /,''));
  const additions=lines.filter(l=>marks(l).length&&!ex.includes(marks(l)[0])).map(l=>({type:l.includes('ほしい')?'solution':'problem',statement:l}));
  const updates=[];if((lines.at(-1)||'').includes('書き直して')){const m=ex.match(/- ID: (\w+), Statement: (.*)/);if(m)updates.push({id:m[1],type:'problem',statement:m[2]+'（書き直し後）'})}
  c=JSON.stringify({additions,updates});
 }else if(all.includes('Sharp Question: "')){kind='linking';const s=all.split('Sharp Question: "')[1];const rel=['広場','夜道'].some(w=>s.split(w).length>2);
  c=JSON.stringify({is_relevant:rel,link_type:'prompts_question',relevanceScore:0.9,rationale:'偽の理由'});
 }else if(all.includes('Generate a report example')){kind='report';const u=all.split('Related Problems')[1];
  c=JSON.stringify({introduction:'寄せられた意見のまとめです。'+marks(u).join(''),issues:[{title:'集まった声',description:'次の声があります。'+marks(u).join(''),sources:src}]});
 }else if(all.includes('## 変換する文章/記事')){kind='visual';const u=all.split('## 変換する文章/記事')[1];
  c='<!DOCTYPE html><html><body><h1>イラスト要約</h1><p>'+marks(u).join('<br>')+'</p></body></html>';
 }else if(all.includes('## 入力テキスト')&&all.includes('## 課題点')){kind='debate';const u=all.split('## 入力テキスト')[1];
  c=JSON.stringify({axes:[{title:'何を先にするか',options:[{label:'設備',description:'設備を先に。'+marks(u).join(''),sources:src},{label:'運用',description:'運用を先に。',sources:src}]}],agreementPoints:[{text:'改善が要る。'+marks(u).join(''),sources:src}],disagreementPoints:[{text:'進め方が分かれる。',sources:src}]});
 }else if(all.includes('{"opinions":')){kind='other';const o=JSON.parse(all.slice(all.indexOf('{"opinions":')).split('\n')[0]).opinions;
  c=JSON.stringify({groups:o.map(x=>({summary:'要約: '+x.text,memberIds:[x.id]}))});
 }else c='お話しいただきありがとうございます。もう少し詳しく教えてください。';
 }catch(e){fs.appendFileSync('/data/fake-error.log',kind+' '+e.stack+'\n'+all.slice(-1500)+'\n')}
 fs.appendFileSync('/data/llm.log',JSON.stringify({t:Date.now(),kind,all})+'\n');
 if(kind==='debate'&&fs.existsSync('/data/slow'))await new Promise(z=>setTimeout(z,4000));
 const id='x',model='fake';
 if(j.stream){r.setHeader('content-type','text/event-stream');for(const d of [{role:'assistant',content:c},{}])r.write('data: '+JSON.stringify({id,object:'chat.completion.chunk',created:1,model,choices:[{index:0,delta:d,finish_reason:d.content?null:'stop'}]})+'\n\n');return r.end('data: [DONE]\n\n')}
 r.end(JSON.stringify({id,object:'chat.completion',created:1,model,choices:[{index:0,finish_reason:'stop',message:{role:'assistant',content:c}}],usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}}));
})}).listen(8000);
