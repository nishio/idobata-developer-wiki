#!/usr/bin/env bash
# v1.0 から main に移したときに、テーマの状態がどう変わるかを確かめる。使い方は README.md。
# usage: run.sh [REF]   REF は移す先の本家の commit・branch・tag（既定は 2026-12-24 に確かめた commit）
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
OLD=e2d1ac643d21dfd0b0e92de31f5aae61ffb1fe5a   # disableNewComment を足した 20157f1 の直前
V1=666721fe10742bd847e6eec60ccc76d5b271246d    # v1.0.0
NEW=${1:-dac81608b8bec8b3374961a5aff75cdaf794054d}
WORK=${WORK:-$HERE/../../../work/verify-theme-status/run}
PORT=${PORT:-18090} P=idobata-verify-theme-status
if [ -e "$WORK" ]; then echo "$WORK が既にある。見終えたら消すか、WORK で別の場所を指定する" >&2; exit 2; fi
mkdir -p "$WORK"; WORK=$(cd "$WORK" && pwd)
exec > >(tee "$WORK/run.log") 2>&1
cleanup() { docker rm -f $P-app $P-mongo >/dev/null 2>&1 || true; docker network rm $P >/dev/null 2>&1 || true; docker rmi $P-new >/dev/null 2>&1 || true; echo "コンテナ・network・image を片付けた"; }
trap cleanup EXIT

# 3 つの版を並べて取り、依存を入れる
prep() { # name ref backend-dir
  local d=$WORK/$1
  git init -q "$d"
  git -C "$d" fetch -q --depth 1 https://github.com/digitaldemocracy2030/idobata.git "$2"
  git -C "$d" checkout -q --detach FETCH_HEAD
  if [ "$1" = new ]; then
    docker build -q --target production -t $P-new -f "$d/$3/Dockerfile" "$d"
  else
    # 親の workspace の依存まで入れないよう、backend だけを取り出して入れる
    cp -r "$d/$3" "$WORK/$1-app"
    docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -v "$WORK/$1-app:/app" -w /app node:24-slim npm install --omit=dev --no-audit --no-fund
  fi
}
prep old $OLD idea-discussion/backend > "$WORK/old.log" 2>&1 & a=$!
prep v1 $V1 vision/idea-discussion/backend > "$WORK/v1.log" 2>&1 & b=$!
prep new "$NEW" vision/idea-discussion/backend > "$WORK/new.log" 2>&1 & c=$!
for x in "$a old" "$b v1" "$c new"; do set -- $x; wait "$1" || { echo "$2 の準備に失敗"; tail -20 "$WORK/$2.log"; exit 1; }; done
echo "移す先: $(git -C "$WORK/new" log -1 --format='%H %cI')"

docker network create $P >/dev/null
docker run -d --name $P-mongo --network $P --network-alias mongo mongo:7 >/dev/null
BOOT=$(openssl rand -hex 16) PW=Aa1-$(openssl rand -hex 12)
ENVS=(-e PORT=3000 -e MONGODB_URI=mongodb://mongo:27017/idea_discussion_db -e JWT_SECRET="$(openssl rand -hex 32)" -e JWT_EXPIRES_IN=1d
  -e ADMIN_BOOTSTRAP_TOKEN="$BOOT" -e PYTHON_SERVICE_API_KEY=dummy -e OPENROUTER_API_KEY=dummy -e OPENAI_API_KEY=dummy
  -e SYSTEM_CONFIG_ENCRYPTION_KEY="$(openssl rand -base64 32)")
A=http://127.0.0.1:$PORT/api J='content-type: application/json'
mongo() { docker exec $P-mongo mongosh --quiet idea_discussion_db --eval "$1"; }
for _ in $(seq 30); do mongo 'db.runCommand({ping:1}).ok' >/dev/null 2>&1 && break; sleep 1; done
start() { # old|v1|new
  docker rm -f $P-app >/dev/null 2>&1 || true
  if [ "$1" = new ]; then docker run -d --name $P-app --network $P -p 127.0.0.1:$PORT:3000 "${ENVS[@]}" $P-new >/dev/null
  else docker run -d --name $P-app --network $P -p 127.0.0.1:$PORT:3000 "${ENVS[@]}" -u "$(id -u)" -v "$WORK/$1-app:/app" -w /app node:24-slim node server.js >/dev/null; fi
  for _ in $(seq 40); do curl -sf "$A/themes" >/dev/null && return; sleep 0.5; done
  echo "$1 が起動しない"; docker logs $P-app 2>&1 | tail -30; exit 1
}
id_of() { python3 -c 'import json,sys;print(json.load(sys.stdin)["_id"])'; }
listed() { curl -sf "$A/themes" | python3 -c 'import json,sys;print("  参加者の一覧:", ", ".join(sorted(t["title"] for t in json.load(sys.stdin))) or "(なし)")'; }
login() { H="Authorization: Bearer $(curl -sf -XPOST "$A/auth/login" -H "$J" -d "{\"email\":\"admin@example.org\",\"password\":\"$PW\"}" | python3 -c 'import json,sys;print(json.load(sys.stdin)["token"])')"; }

echo "== 1. 欄が足される直前の版（${OLD:0:7}）で 2 件作る"
start old
O1=$(curl -sf -XPOST "$A/themes" -H "$J" -d '{"title":"A 古い・保存し直していない","slug":"a"}' | id_of)
O2=$(curl -sf -XPOST "$A/themes" -H "$J" -d '{"title":"B 古い・v1.0で保存し直した","slug":"b"}' | id_of)
listed

echo "== 2. v1.0.0 に更新し、B を保存し直して、3 件作る"
start v1
curl -sf -XPOST "$A/auth/initialize" -H "$J" -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$PW\",\"name\":\"admin\"}" >/dev/null
login
curl -sf -XPUT "$A/themes/$O2" -H "$H" -H "$J" -d '{"description":"直した"}' >/dev/null
for d in '{"title":"C v1.0で作った・有効","slug":"c"}' '{"title":"D v1.0で作った・新規コメント無効","slug":"d","disableNewComment":true}' '{"title":"E v1.0で作った・無効","slug":"e","isActive":false}'; do
  curl -sf -XPOST "$A/themes" -H "$H" -H "$J" -d "$d" >/dev/null; done
listed
mongo 'db.themes.find().sort({title:1}).forEach(t=>print("  DB:",t.title,"| isActive="+t.isActive,"| disableNewComment="+t.disableNewComment,"| status="+t.status))'

echo "== 3. main（${NEW:0:7}）に更新する"
start new
docker logs $P-app 2>&1 | grep 'テーマ status' | sed 's/^/  ログ: /'
listed
mongo 'db.themes.find().sort({title:1}).forEach(t=>print("  DB:",t.title,"| status="+t.status))'
echo "  A を参加者として開く: HTTP $(curl -s -o /dev/null -w '%{http_code}' "$A/themes/$O1/detail")"

echo "== 4. 管理者が A を「公開中」に戻す"
login
echo "  更新: HTTP $(curl -s -o /dev/null -w '%{http_code}' -XPUT "$A/themes/$O1" -H "$H" -H "$J" -d '{"status":"active"}')"
echo "  A を参加者として開く: HTTP $(curl -s -o /dev/null -w '%{http_code}' "$A/themes/$O1/detail")"
listed

got=$(mongo 'print(db.themes.find().sort({title:1}).toArray().map(t=>t.status).join(","))' | tr -d '\r')
echo "最後の状態（A〜E）: $got"
