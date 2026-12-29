#!/usr/bin/env bash
# 「その他の意見」のプロンプトに、賛否の混ざった架空の意見 6 件を 3 回渡し、賛成と反対が別の要約になるかを見る（PR 651）
# usage: ./try-other-opinions-prompt.sh <本家の clone の otherOpinionsGenerator.ts> <空のフォルダ>
# 答えるのは claude -p。本家の既定のモデル（Gemini）ではない
set -euo pipefail
prompt=$(node -e '
const s = require("fs").readFileSync(process.argv[1], "utf8");
const head = "const SYSTEM_PROMPT = ", tail = "...]}]}`;";
const a = s.indexOf(head) + head.length, e = s.indexOf(tail, a) + tail.length - 1;
process.stdout.write(eval(s.slice(a, e)));' "$(realpath "$1")")
input='{"opinions":[{"id":"a1","kind":"解決策","text":"夏祭りはやめずに続ける。"},{"id":"a2","kind":"解決策","text":"夏祭りは今年でやめる。"},{"id":"a3","kind":"解決策","text":"子どもが楽しみにしているので、祭りを残す。"},{"id":"a4","kind":"課題","text":"準備の担い手が高齢化して、続けるのがつらい。"},{"id":"a5","kind":"解決策","text":"民泊の一律の禁止には反対。条件付きで認める。"},{"id":"a6","kind":"解決策","text":"民泊を禁止する改正案に賛成。"}]}'
cd "$2"
for i in 1 2 3; do
  claude -p "$input" --system-prompt "$prompt" --setting-sources "" --strict-mcp-config --disable-slash-commands \
    --tools "" --model claude-sonnet-5-6 </dev/null >"out$i" 2>&1 &
done
wait
cat out1 out2 out3
