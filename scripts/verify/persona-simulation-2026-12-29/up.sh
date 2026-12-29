#!/usr/bin/env bash
# 本番用の compose で、ペルソナが使うインスタンスを起動する。使い方: N=1 up.sh [ref] / N=1 up.sh down（N は 1〜4。場ごとに別のインスタンス）
# LLM の接続先は setup-llm.mjs で登録する。REPO と WORK で clone 元と作業フォルダを変えられる
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
W=${WORK:-$HERE/../../../work/persona-simulation}; mkdir -p "$W/data"; W=$(cd "$W" && pwd)
REPO=${REPO:-https://github.com/digitaldemocracy2030/idobata.git}
N=${N:-1}; FP=186${N}0 AP=186${N}1 P=idobata-persona$N
dc(){ (cd "$W/src$N" && IDOBATA_FRONTEND_PORT=127.0.0.1:$FP IDOBATA_ADMIN_PORT=127.0.0.1:$AP docker compose -p $P -f deploy/vision/compose.yml "$@"); }
if [ "${1:-}" = down ]; then dc down -v --rmi local; exit; fi
[ -d "$W/src$N/.git" ] || git clone -q --no-checkout "$REPO" "$W/src$N"
git -C "$W/src$N" fetch -q origin && git -C "$W/src$N" checkout -q --detach "${1:-origin/main}" && git -C "$W/src$N" log -1 --oneline
BOOT=$(openssl rand -hex 16); PW=Aa1-$(openssl rand -hex 12); (umask 077; echo "$PW" > "$W/data/admin-password$N")
cat > "$W/src$N/.env" <<ENV
NODE_ENV=production
SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=1d
ADMIN_BOOTSTRAP_TOKEN=$BOOT
PYTHON_SERVICE_API_KEY=$(openssl rand -hex 16)
IDEA_CORS_ORIGIN=http://localhost:$FP,http://localhost:$AP
ENV
dc build > "$W/build$N.log" 2>&1 || { tail -30 "$W/build$N.log"; exit 1; }
dc up -d --no-build > "$W/up$N.log" 2>&1 || { cat "$W/up$N.log"; exit 1; }
A=http://localhost:$AP/api
for _ in $(seq 90); do curl -sf "$A/site-config" >/dev/null && break; sleep 1; done
curl -sf -XPOST "$A/auth/initialize" -H 'content-type: application/json' -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$PW\",\"name\":\"管理者\"}" >/dev/null
echo up
