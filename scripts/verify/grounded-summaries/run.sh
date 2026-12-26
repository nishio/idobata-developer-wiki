#!/bin/bash
# 使い方: run.sh [<前の clone> <後の clone>]（どちらも npm ci を済ませたもの。キーは 1Password の保管庫 idobata から渡す）
#   LLM_CHECK_FAKE=1 を付けると、LLM を呼ばずに台本だけを確かめる
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
before=$(cd "${1:-$root/work/release-check/wt-before}" && pwd)
after=$(cd "${2:-$root/work/release-check/wt-grounded}" && pwd)
out=$root/work/grounded-summaries/$(date +%Y%m%d-%H%M%S)${LLM_CHECK_FAKE:+-fake}
sub=vision/idea-discussion/backend

ref=
if [ "${LLM_CHECK_FAKE:-}" != 1 ]; then
  # キーの置き場所を探す（値は表示しない）
  for r in op://idobata/{openrouter-eval,dev}/{OPENROUTER_API_KEY,credential,password}; do
    if v=$(op read "$r" 2>/dev/null) && [[ $v == sk-or-* ]]; then
      ref=$r
      break
    fi
  done
  v=
  if [ -z "$ref" ]; then
    echo "NG 1Password からキーを読めません（op にログインしていないか、保管庫 idobata にキーが無い。op whoami で確かめる）"
    exit 1
  fi
fi

# 使い捨ての MongoDB。止めると、コンテナもデータも残らない（--rm）
mongo=$(docker run -d --rm -p 127.0.0.1::27017 mongo:7)
trap 'docker stop "$mongo" >/dev/null' EXIT
port=$(docker port "$mongo" 27017 | head -1 | sed 's/.*://')
until docker exec "$mongo" mongosh --quiet --eval 1 >/dev/null 2>&1; do sleep 0.5; done
mkdir -p "$out"

side() { # 名前 clone（台本は clone の中に残る。commit に入れないこと）
  cp "$here/groundedFetch.ts" "$here/groundedSummaries.ts" "$2/$sub/scripts/modelEval/"
  cd "$2/$sub"
  export SIDE=$1 OUT=$out/$1.json MONGODB_URI=mongodb://127.0.0.1:$port/idobata_model_eval_$1
  COMMIT=$(git rev-parse --short HEAD)
  git diff --quiet HEAD || COMMIT="$COMMIT（未コミットの変更あり）"
  export COMMIT
  if [ -n "$ref" ]; then
    OPENROUTER_EVAL_API_KEY=$ref op run -- npx tsx scripts/modelEval/groundedSummaries.ts
  else
    npx tsx scripts/modelEval/groundedSummaries.ts
  fi
}
side before "$before" & a=$!
side after "$after" & b=$!
fail=0
wait "$a" || fail=1
wait "$b" || fail=1
if [ "$fail" = 1 ]; then
  echo "NG 片方が失敗しました"
  exit 1
fi
node "$here/summarize.mjs" "$out/before.json" "$out/after.json" "$out/result.md"
echo
echo "結果: $out/result.md"
