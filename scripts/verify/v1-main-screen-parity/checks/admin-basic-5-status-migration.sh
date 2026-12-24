#!/usr/bin/env bash
# v1.0.0 の isActive・disableNewComment の組み合わせが、main の起動時にどのステータスになるかを見る（admin-basic-4 の別コンテナを使う）
set -euo pipefail
q(){ docker exec admin-basic-main-mongo mongosh --quiet idea_discussion_db --eval "$1"; }
q 'db.themes.deleteMany({title:/^mig/});db.themes.insertMany([{title:"mig 有効",isActive:true,disableNewComment:false},{title:"mig 有効・コメント無効",isActive:true,disableNewComment:true},{title:"mig 無効",isActive:false,disableNewComment:false},{title:"mig 有効・disableNewComment の欄が無い",isActive:true}])' >/dev/null
docker restart admin-basic-main-be >/dev/null; sleep 6
q 'db.themes.find({title:/^mig/}).forEach(t=>print(t.title+" -> "+t.status))'
