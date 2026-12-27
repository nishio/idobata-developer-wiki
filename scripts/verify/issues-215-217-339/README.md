# 意見一覧の Markdown、レポートの作成日時、読み上げ用の名前を確かめるスクリプト

[PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630)（[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)）・[PR 631](https://github.com/digitaldemocracy2030/idobata/pull/631)（[Issue 215](https://github.com/digitaldemocracy2030/idobata/issues/215)）・[PR 632](https://github.com/digitaldemocracy2030/idobata/pull/632)（[Issue 339](https://github.com/digitaldemocracy2030/idobata/issues/339)）。3 つを合わせた状態で動かす。[report-markdown](../report-markdown/) を写して広げたもので、API の応答をブラウザの側で差し替える。backend も LLM のキーも要らない。約 40 秒。

```sh
# <clone> は、root で npm ci を済ませ、3 つの PR を合わせた idobata。playwright は別に入れておく
SHOTS=<画像の出力先> NODE_PATH=<playwright のある node_modules> scripts/verify/issues-215-217-339/run.sh <clone> <出力先>
```

- 見ること: 意見一覧のコピーと保存（折りたたみ、順番、取り下げ、伏せた論点、0 件）、3 つのレポートの日時、ボタンと開く画面の名前、印刷、もとの report-markdown の確認
- 2026-12-28 の結果: `main` の `98b2cc0` に 3 つを合わせて、69 件すべて OK（Chromium）

確かめていないこと: Safari と Firefox、スマホの実機、本物の読み上げソフト、本物の backend とつないだ画面。
