#!/usr/bin/env bash
# docs/development-setup.md の「クイックスタート」を、まっさらな Docker（docker:dind）の中で書いてあるとおりに実行して時間を測る
# usage: quickstart.sh [ref]    終わったら（失敗しても）コンテナごと消す
set -uo pipefail
C=idobata-quickstart; trap 'docker rm -fv $C >/dev/null 2>&1' EXIT
docker run -d --privileged --name $C docker:dind >/dev/null; until docker exec $C docker info >/dev/null 2>&1; do sleep 1; done
docker exec -i $C sh -s "${1:-main}" <<'IN'
apk add -q git openssl curl >/dev/null 2>&1; T0=$(date +%s); t(){ echo "[$(( $(date +%s) - T0 )) 秒] $*"; }
git clone -q https://github.com/digitaldemocracy2030/idobata.git && cd idobata && git checkout -q "$1"; t "clone $(git log -1 --format=%h)"
cp .env.template .env; B=$(openssl rand -hex 32)
for kv in "JWT_SECRET=$(openssl rand -hex 32)" "SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)" "ADMIN_BOOTSTRAP_TOKEN=$B"; do k=${kv%%=*}; grep -q "^$k=" .env || echo "注意: .env に $k の行が無い"; sed -i "/^$k=/d" .env; echo "$kv" >> .env; done
echo "空でない LLM の変数:"; grep -E '^(OPENROUTER|OPENAI|AZURE)[A-Z_]*=.+' .env | cut -d= -f1
docker compose up --build -d frontend idea-backend mongo admin > /tmp/up.log 2>&1; t "compose up 終了コード $?"; tail -4 /tmp/up.log
for u in 3000/api/site-config 5173 5175; do for i in $(seq 180); do curl -sf -o /dev/null http://localhost:$u && break; sleep 1; done; t "$u: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:$u)"; done
curl -s -X POST http://localhost:3000/api/auth/initialize -H "Content-Type: application/json" -H "x-admin-bootstrap-token: $B" -d '{"email":"admin@example.com","password":"SecurePassword123","name":"Admin User"}' | cut -c1-120; echo; t "管理者を作った"
docker compose ps --format '{{.Service}} {{.Status}}'; du -sh /var/lib/docker 2>/dev/null; docker stats --no-stream --format '{{.Name}} {{.MemUsage}}'
IN
