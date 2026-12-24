#!/usr/bin/env bash
# 共有の環境とは別のコンテナで、main の起動時の状態の引き継ぎ・空の回数制限・暗号化の鍵なし・テーマの削除の範囲を確かめる。終わったら自分のコンテナだけを消す。
set -uo pipefail
W=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../../work/v1-main-screen-parity" && pwd); N=verify-admin
clean(){ docker rm -fv $N-mongo $N-v1 $N-main >/dev/null 2>&1; docker network rm $N >/dev/null 2>&1; }; clean; trap clean EXIT
docker network create $N >/dev/null; docker run -d --name $N-mongo --network $N mongo:7 >/dev/null; sleep 3
q(){ docker exec $N-mongo mongosh --quiet "$1" --eval "$2"; }
be(){ v=$1; db=$2; shift 2; docker rm -f $N-$v >/dev/null 2>&1; docker run -d --name $N-$v --network $N --env-file "$W/$v/.env" -e NODE_ENV=production -e MONGODB_URI=mongodb://$N-mongo:27017/$db -e ALLOW_DELETE_THEME=true "$@" parity-$v-idea-backend >/dev/null; sleep 5; }
q main 'db.themes.insertMany([{title:"有効",isActive:true,disableNewComment:false},{title:"有効・コメント無効",isActive:true,disableNewComment:true},{title:"無効",isActive:false,disableNewComment:false},{title:"有効・欄なし",isActive:true}])' >/dev/null
q v1 'db.themes.insertOne({title:"有効・欄なし",slug:"x",isActive:true})' >/dev/null
be v1 v1; be main main
echo "v1.0.0 の公開の一覧（欄なし）:"; docker exec $N-v1 node -e 'fetch("http://localhost:3000/api/themes").then(r=>r.json()).then(j=>console.log(j.map(t=>[t.title,t.isActive,t.disableNewComment])))'
echo "main の起動後:"; q main 'db.themes.find().forEach(t=>print(t.title+" -> "+t.status))'; docker logs $N-main 2>&1 | grep Migration | cut -c1-160
for v in v1 main; do docker exec -i $N-$v node --input-type=module - <<'J'
const B="http://localhost:3000/api",J={"content-type":"application/json"};const j=async(m,u,b,h={})=>{const r=await fetch(B+u,{method:m,headers:{...J,...h},body:b&&JSON.stringify(b)});return{s:r.status,j:await r.json().catch(()=>null)}};
const pw="Aa1-"+crypto.randomUUID();await j("POST","/auth/initialize",{name:"x",email:"a@example.org",password:pw},{"x-admin-bootstrap-token":process.env.ADMIN_BOOTSTRAP_TOKEN});const l=await j("POST","/auth/login",{email:"a@example.org",password:pw});const H={authorization:"Bearer "+l.j.token};
const t=(await j("POST","/themes",{title:"verify-admin 削除",slug:"verify-admin-del"},H)).j;const {default:m}=await import("mongoose");await m.connect(process.env.MONGODB_URI);const d=m.connection.db,o=new m.Types.ObjectId(t._id);await d.collection("problems").insertOne({themeId:o,statement:"x"});await d.collection("chatthreads").insertOne({themeId:o,userId:"u",messages:[]});
const n=async()=>[await d.collection("themes").countDocuments({_id:o}),await d.collection("problems").countDocuments({themeId:o}),await d.collection("chatthreads").countDocuments({themeId:o})];const a=await n();const r=await j("DELETE","/themes/"+t._id,undefined,H);console.log("削除",r.s,"テーマ・課題・会話",a,"->",await n());process.exit()
J
done
for e in "RATE_LIMIT_CHAT_PER_IP_PER_DAY=" "TRUST_PROXY=true" "SYSTEM_CONFIG_ENCRYPTION_KEY="; do for v in v1 main; do be $v $v-e -e "$e"; echo "== $v [$e] 動いている: $(docker inspect -f '{{.State.Running}}' $N-$v)"; docker logs $N-$v 2>&1 | grep -i "error\|取り込め\|listening" | head -3 | cut -c1-260; done; done
