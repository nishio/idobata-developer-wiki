# プロンプトとモデルの公開の切り替えを確かめるスクリプト

[PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611) の、サイト設定の「AI のプロンプトとモデルを参加者に見せる」を、本番用の compose とブラウザで確かめる。LLM は使わない。

```sh
scripts/verify/transparency-toggle/up.sh origin/feat/vision-transparency-toggle   # merge の後は引数なし（origin/main）
W=$PWD/work/verify-transparency
WORK=$W NODE_PATH=$W/pw/node_modules node scripts/verify/transparency-toggle/check.js
scripts/verify/transparency-toggle/up.sh down
```

- 要るもの: Docker（compose）、node、curl、openssl、git。ポートは 127.0.0.1 の 18480（利用者）と 18481（管理）
- NG が 1 つでもあれば終了コードは 1。`78d03f9` では 7 項目すべて OK（2026-12-25）
