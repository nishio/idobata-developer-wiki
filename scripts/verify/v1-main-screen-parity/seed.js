// v1.0.0 の DB に入れる確認用のデータ（mongosh で流す）。main にはこの DB の写しを渡す。
const now=new Date(),ago=h=>new Date(now-h*36e5),v={__v:0,createdAt:ago(5),updatedAt:ago(5)};
const id=()=>new ObjectId(),T={a:id(),b:id(),closed:id(),off:id()};
db.themes.insertMany([
 {_id:T.a,title:'駅前の過ごしやすさ',description:'駅前を誰もが過ごしやすくするには？',slug:'station',isActive:true,disableNewComment:false,customPrompt:'駅前について尋ねてください。',clusteringResults:{},...v},
 {_id:T.b,title:'図書館の開館時間',description:'図書館をいつ開けるか',slug:'library',isActive:true,disableNewComment:false,clusteringResults:{},...v},
 {_id:T.closed,title:'終わったテーマ',description:'新規コメントを無効にしたテーマ',slug:'closed',isActive:true,disableNewComment:true,clusteringResults:{},...v},
 {_id:T.off,title:'無効なテーマ',description:'参加者に見せないテーマ',slug:'off',isActive:false,disableNewComment:false,clusteringResults:{},...v}]);
const P=[],S=[],Q=[],L=[],C=[];
for(const [k,t] of Object.entries(T)){
 const n=k==='a'?14:4,ps=[],ss=[];
 for(let i=1;i<=n;i++){const th=id(),p=id(),s=id(),u='user-'+k+'-'+(i%4);ps.push(p);ss.push(s);
  C.push({_id:th,userId:u,themeId:t,messages:[{role:'user',content:`発言${i}（${k}）`,timestamp:ago(4)},{role:'assistant',content:`返事${i}`,timestamp:ago(4)}],extractedProblemIds:[p],extractedSolutionIds:[s],...v});
  const c={sourceOriginId:th,sourceType:'chat',originalSnippets:[`発言${i}（${k}）`],sourceMetadata:{},version:1,themeId:t,embeddingGenerated:false,...v,createdAt:ago(i)};
  P.push({_id:p,statement:`課題${i}（${k}）: 駅前にベンチが足りない`,...c});S.push({_id:s,statement:`解決策${i}（${k}）: 木陰にベンチを増やす`,...c});}
 for(let i=1;i<=(k==='a'?7:2);i++){const q=id();
  Q.push({_id:q,questionText:`論点${i}（${k}）: どうすれば駅前で休みやすくできるだろうか？`,tagLine:`論点${i}の見出し（${k}）`,tags:['交通','福祉'],sourceProblemIds:ps.slice(0,3),themeId:t,clusteringResults:{},...v,createdAt:ago(i)});
  if(i<=2){ps.forEach(p=>L.push({questionId:q,linkedItemId:p,linkedItemType:'problem',linkType:'prompts_question',relevanceScore:.9,rationale:'理由',...v}));ss.forEach(s=>L.push({questionId:q,linkedItemId:s,linkedItemType:'solution',linkType:'answers_question',relevanceScore:.85,rationale:'理由',...v}));}
  if(i===1){const c={questionId:q,sourceProblemIds:ps,sourceSolutionIds:ss,version:1,...v},qt=`論点1（${k}）`;const pd=id();
   db.policydrafts.insertOne({_id:pd,title:'政策ドラフトの題',content:'## ビジョン\n政策ドラフトの本文',...c});db.digestdrafts.insertOne({policyDraftId:pd,title:'ダイジェストの題',content:'ダイジェストの本文',...c});
   db.reportexamples.insertOne({questionId:q,introduction:'市民意見レポートの導入',issues:[{title:'レポートの課題1',description:'課題1の説明'}],version:1,...v});
   db.debateanalyses.insertOne({questionText:qt,axes:[{title:'ベンチを増やすか',options:[{label:'増やす',description:'増やす理由'},{label:'増やさない',description:'増やさない理由'}]}],agreementPoints:['休む場所は要る'],disagreementPoints:['置く場所'],...c});
   db.questionvisualreports.insertOne({questionText:qt,overallAnalysis:'<div><h1>イラストまとめの中身</h1></div>',...c});
   db.likes.insertMany(['user-a-1','user-a-2'].map(u=>({userId:u,targetId:q,targetType:'question',...v})));}}
}
db.problems.insertMany(P);db.solutions.insertMany(S);db.sharpquestions.insertMany(Q);db.questionlinks.insertMany(L);db.chatthreads.insertMany(C);
db.users.insertMany([1,2,3,0].map(i=>({userId:'user-a-'+i,displayName:'参加者'+i,profileImagePath:null,...v})));
db.siteconfigs.deleteMany({});db.siteconfigs.insertOne({title:'確認用サイト',aboutMessage:'# このサイトについて\n管理者が書いた説明文',...v});
print(JSON.stringify(T));
