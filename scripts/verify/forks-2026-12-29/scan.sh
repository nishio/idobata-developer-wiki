#!/bin/bash
# 使い方: scan.sh <作業フォルダ>（大きいので repo の外を指す）。fork のコードは取ってくるだけで、実行しない
set -eu
D=$1; mkdir -p "$D"; UP=digitaldemocracy2030/idobata
forks() { gh api --paginate "repos/$1/forks?per_page=100" --jq '.[]|[.full_name,.forks_count]|@tsv'; }
forks $UP > "$D/forks.tsv"
# 孫の fork
awk -F'\t' '$2 > 0 {print $1}' "$D/forks.tsv" | while read -r f; do forks "$f"; done > "$D/grand.tsv"
[ -d "$D/net.git" ] || git clone -q --bare "https://github.com/$UP" "$D/net.git"
cd "$D/net.git"
cut -f1 "$D/forks.tsv" "$D/grand.tsv" | while read -r f; do o=${f%%/*}
  git remote add "$o" "https://github.com/$f" 2>/dev/null || true
  git config "remote.$o.fetch" "+refs/heads/*:refs/remotes/$o/*"
done
# 本家の PR の先頭も取る（本家に出した PR のブランチを、独自の変更と数えないため）
git fetch -q origin '+refs/heads/*:refs/heads/*' '+refs/pull/*/head:refs/upr/*'
git fetch --all -q -j8 --no-tags
git for-each-ref refs/remotes --format='%(refname)' | while read -r r; do
  n=$(git rev-list --count "$r" --not --glob=refs/heads --glob=refs/upr)
  if [ "$n" -gt 0 ]; then b=$(git merge-base main "$r")
    printf '%s\t%s\t%s\t%s\n' "$n" "$(git log -1 --format=%cs "$r")" "$(git log -1 --format='%h %cs' "$b")" "${r#refs/remotes/}"; fi
done > "$D/ahead.tsv"
wc -l "$D/ahead.tsv"
