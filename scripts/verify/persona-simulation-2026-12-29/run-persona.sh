#!/usr/bin/env bash
# 1 人のペルソナを、この repo の知識を持たない別の Claude として動かす。usage: run-persona.sh <結果の置き場> <名前> <指示のファイル> [model] [報告の名前]
# 同じ名前で 2 回目に呼ぶと、前の記憶とブラウザの状態を引き継ぐ。UI_MOBILE=1・UI_LANG・UI_LOCAL_ONLY=1・TOOLS で環境を変える
# CLAUDE.md が見えないよう、結果の置き場は repo の外にする
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); OUT=$1/$2; PROMPT=$(cat "$3"); MODEL=${4:-claude-opus-5-6}; R=${5:-report}; mkdir -p "$OUT"; cd "$OUT"
[ -f ui ] || cat > ui <<SH
#!/bin/sh
cd "$OUT" && NODE_PATH=$PW_MODULES UI_DIR="$OUT" UI_MOBILE=${UI_MOBILE:-0} UI_LANG=${UI_LANG:-ja-JP} UI_LOCAL_ONLY=${UI_LOCAL_ONLY:-0} exec node $HERE/ui.cjs "\$@"
SH
chmod +x ui; RES=(); [ -f session ] && RES=(--resume "$(cat session)")
printf '%s' "$PROMPT" | timeout "${LIMIT:-1500}" claude -p "${RES[@]}" --setting-sources "" --strict-mcp-config --disable-slash-commands --tools "${TOOLS:-Bash,Read,WebSearch}" --allowedTools "Bash(./ui:*)" "Bash(./ui)" "Read(./**)" WebSearch \
  --model "$MODEL" --output-format stream-json --verbose > "$R.jsonl" 2> "$R.err" || echo "exit $?" >> "$R.err"
./ui quit >/dev/null 2>&1 || true
node -e 'const fs=require("fs"),l=fs.readFileSync(process.argv[2]+".jsonl","utf8").trim().split("\n").map(JSON.parse);const r=l.findLast(x=>x.type==="result");if(r)fs.writeFileSync("session",r.session_id);fs.writeFileSync(process.argv[2]+".md",r?.result??"（結果なし）");console.log(new Date().toTimeString().slice(0,8),process.argv[1],process.argv[2],r?.num_turns,"turns",r?.subtype)' "$2" "$R"
