# v2.0 の前の PR を合わせた確認

[PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611)・[613](https://github.com/digitaldemocracy2030/idobata/pull/613)・[614](https://github.com/digitaldemocracy2030/idobata/pull/614)・[615](https://github.com/digitaldemocracy2030/idobata/pull/615) と、論点のページで前の会話が読み込まれない不具合の修正を、`main` の `0c97d2c` に合わせ、本番用の compose とブラウザで確かめる。LLM は使わない。確認は約 25 秒（起動は別）。

```sh
export WORK=$PWD/work/verify-v2
scripts/verify/transparency-toggle/up.sh <合わせた commit> <clone>
NODE_PATH=$WORK/pw/node_modules node scripts/verify/v2-combined-prs/check.cjs
NODE_PATH=$WORK/pw/node_modules node scripts/verify/transparency-toggle/check.js   # PR 611
scripts/verify/transparency-toggle/up.sh down
```

2026-12-25 の結果: すべて OK。確かめていないこと: 実際の SNS での表示、LLM を使う処理、Safari と Firefox。
