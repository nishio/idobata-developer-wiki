# 意見を 1 件ずつ非公開にする機能を通しで確かめるスクリプト

[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)（[Issue 512](https://github.com/digitaldemocracy2030/idobata/issues/512) の第 1 段階）を、本番用の compose・偽の LLM・Chromium で確かめる。

```sh
D=scripts/verify/issue-512-hide-opinion
$D/up.sh origin/feature/vision-hide-opinion   # merge の後は引数なし（origin/main）
NODE_PATH=<playwright の入った node_modules> node $D/check.cjs
NODE_PATH=<同上> node $D/extra.cjs            # check.cjs の後に 1 回だけ
$D/up.sh down
```

- 要るもの: Docker（compose）、node、curl、openssl、git、playwright と Chromium。ポートは 127.0.0.1 の 18512（利用者）と 18513（管理）
- 作業フォルダは `work/verify-hide-opinion/`。画面は `shots/` に残る。`WORK` と `REPO`（clone 元）で変えられる
- `check.cjs` は NG が 1 つでもあれば終了コードが 1。`a8554ad` ではすべて OK、45 秒（2026-12-28）
- `extra.cjs` は結果を表示するだけ。取り込んだテーマを公開しても非公開のままなことと、「抽出済み」の一覧から外すと同じ文がまた公開の意見になる対照を見る

本物の LLM が「抽出済み」の意見を重ねて抽出しないかは、これでは分からない。
