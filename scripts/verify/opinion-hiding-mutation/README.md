# 意見の非公開（PR 635）に mutation test を当てる

対象: 本家の `8ae5aa7`（PR 635 の merge。2026-12-28）と、`f3762f1`（2026-12-25）から変わった行。
足したテスト（PBT の `opinionHiding.property.test.ts` を含む）は、[PR 639](https://github.com/digitaldemocracy2030/idobata/pull/639) で `main` に入った。PBT の手順は、それ以降の `main` で動かす。`results.tsv` の右の列は、並びを固定する前の PBT で測った。

DB のテストは一時フォルダに書くので、容量の足りる `TMPDIR` を必ず付ける。足りないと mongod が落ち、テストの失敗を「変異に気づいた」と誤って数える。

    export TMPDIR=~/.cache/idobata-mutation-tmp; mkdir -p "$TMPDIR"
    cd vision/idea-discussion/backend

- **変わった行だけの Stryker**（約 30 分）: `vitest.stryker.config.ts` を backend に写し、`python3 make-stryker-config.py f3762f1 > stryker.changed.json`、`npx stryker run stryker.changed.json`
- **非公開の条件を 1 か所ずつ外す**（53 個）: `python3 hand-mutants.py . out.json`。PBT に当てるときは `PBT_RUNS=10` と `--tests tests/integration/opinionHiding.property.test.ts`
- **Stryker の生き残りの確かめ直し**（11 個）: `--extra` を付ける
- **PBT を長く回す**: `PBT_RUNS=50 PBT_STATS=1 npx vitest run tests/integration/opinionHiding.property.test.ts`。落ちたら、出た seed を `PBT_SEED` に入れて再現する

`results.tsv` は 53 個の結果。`error` が出たら、気づいたことに数えず、`--only` でやり直す（ポートの衝突など）。
