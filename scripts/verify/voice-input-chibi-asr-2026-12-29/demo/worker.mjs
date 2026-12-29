import {load} from "/lib/js/asr.mjs";let r,l;const q=[];const run=d=>{l??=r.listen();if(d==="finish"){postMessage({...JSON.parse(l.finish()),done:true});l.free();l=null}else postMessage(JSON.parse(l.push(d)))};
onmessage=({data})=>{if(r)run(data);else q.push(data)};
try{const t=performance.now();r=await load("chibi-asr");postMessage({ready:performance.now()-t});q.splice(0).forEach(run)}catch(e){postMessage({error:String(e)})}
