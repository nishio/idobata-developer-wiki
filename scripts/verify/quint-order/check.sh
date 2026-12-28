#!/usr/bin/env bash
# 3 つのモデルを TLC で全探索する。expect が ng のものは、反例が出るのが正しい。
# 使い方: ./check.sh （初回だけ npm と Apalache のダウンロードが走る。Java 17 以上が要る）
set -u
cd "$(dirname "$0")"
QUINT_VERSION=0.35.1
[ -x node/node_modules/.bin/quint ] || npm install --silent --prefix node "@informalsystems/quint@$QUINT_VERSION"
mkdir -p out
# 1 本ずつ別のポートを使う。同じポートだと、同時に走らせたときに落ちる
check() { # ポート ファイル モジュール 性質 期待
  local log="out/$3-$4.txt" got=error
  timeout 300 node/node_modules/.bin/quint verify "$2.qnt" --main="$3" --invariant="$4" \
    --backend=tlc --server-endpoint="localhost:$1" >"$log" 2>&1
  grep -q '^\[ok\]' "$log" && got=ok
  grep -q '^\[violation\]' "$log" && got=ng
  printf '%-4s %-19s %-18s %s (%s)\n' "$([ $got = "$5" ] && echo PASS || echo FAIL)" "$3" "$4" "$got" \
    "$(grep -oE '[0-9,]+ distinct states found' "$log" | tail -1)"
}
check 18831 extraction extraction_now    hiddenHasNoTwin    ng &
check 18832 extraction extraction_serial hiddenHasNoTwin    ok &
check 18833 linking    linking_now       linkIsFresh        ng &
check 18843 linking    linking_check     linkIsFresh        ng &
check 18834 linking    linking_fixed     linkIsFresh        ok &
wait
check 18835 drafts     drafts_normal     savedPublishable   ok &
check 18836 drafts     drafts_normal     savedRemain        ok &
check 18837 drafts     drafts_crash      savedPublishable   ng &
check 18838 drafts     drafts_crash      savedRemain        ok &
wait
check 18839 drafts     drafts_fixed      savedPublishable   ok &
check 18840 drafts     drafts_fixed      savedRemain        ok &
check 18841 drafts     drafts_expire     savedRemain        ng &
check 18842 drafts     drafts_expire     publishedNotMarked ok &
wait
check 18844 drafts     drafts_expire       publishedRemain    ok &
check 18845 drafts     drafts_unmark       publishedRemain    ng &
check 18846 drafts     drafts_fixed_expire publishedRemain    ok &
check 18847 drafts     drafts_fixed_expire publishedNotMarked ok &
wait
