# 裏で走る処理の順序を Quint で調べる

対象: 本家の `8ae5aa7`（PR 635 の merge。2026-12-28）。再現は `794b993`（PR 636 の merge）でも通る。結果の説明は wiki の `opinion-order-quint-2026-12-28`。

- **モデルの全探索**（約 1 分。Java 17 以上が要る）: `./check.sh`。17 行すべてが `PASS` なら、記録と同じ結果。`ng` は、反例が出るのが正しいもの。反例は `out/` に出る
  - `extraction.qnt`: 同じ会話の抽出が重なる場合と、非公開
  - `linking.qnt`: 意見を直す・非公開・元に戻すと、結び付け。`linking_check` は版を確かめるだけの直し方で、反例が残る。`linking_fixed` が [PR 645](https://github.com/digitaldemocracy2030/idobata/pull/645) の直し方
  - `drafts.qnt`: 論点の下書きの作り直し・公開。途中で止まる場合と、ロックの期限が切れる場合。`drafts_unmark` は印を外すだけの直し方で、公開した論点が消える反例が出る。`drafts_fixed` と `drafts_fixed_expire` が [PR 648](https://github.com/digitaldemocracy2030/idobata/pull/648) の直し方
- **実コードでの再現**: `order.repro.test.ts` を backend の `tests/integration/` に写し、`npx vitest run tests/integration/order.repro.test.ts`。直す前の動きを確かめるテストなので、直した後（1 件目は PR 641 の `69bac46` 以降、2 件目は PR 645 の `dba4be4` 以降）のコードでは落ちる

`quint run`（乱数での実行）は、`linking.qnt` の反例を 3 万回でも見つけられなかった。結論には `quint verify` を使う。
