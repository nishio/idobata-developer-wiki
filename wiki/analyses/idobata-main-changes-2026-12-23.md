---
title: "いどばた本家の 2026-12-23 の更新（v1.0.0 の公開と TypeScript 版への置き換え）"
type: analysis
summary: "2026-12-23 の 1 日で、本家は v1.0.0 を公開し、いどばた政策を別の repo に分け、いどばたビジョンを kasseika の TypeScript 版に置き換えた。続けて v1.0 の修正の積み直し、LLM の接続先の管理画面での設定、v1.0 から移す手順、任意のログイン必須モードまで main に入った。何が変わったか、使っている人への影響、v2.0 の前に残っていることをまとめた"
sources:
  - maintenance-status-2026-12-21.md
  - fork-backport-options-2026-12-21.md
  - https://github.com/digitaldemocracy2030/idobata
---

# いどばた本家の 2026-12-23 の更新

想定読者: 本家の `main` を久しぶりに見て、何が起きたかを知りたい開発者と、いどばたビジョンを自分で動かしている人。時刻は日本時間。main の `cde3eef`（23:09 の merge）までを、PR・Issue の本文とコードで確かめた。動作の確認は各 PR の記録による。手元で動かしたのは、下の「Issue 511 と 275 を動かして確かめた結果」だけ。

