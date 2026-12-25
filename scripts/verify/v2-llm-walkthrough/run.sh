#!/usr/bin/env bash
# 本番用の構成で、会話からレポートまでを本物の LLM で通す。使い方は README.md。
# usage: run.sh [REF] [clone 元]   FAKE=1 を付けると、LLM を呼ばずに台本だけを確かめる
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); TT=$HERE/../transparency-toggle
export WORK=${WORK:-$HERE/../../../work/verify-v2-llm}
[ -e "$WORK" ] && { echo "$WORK が既にある。前の結果を退避するか消してから、もう一度実行する" >&2; exit 2; }
KEYREF=
if [ "${FAKE:-}" != 1 ]; then
  # 時間のかかるビルドの前に、キーが読めるかを確かめる（値は表示しない）
  for r in op://idobata/{openrouter-eval,dev}/{OPENROUTER_API_KEY,credential,password}; do
    if v=$(op read "$r" 2>/dev/null) && [[ $v == sk-or-* ]]; then KEYREF=$r; break; fi
  done
  v=
  [ -n "$KEYREF" ] || { echo "NG 1Password の保管庫 idobata から、OpenRouter のキーを読めません" >&2; exit 1; }
  echo "キーの置き場所: $KEYREF"
fi
cleanup(){ docker rm -f v2-fake-llm >/dev/null 2>&1 || true; bash "$TT/up.sh" down >/dev/null 2>&1 || true; echo "コンテナとデータを片付けた。結果: $WORK/data"; }
trap cleanup EXIT
bash "$TT/up.sh" "${1:-origin/main}" "${2:-https://github.com/digitaldemocracy2030/idobata.git}" 2> >(grep -v '^hint\|^Note\|^$' >&2)
WORK=$(cd "$WORK" && pwd); export WORK NODE_PATH=$WORK/pw/node_modules
if [ "${FAKE:-}" = 1 ]; then
  docker run -d --rm --name v2-fake-llm --network idobata-verify-transparency_default --network-alias fake-llm --user "$(id -u)" \
    -v "$HERE/fake-llm.js:/f.js:ro" -v "$WORK/data:/data" node:24-alpine node /f.js >/dev/null
  FAKE=1 node --no-warnings "$HERE/walk.mjs"
else
  export OPENROUTER_EVAL_API_KEY=$KEYREF
  op run -- node --no-warnings "$HERE/walk.mjs"
fi
