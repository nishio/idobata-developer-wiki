# v1.0.0 と main の画面の機能を突き合わせるスクリプト

いどばたビジョンの v1.0.0 と `main` を、同じデータと偽の LLM で並べて起動し、v1.0.0 の画面からたどれる機能が `main` にもあるかを見る。結果は wiki の `wiki/analyses/v1-main-screen-parity-2026-12-24.md`。

```sh
scripts/verify/v1-main-screen-parity/up.sh          # 確かめた commit（dac8160）で起動
scripts/verify/v1-main-screen-parity/up.sh main     # 今の main で起動
scripts/verify/v1-main-screen-parity/up.sh down     # コンテナ・volume・image を片付ける
```

- 要るもの: Docker（compose）、curl、openssl、git。LLM の API キーは要らない
- ポート（127.0.0.1 だけ）: v1.0.0 は利用者 18180・管理 18181、main は利用者 18280・管理 18281
- 作業場所は `work/v1-main-screen-parity`（gitignored）。管理者は `admin@example.org`、パスワードは `data/admin-password`
- `main` には v1.0.0 の DB の写しを渡すので、移行の処理も通る。python-service は起動に 1〜2 分かかる
- `up.sh` は、確かめた後に、2 つの版を同時に build するように直した。直した後は通しで動かしていない

| ファイル | 中身 |
|---|---|
| `seed.js` | v1.0.0 の DB に入れるデータ |
| `fake-llm.js` | OpenAI 互換の偽の LLM と埋め込み |
| `results.tsv` | 確かめた 148 項目の一覧 |
| `checks/` | 画面と API を操作したスクリプト。名前の頭は担当した範囲、`verify-` は反証に使ったもの |

`checks/` は、`work/v1-main-screen-parity/pw` に playwright を入れ、`NODE_PATH` でそこを指して動かす。管理画面のトークンは `data/token-181`・`data/token-182` から読む。当時の記録で、まとめて動かし直してはいない。
