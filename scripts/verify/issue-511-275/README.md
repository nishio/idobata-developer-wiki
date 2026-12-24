# Issue 511・275 の動きを確かめるスクリプト

いどばたビジョンを本番用の compose で手元に立て、偽の LLM をつないで、[Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511)（ほかの人の意見に反応して対話を始める）と [Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275)（論点の「気になる」）をブラウザで操作して確かめる。結果は wiki の `wiki/analyses/idobata-main-changes-2026-12-23.md` の「Issue 511 と 275 を動かして確かめた結果」に書いた。

## 動かし方

```sh
scripts/verify/issue-511-275/run.sh          # 確かめた commit（cde3eef、2026-12-23 の main）で
scripts/verify/issue-511-275/run.sh main     # 今の main で
```

- 要るもの: Docker（compose）、Node.js と npm、Python 3、curl、openssl、git
- LLM の API キーは要らない。鍵とパスワードは毎回その場で作り、手元のコンテナだけで使う
- 使うポートは 18080 と 18081（127.0.0.1 だけ）。`FRONT_PORT`・`ADMIN_PORT` で変えられる
- 作業場所は `work/verify-511-275/run`（gitignored）。記録（`run.log`、`build.log`、`data/llm.log`）と画面の写し（`data/*.png`）が残る。もう一度動かす前に消すか、`WORK` で別の場所を指定する
- 終わると、コンテナ・volume・image を片付ける

## 結果の見方

- `OK` / `NG`: 判定した項目。NG が 1 つでもあれば終了コードは 1
- `--` の行: 判定せず、画面に見えたものを出す。275 の「並べ替え・絞り込みが無い」「管理画面に『私もそう思う』の件数が無い」はここで見る

`cde3eef` では、NG は「275 列見出しで並べ替え」の 1 件だけで、終了コードは 1 になる。管理画面で件数の順に並べ替えられないという、275 のまだ足りない点をそのまま表している。

## 確かめていないこと

- LLM は偽物なので、本物の LLM が返す問いかけの質は分からない。起点の意見がプロンプトまで渡ったことだけを見ている
- 論点 2 件は LLM で作らず、DB に直接入れている。画面の文言や DB の collection の名前が変わると、スクリプトも直す必要がある
