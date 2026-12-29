# fork から取り入れた直し（本家の PR 654〜661）の確かめ

対象は、本家の `20b7e155` に 8 本を合わせたもの。merge の後の `b99a32e` と中身は同じ。結果は wiki の `analyses/fork-ideas-2026-12-29`。

## screens.mjs: 画面と、送信の失敗

本家の clone の `e2e/` に置き（依存の `playwright` を読むため）、本番用の compose を残して動かす。

```sh
KEEP=1 npm run e2e
mkdir -p <画像を置くフォルダ>
node e2e/screens.mjs <画像を置くフォルダ>
docker compose -f deploy/vision/compose.yml -f e2e/compose.e2e.yml down --volumes   # 片付け
```

e2e が作ったテーマを「公開中」に戻し、ログイン必須を外してから撮る。送信に 500 を返させ、送信の回数・入力欄に戻った文・送り直しの結果を出す。

結果（2026-12-29）: 抽出意見数は 10（課題 5・解決策 5）。送信は 1 回だけで、3 行の文が戻り、送り直すと返事が来て入力欄が空になった。

## restore.sh: 書き出しと復元

`docs/production-setup.md` の「バックアップ」の手順を、使い捨ての compose で通す。約 40 秒。終わると、作ったコンテナ・ボリューム・`.env` を消す。`.env` がある clone では、上書きしないように止まる。

```sh
restore.sh <本家の clone の絶対パス>
```

結果（2026-12-29、`63edafbe` の compose）: 別名での復元、データの復元、画像の復元の 3 つとも OK。backend は、e2e で作った手元のイメージを使った。管理画面で登録した API キーが復元の後に読めるかは、確かめていない。
