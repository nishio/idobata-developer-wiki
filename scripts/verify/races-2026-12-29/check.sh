#!/usr/bin/env bash
# モデルを TLC で全探索する。期待が ng のものは、反例が出るのが正しい。
# 使い方: ./check.sh [モデルのファイル名（拡張子なし）...]   省くと全部
# Quint は隣の quint-order/node のもの（0.35.1）を使う。Java 17 以上が要る。
set -u
cd "$(dirname "$0")"
QUINT="${QUINT:-$(cd ../quint-order && pwd)/node/node_modules/.bin/quint}"
# Quint と TLC の一時ファイルを /tmp に作らせない
export TMPDIR="${TMPDIR:-$HOME/.cache/idobata-races-quint}"
mkdir -p "$TMPDIR" out
export JAVA_TOOL_OPTIONS="-Djava.io.tmpdir=$TMPDIR"
want=" $* "
check() { # ポート ファイル モジュール 性質 期待
  [ "$want" = "  " ] || [[ "$want" == *" $2 "* ]] || return 0
  local log="out/$3-$4.txt" got=error
  (timeout 600 "$QUINT" verify "$2.qnt" --main="$3" --invariant="$4" \
    --backend=tlc --server-endpoint="localhost:$1") >"$log" 2>&1
  grep -q '^\[ok\]' "$log" && got=ok
  grep -q '^\[violation\]' "$log" && got=ng
  printf '%-4s %-22s %-22s %s (%s)\n' "$([ $got = "$5" ] && echo PASS || echo FAIL)" "$3" "$4" "$got" \
    "$(grep -oE '[0-9,]+ distinct states found' "$log" | tail -1)"
}
# 1 本ずつ別のポートを使う。同時に走らせるのは 4 本まで
check 18960 theme theme_now       transitionsAllowed  ng &
check 18961 theme theme_now       statusOnlyWhenAsked ng &
check 18962 theme theme_now       titleOnlyWhenAsked  ng &
check 18963 theme theme_now       lockHolds           ng &
wait
check 18960 theme theme_only_sent transitionsAllowed  ng &
check 18961 theme theme_only_sent statusOnlyWhenAsked ok &
check 18962 theme theme_only_sent titleOnlyWhenAsked  ok &
check 18963 theme theme_only_sent lockHolds           ng &
wait
check 18960 theme theme_cond      transitionsAllowed  ok &
check 18961 theme theme_cond      statusOnlyWhenAsked ok &
check 18962 theme theme_cond      titleOnlyWhenAsked  ng &
check 18963 theme theme_cond      lockHolds           ok &
wait
check 18960 theme theme_fixed     transitionsAllowed  ok &
check 18961 theme theme_fixed     statusOnlyWhenAsked ok &
check 18962 theme theme_fixed     titleOnlyWhenAsked  ok &
check 18963 theme theme_fixed     lockHolds           ok &
wait
