#!/usr/bin/env bash
# 管理者がいない状態と、テーマの削除を有効にした状態（ALLOW_DELETE_THEME=true）を、共有の環境とは別のコンテナで用意する。
# usage: admin-basic-4-own-stack.sh up|down。管理画面は v1.0.0 が 18381、main が 18481
set -euo pipefail
W=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../../../work/v1-main-screen-parity" && pwd)
for x in v1:18381 main:18481; do v=${x%:*}; port=${x#*:}; n=admin-basic-$v
 if [ "${1:-}" = down ]; then docker rm -fv $n-web $n-be $n-mongo || true; docker network rm $n || true; docker rmi $n-web || true; continue; fi
 sed 's/^ENV VITE_API_BASE_URL.*/&\nENV VITE_ALLOW_DELETE_THEME=true/' "$W/$v/deploy/vision/web.Dockerfile" | docker build -q -t $n-web -f - "$W/$v"
 docker network create $n >/dev/null
 docker run -d --name $n-mongo --network $n --network-alias mongo mongo:7 >/dev/null
 docker run -d --name $n-be --network $n --network-alias idea-backend --env-file "$W/$v/.env" -e NODE_ENV=production -e MONGODB_URI=mongodb://mongo:27017/idea_discussion_db -e TRUST_PROXY=1 -e ALLOW_DELETE_THEME=true parity-$v-idea-backend >/dev/null
 sleep 2; docker run -d --name $n-web --network $n -p 127.0.0.1:$port:8081 $n-web >/dev/null
done
