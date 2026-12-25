# レポートの Markdown のコピーと保存を確かめるスクリプト

[PR 613](https://github.com/digitaldemocracy2030/idobata/pull/613)（[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)）。利用者画面を Vite で起動し、API の応答をブラウザの側で差し替えて、本物の Chromium のクリップボードとダウンロードで確かめる。backend も LLM の API キーも要らない。約 30 秒。

```sh
# <clone> は、root で npm ci を済ませた idobata。playwright は別に入れておく
NODE_PATH=<playwright のある node_modules> scripts/verify/report-markdown/run.sh <clone> <出力先>
```

- 見ること: 貼り付けた中身、保存したファイル、HTTP のホスト名（`navigator.clipboard` が無い）でのコピー、取り下げた論点、未生成、幅ごとの表示、印刷
- 2026-12-25 の結果: PR 613 の最初の commit で、すべて OK

確かめていないこと: Safari と Firefox、スマホの実機。