**この後、2026-12-25 に [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を公開し、v1.0 への修正は終わった。** 今の案内は [[v2-release-2026-12-25]]。下は 2026-12-23〜24 の時点の記録で、「今」「まだ」もその時点のもの。

## 要点

- **v1.0.0 を公開した**。安定した版を使う人は [`v1.0` ブランチ](https://github.com/digitaldemocracy2030/idobata/tree/v1.0)を使う
- **`main` のいどばたビジョンは、[[kasseika-idobata]] の TypeScript 版に置き換わった**。取り込んだのは kasseika の作者で、本家のメンテナになった種延（mtane0412）
- 置き換えで消えた v1.0 の修正は、その日のうちに積み直された。見つかった不具合 2 件も直った
- この時点では v2.0 は出ておらず、本家の文書は本番に v1.0 を勧めていた（v2.0.0 は 2026-12-25 に公開）

## 時系列

| 時刻 | 変更 | 内容 |
|---|---|---|
| 01:09 | [v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0) | 最初のリリース。直前に [PR 543](https://github.com/digitaldemocracy2030/idobata/pull/543)・[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) を入れた |
| 01:37 | [PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546) | いどばた政策を [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) に分けた |
| 01:47〜01:53 | [PR 547](https://github.com/digitaldemocracy2030/idobata/pull/547)・[PR 548](https://github.com/digitaldemocracy2030/idobata/pull/548) | 依存の更新と、使われていない GitHub Project への自動追加の廃止 |
| 12:01 | [PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) | `vision/` を kasseika 版に置き換えた（582 ファイル） |
| 14:14 | [PR 553](https://github.com/digitaldemocracy2030/idobata/pull/553) | 置き換えで消えた本家の変更（PR 523〜544）を積み直した |
| 15:54・16:10 | [PR 554](https://github.com/digitaldemocracy2030/idobata/pull/554)・[PR 555](https://github.com/digitaldemocracy2030/idobata/pull/555) | LLM と埋め込みの接続先を管理画面で選べるようにした（[Issue 552](https://github.com/digitaldemocracy2030/idobata/issues/552)） |
| 17:55 | [PR 558](https://github.com/digitaldemocracy2030/idobata/pull/558) | 管理画面の分かりにくい言い回しを直した |
| 21:44・22:00 | [PR 560](https://github.com/digitaldemocracy2030/idobata/pull/560)・[PR 559](https://github.com/digitaldemocracy2030/idobata/pull/559) | `.env.template` の見本のキーを空にし、文書を新しい設定の仕方に直して、v1.0 から移す手順を足した |
| 22:22 | [PR 561](https://github.com/digitaldemocracy2030/idobata/pull/561) | 埋め込み生成が毎回失敗する不具合を直した（[Issue 556](https://github.com/digitaldemocracy2030/idobata/issues/556)） |
| 22:29 | [PR 562](https://github.com/digitaldemocracy2030/idobata/pull/562) | 本番の構成で管理画面が真っ白になる不具合を直した（[Issue 557](https://github.com/digitaldemocracy2030/idobata/issues/557)） |
| 23:08・23:09 | [PR 564](https://github.com/digitaldemocracy2030/idobata/pull/564)・[PR 565](https://github.com/digitaldemocracy2030/idobata/pull/565) | 利用者画面を任意でログイン必須にできるようにした（[Issue 563](https://github.com/digitaldemocracy2030/idobata/issues/563)。既定は OFF） |

01 時台は nishio、12 時以降は mtane0412 が merge した。

## 大きく変わったこと

### ビジョンのコードが TypeScript になった

backend の `.js` は 93 本から 2 本に減り、`.ts` は 0 本から 264 本になった。テストのファイル（`*.test.*`）は、`vision/` 全体で 16 本から 182 本に増えた。いずれも v1.0.0 と `cde3eef` の比較。

履歴は持ち込んでいない。変更の経緯は kasseika の PR で追う。コードの中の `issue #NNN` にも、kasseika の番号を指すものがある。

PR 549 が挙げている、新しく入った主な機能:

- テーマの状態（下書き・公開・終了・アーカイブ）
- 重要論点の下書き・公開・取り下げと、クラスタリングで重要論点を作る方式
- 参加者の「気になる」、ほかの人の意見を起点にした対話、通知
- 参考資料のアップロード
- エクスポートとインポート
- 管理者のユーザー管理

kasseika にあった最小寄与人数の設定は、kasseika でも廃止済みで、入っていない。

### LLM の設定が `.env` から管理画面に移った

接続先は OpenRouter・OpenAI 互換・Azure OpenAI から選び、キーは暗号化して DB に置く。暗号化の鍵 `SYSTEM_CONFIG_ENCRYPTION_KEY` が `.env` に要る。モデルは標準・上位・図表の用途ごとに登録する。

PR 549 の時点では OpenRouter に固定で、v1.0 で足した接続先の設定が使えなくなっていた。PR 554 がそれを管理画面の設定として戻した。

### 任意でログイン必須にできるようになった

管理画面のサイト設定で ON にすると、利用者画面を見るのにもログインが要る。参加者には、閲覧用の役割 `viewer` のアカウントを配る。入口を閉じるだけで、参加者は今までどおり端末ごとの匿名の ID で区別される（[[participant-identification]] の C）。

この機能は、PR 549 では「閉じた組織での利用が前提で、設計の順番とも合わない」として外されていた。その後、Issue 563 で、SSO のプロキシなどを用意しにくい組織のための、既定では OFF の選択肢として提案し直された。

## 使っている人への影響

- **`v1.0` ブランチを使っている人**: この日の変更では何も変わらない。v1.0 への修正は 2026-12-25 に終わったので、v2.0.0 に移る
- **`main` を追いかけている人**: `git pull` すると TypeScript 版になる。安定した版を使うなら `v2.0` ブランチに移る。移し方は、本家の [`docs/production-setup.md`](https://github.com/digitaldemocracy2030/idobata/blob/main/docs/production-setup.md) の「v1.0 から移すとき」に従う

移すときに効く点（手順の全体は上の文書）:

- 先にバックアップを取り、`.env` に `SYSTEM_CONFIG_ENCRYPTION_KEY` を足す
- `.env` の LLM と埋め込みの設定は、起動時に 1 回だけ DB に取り込まれる。**見本の値のまま残っている変数も本物として取り込まれる**ので、先に消す
- v1.0 で作った埋め込みは使われない。使っていたテーマは作り直す
- 移した後に、テーマの状態を確かめる。無効だったテーマのほか、2025-05-22 より前の版で作り、その後に保存し直していないテーマも「下書き」になり、参加者に見えなくなる。移す前に v1.0 の管理画面で一度保存すれば避けられる（[[gotchas]]）。→ [PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581) で直した。v2.0.0 に移すなら、下書きになるのは無効だったテーマだけ
- 管理者・テーマ・チャット・重要論点が引き継がれることは、PR 553 が v1.0 の DB で確かめている

## v2.0 の前に残っていること

- **Issue の突き合わせ**: PR 549 は [Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511)（他の人の意見を起点にする）と [Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275)（「気になる」）を解決したと書いている。動かして確かめたところ、511 は要望どおり動き、275 は一部だけだった（下の「Issue 511 と 275 を動かして確かめた結果」）。2026-12-24 に `dac8160` でも同じ結果になったので、両方の Issue に書き、511 は close した。275 は残りを書いて開いたままにしたが、[PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609) で 2026-12-25 に close した
- **本物の LLM での通しの確認**: 取り込みの確認は、すべて偽のサーバーで行われた（[[idobata-merge-report-2026-12-24]]）
- **残った小さな不具合 5 件**と、v1.0 で無効だったテーマが「下書き」になることの文書への追記（同じページ）
- **Dependabot の PR**: [PR 550](https://github.com/digitaldemocracy2030/idobata/pull/550) と [PR 551](https://github.com/digitaldemocracy2030/idobata/pull/551) は、置き換えの後の `main` と衝突していた。2026-12-24 に衝突を解いて、後から来た [PR 580](https://github.com/digitaldemocracy2030/idobata/pull/580) と一緒に merge した。551 は vite 7 へのメジャー更新なので、本番の構成で起動してブラウザで確かめてから入れた
- **確かめていないと PR に書かれているもの**: python-service を起動した画面からの埋め込み生成（PR 561）、ログイン必須モードでの本物の LLM（PR 565）
- **v1.0 の画面の導線が残っているか**: API は結合テストで確かめられるが、画面は人が見る必要がある（[[wiki-review-2026-12-23]]）

## Issue 511 と 275 を動かして確かめた結果

2026-12-24 に、`main` の `cde3eef` を `deploy/vision` の本番の構成で起動し、参加者 3 人と管理者としてブラウザから操作した。LLM は決まった返事をする偽のサーバーなので、AI の質問の質は確かめていない。重要論点は DB に直接入れた。使ったスクリプトと動かし方は [scripts/verify/issue-511-275](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/issue-511-275) にあり、同じ確認をもう一度動かせる。

**[Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511)（他の人の意見を起点に、自分の意見を伝える）は、要望どおり動く。**

- 意見ごとに「私もそう思う」「自分の場合は少し違う」のボタンが出る。押すと、その意見を起点にしたチャットが始まる。コメント一覧からも始められる
- 起点の意見と、「理由や経験を 1 つだけ尋ねる」という指示が AI に渡る。続きの発言でも渡る
- 対話から抽出された意見には、起点の意見への参照（`originOpinion`）が残る
- 自分の意見には、代わりに「この意見を直す・足す」だけが出る
- 「気になる」は重要論点への関心、反応のボタンは対話の入口、と役割を分けている

**[Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275)（「気になる」の活用）は、一部だけ。**

- できていること: 重要論点に付け外しでき、再読み込みしても残る。テーマのページと管理画面の論点一覧に件数が出る。トップの「注目の重要論点」の並びに件数が効く（v1.0 にもあった動き）
- 足りないこと（この後、並べ替えと「私もそう思う」の件数は、[PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609) で管理画面に入った。参加者には件数を見せない）:
  - 並べ替えや絞り込みの操作が、利用者画面にも管理画面にも無い。テーマのページの並びは意見の数の順
  - 「私もそう思う」の件数が、どの画面にも出ない。Issue のコメントにある「どのような意見に賛同が集まっているかを把握したい」という自治体の要望に、まだ応えていない。反応は対話の記録（`messages.origin`）に残っているので、数えることはできる
  - トップページに「気になる」の件数が出ない

## 翌日（2026-12-24）に入ったもの

`cde3eef` の後、13:32 の `dac8160` までに 6 本が入った。その後 13:56 に、種延が移行の区切りを知らせた。取り込みの報告書は [[idobata-merge-report-2026-12-24]]、見直す候補は [[idobata-review-candidates-2026-12-24]]。

| PR | 内容 |
|---|---|
| [PR 569](https://github.com/digitaldemocracy2030/idobata/pull/569) | 本番の構成で、プロフィール画像が 404 になるのを直した |
| [PR 570](https://github.com/digitaldemocracy2030/idobata/pull/570) | 管理画面の更新履歴を、GitHub のリリースノートへのリンクに替えた |
| [PR 571](https://github.com/digitaldemocracy2030/idobata/pull/571) | システム設定で、API キーの状態と保存、モデルの選択を分かりやすくした |
| [PR 572](https://github.com/digitaldemocracy2030/idobata/pull/572) | OpenRouter への問い合わせに失敗したとき、API キーがログに出るのを直した |
| [PR 573](https://github.com/digitaldemocracy2030/idobata/pull/573)・[PR 574](https://github.com/digitaldemocracy2030/idobata/pull/574) | 使われるモデルを画面に出し、選びやすくした。埋め込みのモデルの決め方をそろえた（[Issue 568](https://github.com/digitaldemocracy2030/idobata/issues/568)） |

## この日の不具合から分かること

見つかった 2 件は、どちらも自動テストが通ったまま main に入り、実際に動かして見つかった。

- **埋め込み生成**: kasseika は mongoose 8、本家は 9 だった。単体テストが model を mock にしていたので、9 での拒否を捕まえられなかった
- **管理画面が真っ白**: PR 549 では、本番の構成で管理画面が 200 を返すことまで確かめていた。だが nginx は、無い JavaScript のパスにも `index.html` を 200 で返す

どちらも [[gotchas]] に足した。

## Updates

- 2026-12-24: 初回作成
- 2026-12-24: Issue 511 と 275 を動かして確かめた結果を足した
- 2026-12-24: 上の確認に使ったスクリプトを、どこでも動くように直して repo に置いた。動かし直して同じ結果になった
- 2026-12-24: 翌日に入った PR 569〜574 と、移行の区切りの知らせを足した
- 2026-12-24: 取り込みの報告書から、v2.0 の前に残っていることを足した
- 2026-12-25: その後に入ったものと、今の残りは [[kasseika-merge-followup-2026-12-25]] にまとめた。上の「v2.0 の前に残っていること」は 2026-12-24 の時点の記録
- 2026-12-29: v2.0.0 の公開と、Issue 275・下書きになる不具合がその後に直ったことを本文に書いた
