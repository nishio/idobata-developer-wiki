#!/bin/bash
# 使い方: run.sh <npm ci を済ませた idobata の clone>（キーは 1Password の保管庫 idobata から渡す）
#   LLM_CHECK_FAKE=1 を付けると、LLM を呼ばずに台本だけを確かめる
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$1" && pwd)
dir=$repo/vision/idea-discussion/backend
cp "$here"/llmCheck.ts "$here"/llmCheckFetch.ts "$dir/scripts/modelEval/"
mkdir -p "$repo/llm-check-results"
# キーの置き場所を探す（値は表示しない）
if [ "${LLM_CHECK_FAKE:-}" != 1 ]; then
  ref=
  for r in ${OPENROUTER_EVAL_API_KEY:-} op://idobata/{openrouter-eval,dev}/{OPENROUTER_API_KEY,credential,password} op://idobata/OPENROUTER_API_KEY/{credential,password}; do
    case $r in op://*) ;; *) continue ;; esac
    if v=$(op read "$r" 2>/dev/null) && [[ $v == sk-or-* ]]; then ref=$r; break; fi
  done
  unset v
  if [ -z "$ref" ]; then
    echo "NG キーが見つかりません。1Password から読める項目:"
    op item list --vault idobata || true
    exit 1
  fi
  echo "キーの置き場所: $ref"
fi
name=llm-check-mongo; port=27117
docker run -d --rm --name $name -p 127.0.0.1:$port:27017 mongo:7 >/dev/null
trap 'docker rm -fv $name >/dev/null 2>&1' EXIT
until docker exec $name mongosh --quiet --eval 1 >/dev/null 2>&1; do sleep 0.5; done
export MONGODB_URI=mongodb://127.0.0.1:$port/idobata_model_eval OLD_DEBATE_PROMPT=$here/old-debate-prompt.txt
cd "$dir"
if [ "${LLM_CHECK_FAKE:-}" = 1 ]; then
  OUT=$repo/llm-check-results/fake.json npx tsx scripts/modelEval/llmCheck.ts
else
  export OUT=$repo/llm-check-results/$(date +%Y%m%d-%H%M%S).json
  export OPENROUTER_EVAL_API_KEY=$ref
  op run -- npx tsx scripts/modelEval/llmCheck.ts
fi
