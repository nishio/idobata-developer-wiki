# イラスト要約の上側が切れないこと・フッターの文字の確認（2026-12-25）

利用者画面の部品（イラスト要約のカードとフッター）だけを vite で開き、1300px と 390px の幅で見る。backend は要らない。

本家の `vision/frontend/` で（`npm ci` の後）:

1. `harness.html` を `verify-harness.html`、`harness.tsx` を `verify-harness.tsx` として置く。イラスト要約の HTML（例: [v2-llm-walkthrough](../v2-llm-walkthrough/) の結果の `visual-1.html`）を `public/verify-visual.html` に置く
2. `npx vite --port 5199 --strictPort`
3. `PW=<playwright の場所> OUT=<画像の置き場> node check.cjs`
4. 置いた 3 つのファイルを消す

結果: 変更前（`6a122ea`）は、閉じた枠で上側が 260px・200px 切れ、390px の幅で「（未！）」が出た。変更後はどちらも無い。
