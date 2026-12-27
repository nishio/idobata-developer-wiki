#!/usr/bin/env bash
# 本番用の compose と偽の LLM を起動する。使い方: up.sh [ref] / up.sh down
# REPO=<clone 元> と WORK=<作業フォルダ> で変えられる
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
W=${WORK:-$HERE/../../../work/verify-hide-opinion}; mkdir -p "$W/data" "$W/shots"; W=$(cd "$W" && pwd)
REPO=${REPO:-https://github.com/digitaldemocracy2030/idobata.git}
FP=18512 AP=18513 P=idobata-hide512
dc(){ (cd "$W/src" && IDOBATA_FRONTEND_PORT=127.0.0.1:$FP IDOBATA_ADMIN_PORT=127.0.0.1:$AP docker compose -p $P -f deploy/vision/compose.yml "$@"); }
if [ "${1:-}" = down ]; then docker rm -f $P-llm >/dev/null 2>&1 || true; dc down -v --rmi local; exit; fi
[ -d "$W/src/.git" ] || git clone -q --no-checkout "$REPO" "$W/src"
git -C "$W/src" fetch -q origin && git -C "$W/src" checkout -q --detach "${1:-origin/main}" && git -C "$W/src" log -1 --oneline
BOOT=$(openssl rand -hex 16); PW=Aa1-$(openssl rand -hex 12); echo "$PW" > "$W/data/admin-password"
cat > "$W/src/.env" <<ENV
NODE_ENV=production
SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=1d
ADMIN_BOOTSTRAP_TOKEN=$BOOT
PYTHON_SERVICE_API_KEY=$(openssl rand -hex 16)
IDEA_CORS_ORIGIN=http://localhost:$FP,http://localhost:$AP
ENV
dc build > "$W/build.log" 2>&1 || { tail -30 "$W/build.log"; exit 1; }
dc up -d --no-build > "$W/up.log" 2>&1 || { cat "$W/up.log"; exit 1; }
docker run -d --rm --name $P-llm --network ${P}_default --network-alias fake-llm --user "$(id -u)" -v "$HERE/fake-llm.cjs:/f.cjs:ro" -v "$W/data:/data" node:24-alpine node /f.cjs >/dev/null
A=http://localhost:$AP/api
for _ in $(seq 90); do curl -sf "$A/site-config" >/dev/null && break; sleep 1; done
curl -sf -XPOST "$A/auth/initialize" -H 'content-type: application/json' -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$PW\",\"name\":\"管理者\"}" >/dev/null
echo up
