#!/bin/bash
S=$(cd "$(dirname "$0")" && pwd)
out=$S/tree.tsv; : > $out
awk -F'\t' '$3 > $2 {print $1"\t"$4}' $S/forks.tsv | while IFS=$'\t' read f b; do
  r=$(gh api "repos/$f/compare/digitaldemocracy2030:main...$b" --jq '[.merge_base_commit.sha[0:7], .merge_base_commit.commit.committer.date[0:10], .ahead_by, .behind_by, (.commits|first|.commit.author.date[0:10]) // "-", (.commits|last|.commit.author.date[0:10]) // "-"]|@tsv' 2>/dev/null)
  printf "%s\t%s\t%s\n" "$f" "$b" "${r:-ERR}" >> $out
done
gh api repos/101ta28/idobata/forks --jq '.[]|[.full_name,.created_at,.pushed_at]|@tsv' > $S/grandchildren.tsv
echo done
