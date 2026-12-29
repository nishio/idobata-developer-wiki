#!/usr/bin/env bash
# 会ごとに、表示中の重要論点のどれにも結び付かず（関連度 0.8 未満）、参加者のまとめに出ない意見を数える
for n in ${*:-1 2 3 4}; do echo "== 場 $n"; docker exec idobata-persona$n-mongo-1 mongosh --quiet idea_discussion_db --eval '
const cn=db.getCollectionNames(), c=(re)=>db.getCollection(cn.find(x=>re.test(x)));
const T=c(/^themes$/),Q=c(/^sharpquestions$/),K=c(/^questionlinks$/),P=c(/^problems$/),S=c(/^solutions$/),O=c(/^otheropinions$/);
T.find({status:"closed"}).forEach(t=>{const id=t._id,inn={$in:[id,String(id)]};
 const qs=Q.find({themeId:inn}).toArray().filter(q=>!q.status||q.status==="active"||q.status==="published"); 
 const cov=new Set(K.find({questionId:{$in:qs.flatMap(q=>[q._id,String(q._id)])}}).toArray().filter(l=>l.relevanceScore>=0.8).map(l=>String(l.linkedItemId)));
 const shown=x=>!(x.visibility==="hidden"||x.hidden||x.hiddenAt||(x.moderation&&x.moderation.status==="hidden"));
 const p=P.find({themeId:inn}).toArray().filter(shown), s=S.find({themeId:inn}).toArray().filter(shown);
 const up=p.filter(x=>!cov.has(String(x._id))),us=s.filter(x=>!cov.has(String(x._id)));
 const o=O.find({themeId:inn}).sort({version:-1}).limit(1).toArray()[0];
 print("テーマ:",t.title); print("  論点",qs.length,"/ 課題",p.length,"うち論点に無い",up.length,"/ 解決策",s.length,"うち論点に無い",us.length,"/ その他の意見のまとまり",o?o.groups.length:"未作成");
 us.forEach(x=>print("   [解決策・どこにも出ない]",x.statement)); up.forEach(x=>print("   [課題]",x.statement));});'; done
