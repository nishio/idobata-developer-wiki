---
title: "会を開く人に効く、いどばたビジョンの挙動（v1.0 と main の違い）"
type: analysis
summary: "主催者向けの手引きを書くために v1.0 と main のコードを読んで分かったこと。抜き出された意見は会の途中から見え、トップページでは表示名も付く。v1.0 は重要論点が作るとすぐ公開され、テーマを消しても会話と意見が残る。手引きは 2026-12-24 に本家の docs に入った（PR 575）"
sources:
  - https://github.com/digitaldemocracy2030/idobata/issues/566
  - idobata-vision-code-2026-12-21.md
  - idobata-main-changes-2026-12-23.md
  - use-cases.md
---

# 会を開く人に効く、いどばたビジョンの挙動

想定読者: いどばたビジョンで会を開く人を手伝う開発者と、[Issue 566](https://github.com/digitaldemocracy2030/idobata/issues/566)（主催者向けの手引き。[PR 575](https://github.com/digitaldemocracy2030/idobata/pull/575) で入った）を直す人。

2026-12-24 に、手引きの下書きを書きながら、`v1.0` ブランチの `666721f` と `main` の `cde3eef` のコードを読んで確かめた。**画面で動かしてはいない。** `main` は変わり続けているので、使う前にその時点のコードで確かめ直す。

## 参加者に何が見えるか

「書いたことは公開されません」とだけ伝えるのは正しくない。会話と、そこから AI が抜き出した意見とで、見える範囲が違う。

| 内容 | ほかの参加者 | 運営する側 |
|---|---|---|
| AI との会話 | 見えない | `main` は管理画面で読める。v1.0 の管理画面には無いが、サーバーを管理する人は DB やログで読める |
| 抜き出された課題・解決策 | 会の途中から見える | 見える |
| 表示名 | トップページの最新の意見に付く | 見える |

- 表示名の初期値は「ウグイス12345」のような自動の名前で、参加者が変えられる。本名を入れれば、そのまま出る
- `main` では `ANONYMIZE_AUTHOR_NAMES=true` で、すべて「匿名ユーザー」にできる（`backend/controllers/topPageController.ts`）。`cde3eef` の時点で、この変数は `docs/` にも `docker-compose.yml` にも書かれていない。v1.0 には無い

## v1.0 と main で違うところ

| 場面 | v1.0 | `main` |
|---|---|---|
| 重要論点を作った直後 | すぐ参加者に見える | 下書きになり、公開するまで見えない。[PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595) から、1 件ずつ公開・破棄でき、まとめて公開するときも公開中の論点を残せる。公開していない下書きは、生成し直すと置き換わる |
| 公開した論点を引っ込める | 手段が無い | 理由を書いて取り下げる（[PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595) から 1 件ずつできる）。取り下げた論点の文と理由は、必ず参加者に見える。v2.0.0 からは、取り下げた後に文だけを伏せられる（[PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)） |
| 1 件の意見を見えなくする | 手段が無い | 管理画面の「意見」タブで、理由の区分を選んで非公開にし、元にも戻せる（[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)。v2.0.0 には無い）。参加者には、件数と理由の区分だけが見える。その意見から作ったまとめは、作り直すまで出ない |
| 「論点まとめ」を作れる時 | 論点を作った後 | 論点を公開した後 |
| 受け付けを止める | 「新規コメントを無効化」。画面の側だけで止め、チャットの API は判定しない | ステータスを「終了」にする。[PR 587](https://github.com/digitaldemocracy2030/idobata/pull/587) から「公開中」に戻せる |
| AI に渡るテーマの情報 | 題名と説明は渡らない。「AI プロンプト」に書くと、標準の指示文と丸ごと入れ替わる | 題名と説明が渡る |
| テーマの削除（どちらも `ALLOW_DELETE_THEME=true` が要る） | テーマだけが消え、会話と意見は DB に残る | 会話・意見・論点なども消える（`services/themeDeletionService.ts`） |
| 試したテーマの意見 | アクティブを外しても、トップページの最新の意見に出ることがある | — |

両方に共通すること:

- まとめの生成は裏で進み、終わった知らせは出ない
- 意見を 1 件だけ消す API は無い。`main` で非公開にしても、文は DB に残る。「消してほしい」と言われたときの消し方を、先に決めておく必要がある

## 会の進め方への影響

- 論点を見た後にもう一度 AI と話してもらう会では、`main` で「終了」にしてから「公開中」に戻す（[PR 587](https://github.com/digitaldemocracy2030/idobata/pull/587) から）。終了の間にページを開いた人には、読み込み直してもらう
- v1.0 で事前に試すなら、別の環境を使うか、データを消してから本番を迎える
- v1.0 で「会の後に削除します」と約束するなら、DB から消す手順まで用意する

## 手引きの状態

[Issue 566](https://github.com/digitaldemocracy2030/idobata/issues/566) の手引きを、2026-12-24 に [PR 575](https://github.com/digitaldemocracy2030/idobata/pull/575) で出し、同じ日に merge した。本文は本家の[手引き](https://github.com/digitaldemocracy2030/idobata/blob/main/docs/hosting-a-session.md)。`main` の作業がひと段落したので、上の挙動を `dac8160` のコードで確かめ直してから出した。画面では動かしていない。

## Open Questions

- ~~v1.0 でテーマを消してもデータが残ることを、不具合として直すか、文書で注意するだけにするか~~ → v1.0 への修正は v2.0.0 で終わったので、直さない
- 会の時間配分の目安。根拠があるのは [[use-cases]] のサイボウズの例（5 分の対話、数分後に 6 論点）だけ

## Updates

- 2026-12-24: 初回作成
- 2026-12-24: `dac8160` で確かめ直し、論点をまとめて公開することと、「論点まとめ」は公開の後に作れることを足した。手引きの PR を出した
- 2026-12-24: 「終了」から「公開中」に戻せるようになった（[PR 587](https://github.com/digitaldemocracy2030/idobata/pull/587)）ので、直した
- 2026-12-25: 論点を 1 件ずつ選べるようになった（[PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595)）ので、直した。考え方は [[important-points]] に書いた
- 2026-12-29: 論点の文を伏せること（[PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)）と、意見を 1 件ずつ非公開にすること（[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)）を足した
