# v1.0 から main に移したときの、テーマの状態を確かめるスクリプト

同じ MongoDB に、いどばたビジョンの backend を 3 つの版の順につなぎ、公開していたテーマが参加者から見え続けるかを見る。結果は wiki の `wiki/analyses/gotchas.md` の「v1.0 から `main` に移すと、テーマが「下書き」になって…」に書いた。

1. `e2d1ac6`（`disableNewComment` の欄を足した `20157f1` の直前、2025-05）でテーマを 2 件作る
2. v1.0.0 に更新し、1 件だけ保存し直す。v1.0.0 でも 3 件作る
3. `main` に更新し、状態と参加者の一覧を見る
4. 管理者が「公開中」に戻し、参加者から見えるようになるかを見る

古いテーマは DB に手で作らず、当時のサーバーの API で作る。

## 動かし方

```sh
scripts/verify/theme-status-migration/run.sh          # 確かめた commit（dac8160、2026-12-24 の main）で
scripts/verify/theme-status-migration/run.sh main     # 今の main で
```

- 要るもの: Docker、Python 3、curl、openssl、git。2〜3 分かかる
- 使うポートは 18090（127.0.0.1 だけ）。`PORT` で変えられる
- 作業場所は `work/verify-theme-status/run`（gitignored）。もう一度動かす前に消すか、`WORK` で別の場所を指定する
- 終わると、コンテナ・network・image を片付ける

## 結果の見方

`dac8160` では、最後の行の前に、A（古く、保存し直していないテーマ）だけが 3 で一覧から消え、開くと 404 になる。直った版なら、3 の一覧に A が残る。

## 確かめていないこと

- 画面は見ていない。API の応答と DB の値で判定した
- 古い 2 つの版の依存は lockfile を使わずに入れている
