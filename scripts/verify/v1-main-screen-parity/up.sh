#!/usr/bin/env bash
# v1.0.0 と main を、同じデータで並べて起動する。使い方は README.md。
# usage: up.sh [MAIN_REF] / up.sh down
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
WORK=${WORK:-$HERE/../../../work/v1-main-screen-parity}
dc(){ (cd "$WORK/$1" && IDOBATA_FRONTEND_PORT=127.0.0.1:${2}80 IDOBATA_ADMIN_PORT=127.0.0.1:${2}81 docker compose -p "parity-$1" -f deploy/vision/compose.yml --profile embedding "${@:3}"); }
if [ "${1:-}" = down ]; then docker rm -f parity-fake-llm || true; dc v1 181 down -v --rmi local; dc main 182 down -v --rmi local; exit; fi
MAIN=${1:-dac81608b8bec8b3374961a5aff75cdaf794054d}
[ -e "$WORK" ] && { echo "$WORK が既にある" >&2; exit 2; }
mkdir -p "$WORK/data"; WORK=$(cd "$WORK" && pwd)
export ADMIN_PASSWORD=Aa1-$(openssl rand -hex 12); BOOT=$(openssl rand -hex 16)
cat > "$WORK/env" <<ENV
NODE_ENV=production
LLM_BASE_URL=http://fake-llm:8000
LLM_API_KEY=dummy
OPENROUTER_API_KEY=dummy
LLM_MODEL=fake
LLM_PRO_MODEL=fake
LLM_VISUAL_MODEL=fake
OPENAI_API_KEY=dummy
OPENAI_BASE_URL=http://fake-llm:8000
SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -hex 32)
JWT_EXPIRES_IN=1d
PASSWORD_PEPPER=$(openssl rand -hex 16)
ADMIN_BOOTSTRAP_TOKEN=$BOOT
PYTHON_SERVICE_API_KEY=$(openssl rand -hex 16)
IDEA_CORS_ORIGIN=http://localhost:18180,http://localhost:18181,http://localhost:18280,http://localhost:18281
ENV
for x in "v1 v1.0.0" "main $MAIN"; do set -- $x
 git init -q "$WORK/$1"; git -C "$WORK/$1" fetch -q --depth 1 https://github.com/digitaldemocracy2030/idobata.git "$2"; git -C "$WORK/$1" checkout -q --detach FETCH_HEAD; cp "$WORK/env" "$WORK/$1/.env"
done
dc v1 181 build > "$WORK/build-v1.log" 2>&1 & B1=$!
dc main 182 build > "$WORK/build-main.log" 2>&1 & B2=$!
wait $B1; wait $B2
dc v1 181 up -d
docker run -d --name parity-fake-llm --network parity-v1_default --network-alias fake-llm --user "$(id -u)" -v "$HERE/fake-llm.js:/f.js:ro" -v "$WORK/data:/data" node:24-alpine node /f.js
for _ in $(seq 60); do curl -sf http://localhost:18181/api/site-config >/dev/null && break; sleep 1; done
curl -sf -XPOST http://localhost:18181/api/auth/initialize -H 'content-type: application/json' -H "x-admin-bootstrap-token: $BOOT" -d "{\"email\":\"admin@example.org\",\"password\":\"$ADMIN_PASSWORD\",\"name\":\"管理者\"}" >/dev/null
dc v1 181 exec -T mongo mongosh -quiet idea_discussion_db < "$HERE/seed.js" >/dev/null
dc main 182 up -d mongo; sleep 5
dc v1 181 exec -T mongo mongodump --quiet --archive -d idea_discussion_db | dc main 182 exec -T mongo mongorestore --quiet --archive
docker network connect --alias fake-llm parity-main_default parity-fake-llm
dc main 182 up -d
for _ in $(seq 60); do curl -sf http://localhost:18281/api/site-config >/dev/null && break; sleep 1; done
echo "$ADMIN_PASSWORD" > "$WORK/data/admin-password"
echo "起動した。v1.0.0: 利用者 18180・管理 18181 / main: 利用者 18280・管理 18281"
