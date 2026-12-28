---
title: "v2.0 の前の検査と、v1.0.1 のリリース（2026-12-25）"
type: analysis
summary: "v2.0 の前に、いどばたビジョンの backend に mutation test と脆弱性の検査をかけた記録。サービスを止められる問題などを直し、v1.0.1 を出した。テストの弱かった所は、壊すと気づく割合が 46% から 67% に上がった"
sources:
  - https://github.com/digitaldemocracy2030/idobata
  - https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.1
---

# v2.0 の前の検査と、v1.0.1 のリリース（2026-12-25）

想定読者: いどばたを動かしている人（更新が要るかを知りたい）と、backend のテストを足す開発者。

## 動かしている人へ

**この後、同じ日に [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を公開し、v1.0 への修正は終わった。今から更新するなら v2.0.0 に移る**（[手順](https://github.com/digitaldemocracy2030/idobata/blob/v2.0/docs/production-setup.md#v10-から移すとき)）。下は、v1.0.1 を出した時点の案内。

- **v1.0.0 を使っているなら、[v1.0.1](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.1) に更新する。** ログインしていない人が、backend を止められる不具合を直した。データが読まれたり書き換わったりする問題ではない。設定とデータの形は変わらない
- `main` を使っているなら、[PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) が入った版（2026-12-25 の昼以降）に更新する

## 直したこと

検査の対象は、`main` の `250a36e`（[PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597) まで）。

| PR | 内容 |
|---|---|
| [PR 603](https://github.com/digitaldemocracy2030/idobata/pull/603)（`v1.0`）・[PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604)（`main`） | WebSocket でテーマやスレッドを購読するとき、ID の形でない値を受け取ると backend が止まる |
| [PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) | プロフィール画像のアップロードに、1 つの IP から 1 時間 600 回までの上限を付けた。前の上限は、参加者の ID を毎回変えると効かなかった。`RATE_LIMIT_PROFILE_IMAGE_PER_IP_PER_HOUR` で変えられる |
| [PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) | 準備中・アーカイブのテーマの題名と説明、「透明性」を非公開にしたテーマのプロンプトを、参加者が API から読めた |
| [PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) | LLM の応答の形が崩れていると、処理が長く固まることがあった。意見の更新では、LLM の応答のうち文だけを使うようにした |
| [PR 601](https://github.com/digitaldemocracy2030/idobata/pull/601) | nginx を 1.30、Python を 3.13 に上げた。前の版（1.27 と 3.10）はサポートが終わっていた |
| [PR 605](https://github.com/digitaldemocracy2030/idobata/pull/605) | テストの追加（下の節） |

`main` の API では、テーマの応答の `pipelineConfig` と `customPrompt` が、管理者以外には返らなくなった。本家の利用者画面は使っていないが、API を直接読む道具を作っている人は注意が要る。

埋め込みのデータは、Python 3.10 で保存した ChromaDB を 3.13 のイメージでそのまま読め、検索の結果も同じだった（ChromaDB はどちらも 1.5.9）。

### 公開の PR で直した理由

本家の `SECURITY.md` は、脆弱性を公開の PR に書かないよう求めている。今回は、最も影響の大きいものでもサービスが止まるだけで、いどばたの使われ方ではそれほど深刻ではない、と nishio が判断した。公開の PR で `v1.0` と `main` を同時に直し、すぐに v1.0.1 を出した。

## テストは壊れたことに気づくか

mutation test は、コードをわざと 1 か所ずつ壊し、テストが落ちるかを見る検査（Stryker を使った）。

**最初の結果**: 3,725 か所のうち 2,389 か所（64%）に気づいた。

| 範囲 | 気づいた割合 |
|---|---|
| v1.0 からの移行、入力の検証 | 91% |
| 論点の公開・取り下げ、暗号化など | 84% |
| 権限のチェックなど、API の前段 | 74% |
| API の入口 | 72% |
| 管理者・チャット・テーマの処理 | 60% |
| 意見の抽出 | 32% |

**足したテスト**（[PR 605](https://github.com/digitaldemocracy2030/idobata/pull/605)）: 最後の管理者を残す処理、準備中のテーマの設定の保存、別のテーマの意見を AI に渡さないこと、意見の抽出の流れ、下書き・取り下げた論点の扱い。弱かった 1,015 か所で、気づく割合は 46% から 67% に上がった。意見の抽出は 33% から 67%。残りの多くは、エラー処理とログ、壊しても結果の変わらない所。

### 数字だけでは見えなかったこと

- **止まる不具合のあった `server.ts` は、mutation test の対象に入っていなかった。** 読み込むだけで DB につなぎポートを開くので、テストも無かった。割合は、対象に入れたファイルのことしか言わない。受け口の処理を `socketHandlers.ts` に分けて、テストできるようにした
- Stryker は、ルートから `protect`（ログインの確認）を外すような変異を作らない。付け忘れは `tests/routeAuth.test.ts` が見ているが、`app.ts` に直接書いたルートは対象の外で、非公開のテーマが読める問題はそこにあった

## 確かめ方

- 直す前に、隔離したサーバーで backend が止まることを再現した。直した後は、本番用のイメージ（`v1.0` と `main` の両方）に同じ値を送り、動き続けることを確かめた
- `main` は nginx と MongoDB もつなぎ、画像を参加者の ID を変えながら 700 回送ると、600 回で止まった
- 足したテストのうち、画像の上限・公開範囲・意見の更新のものは、直す前のコードで落ちることを確かめた
- LLM は使っていない。本物の LLM での通しの確認は、この後、同じ日に済んだ（[[v2-release-2026-12-25]]）

## Updates

- 2026-12-25: 初回作成
- 2026-12-25: [PR 605](https://github.com/digitaldemocracy2030/idobata/pull/605) が `main` に入った
- 2026-12-29: 今から更新する人の行き先を v2.0.0 に直した
