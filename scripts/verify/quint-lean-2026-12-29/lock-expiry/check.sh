#!/usr/bin/env bash
# qlock.qnt を TLC で全探索する。使い方: ./check.sh
# 期待（expect）が ng のものは、反例が出るのが正しい。結果は out/ に残る
set -u
cd "$(dirname "$0")"
export TMPDIR="${TMPDIR:-$HOME/.cache/idobata-quint-lock-expiry}"
export JAVA_TOOL_OPTIONS="-Djava.io.tmpdir=$TMPDIR"
QUINT="${QUINT:-$(cd ../../quint-order && pwd)/node/node_modules/.bin/quint}"
mkdir -p out "$TMPDIR"
check() { # ポート モジュール 性質 期待
  local log="out/$2-$3.txt" got=error
  timeout "${CHECK_TIMEOUT:-150}" "$QUINT" verify qlock.qnt --main="$2" --invariant="$3" \
    --backend=tlc --server-endpoint="localhost:$1" >"$log" 2>&1
  grep -q '^\[ok\]' "$log" && got=ok
  grep -q '^\[violation\]' "$log" && got=ng
  printf '%-4s %-16s %-18s %s (%s)\n' "$([ $got = "$4" ] && echo PASS || echo FAIL)" "$2" "$3" "$got" \
    "$(grep -oE '[0-9,]+ distinct states found' "$log" | tail -1)"
}
check 18900 llm_atomic     noUnseenDrafts    ng &
check 18901 llm_atomic     seenDraftsRemain  ng &
check 18902 llm_atomic     onlySeenPublished ng &
check 18903 llm_atomic     publishedRemain   ok &
check 18904 never_fine     noUnseenDrafts    ok &
check 18905 llm_fine_renew noUnseenDrafts    ok &
wait
