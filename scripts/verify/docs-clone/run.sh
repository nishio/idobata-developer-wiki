#!/usr/bin/env bash
# 本番の手順の文書のコマンドを、そのまま実行する（compose のプロジェクト名だけ分ける）。使い方は README.md
# usage: run.sh <作業場所> [ブランチ]
set -euo pipefail
BR=${2:-v2.0}
T=$(mktemp -d "$1/docsclone.XXXX"); cd "$T"
git clone -q --branch "$BR" https://github.com/digitaldemocracy2030/idobata.git; cd idobata
echo "clone: $(git branch --show-current) $(git rev-parse --short HEAD)"
cp .env.template .env
export COMPOSE_PROJECT_NAME=idobata-docs-v2
B=$(openssl rand -hex 32); P=Aa1-$(openssl rand -hex 12)
sed -i -e "s|^SYSTEM_CONFIG_ENCRYPTION_KEY=.*|SYSTEM_CONFIG_ENCRYPTION_KEY=$(openssl rand -base64 32)|" -e "s|^JWT_SECRET=.*|JWT_SECRET=$(openssl rand -hex 32)|" -e "s|^ADMIN_BOOTSTRAP_TOKEN=.*|ADMIN_BOOTSTRAP_TOKEN=$B|" -e "s|^IDEA_CORS_ORIGIN=.*|IDEA_CORS_ORIGIN=http://localhost:8080,http://localhost:8081|" .env
D="docker compose -f deploy/vision/compose.yml"
trap '$D down -v --rmi local >/dev/null 2>&1; rm -rf "$T"; echo 片付けた' EXIT
$D up -d --build > "$1/docsclone.log" 2>&1 || { tail -30 "$1/docsclone.log"; exit 1; }
for _ in $(seq 60); do curl -sf localhost:8080/api/themes >/dev/null && break; sleep 1; done
echo "themes: $(curl -s localhost:8080/api/themes)"
$D logs idea-backend | grep -c 'Backend server listening on port 3000'
echo "initialize: $(curl -s -o /dev/null -w '%{http_code}' -XPOST localhost:8081/api/auth/initialize -H 'Content-Type: application/json' -H "x-admin-bootstrap-token: $B" -d "{\"email\":\"admin@example.org\",\"password\":\"$P\",\"name\":\"管理者\"}")"
sed -i 's/^ADMIN_BOOTSTRAP_TOKEN=.*/ADMIN_BOOTSTRAP_TOKEN=/' .env; $D up -d >> "$1/docsclone.log" 2>&1
for _ in $(seq 60); do curl -sf localhost:8080/api/themes >/dev/null && break; sleep 1; done
TOKEN=$(curl -s -XPOST localhost:8081/api/auth/login -H 'Content-Type: application/json' -d "{\"email\":\"admin@example.org\",\"password\":\"$P\"}" | sed -E 's/.*"token":"([^"]+)".*/\1/')
echo "2人目: $(curl -s -o /dev/null -w '%{http_code}' -XPOST localhost:8081/api/auth/users -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"email":"editor@example.org","password":"Bb2-another-long-pass","name":"2 人目","role":"admin"}')"
echo "画面: $(curl -s -o /dev/null -w '%{http_code}' localhost:8080/) $(curl -s -o /dev/null -w '%{http_code}' localhost:8081/)"
$D ps --format '{{.Service}} {{.Status}}'
