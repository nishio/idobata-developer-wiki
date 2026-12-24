# 本家の fork の調査（2026-12-20）

`wiki/sources/idobata-forks-observation-2026-12-20.md` の比較に使ったもの。

- `forks.tsv`: 当時の直接の fork 52 件（名前、fork した日時、最後の push、既定のブランチ）。GitHub で公開されている情報
- `forkscan.sh`: fork 後に push のあった fork の全ブランチを、本家の main と比べる → `fork_branches.tsv`・`fork_commits.txt`
- `tree.sh`: 既定のブランチについて、分かれた commit と進み・遅れの数を出す → `tree.tsv`

`gh`（ログイン済み）と `jq` が要る。本家の main も fork も動くので、今動かすと当時と違う数になる。出力は人の名前を含むので commit しない（`.gitignore`）。移すときに、置き場所の行だけ直した。
