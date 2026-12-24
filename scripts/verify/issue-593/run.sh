#!/usr/bin/env bash
# いどばたビジョンの Issue 593 の動き（論点を 1 件ずつ公開・追加・取り下げ）を、本番用の compose と偽の LLM で確かめる。使い方は README.md。
# usage: run.sh [REF]   REF は本家の commit・branch・tag（既定は 2026-12-25 に確かめた commit）
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
REF=${1:-8b9742a9d89d6427691ee3c4f6a178f69f46c8b4}
WORK=${WORK:-$HERE/../../../work/verify-593/run}
FP=${FRONT_PORT:-18080} AP=${ADMIN_PORT:-18081} P=idobata-verify-593
export FRONT=http://localhost:$FP ADMIN=http://localhost:$AP
if [ -e "$WORK" ]; then echo "$WORK が既にある。前の結果を見終えたら消すか、WORK で別の場所を指定する" >&2; exit 2; fi
mkdir -p "$WORK/data" "$WORK/pw"; WORK=$(cd "$WORK" && pwd); export DATA=$WORK/data
exec > >(tee "$WORK/run.log") 2>&1

git init -q "$WORK/src"; cd "$WORK/src"
git fetch -q --depth 1 https://github.com/digitaldemocracy2030/idobata.git "$REF"; git checkout -q --detach FETCH_HEAD
echo "対象: $(git log -1 --format='%H %cI')"

export IDOBATA_FRONTEND_PORT=127.0.0.1:$FP IDOBATA_ADMIN_PORT=127.0.0.1:$AP
C="docker compose -p $P -f deploy/vision/compose.yml"
export ADMIN_PASSWORD; ADMIN_PASSWORD=Aa1-$(openssl rand -hex 12)
BOOT=$(openssl rand -hex 16)
cat > .env <<ENV
NODE_ENV=production
SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=1d
ADMIN_BOOTSTRAP_TOKEN=$BOOT
PYTHON_SERVICE_API_KEY=$(openssl rand -hex 16)
IDEA_CORS_ORIGIN=$FRONT,$ADMIN
ENV

cleanup() { cd "$WORK/src"; docker rm -f $P-llm >/dev/null 2>&1 || true; $C down -v --rmi local >/dev/null 2>&1 || true; echo "コンテナ・volume・image を片付けた"; }
trap cleanup EXIT

(cd "$WORK/pw" && cp "$HERE/package.json" "$HERE/check.js" . && npm install --silent --no-audit --no-fund && npx playwright install chromium-headless-shell) > "$WORK/npm.log" 2>&1 & NPM=$!
$C build > "$WORK/build.log" 2>&1 || { tail -30 "$WORK/build.log"; exit 1; }
wait $NPM || { tail -30 "$WORK/npm.log"; exit 1; }
$C up -d --no-build >/dev/null 2>&1
docker run -d --rm --name $P-llm --network ${P}_default --network-alias fake-llm --user "$(id -u)" \
  -v "$HERE/fake-llm.js:/f.js:ro" -v "$DATA:/data" node:24-alpine node /f.js >/dev/null

A=$ADMIN/api; J='content-type: application/json'
for _ in $(seq 60); do curl -sf "$A/site-config" >/dev/null && break; sleep 1; done
field() { python3 -c 'import json,sys;print(json.load(sys.stdin)[sys.argv[1]])' "$1"; }
curl -sf -XPOST "$A/auth/initialize" -H "$J" -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$ADMIN_PASSWORD\",\"name\":\"admin\"}" >/dev/null
H="Authorization: Bearer $(curl -sf -XPOST "$A/auth/login" -H "$J" -d "{\"email\":\"admin@example.org\",\"password\":\"$ADMIN_PASSWORD\"}" | field token)"
curl -sf -XPUT "$A/system-config" -H "$H" -H "$J" -d '{"llm":{"kind":"openai-compatible","baseUrl":"http://fake-llm:8000","apiKey":"dummy-key"},"models":{"standard":"fake","pro":"fake","visual":"fake"}}' >/dev/null
TH=$(curl -sf -XPOST "$A/themes" -H "$H" -H "$J" -d '{"title":"確認用テーマ","description":"x","status":"active"}' | field _id)
echo "$TH" > "$DATA/theme"
M="$C exec -T mongo mongosh -quiet idea_discussion_db --eval"
# 参加者 A の発言から意見が抽出されるまで待つ
curl -sf -XPOST "$FRONT/api/themes/$TH/chat/messages" -H "$J" -d '{"userId":"user-A-0001","message":"会議が長くて作業の時間が取れない"}' >/dev/null
for _ in $(seq 30); do [ "$($M 'print(db.problems.countDocuments())' | tr -d '\r')" -ge 1 ] && break; sleep 1; done
# 以前の版で「取り下げた論点を見せない」にしていたテーマでも、見えることを確かめる
$M "db.themes.updateOne({_id:ObjectId('$TH')},{\$set:{showWithdrawnQuestions:false}})" >/dev/null

cd "$WORK/pw" && node check.js
