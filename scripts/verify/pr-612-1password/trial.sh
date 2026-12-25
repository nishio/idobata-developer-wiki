#!/bin/bash
# 1Password から値を渡して起動できるかを試す。使い方: ./trial.sh        片付け: ./trial.sh down
cd "$(dirname "$0")" || exit 1
dc() { docker compose -p op-trial -f deploy/vision/compose.yml -f compose.trial.yml "$@"; }
export -f dc
if [ "$1" = down ]; then JWT_SECRET=x SYSTEM_CONFIG_ENCRYPTION_KEY=x dc down -v; exit; fi
op run --env-file=op.env -- bash -c 'dc up -d' || exit 1
for _ in $(seq 60); do curl -sf -o /dev/null localhost:18080/api/themes && break; sleep 1; done
curl -sf -o /dev/null localhost:18080/api/themes && echo "OK 起動した" || echo "NG 起動しない"
# 値は出さず、形だけを確かめる
JWT_SECRET=x SYSTEM_CONFIG_ENCRYPTION_KEY=x dc exec -T idea-backend node -e '
const j = process.env.JWT_SECRET ?? "", k = process.env.SYSTEM_CONFIG_ENCRYPTION_KEY ?? "";
console.log(j.length >= 32 && !j.startsWith("op:") ? "OK JWT_SECRET が届いた" : `NG JWT_SECRET（${j.length} 文字。32 文字以上にする）`);
const n = Buffer.from(k, "base64").length;
console.log(n === 32 ? "OK SYSTEM_CONFIG_ENCRYPTION_KEY が届いた" : `NG SYSTEM_CONFIG_ENCRYPTION_KEY（${n} バイト。32 バイトにする）`);'
