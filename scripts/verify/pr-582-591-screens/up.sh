#!/usr/bin/env bash
# いどばたビジョンを本番用の compose（python-service を含む）と偽の LLM で起動する。使い方は README.md。
# usage: up.sh [REF] / up.sh down
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
WORK=${WORK:-$HERE/../../../work/verify-582-591}
FP=18380 AP=18381 P=idobata-verify-582
dc(){ (cd "$WORK/src" && IDOBATA_FRONTEND_PORT=127.0.0.1:$FP IDOBATA_ADMIN_PORT=127.0.0.1:$AP docker compose -p $P -f deploy/vision/compose.yml --profile embedding "$@"); }
if [ "${1:-}" = down ]; then docker rm -f $P-llm >/dev/null 2>&1 || true; dc down -v --rmi local; exit; fi
REF=${1:-f4153a1}
[ -e "$WORK" ] && { echo "$WORK が既にある" >&2; exit 2; }
mkdir -p "$WORK/data" "$WORK/pw"; WORK=$(cd "$WORK" && pwd)
git clone -q https://github.com/digitaldemocracy2030/idobata.git "$WORK/src"; git -C "$WORK/src" checkout -q --detach "$REF"
echo "対象: $(git -C "$WORK/src" log -1 --format='%H %cI')"
BOOT=$(openssl rand -hex 16); PW=Aa1-$(openssl rand -hex 12); echo "$PW" > "$WORK/data/admin-password"
cat > "$WORK/src/.env" <<ENV
NODE_ENV=production
SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=1d
ADMIN_BOOTSTRAP_TOKEN=$BOOT
PYTHON_SERVICE_API_KEY=$(openssl rand -hex 16)
IDEA_CORS_ORIGIN=http://localhost:$FP,http://localhost:$AP
ENV
(cd "$WORK/pw" && cp "$HERE/package.json" . && npm install --silent --no-audit --no-fund && npx playwright install chromium-headless-shell) > "$WORK/npm.log" 2>&1 & NPM=$!
dc build > "$WORK/build.log" 2>&1 || { tail -30 "$WORK/build.log"; exit 1; }
wait $NPM || { tail -30 "$WORK/npm.log"; exit 1; }
dc up -d --no-build > "$WORK/up.log" 2>&1
docker run -d --rm --name $P-llm --network ${P}_default --network-alias fake-llm --user "$(id -u)" -v "$HERE/fake-llm.js:/f.js:ro" -v "$WORK/data:/data" node:24-alpine node /f.js >/dev/null
A=http://localhost:$AP/api
for _ in $(seq 60); do curl -sf "$A/site-config" >/dev/null && break; sleep 1; done
curl -sf -XPOST "$A/auth/initialize" -H 'content-type: application/json' -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$PW\",\"name\":\"管理者\"}" >/dev/null
echo "起動した。利用者 http://localhost:$FP・管理 http://localhost:$AP"
