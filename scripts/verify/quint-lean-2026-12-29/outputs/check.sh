#!/usr/bin/env bash
# モデルを TLC で全探索する。expect が ng のものは、反例が出るのが正しい。
# 使い方: ./check.sh [絞り込みの語]  （Java 17 以上が要る）
set -u
cd "$(dirname "$0")"
export TMPDIR="${TMPDIR:-$HOME/.cache/idobata-quint-outputs}"
mkdir -p "$TMPDIR" out
export JAVA_TOOL_OPTIONS="-Djava.io.tmpdir=$TMPDIR"
QUINT="${QUINT:-$(cd ../../quint-order && pwd)/node/node_modules/.bin/quint}"
FILTER="${1:-}"
check() { # ポート ファイル モジュール 性質 期待
  [ -n "$FILTER" ] && ! echo "$2 $3 $4" | grep -q "$FILTER" && return
  local log="out/$3-$4.txt" got=error
  timeout 900 "$QUINT" verify "$2.qnt" --main="$3" --invariant="$4" \
    --backend=tlc --server-endpoint="localhost:$1" >"$log" 2>&1
  grep -q '^\[ok\]' "$log" && got=ok
  grep -q '^\[violation\]' "$log" && got=ng
  printf '%-4s %-22s %-28s %s (%s)\n' "$([ $got = "$5" ] && echo PASS || echo FAIL)" "$3" "$4" "$got" \
    "$(grep -oE '[0-9,]+ distinct states found' "$log" | tail -1)"
}
# --- outputs.qnt: 生成物の版と材料 ---
check 18920 outputs outputs_now_debate    neverTwoOutputs             ng &
check 18921 outputs outputs_now_debate    latestIsFromNewestMaterials ng &
check 18922 outputs outputs_now_debate    regeneratedSummaryIsVisible ng &
check 18923 outputs outputs_now_debate    versionsAreUnique           ok &
wait
check 18920 outputs outputs_now_debate    frozenAfterWithdraw         ng &
check 18921 outputs outputs_now_debate    noHiddenMaterialShown       ok &
check 18922 outputs outputs_now_report    latestIsFromNewestMaterials ng &
check 18923 outputs outputs_now_report    versionsAreUnique           ng &
wait
check 18920 outputs outputs_serial_debate latestIsFromNewestMaterials ok &
check 18921 outputs outputs_serial_debate regeneratedSummaryIsVisible ok &
check 18922 outputs outputs_serial_report latestIsFromNewestMaterials ok &
check 18923 outputs outputs_serial_report versionsAreUnique           ok &
wait
check 18920 outputs outputs_serial_report frozenAfterWithdraw         ng &
check 18921 outputs outputs_recheck_only  latestIsFromNewestMaterials ng &
check 18922 outputs outputs_fixed_report  frozenAfterWithdraw         ng &
check 18923 outputs outputs_fixed_atomic  frozenAfterWithdraw         ok &
wait
check 18920 outputs outputs_fixed_report  latestIsFromNewestMaterials ok &
check 18921 outputs outputs_fixed_report  regeneratedSummaryIsVisible ok &
check 18922 outputs outputs_fixed_report  versionsAreUnique           ok &
check 18923 outputs outputs_fixed_debate  latestIsFromNewestMaterials ok &
wait
check 18920 outputs outputs_serial_debate neverTwoOutputs             ng &
check 18921 outputs outputs_fixed_report  neverTwoOutputs             ng &
wait
