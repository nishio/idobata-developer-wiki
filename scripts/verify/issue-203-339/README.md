# Issue 203・339 の画面を確かめるスクリプト

利用者画面だけを Vite で起動し、API の応答をブラウザの側で差し替えて確かめる。backend も LLM の API キーも要らない。約 20 秒。

```sh
# <clone> は、root で npm ci を済ませた idobata。playwright は別に入れておく
NODE_PATH=<playwright のある node_modules> scripts/verify/issue-203-339/run.sh <clone> <スクリーンショットの出力先>
```

- 確かめること: AI の発言の Markdown の表示（203）、画面の言語・拡大・入力欄の名前（339）、論点ページのパンくず（336）、終了したテーマのチャット（477）、レポートのダウンロード（217）。PC とスマホの幅で 22 項目
- 2026-12-25 の結果: 203 と 339 の変更を合わせたもので 22 項目すべて OK。変更前の `main`（`250a36e`）では、203 と 339 の 10 項目が NG、ほかの 12 項目は OK
- `*-before-after.png` は、左が変更前の `main`、右が 2 つの変更を合わせたもの

引用のラベルのボタンは、`CHECK=check-citations.cjs` を付けて同じように動かす。テーマと重要論点のページで 6 項目。[PR 602](https://github.com/digitaldemocracy2030/idobata/pull/602) の変更で、すべて OK（2026-12-25）。

確かめていないこと: 本物の LLM の返事、Safari と Firefox、スクリーンリーダーでの読み上げ。
