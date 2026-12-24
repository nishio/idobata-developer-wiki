# PR 582・583・589・591・592 の画面を確かめるスクリプト

いどばたビジョンを本番用の compose（python-service と ChromaDB を含む）で手元に立て、偽の LLM をつないで、自動テストだけで merge した変更をブラウザで確かめる。LLM の API キーは要らない。

```sh
scripts/verify/pr-582-591-screens/up.sh            # 確かめた commit（f4153a1）で起動。up.sh origin/main で今の main
W=$PWD/work/verify-582-591
WORK=$W NODE_PATH=$W/pw/node_modules node scripts/verify/pr-582-591-screens/check.js   # 約 30 秒
scripts/verify/pr-582-591-screens/up.sh down       # コンテナ・volume・image を片付ける
```

- 要るもの: Docker（compose）、node、curl、openssl、git。ポートは 127.0.0.1 の 18380（利用者）と 18381（管理）
- 作業場所は `work/verify-582-591`（gitignored）。スクリーンショットは `data/`、管理者は `admin@example.org`、パスワードは `data/admin-password`
- NG が 1 つでもあれば終了コードは 1。`f4153a1` では 21 項目すべて OK（2026-12-25）
- 起動の直後は python-service の準備に少しかかる
- `history-after.png` は、[変更履歴の表示を直した PR](https://github.com/digitaldemocracy2030/idobata/pull/597) の後の画面

確かめていないこと: 本物の LLM と本物の埋め込み。類似度は、偽の埋め込みで「同じ文が 100%、遠い文ほど小さい」ことだけを見た。
