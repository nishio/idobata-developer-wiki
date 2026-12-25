# 本番の手順どおりに、まっさらな状態から起動する

本家の `docs/production-setup.md` のコマンドを順に実行する。ブランチを clone し、`.env.template` から `.env` を作り、起動して、管理者を 2 人作る。

```sh
mkdir -p work/docs-clone && scripts/verify/docs-clone/run.sh "$PWD/work/docs-clone" v2.0
```

- 要るもの: Docker と、空いているポート 8080・8081。約 2 分（image のビルドが大半）
- 見るもの: `themes: []`、起動のログが 1 行、`initialize: 201`、`2人目: 201`、`画面: 200 200`
- 終わると、clone・コンテナ・ボリューム・image を消す
- 2026-12-25、`v2.0` の `24a07ee` で全部そのとおりになった
- 確かめないこと: LLM の接続、前段の HTTPS、文書の文とスクリプトが今も同じか（文書を変えたら、スクリプトも見直す）
