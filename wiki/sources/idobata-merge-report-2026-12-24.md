---
title: "いどばたビジョン 本家への取り込みの報告（2026-12-24）"
type: source
summary: "種延（mtane0412）が 2026-12-24 に Slack で共有した、kasseika 版を本家に取り込んだ作業の報告書の要約。入れた PR 17 件、v1.0 から増えた機能、9 項目の動作確認の結果と確かめていないこと、残った小さな不具合 5 件（その日のうちに片付いた）、次にやること。5 件の不具合は main の dac8160 のコードでも確かめた"
last_checked: 2026-12-24
coverage: "2026-12-24 に nishio が貼った本文の全体を読んだ。確認のスクリーンショット（48 枚とある）は見ていない。残った不具合 5 件、無効だったテーマの移行、Node の版は、本家 main の dac8160 のコードと照らした。それ以外の動作の結果は報告書による"
sources:
  - https://claude.ai/artifact/D6mSdcs5GNqxEpdnereEZJ
  - slack-idobata-2026-10-to-12.md
  - https://github.com/digitaldemocracy2030/idobata
---

# いどばたビジョン 本家への取り込みの報告

2026-12-24 13:56 の「移行作業ひと区切りしました」の投稿（[[slack-idobata-2026-10-to-12]] の 9 節）に付いていた[報告書](https://claude.ai/artifact/D6mSdcs5GNqxEpdnereEZJ)の要約。投稿が挙げた見直しの候補は [[idobata-review-candidates-2026-12-24]]。

## 要点

- 取り込みは 2026-12-23 に終わった。本家に入れた PR は、取り込みの 11 件、確認の後の修正 4 件、モデルの設定の整理 2 件の計 17 件（一覧は [[idobata-main-changes-2026-12-23]]）
- 取り込み後の `main`（`cde3eef`）を起動し、9 項目を画面の操作で確かめた。主な機能は、開発の構成でも本番の構成でも動いた
- 見つかった不具合のうち主なものは、PR 569〜574 で直した。報告の時点で小さなものが 5 件残っていて、同じ日に [PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582)〜[PR 584](https://github.com/digitaldemocracy2030/idobata/pull/584) で片付いた
- **LLM はすべて偽のサーバーで確かめた。** 本物の OpenRouter・Azure OpenAI での通しの確認と、生成される文章の質の確認は、報告の時点ではしていない。OpenRouter での通しは、2026-12-25 に済んだ（[[v2-release-2026-12-25]]）

## v1.0 から増えた主な機能

kasseika で 2026-03〜12 に merge した約 210 件の PR を、報告書が使う人ごとにまとめたもの。

- **参加者**: 重要論点・他の人の意見・自分の意見から始めるチャット、参考資料の参照と引用、「気になる」と「私もそう思う」、「その他の意見」、プロンプトとモデルを見せる透明性ページ、レポートの印刷
- **管理者**: テーマの状態とタグ、参考資料からテーマの設定の下書きを作る、重要論点の下書き・公開・取り下げ、クラスタリング方式と散布図、エクスポートとインポート、テーマごとのチャットの閲覧、管理者の管理、LLM の接続先とモデルの設定
- **中の作り**: 認可の修正、回数制限、参加者が言っていないことを意見として抽出しない工夫、TypeScript 化

報告書は土台を「Node 22」と書いているが、本家の `main` は node 24 で動く（CI と `deploy/vision/web.Dockerfile`。[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525)）。

## 入れていないもの

- **最小寄与人数（k）**: kasseika で、取り込みの前に外した
- **[kasseika の PR 309](https://github.com/kasseika/idobata/pull/309)**（2026-12-24）: LLM 方式の重要論点を、すべて「どうすれば〜できるだろうか？」の形で作る。個数は 6 個のまま
- kasseika 自身の運用のファイル

## 動作確認の結果

| 項目 | 結果 | 確かめていないこと |
|---|---|---|
| 管理者の初期設定・ログイン | 動いた | — |
| システム設定 | 動いた | 本物の OpenRouter・Azure との通信 |
| テーマ | 動いた | AI パイプラインの編集の保存 |
| 利用者画面・チャット | 動いた | — |
| 抽出・生成 | 一部動かない（下の不具合 1） | 「その他の意見」の中身、PDF の保存 |
| 埋め込み | 動いた（類似度の数値は誤り） | — |
| ログイン必須 | 動いた | — |
| 本番の構成 | プロフィール画像が 404。[PR 569](https://github.com/digitaldemocracy2030/idobata/pull/569) で直し、表示を確かめた | クラスタリング |
| v1.0 からの移行 | 動いた（架空のデータ） | 実際の画像と埋め込みの引き継ぎ、文書の `git switch`・`git pull` の手順 |

クラスタリング方式の論点の生成は、メモリ約 2GB の Docker の環境で、空きが足りずに 1 回失敗した。空きを約 700MB にすると成功した。

## 残った不具合 5 件

報告の時点で Issue は無かった。同じ日に、1 を [Issue 577](https://github.com/digitaldemocracy2030/idobata/issues/577)、2 を [Issue 578](https://github.com/digitaldemocracy2030/idobata/issues/578)、3〜5 を [Issue 579](https://github.com/digitaldemocracy2030/idobata/issues/579) にした。2 は [PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582)、3〜5 は [PR 583](https://github.com/digitaldemocracy2030/idobata/pull/583) で直した（どちらも 2026-12-24 に merge）。1 は外すことに決め（nishio、2026-12-24）、[PR 584](https://github.com/digitaldemocracy2030/idobata/pull/584) を merge した。保存済みのドラフトは消さず、テーマのエクスポートで取り出せる。どれも回避できるか、見た目だけのもの。場所は `dac8160` で確かめ直した（報告書の行番号とは少しずれる）。

| | 不具合 | 原因（コードで確かめた） |
|---|---|---|
| 1 | 政策ドラフトとダイジェストを生成するボタンが、どの画面にも無い。API はある | 利用者画面には API を呼ぶ関数だけがあり、使う画面が無い。`vision/idea-discussion/README.md` は、ボタンがあると説明している |
| 2 | 接続先が OpenRouter 以外のとき、キーが無くてもダッシュボードに「未登録」の案内が出ない。参加者のチャットは送信エラーになる | 案内が OpenRouter の利用額のカードの中にだけあり、ほかの接続先ではカードごと隠れる（`OpenRouterUsageCard.tsx`） |
| 3 | ベクトル検索の「類似度」が、近い意見ほど小さい。並び順は正しい | コサイン距離を、そのまま `similarity` として返している（`python-service/app/main.py:387`） |
| 4 | 重要論点の一覧の「関連データは取得中...」が変わらない | 文言が固定（`SharpQuestionsPanel.tsx:946`） |
| 5 | 「埋め込みのの接続先を…」と出る | 「埋め込みの」に「の接続先」をつないでいる（`llmConnectionService.ts:735` と `:626`） |

## 移行で知っておくこと

- v1.0 で無効にしていたテーマは、移すと「下書き」になる（`server.ts` の起動時の処理）。`docs/production-setup.md` にも、[PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581) で書いた
- **公開中のテーマでも「下書き」になる場合があった**（[PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581) で直した。v2.0.0 では公開中のまま移る。報告書には無い。2026-12-24 に動かして再現した。[[gotchas]]）。直す前の処理は、`disableNewComment` の欄が DB に無いテーマも「下書き」にしていた。この欄は 2025-05-22 の `20157f1` で足されたので、それより前に作り、その後に保存し直していないテーマが当てはまる。下書きは参加者に見えないので、直す前の `main` に移した環境では、管理画面で状態を確かめる
- 透明性ページを公開しているテーマでは、参加者に見えるモデル名が実際のものに変わる。Azure OpenAI ではデプロイ名が見える

## 報告書が挙げる、次にやること

- 残った 5 件を本家の Issue にするかを決める → Issue にして片付けた
- 無効だったテーマが「下書き」になることを、移行の文書に足す → 足した（PR 581）
- 本物の LLM での通しの確認をするかを決める。Azure OpenAI では、モデルの一覧がデプロイ名を返すかも見る

## Updates

- 2026-12-24: 初回作成
- 2026-12-24: 残った不具合 5 件を Issue 577〜579 にした
- 2026-12-29: 報告の後に片付いたもの（不具合 5 件、下書きになるテーマ、移行の文書、本物の LLM での通し）を本文に書いた
