# 管理者の操作が同時に重なったときの競合を、Quint と再現テストで調べる

対象: 本家の `20b7e15`（2026-12-29 の `main`）。結果の説明は wiki の `races-quint-lean-2026-12-29`。

裏で走る処理の順序を調べた [quint-order](../quint-order/) は、AI の返事を待つ間の割り込みだけを見た。ここでは、AI を待たない普通の API が 2 つ同時に届き、「読む」と「書く」の間で入れ違う場合を見る。どれも、起こせるのは管理者だけ。

- **モデルの全探索**（約 6 分。Java 17 以上と、隣の `quint-order/node` の Quint が要る）: `./check.sh`。16 行すべてが `PASS` なら、記録と同じ結果（`out/check-theme-summary.txt`）。`ng` は、反例が出るのが正しいもの
  - `theme.qnt`: テーマの更新（`PUT /api/themes/:themeId`）を 2 つ同時に送る。`theme_now` が今のコード、`theme_only_sent` は「送られた項目だけを書く」直し方、`theme_cond` は「読んだときの状態のままのときだけ書く」直し方、`theme_fixed` は両方。片方だけでは反例が残る
- **実コードでの再現**: 2 つの `*.repro.test.ts` を backend の `tests/integration/` に写し、`TMPDIR=~/.cache/idobata-races npx vitest run tests/integration/theme-races.repro.test.ts tests/integration/admin-races.repro.test.ts`。5 件とも通れば、不具合が起きている（`out/vitest-summary.txt`）。直した後は落ちる
  - `theme-races.repro.test.ts`: テーマの更新が、同時に届いたアーカイブ・公開・終了を取り消す（3 件）。緊急修正が、同じ段への別の緊急修正を戻す（1 件）
  - `admin-races.repro.test.ts`: 管理者の降格が 3 つ重なると、admin が 0 人になる（1 件）
  - 再現は、片方の要求の書き込みだけを待たせて順序を固定している。待たせずに同時に投げたときに、どのくらいの割合で起きるかは測っていない

緊急修正と管理者の降格には、モデルが無い（再現テストだけ）。
