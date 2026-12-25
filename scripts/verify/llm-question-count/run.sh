#!/bin/bash
# 使い方: run.sh <npm ci を済ませた idobata の clone>（キーは 1Password の保管庫 idobata から渡す）
#   LLM_CHECK_FAKE=1 を付けると、LLM を呼ばずに台本だけを確かめる
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$1" && pwd)
dir=$repo/vision/idea-discussion/backend
cp "$here/questionCount.ts" "$here/questionCountFetch.ts" "$dir/scripts/modelEval/"
mkdir -p "$repo/llm-check-results"

# キーの置き場所を探す（値は表示しない）
if [ "${LLM_CHECK_FAKE:-}" != 1 ]; then
  ref=
  for r in op://idobata/{openrouter-eval,dev}/{OPENROUTER_API_KEY,credential,password}; do
    if v=$(op read "$r" 2>/dev/null) && [[ $v == sk-or-* ]]; then
      ref=$r
      break
    fi
  done
  v=
  if [ -z "$ref" ]; then
    echo "NG キーが見つかりません。1Password から読める項目:"
    op item list --vault idobata || true
    exit 1
  fi
  echo "キーの置き場所: $ref"
fi

# 使い捨ての MongoDB。止めると、コンテナもデータも残らない（--rm）
port=27118
mongo=$(docker run -d --rm -p 127.0.0.1:$port:27017 mongo:7)
trap 'docker stop "$mongo" >/dev/null' EXIT
until docker exec "$mongo" mongosh --quiet --eval 1 >/dev/null 2>&1; do sleep 0.5; done

export MONGODB_URI=mongodb://127.0.0.1:$port/idobata_model_eval
export OLD_PROMPTS=$here/old-prompts.json
cd "$dir"
if [ "${LLM_CHECK_FAKE:-}" = 1 ]; then
  OUT=$repo/llm-check-results/question-count-fake.json npx tsx scripts/modelEval/questionCount.ts
else
  export OUT=$repo/llm-check-results/question-count-$(date +%Y%m%d-%H%M%S).json
  export OPENROUTER_EVAL_API_KEY=$ref
  op run -- npx tsx scripts/modelEval/questionCount.ts
fi
