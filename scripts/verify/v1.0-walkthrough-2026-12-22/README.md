# v1.0 の前の、画面を通した確認（2026-12-22）

[v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0) を出す前に、いどばたビジョンといどばた政策を、本物の LLM を使ってブラウザ（Playwright の Chromium）で一通り動かしたもの。結果のまとめは wiki の「本家の保守の現状」にある。

当時の記録で、動かし直してはいない。対象は [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) を merge した直後の `main`。その後 `vision/` は TypeScript 版に置き換わり、`policy/` は別の repo に分かれたので、今の `main` ではそのままは動かない。

## 開発の構成（docker compose）

番号の順に動かす。前のものが書く `theme.txt`・`q.txt`・`admin.json` を次が読む。

| ファイル | すること | 当時の結果 |
|---|---|---|
| `01-admin-theme-and-chat.cjs` | 管理者の作成、テーマの作成、参加者 3 人の投稿 | 3 人とも返事が来た |
| `02-questions-and-policy-draft.cjs` | 重要論点と政策ドラフトの生成 | 課題 3・解決策 3 から論点 6 件 |
| `03-digest-and-all-pages.cjs` | ダイジェストの生成と、利用者画面の 8 ページを PC と携帯の幅で開く | |
| `04-question-chat-mypage-admin.cjs` | 論点のページのチャット、ダウンロードのボタン、マイページ、管理画面 | チャットと再読み込み後の履歴は動いた。ダウンロードのボタンは何も起きない（[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)） |
| `05-site-title.cjs` | 管理画面で変えたサイト名が利用者画面に出るか | 出た |
| `policy-pages.cjs` | いどばた政策の文書を開く | 開けた |
| `policy-chat.cjs` | いどばた政策のチャットで返事が来るか | 来た |

## 本番の構成（`deploy/vision/compose.yml`）

- `production-compose.cjs`: 管理者とテーマの作成、WebSocket の接続、チャット、課題の抽出

## 動かし方

- 環境変数 `PW` に `playwright` パッケージの場所、`EXE` に Chromium の実行ファイルを入れる
- 作業フォルダに `shots/` を作っておく。`01` は `v1/.env`、`production-compose.cjs` は `v1prod/.env` から `ADMIN_BOOTSTRAP_TOKEN` を読む
- ポートは、開発の構成が backend 3100・利用者画面 5173・管理画面 5175・政策の画面 5174・政策の backend 3001、本番の構成が 18080・18081
- `01` と `production-compose.cjs` は空の DB で始める。LLM の料金がかかる
- スクリプトの中のパスワードは、手元の使い捨ての環境のためのもの
