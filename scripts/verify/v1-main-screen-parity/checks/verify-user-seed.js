// mongosh で流す。関連度の違う紐付けを持つ自分用のテーマ「verify-user 関連度」を入れる（v1 と main に同じ ID で入れる）
const O=s=>ObjectId(s.padStart(24,'0')),T=O('e0e0a1'),now=new Date(),v={__v:0,createdAt:now,updatedAt:now};
const own=[['themes',{_id:T}],['sharpquestions',{themeId:T}],['problems',{themeId:T}],['solutions',{themeId:T}],['chatthreads',{themeId:T}],['questionlinks',{questionId:{$in:[O('e0e0b1'),O('e0e0b2')]}}],['likes',{targetId:{$in:[...Array(8)].map((_,i)=>O('e0e0c'+i))}}]];
for(const [c,q] of own)db[c].deleteMany(q);
if(typeof CLEAN==='undefined'){
db.themes.insertOne({_id:T,title:'verify-user 関連度',description:'関連度の確認用',slug:'verify-user-rel',isActive:true,status:'active',disableNewComment:false,clusteringResults:{},...v});
// 論点1 は 0.9 が 1 件、0.5 が 3 件、記録なしが 1 件。論点2 は 0.9 が 2 件
for(const n of [1,2])db.sharpquestions.insertOne({_id:O('e0e0b'+n),questionText:`verify-user 論点${n}`,tagLine:`verify-user 見出し${n}`,tags:[],sourceProblemIds:[],themeId:T,clusteringResults:{},...v});
const S=[[1,.9],[1,.5],[1,.5],[1,.5],[1,null],[2,.9],[2,.9]];
S.forEach(([n,r],i)=>{const th=ObjectId(),p=O('e0e0c'+i);
 db.chatthreads.insertOne({_id:th,userId:'verify-user-'+i,themeId:T,questionId:O('e0e0b'+n),messages:[{role:'user',content:'発言',timestamp:now}],extractedProblemIds:[p],extractedSolutionIds:[],...v});
 db.problems.insertOne({_id:p,statement:`verify-user 課題${i} 関連度${r}`,sourceOriginId:th,sourceType:'chat',originalSnippets:[],sourceMetadata:{},version:1,themeId:T,embeddingGenerated:false,...v,createdAt:new Date(now-(9-i)*6e4)});
 db.questionlinks.insertOne({questionId:O('e0e0b'+n),linkedItemId:p,linkedItemType:'problem',linkType:'prompts_question',...(r===null?{}:{relevanceScore:r}),rationale:'理由',...v});});}
print('ok');
