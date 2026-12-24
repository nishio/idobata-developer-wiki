#!/bin/bash
S=$(cd "$(dirname "$0")" && pwd)
out=$S/fork_branches.tsv; : > $out; : > $S/fork_commits.txt
awk -F'\t' '$3 > $2 {print $1}' $S/forks.tsv | while read f; do
  gh api --paginate "repos/$f/branches?per_page=100" --jq '.[].name' 2>/dev/null | while read b; do
    eb=$(printf %s "$b" | jq -sRr @uri)
    r=$(gh api "repos/$f/compare/digitaldemocracy2030:main...$eb" --jq '[.ahead_by,.behind_by,(.commits|length)]|@tsv' 2>/dev/null)
    [ -z "$r" ] && r="ERR"
    printf "%s\t%s\t%s\n" "$f" "$b" "$r" >> $out
    a=$(echo "$r" | cut -f1)
    if [ "$a" != "ERR" ] && [ "$a" -gt 0 ] 2>/dev/null; then
      echo "### $f [$b] ahead=$a" >> $S/fork_commits.txt
      gh api "repos/$f/compare/digitaldemocracy2030:main...$eb" --jq '.commits[] | "  \(.sha[0:7]) \(.commit.author.date[0:10]) \(.commit.author.name): \(.commit.message|split("\n")[0])"' >> $S/fork_commits.txt 2>/dev/null
    fi
  done
done
echo done
