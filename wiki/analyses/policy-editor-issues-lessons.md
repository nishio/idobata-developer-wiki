---
title: "いどばた政策の Issue（policy-editor ラベル 57 件）から分かったこと"
type: analysis
summary: "本家で policy-editor ラベルが付いた Issue 57 件（2025-04〜07）を全部読み、「AI との対話で政策文書に PR を作る」実験から得た知見として整理した。利用者に Git を見せない、LLM の応答と差分の質、1 会話 = 1 PR の構造、受け手の負荷、意見を言いたいだけの人、の 5 つにまとめ、全件の一覧を残す"
sources:
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - maintenance-status-2026-12-21.md
  - https://github.com/team-mirai/random/pull/25
---

# いどばた政策の Issue（policy-editor ラベル 57 件）から分かったこと

> いどばた政策のコードは 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ移った。文中の「今の main」は、分ける前の本家の main のこと。`policy/backend/…` は、新しい repo では `backend/…` と読み替える。

## 要点

詳しくは下の「分かったこと」の各節。括弧の中は出元の Issue。

1. Git の用語を言い換えても、手順が Git のままだと AI が仕組みを説明してしまい、利用者が混乱する（[Issue 6](https://github.com/digitaldemocracy2030/idobata/issues/6)、[Issue 302](https://github.com/digitaldemocracy2030/idobata/issues/302)、[Issue 308](https://github.com/digitaldemocracy2030/idobata/issues/308)、[Issue 367](https://github.com/digitaldemocracy2030/idobata/issues/367)）→ 1 節
2. tool を順に呼ぶ LLM に進み具合を会話で報告させると、応答が長い手順書になり、飽きたり、終わったと思って離脱したりする。AI が利用者の返事まで書く例もあった（[Issue 303](https://github.com/digitaldemocracy2030/idobata/issues/303)、[Issue 304](https://github.com/digitaldemocracy2030/idobata/issues/304)、[Issue 312](https://github.com/digitaldemocracy2030/idobata/issues/312)、[Issue 328](https://github.com/digitaldemocracy2030/idobata/issues/328)、[Issue 369](https://github.com/digitaldemocracy2030/idobata/issues/369)）→ 2 節
3. AI にファイル全体を書き直させる tool の形では、関係の無い箇所の差分や構造の破壊が起きる。利用者は最後は自分の手で直したがった（[Issue 35](https://github.com/digitaldemocracy2030/idobata/issues/35)、[Issue 352](https://github.com/digitaldemocracy2030/idobata/issues/352)、[Issue 351](https://github.com/digitaldemocracy2030/idobata/issues/351)、[Issue 330](https://github.com/digitaldemocracy2030/idobata/issues/330)、[Issue 5](https://github.com/digitaldemocracy2030/idobata/issues/5)）→ 3 節
4. 「1 つの会話 = 1 つのブランチ = 1 つの PR」の作りでは、話題を変えて別の提案にする、後から直す、自分の提案の行方を追う、のどれもできない（[Issue 329](https://github.com/digitaldemocracy2030/idobata/issues/329)、[Issue 305](https://github.com/digitaldemocracy2030/idobata/issues/305)、[Issue 395](https://github.com/digitaldemocracy2030/idobata/issues/395)、[Issue 314](https://github.com/digitaldemocracy2030/idobata/issues/314)）→ 4 節
5. 誰でも手軽に提案できると、受け手が詰まる。受け手の側の機能を GitHub の PR の上に後から足す案は、ほとんど実現しなかった（[Issue 9](https://github.com/digitaldemocracy2030/idobata/issues/9)、[Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)、[Issue 342](https://github.com/digitaldemocracy2030/idobata/issues/342)、[Issue 343](https://github.com/digitaldemocracy2030/idobata/issues/343)、[Issue 346](https://github.com/digitaldemocracy2030/idobata/issues/346)、[Issue 349](https://github.com/digitaldemocracy2030/idobata/issues/349)、[Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350)、[Issue 345](https://github.com/digitaldemocracy2030/idobata/issues/345)、[Issue 405](https://github.com/digitaldemocracy2030/idobata/issues/405)）→ 5 節
6. 却下の文面は AI に作らせず、意思決定者の言葉として記録し、提案から辿れるようにすべき、という反論があった（[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 347](https://github.com/digitaldemocracy2030/idobata/issues/347)）→ 5 節
7. AI にどれだけ反論させるか（確信度レバー）には、設定の恣意性と、AI も完全には中立になれないという論点がある（[Issue 57](https://github.com/digitaldemocracy2030/idobata/issues/57)）→ 5 節
8. 文面を直したいのではなく、意見を言いたいだけの人がいる（[Issue 7](https://github.com/digitaldemocracy2030/idobata/issues/7)、[Issue 396](https://github.com/digitaldemocracy2030/idobata/issues/396)）→ 6 節
9. 提案の前に文書を読む体験（最初の案内、ページの移動、検索、見出しへのリンク）や、チャットの入力・表示への要望も多い。この中には PR を作る形に依らない不具合も混ざっている（[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)、[Issue 300](https://github.com/digitaldemocracy2030/idobata/issues/300)、[Issue 3](https://github.com/digitaldemocracy2030/idobata/issues/3)、[Issue 348](https://github.com/digitaldemocracy2030/idobata/issues/348)、[Issue 316](https://github.com/digitaldemocracy2030/idobata/issues/316)、[Issue 327](https://github.com/digitaldemocracy2030/idobata/issues/327)、[Issue 398](https://github.com/digitaldemocracy2030/idobata/issues/398)、[Issue 374](https://github.com/digitaldemocracy2030/idobata/issues/374)）→ 7 節
10. tool の呼び出しに MCP サーバーを挟む必要は無かった（[Issue 470](https://github.com/digitaldemocracy2030/idobata/issues/470)）→ 8 節

## このページについて

本家 [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) の Issue のうち、[policy-editor ラベル](https://github.com/digitaldemocracy2030/idobata/issues?q=label%3Apolicy-editor)が付いた 57 件を、2026-12-21 に本文とコメントまで全部読んだ（55 件を読んだ後、開いている Issue をプロダクトごとに仕分けた際に 2 件にラベルが付いた。[[maintenance-status-2026-12-21]]）。これらが前提にしているいどばた政策のコード（GitHub に PR を作る形）は、この先メンテしない可能性が高い。ただし、それだけを理由には close しない（nishio、2026-12-22）。このページは、書いた人たちの観察を「いどばた政策の実験で分かったこと」として残すためのもの。

想定読者は、いどばた政策の後継（[[idobata-bot]] など）を作る人と、AI との対話で文書への意見や提案を集める仕組みを作る人。

### 数字

- 57 件、すべて open（2026-12-21 時点）。起票は 2025-04-22〜2025-07-21（4 月 12 件、5 月 41 件、6 月 3 件、7 月 1 件）。最後のコメントは 2025-06-23
- 起票者: Devin（`devin-ai-integration`）21 件、masatosasano2 19 件、jujunjun110 4 件、Ina299・shingo-ohki 各 2 件、その他 9 人が各 1 件（1 件は起票者の表示が空）。Devin の 21 件は、Slack での人の発言や試用のフィードバックを Devin に起票させたもの
- assignee が付いたのは 3 件だけ（[Issue 342](https://github.com/digitaldemocracy2030/idobata/issues/342)・[Issue 343](https://github.com/digitaldemocracy2030/idobata/issues/343) に jujunjun110、[Issue 375](https://github.com/digitaldemocracy2030/idobata/issues/375) に miyakosis）
- 関連する Issue でラベルが付いていないものが 4 件ある（[Issue 56](https://github.com/digitaldemocracy2030/idobata/issues/56)・[Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)・[Issue 396](https://github.com/digitaldemocracy2030/idobata/issues/396)・[Issue 470](https://github.com/digitaldemocracy2030/idobata/issues/470)、どれも close 済み）。このページでは必要なところで触れる

### いどばた政策とは（前提）

政策の Markdown 文書を GitHub に置き、市民はいどばたのサイトで文書を読みながら AI と話す。AI が代わりにブランチを切ってファイルを書き換え、Draft の PR を作る（[[idobata]]）。チームみらいが 2025-05-17 から参院選 2025 まで使い、約 9,000 件の提案のうち 254 件が政策に取り込まれた（[[idobata-dev-meeting-minutes]]より）。Issue の大半は、この公開の直前と直後に書かれた。

その後、MCP サーバーを経由する構成は [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502)（2026-07-01）で廃止された。「たくさんの人から PR として diff を集める」形そのものも、2025-10 に「政策を磨いていく実際の進み方に合わない」と見直されている（[[slack-idobata-2025-03-to-2026-10]]より）。

## Issue が書かれた 4 つの波

| 時期 | 誰が | 何を見て | Issue |
|---|---|---|---|
| 2025-04-22〜27 | Devin が Slack から起票、jujunjun110 | 東京都AI戦略井戸端会議の提言文書で試した人の感想 | 3〜9、17、18、23、35、57 |
| 2025-05-14〜30 | masatosasano2 ほかボランティア・利用者 | チームみらいでの公開直後に自分で使った体験と、X に出た利用者の声 | 283、284、301〜330、367〜375 |
| 2025-05-21 | jujunjun110 の依頼で Devin が起票 | 公開 2 日で約 1,000 件の PR が来た政策チームの側の困りごと | 342〜353（341 は close 済み） |
| 2025-06 | 利用者、jujunjun110、erichfi | ログイン、検索、PR の優先順位付け | 395、398、405 |

## 分かったこと

### 1. 利用者に Git を見せると混乱する。言い換えだけでは足りない

試用の最初の感想から「マスターがあって、手元に下書きがあって、更新して完了したら PR に、という流れは Git が分かる人にはすっと分かるが、そうでない人は混乱する」が出ていた（[Issue 6](https://github.com/digitaldemocracy2030/idobata/issues/6)）。masatosasano2 は「PR を投げる → 変更提案を申請する」のように、仕組みではなく利用者にとってのアクションの意味で言うことを提案した。用語の言い換えは [PR 12](https://github.com/digitaldemocracy2030/idobata/pull/12)・[PR 295](https://github.com/digitaldemocracy2030/idobata/pull/295)・[PR 296](https://github.com/digitaldemocracy2030/idobata/pull/296)（「レビュー依頼」を「改善提案の投稿」に）で入った。

それでも公開後に同じ種類の指摘が続いた。

- 「レビュー」という語に馴染みが無い（[Issue 308](https://github.com/digitaldemocracy2030/idobata/issues/308)）
- 「あなた専用のスペースにファイルを保存しました」と言われても何のことか分からない（[Issue 367](https://github.com/digitaldemocracy2030/idobata/issues/367)）。ステップは「ブレスト → 変更箇所の文案の推敲 → 変更提案書の推敲」と言い換える案
- 「変更を保存」（commit）と「提案を投稿」（PR）の 2 段の確認が冗長。commit 単位の確認を飛ばして、いきなり PR の状態で推敲させた方がよい（[Issue 302](https://github.com/digitaldemocracy2030/idobata/issues/302)）
- 「✔︎接続済み」や「チャット」の見出しのような、裏側の仕組みを意識させる表示を消す（[Issue 306](https://github.com/digitaldemocracy2030/idobata/issues/306)、[Issue 307](https://github.com/digitaldemocracy2030/idobata/issues/307)）

知見: 語を言い換えても、手順の数と区切り（ブランチに commit してから PR を作る）が Git のままだと、AI がその手順を一つずつ説明し、仕組みが会話に漏れ出す。利用者から見た手順（話す → 文案を直す → 提案を出す）を先に決め、Git の操作はその裏に隠す必要がある（[Issue 6](https://github.com/digitaldemocracy2030/idobata/issues/6)、[Issue 302](https://github.com/digitaldemocracy2030/idobata/issues/302)、[Issue 367](https://github.com/digitaldemocracy2030/idobata/issues/367)）。

### 2. LLM の応答が長く、手順の報告と確認が多すぎる

masatosasano2 は、文言の変更を提案してから PR ができるまでの実際のやり取りを貼っている（[Issue 303](https://github.com/digitaldemocracy2030/idobata/issues/303)、[Issue 304](https://github.com/digitaldemocracy2030/idobata/issues/304)）。利用者が「OK」を 3 回送る間に、AI は「これから〇〇します」「〇〇しました」「△△します」を 1 通にまとめて返し、最後に「これで一連の作業は完了です」と言う。指摘されたリスクは、途中で飽きること、途中で完了したと思って離脱すること。

- 選択肢の無い質問（「たたき台を提案してもよろしいでしょうか？」）は聞かずに進める（[Issue 312](https://github.com/digitaldemocracy2030/idobata/issues/312)）
- 計画と結果を 1 通に混ぜない。手順ごとに返すか、結果が出てから過去形でまとめて報告する（[Issue 304](https://github.com/digitaldemocracy2030/idobata/issues/304)）
- 今どの段階にいて、いつ終わるかをチャットの外にステップバーで出す（[Issue 369](https://github.com/digitaldemocracy2030/idobata/issues/369)、[Issue 303](https://github.com/digitaldemocracy2030/idobata/issues/303)）
- AI の台詞と政策文書の引用の見た目を分ける（[Issue 368](https://github.com/digitaldemocracy2030/idobata/issues/368)）。変更後のファイル全文がチャットに出てくることもあった
- AI が質問した直後に「はい、その方向で問題ありません」と利用者の返事まで書いてしまう（[Issue 328](https://github.com/digitaldemocracy2030/idobata/issues/328)）。[Issue 303](https://github.com/digitaldemocracy2030/idobata/issues/303) の例にも、AI の応答の中に「はい、そのタイトルと説明文で結構です。素晴らしいですね！」が混ざっている
- 同じ例で、AI が「1000文字以上になるように、できるだけ詳しく書きました」と書いている。PR の説明文の長さについての指示を、AI がそのまま利用者に話してしまったように見える（推測。当時のプロンプトは確かめていない）
- OpenRouter のエラーメッセージがそのまま表示された。もう一度「OK」を送ると続きから再開できた（[Issue 309](https://github.com/digitaldemocracy2030/idobata/issues/309)）。運用の振り返りでも、生のエラーメッセージが利用者に出たことが挙がっている（[[slack-idobata-2025-03-to-2026-10]]より）
- PR の本文がコードブロックになり、横スクロールで Markdown を読むことになった（[Issue 320](https://github.com/digitaldemocracy2030/idobata/issues/320)）。利用者は Markdown の記法を知らない前提で作る

知見: tool を順に呼ぶ LLM に、手順の進み具合を会話で報告させると、会話が手順書になる。進み具合は UI に出し、会話は中身（何をどう直すか）に使う方がよい（[Issue 303](https://github.com/digitaldemocracy2030/idobata/issues/303)、[Issue 304](https://github.com/digitaldemocracy2030/idobata/issues/304)、[Issue 369](https://github.com/digitaldemocracy2030/idobata/issues/369)）。

### 3. AI がファイル全体を書き直すので、差分が大きく、壊れやすい

PR を受ける側から最初に出た不満は差分の大きさだった。

- 無駄な差分が多い。元の文を尊重するようにプロンプトを変えたい（[Issue 35](https://github.com/digitaldemocracy2030/idobata/issues/35)）
- 本題と関係の無い箇所にキリル文字が入る、ページの末尾に空行が足される（[Issue 352](https://github.com/digitaldemocracy2030/idobata/issues/352)）。末尾に `---` が入る問題は [PR 340](https://github.com/digitaldemocracy2030/idobata/pull/340) で直した（[Issue 56](https://github.com/digitaldemocracy2030/idobata/issues/56)）
- 見出しの構造を壊す PR が出る（[Issue 351](https://github.com/digitaldemocracy2030/idobata/issues/351)）
- 長文を貼り付けると、元の文書の大半が書き換えられる（[Issue 330](https://github.com/digitaldemocracy2030/idobata/issues/330)）
- PR を作るときにファイルが重複することが確率的に起きる（[Issue 284](https://github.com/digitaldemocracy2030/idobata/issues/284)）。PR の Draft が確実に保存されない（[Issue 23](https://github.com/digitaldemocracy2030/idobata/issues/23)）

ファイルを書き換える tool（`upsert_file_and_commit`）は、MCP をやめた今の main でも、ファイルのパスとブランチ名と**ファイルの中身全体**を受け取る形のまま（`policy/backend/src/tools/upsertFile.ts`）。LLM は 1 行を直すためにもファイル全体を出し直すので、関係の無い箇所が揺れる。プロンプトで「元の文を尊重しろ」と言うより、置換や patch の形で変更箇所だけを渡す tool にする方が根本的な対策になる（考察。Issue ではプロンプトの調整が提案されていた: [Issue 35](https://github.com/digitaldemocracy2030/idobata/issues/35)、[Issue 351](https://github.com/digitaldemocracy2030/idobata/issues/351)、[Issue 352](https://github.com/digitaldemocracy2030/idobata/issues/352)）。

利用者の側の要望は逆向きで、AI が直した文を最後は自分の手で直したい、というものだった。「チャットで 70 点に持っていくのはスムーズだが、80 点、90 点と磨くほどタイパが悪くなる」（[Issue 5](https://github.com/digitaldemocracy2030/idobata/issues/5)）。どこが変わったかが分かること（[Issue 4](https://github.com/digitaldemocracy2030/idobata/issues/4)、[Issue 310](https://github.com/digitaldemocracy2030/idobata/issues/310)、[Issue 283](https://github.com/digitaldemocracy2030/idobata/issues/283)）も繰り返し求められた。

### 4. 「1 つの会話 = 1 つのブランチ = 1 つの PR」が体験を縛る

- 1 つの会話で PR を作った後に別の話題を話すと、別の PR にできない。AI 自身が「この作業スペースから別の提案をすぐ作るのは難しい」と説明し、1 つの大きな提案にまとめる方を勧めた（[Issue 329](https://github.com/digitaldemocracy2030/idobata/issues/329)）
- 話題を変える方法、会話を閉じる方法が分からない。リロードすれば新しくなるが分かりにくい（[Issue 305](https://github.com/digitaldemocracy2030/idobata/issues/305)）
- 一度出した PR を、後で情報が増えたときに直したい。それにはログインが要る（[Issue 395](https://github.com/digitaldemocracy2030/idobata/issues/395)）
- 自分の過去の提案と AI との対話を見返したい（[Issue 314](https://github.com/digitaldemocracy2030/idobata/issues/314)）
- 提案者の名前の書き方が PR ごとにばらばら（「〇〇さん提案」「by 〇〇」など）で、PR の一覧を見た有権者が不審に思う。名前はタイトルではなく本文の末尾に揃えたい。一方で shingo-ohki は「自分の意見が反映された」と分かる仕組みは別に要ると書いた（[Issue 311](https://github.com/digitaldemocracy2030/idobata/issues/311)）

知見: 利用者・会話・ブランチ・PR の対応を最初にどう決めるかで、話題の切り替え、後からの修正、自分の提案の行方を追うことの可否がすべて決まる。ログインが無い形では、提案した人は自分の提案の行方を追えない（[Issue 329](https://github.com/digitaldemocracy2030/idobata/issues/329)、[Issue 395](https://github.com/digitaldemocracy2030/idobata/issues/395)、[Issue 314](https://github.com/digitaldemocracy2030/idobata/issues/314)）。これは運用の振り返りの「提案した側に何も返らない」「提案した人が自分の提案の行方を追えない」と同じ結論（[[idobata-dev-meeting-minutes]]より）。

### 5. 入口を広げると、受け手が詰まる

試用の段階から「誰でも手軽に PR が作れすぎて、レビュアーの負担と conflict が心配」と書かれていた（[Issue 9](https://github.com/digitaldemocracy2030/idobata/issues/9)）。公開 2 日で約 1,000 件の PR が来て、政策チームの側の Issue が一度に立った（[Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)〜[Issue 353](https://github.com/digitaldemocracy2030/idobata/issues/353)）。

| 困りごと | 出た案 | その後 |
|---|---|---|
| 担当の PR が見つからない | トピックのラベルを自動で付ける（[Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)） | チームみらいの側の repo に入り（[team-mirai/random の PR 36](https://github.com/team-mirai/random/pull/36)）、close。本家には入っていない（[[old-branches-2026-12-25]]） |
| README への PR が多すぎる | 内容から対象のファイルを選ぶ（[Issue 342](https://github.com/digitaldemocracy2030/idobata/issues/342)） | 設計書だけ merge（[PR 354](https://github.com/digitaldemocracy2030/idobata/pull/354)、[PR 359](https://github.com/digitaldemocracy2030/idobata/pull/359)）。Devin の実装の PR は close |
| 提案の妥当性を確かめるのが大変 | `/research` のコメントでファクトチェック（コンテキストリサーチ）を走らせる（[Issue 343](https://github.com/digitaldemocracy2030/idobata/issues/343)、[Issue 17](https://github.com/digitaldemocracy2030/idobata/issues/17)） | 設計書だけ merge（[PR 334](https://github.com/digitaldemocracy2030/idobata/pull/334)、[PR 357](https://github.com/digitaldemocracy2030/idobata/pull/357)）。masatosasano2 が手法ごとの精度を比べる実験の repo を作った |
| 似た PR が乱立し、同じレビューを繰り返す | 過去の PR を RAG にして、似た PR を出す（[Issue 346](https://github.com/digitaldemocracy2030/idobata/issues/346)、[Issue 349](https://github.com/digitaldemocracy2030/idobata/issues/349)） | 手つかず |
| どれから見るか決められない | PR の性質（軽い修正・追加・大きな変更）でラベルを付ける（[Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350)） | コメントでは、チームみらい側の repo で解決済みとされた。ただしその PR は、同じ節を変える PR をまとめるもので、性質の分類は入っていない（下を参照） |
| 通るはずの無い PR を AI が作る | 受け入れる・受け入れない PR のガイドラインを政策チームが言葉にし、公開して AI に積む（[Issue 345](https://github.com/digitaldemocracy2030/idobata/issues/345)） | 手つかず |
| 却下の説明が大変 | 却下の文面を AI に作らせる（[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 347](https://github.com/digitaldemocracy2030/idobata/issues/347)） | 下の反論を参照 |
| 約 2,000 件が open のまま | Connection-Oriented Cluster Match の二次投票で、立場の違う人から支持される PR を上に出す（[Issue 405](https://github.com/digitaldemocracy2030/idobata/issues/405)） | 手つかず |

[Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350) には、masatosasano2 が 2025-05-26 に「[team-mirai/random の PR 25](https://github.com/team-mirai/random/pull/25) で解決済みと思われる」とコメントした。team-mirai/random は「独立した repo にするほどでもないもの」を置く公開の repo。PR 25 は Devin が作り、2025-05-25 に nishio が merge した。本文によれば、policy の repo にあった PR の分析ツールを移したもの。中身は `pr_analysis/` の Python スクリプト 2 本（`pr_section_analyzer_final.py`、教育ラベルの PR に絞った `education_pr_analyzer.py`）とサンプルのレポートだった。各 PR の diff の行番号を、Markdown の見出し（「ステップ１」のような日本語の節番号を含む）の木に当てはめる。それで PR がどの節を変えているかを出し、同じ節を変える PR をまとめる。LLM は使わない。

Issue 350 が求めた「軽い表現の修正」「文言の追加」「大規模な変更」の分類と、技術的な修正を別にする機能は、PR 25 には入っていない。同じディレクトリにある `content_classifier.py`（2025-05-20）は、README への PR を OpenRouter の LLM で政策分野（教育、経済財政など）に分ける。これも分野で分けるもので、性質で分けるものではない。つまり PR 25 は、Issue 350 の提案よりも、似た PR をまとめる案（[Issue 346](https://github.com/digitaldemocracy2030/idobata/issues/346)、[Issue 349](https://github.com/digitaldemocracy2030/idobata/issues/349)）に近い。今の main のいどばた政策（`policy/backend`）にも、PR にラベルを付ける処理は無い（b53e05b で確かめた）。

議論として残す価値があるもの:

- **却下の言葉は誰のものか**。[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18) に masatosasano2 が反対した。却下の文面を AI が作るのは行政・政治家には便利だが、市民から見れば「却下の根拠が意思決定者の意見として記録される」ことが民主主義にとって大事。大量の PR をまとめ、意思決定者がまとめて却下する旨を自分の言葉で書き、その経緯を各 PR から辿れるようにする方がよい
- **ファクトチェックはどこまで解くか**。Okayuh は、AI のファクトチェックで解ける割合を政策担当は見ておくべきで、足りなければ人手で当たる案もある、と書いた。別の利用者からは「対話で言語化を手伝ってくれるが、その提案がすでに政府で実施済みだとは教えてくれない」という声があり、ファクトチェックを提案する側でも使えるとよいとされた（[Issue 343](https://github.com/digitaldemocracy2030/idobata/issues/343)）
- **AI はどれだけ反論するか**。安野の発案で「確信度レバー」が起票された（[Issue 57](https://github.com/digitaldemocracy2030/idobata/issues/57)）。運営の確信度が低いうちは提案を広く集め、高くなったら AI に強めに反論させる。議論の中で、これは「棄却」ではなく「聞き続ける」と「提案を作る」の確率の配分だと整理された。配分を変えることの恣意性、事実と意見は切り分けられず AI も運営が入れた現時点の案という立場に乗っている（完全に無色にはなれない）こと、炎上の可能性が論点として残った
- **優先順位付けと本人確認**（[Issue 405](https://github.com/digitaldemocracy2030/idobata/issues/405)）。erichfi は、X のいいね（多くが 2〜5）で優先順位を付けようとしていた状況を見て提案した。tkgshn が識別子を何にするかを問い、erichfi は、多様な支持を測る方式なら偽アカウントは一つの立場を強めるだけで点数は上がりにくい、関係する人の範囲を緩く区切るなら台湾の Join のような SMS 認証、と答えた。nishio は、チームみらいの側で PR 全体を LLM に読ませて分析する仕組みができつつあり、福祉のカテゴリを足したいという依頼に $10 でレポートが作れたと書いた（[team-mirai-volunteer/policy-pr-hub](https://github.com/team-mirai-volunteer/policy-pr-hub) の実験）

知見: これらの案はどれも「GitHub の PR の上に後から機能を足す」形で、本家には入らなかった。[Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341) のラベル付けは、チームみらいの側の repo で作られた。kuboon は 2025-10 に「AI が PR を参照するのは GitHub API の設計上現実的でない、だから要望を保存する DB を用意する」と書いている（[[slack-idobata-2025-03-to-2026-10]]より）。受け手の側の機能（似た提案をまとめる、優先順位を付ける、却下の経緯を残す）は、提案を自前の DB に持っている方が作りやすい（[Issue 346](https://github.com/digitaldemocracy2030/idobata/issues/346)、[Issue 349](https://github.com/digitaldemocracy2030/idobata/issues/349)、[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 405](https://github.com/digitaldemocracy2030/idobata/issues/405)）。

### 6. 文面を直したいのではなく、意見を言いたいだけの人がいる

最初の試用で「文面を直す提案は敷居が高い。ご意見承りました、善処します、のような受け取り方は無いのか」「ちょっと意見してみたいだけ」という声が出ていた（[Issue 7](https://github.com/digitaldemocracy2030/idobata/issues/7)）。Slack でも試作の時点から「意見を言いたいだけの会話が残らない」が懸念だった（[[slack-idobata-2025-03-to-2026-10]]より）。公開後には、意見を交わして深める場が無いので、利用者は履歴を辿りにくい LINE のオープンチャットなどを代わりに使っている、という指摘もあった（[Issue 396](https://github.com/digitaldemocracy2030/idobata/issues/396)。kuboon が「検索は組み込まない。議論を深める方法は別に考える」として close）。

これは、2025-12 の新しい構想（叩き台の文書を熟知した AI と対話し、意見や改善案を整形して保存する。文書への PR の作成は需要が薄いので外す）にそのままつながっている（[[slack-idobata-2025-03-to-2026-10]]、[[idobata-bot]]）。

### 7. 文書を読む体験の要望

提案する前に、まず文書を読む。その体験への要望も多かった。

- 初めての人が何をすればよいか分からない。最初からチャットに問いかけが出ているとよい（[Issue 3](https://github.com/digitaldemocracy2030/idobata/issues/3)）→ 最初のメッセージを環境変数で設定する [PR 403](https://github.com/digitaldemocracy2030/idobata/pull/403)
- 複数のページがあることに気づかない、ページを順に読めない（[Issue 348](https://github.com/digitaldemocracy2030/idobata/issues/348)、[Issue 316](https://github.com/digitaldemocracy2030/idobata/issues/316)）→ ハンバーガーメニューのディレクトリ [PR 404](https://github.com/digitaldemocracy2030/idobata/pull/404)。「次へ」「戻る」は手つかず
- 話題がどのページにあるか探せない（[Issue 327](https://github.com/digitaldemocracy2030/idobata/issues/327)、[Issue 398](https://github.com/digitaldemocracy2030/idobata/issues/398)。jujunjun110 は Algolia などの契約も可能と書いた）→ 全体を検索する [PR 427](https://github.com/digitaldemocracy2030/idobata/pull/427) は merge されず、2026-12-21 に close（[[maintenance-status-2026-12-21]]）
- 見出しへのリンクで飛べず、ページの先頭に戻される（[Issue 374](https://github.com/digitaldemocracy2030/idobata/issues/374)。`rehype-slug` を入れる案）。今の main（b53e05b）でも直っていない（コードを読んで判断した。動かしてはいない）。文書を表示する `policy/frontend/src/components/ui/MarkdownViewer.tsx` の rehype プラグインは `rehype-raw`・`rehype-sanitize`・`rehype-highlight` だけで、見出しに `id` を振るもの（`rehype-slug` など）はどの package.json にも無い。このファイルは 2025-05-14（21bea1e）の後はファイルの移動しかしていない。直すときに当たりそうなことが 3 つある。`rehype-sanitize` の既定のスキーマは `id` の頭に `user-content-` を付ける（[hast-util-sanitize の schema.js](https://github.com/syntax-tree/hast-util-sanitize/blob/main/lib/schema.js) の `clobberPrefix`）。同じファイルは `a` をすべて `target="_blank"` で描くので、文書の中の `#見出し` へのリンクは新しいタブで開く。文書は GitHub から後で読み込まれるので、ページを開いた時点では見出しがまだ無く、ブラウザの自動のスクロールは効かない（推測。読み込み後に自分でスクロールする処理が要りそう）
- 文章を読むのが大変なので図にしてほしい（[Issue 317](https://github.com/digitaldemocracy2030/idobata/issues/317)）、提案を SNS で共有したい（[Issue 326](https://github.com/digitaldemocracy2030/idobata/issues/326)）、パネルの幅とタブ（[Issue 8](https://github.com/digitaldemocracy2030/idobata/issues/8)）、いどばたビジョンに合わせたデザイン（[Issue 353](https://github.com/digitaldemocracy2030/idobata/issues/353)。YoshihisaSaitou が Figma を作った。その後 shadcn/ui とデザインの土台が入った: [PR 378](https://github.com/digitaldemocracy2030/idobata/pull/378)、[PR 379](https://github.com/digitaldemocracy2030/idobata/pull/379)）
- チャットに入力した全角の中点の箇条書きの改行が潰れる（[Issue 301](https://github.com/digitaldemocracy2030/idobata/issues/301)）。今の main でも起きるはず（コードを読んで判断した）。`policy/frontend/src/components/chat/ChatPanel.tsx` は、利用者の発言も AI の応答と同じ `MarkdownViewer` で Markdown として描く。Markdown では行の中の 1 つの改行は空白として扱われる。そのため `- ` で始まる行はリストになって改行が残り、`・` で始まる行は 1 つの段落につながる。Issue に付いた 2 枚のスクリーンショットの違いはこれで説明がつく。改行を `<br>` にする `remark-breaks` も、CSS の `white-space: pre-wrap` も入っていない。`ChatPanel.tsx` には「MarkdownViewer が整形するので whitespace-pre-wrap を外した」というコメントが残っている。直すなら、利用者の発言だけをプレーンテキストとして改行を残して描くか、`remark-breaks` を足す（考察）
- スマホでチャット欄の高さを変えたい。低すぎるとチャットが、高すぎると文書が読みにくい（[Issue 300](https://github.com/digitaldemocracy2030/idobata/issues/300)。shadcn/ui の Resizable を使う案）
- Mac の Safari で、日本語の変換を確定する Enter でメッセージが送信されてしまう。Chrome では起きない（[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)。2025-07-21）。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直り、431 とビジョンの [Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524) は close した（2026-12-23 merge）。Mac の Safari 18.6（macOS 15.8.3、標準の日本語入力）の実機で、直す前は政策・ビジョンとも確定の Enter で送信され、直した後はどちらも送信されず次の Enter で送信されることを確かめた（2026-12-23）。ビジョンの直した後の回で取ったログでは、確定の Enter は `compositionend` の後に `isComposing` が false、`keyCode` が 229 で届いた。以下は直す前に書いた記録。いどばた政策のチャット入力（`policy/frontend/src/components/chat/ChatPanel.tsx` の `handleKeyDown`）は `event.nativeEvent.isComposing` だけで判定している。git blame では、この判定は 2025-04 から変わっていない（8cf2799 など）。Issue の後に入力の判定を変えた commit は無い。いどばたビジョンにも同じ判定がある。トップページの入力欄 `vision/frontend/src/components/ChatInput.tsx`（`AppLayout.tsx` が使う）も、テーマと問いのページに浮かぶチャット `vision/frontend/src/components/chat/common/ChatSheet.tsx`（`FloatingChat` から使う）も、`isComposing` と `nativeEvent.isComposing` を見るだけ。どちらも 2025-04〜05 に入った判定（ChatSheet は b4f4eb1「IME の確定で送信しない」）。Safari では確定の Enter の keydown が `compositionend` の後に届き、`isComposing` が false になる（`keyCode` は 229 になる）ことが一般に知られている。なのでビジョンでも起きる可能性が高い（推測）。Issue には、ブラウザごとに分けるか、`compositionstart`〜`compositionend` を見張る案が書かれている。本家の Issue を「Safari」「IME」「日本語入力」で検索しても、ビジョンについての同じ報告は無かった（2026-12-21）

### 8. 技術の小さな発見

- OpenRouter に渡す tools の `description` が空だった（[Issue 375](https://github.com/digitaldemocracy2030/idobata/issues/375)）→ [PR 376](https://github.com/digitaldemocracy2030/idobata/pull/376) で merge。今の main の tool 定義には説明が入っている
- tool の呼び出しに MCP サーバーを挟む必要は無かった。LLM の `tool_calls` に必要な情報は全部あるので、backend から直接 octokit を呼べばよい（[Issue 470](https://github.com/digitaldemocracy2030/idobata/issues/470)）→ [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) で MCP 機構を廃止

## Issue の書き方について

- masatosasano2 の 19 件は、タイトルを「〜できるように、〜する」と目的から書き、実際のやり取りの抜き書きやスクリーンショットを付けている。何が起きたかが残っているので、コードが変わっても知見として読める
- Devin が Slack から起票した Issue は、元の発言の引用と優先度が付いていて読みやすい。一方で、jujunjun110 の 2025-04-23 の 3 件（[Issue 17](https://github.com/digitaldemocracy2030/idobata/issues/17)、[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 23](https://github.com/digitaldemocracy2030/idobata/issues/23)）は本文が空で、タイトルしか残っていない
- 2025-06 を過ぎてから、これらの Issue は誰にも整理されなかった。チームみらいでの運用が 2025-07 に終わり、いどばた政策の機能の開発が止まった時期と重なる（[[slack-idobata-2025-03-to-2026-10]]より）

## 後継を作る人へ

上の知見を、後継の設計で確かめることの一覧にした。

1. 利用者から見た手順を先に決め、Git などの保存の仕組みを会話に出さない。進み具合は UI に出す（[Issue 6](https://github.com/digitaldemocracy2030/idobata/issues/6)、[Issue 367](https://github.com/digitaldemocracy2030/idobata/issues/367)、[Issue 369](https://github.com/digitaldemocracy2030/idobata/issues/369)）
2. 文書を直す tool は変更箇所だけを渡す形にし、差分が小さく、構造が壊れないようにする。最後は利用者が手で直せるようにする（[Issue 35](https://github.com/digitaldemocracy2030/idobata/issues/35)、[Issue 352](https://github.com/digitaldemocracy2030/idobata/issues/352)、[Issue 351](https://github.com/digitaldemocracy2030/idobata/issues/351)、[Issue 5](https://github.com/digitaldemocracy2030/idobata/issues/5)）
3. 利用者・会話・提案の対応を決める。1 つの会話から複数の提案を出せるか、後から提案を直せるか、提案した人が行方を追えるか（[Issue 329](https://github.com/digitaldemocracy2030/idobata/issues/329)、[Issue 395](https://github.com/digitaldemocracy2030/idobata/issues/395)、[Issue 314](https://github.com/digitaldemocracy2030/idobata/issues/314)）
4. 文面を直す提案だけでなく、意見を言うだけの入口を用意する（[Issue 7](https://github.com/digitaldemocracy2030/idobata/issues/7)、[Issue 396](https://github.com/digitaldemocracy2030/idobata/issues/396)）
5. 提案を自前の DB に持ち、受け手の側の機能（似た提案をまとめる、優先順位を付ける、受け入れの基準を公開する）を最初から設計に入れる（[Issue 346](https://github.com/digitaldemocracy2030/idobata/issues/346)、[Issue 349](https://github.com/digitaldemocracy2030/idobata/issues/349)、[Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350)、[Issue 345](https://github.com/digitaldemocracy2030/idobata/issues/345)、[Issue 405](https://github.com/digitaldemocracy2030/idobata/issues/405)）
6. 却下や採用の判断の言葉は、意思決定者のものとして記録し、提案から辿れるようにする（[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 347](https://github.com/digitaldemocracy2030/idobata/issues/347)）
7. AI がどれだけ反論するか、何を事実として扱うかは、運営が設定し、その設定を公開する前提で考える（[Issue 57](https://github.com/digitaldemocracy2030/idobata/issues/57)、[Issue 343](https://github.com/digitaldemocracy2030/idobata/issues/343)）
8. 本家の文書の表示やチャットの入力の部品を流用するなら、見出しへのリンク、利用者の発言の改行、Safari の日本語入力の確定の Enter を最初に確かめる。見出しへのリンクと改行は今の main で直っていない（コードから判断）。Safari の Enter は [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直った（7 節。[Issue 374](https://github.com/digitaldemocracy2030/idobata/issues/374)、[Issue 301](https://github.com/digitaldemocracy2030/idobata/issues/301)、[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)）

## 全件の一覧

番号順。「扱い」は 2026-12-21 時点（close したものは 2026-12-22）。「節」は上の分類の番号。

| Issue | 起票 | 要旨 | 節 | 扱い |
|---|---|---|---|---|
| [3](https://github.com/digitaldemocracy2030/idobata/issues/3) | Devin 04-22 | 初めての人へのガイダンス | 7 | [PR 403](https://github.com/digitaldemocracy2030/idobata/pull/403) で最初のメッセージ。解決済みとして close |
| [4](https://github.com/digitaldemocracy2030/idobata/issues/4) | Devin 04-22 | 文書の変更箇所と diff を見せる | 3 | 手つかず |
| [5](https://github.com/digitaldemocracy2030/idobata/issues/5) | Devin 04-22 | PR を出す前に手で編集したい | 3 | 手つかず |
| [6](https://github.com/digitaldemocracy2030/idobata/issues/6) | Devin 04-22 | Git の知識が要り混乱する | 1 | [PR 12](https://github.com/digitaldemocracy2030/idobata/pull/12)・[PR 295](https://github.com/digitaldemocracy2030/idobata/pull/295) で言い換え |
| [7](https://github.com/digitaldemocracy2030/idobata/issues/7) | Devin 04-22 | 文書の修正以外のフィードバックも受けたい | 6 | 後継の構想へ |
| [8](https://github.com/digitaldemocracy2030/idobata/issues/8) | Devin 04-22 | パネルの幅とタブの切り替え | 7 | 手つかず |
| [9](https://github.com/digitaldemocracy2030/idobata/issues/9) | Devin 04-22 | PR が手軽に作れすぎる | 5 | 運用で顕在化 |
| [17](https://github.com/digitaldemocracy2030/idobata/issues/17) | jujunjun110 04-23 | PR の自動ファクトチェック（本文なし） | 5 | 343 の重複として close |
| [18](https://github.com/digitaldemocracy2030/idobata/issues/18) | jujunjun110 04-23 | 却下の文言を AI が作る（本文なし） | 5 | 反論あり。347 と重複 |
| [23](https://github.com/digitaldemocracy2030/idobata/issues/23) | jujunjun110 04-23 | PR の Draft が確実に保存されない（本文なし） | 3 | 手つかず |
| [35](https://github.com/digitaldemocracy2030/idobata/issues/35) | Devin 04-26 | 差分を最小化する | 3 | 手つかず |
| [57](https://github.com/digitaldemocracy2030/idobata/issues/57) | Devin 04-27 | 確信度レバー | 5 | 議論のみ |
| [283](https://github.com/digitaldemocracy2030/idobata/issues/283) | Ina299 05-14 | ブランチに commit が入ったら右の下書きも更新 | 3 | 手つかず |
| [284](https://github.com/digitaldemocracy2030/idobata/issues/284) | Ina299 05-14 | PR を作るときにファイルが重複する | 3 | 手つかず |
| [300](https://github.com/digitaldemocracy2030/idobata/issues/300) | ttizze 05-16 | スマホでチャット欄の高さを変えたい | 7 | 手つかず（後からラベル） |
| [301](https://github.com/digitaldemocracy2030/idobata/issues/301) | masatosasano2 05-16 | 入力したテキストの改行が潰れる | 7 | 手つかず。今の main でも起きるはず（コードから判断） |
| [302](https://github.com/digitaldemocracy2030/idobata/issues/302) | masatosasano2 05-16 | commit と PR の 2 段の説明が分かりにくい | 1 | 手つかず |
| [303](https://github.com/digitaldemocracy2030/idobata/issues/303) | masatosasano2 05-16 | PR までの手順と文章が長い | 2 | 手つかず |
| [304](https://github.com/digitaldemocracy2030/idobata/issues/304) | masatosasano2 05-16 | 1 通に計画と結果が混ざる | 2 | 手つかず |
| [305](https://github.com/digitaldemocracy2030/idobata/issues/305) | masatosasano2 05-16 | 話題を変えるボタン | 4 | 手つかず |
| [306](https://github.com/digitaldemocracy2030/idobata/issues/306) | masatosasano2 05-16 | 「接続済み」はエラーのときだけ出す | 1 | 解決済みとして close（「接続済み」は 0bc166a、2025-06-01 で無くなっていた） |
| [307](https://github.com/digitaldemocracy2030/idobata/issues/307) | masatosasano2 05-16 | 「チャット」の見出しを消す | 1 | 手つかず |
| [308](https://github.com/digitaldemocracy2030/idobata/issues/308) | masatosasano2 05-16 | 「レビュー」を言い換える | 1 | 手つかず |
| [309](https://github.com/digitaldemocracy2030/idobata/issues/309) | masatosasano2 05-16 | OpenRouter のエラーをそのまま出さない | 2 | 手つかず |
| [310](https://github.com/digitaldemocracy2030/idobata/issues/310) | masatosasano2 05-16 | 変更箇所をハイライトする | 3 | 手つかず |
| [311](https://github.com/digitaldemocracy2030/idobata/issues/311) | masatosasano2 05-16 | 提案者の名前の書き方を揃える | 4 | 手つかず |
| [312](https://github.com/digitaldemocracy2030/idobata/issues/312) | masatosasano2 05-16 | 選択肢の無い質問を省く | 2 | 手つかず |
| [314](https://github.com/digitaldemocracy2030/idobata/issues/314) | masatosasano2 05-16 | 対話ログを見返せるようにする | 4 | 手つかず |
| [316](https://github.com/digitaldemocracy2030/idobata/issues/316) | onori 05-16 | 文書に「次へ」「戻る」 | 7 | 手つかず |
| [317](https://github.com/digitaldemocracy2030/idobata/issues/317) | masatosasano2 05-16 | ページを図にする | 7 | 手つかず |
| [320](https://github.com/digitaldemocracy2030/idobata/issues/320) | nishio 05-16 | PR の本文がコードブロックになる | 2 | 手つかず |
| [326](https://github.com/digitaldemocracy2030/idobata/issues/326) | masatosasano2 05-17 | PR のリンクと SNS のシェアボタン | 7 | 手つかず |
| [327](https://github.com/digitaldemocracy2030/idobata/issues/327) | masatosasano2 05-17 | ページを横断して検索 | 7 | [PR 427](https://github.com/digitaldemocracy2030/idobata/pull/427) は close |
| [328](https://github.com/digitaldemocracy2030/idobata/issues/328) | shingo-ohki 05-17 | AI が利用者の返事まで書く | 2 | 手つかず |
| [329](https://github.com/digitaldemocracy2030/idobata/issues/329) | shingo-ohki 05-17 | 1 つの会話から別の PR を作れない | 4 | 手つかず |
| [330](https://github.com/digitaldemocracy2030/idobata/issues/330) | neetfreeter 05-17 | 長文を貼ると元の文書の大半が書き換わる | 3 | 手つかず |
| [342](https://github.com/digitaldemocracy2030/idobata/issues/342) | Devin 05-21 | 適切なファイルに PR を作る | 5 | 設計書のみ |
| [343](https://github.com/digitaldemocracy2030/idobata/issues/343) | Devin 05-21 | コンテキストリサーチ | 5 | 設計書のみ |
| [344](https://github.com/digitaldemocracy2030/idobata/issues/344) | Devin 05-21 | `/rewrite` で書きっぷりを直す | 5 | 本文に「Devin に頼めばよいので実装は不要でもよい」 |
| [345](https://github.com/digitaldemocracy2030/idobata/issues/345) | Devin 05-21 | 受け入れのガイドラインを AI に積む | 5 | 手つかず |
| [346](https://github.com/digitaldemocracy2030/idobata/issues/346) | Devin 05-21 | 提案者に似た PR を見せる | 5 | 手つかず |
| [347](https://github.com/digitaldemocracy2030/idobata/issues/347) | Devin 05-21 | 却下の文章を作る | 5 | 18 の重複として close |
| [348](https://github.com/digitaldemocracy2030/idobata/issues/348) | Devin 05-21 | ページ構造のナビゲーション | 7 | [PR 404](https://github.com/digitaldemocracy2030/idobata/pull/404)。解決済みとして close |
| [349](https://github.com/digitaldemocracy2030/idobata/issues/349) | Devin 05-21 | レビュアーに似た PR を見せる | 5 | 手つかず |
| [350](https://github.com/digitaldemocracy2030/idobata/issues/350) | Devin 05-21 | PR の性質で分類する | 5 | チームみらい側で解決とのコメント。その [PR](https://github.com/team-mirai/random/pull/25) は節ごとに PR をまとめるもので、性質の分類は無い |
| [351](https://github.com/digitaldemocracy2030/idobata/issues/351) | Devin 05-21 | 文書の構造を壊さない | 3 | 手つかず |
| [352](https://github.com/digitaldemocracy2030/idobata/issues/352) | Devin 05-21 | 関係ない箇所の差分（キリル文字、末尾の空行） | 3 | 手つかず |
| [353](https://github.com/digitaldemocracy2030/idobata/issues/353) | Devin 05-21 | デザインをいどばたビジョンに合わせる | 7 | 2025-05-31 のデザインの PR 群 |
| [367](https://github.com/digitaldemocracy2030/idobata/issues/367) | masatosasano2 05-22 | commit や PR を直接説明しない | 1 | 手つかず |
| [368](https://github.com/digitaldemocracy2030/idobata/issues/368) | masatosasano2 05-22 | 文書の引用の見た目を変える | 2 | Devin の [PR 370](https://github.com/digitaldemocracy2030/idobata/pull/370) は close |
| [369](https://github.com/digitaldemocracy2030/idobata/issues/369) | masatosasano2 05-22 | 手順をステップバーで見せる | 2 | 手つかず |
| [374](https://github.com/digitaldemocracy2030/idobata/issues/374) | machidatomohiko 05-26 | 見出しへのリンクで飛べない | 7 | 手つかず。今の main でも見出しに `id` が無い |
| [375](https://github.com/digitaldemocracy2030/idobata/issues/375) | miyakosis 05-30 | tools の `description` を渡す | 8 | [PR 376](https://github.com/digitaldemocracy2030/idobata/pull/376) で merge。解決済みとして close |
| [395](https://github.com/digitaldemocracy2030/idobata/issues/395) | （表示なし） 06-05 | ログインして出した PR を直す | 4 | 手つかず |
| [398](https://github.com/digitaldemocracy2030/idobata/issues/398) | jujunjun110 06-10 | 文書の検索 | 7 | 327 の重複として close |
| [405](https://github.com/digitaldemocracy2030/idobata/issues/405) | erichfi 06-17 | 多元的な二次投票で PR に優先順位 | 5 | 議論のみ |
| [431](https://github.com/digitaldemocracy2030/idobata/issues/431) | kurokawamomo 07-21 | Safari で日本語の確定の Enter で送信される | 7 | 後からラベル。ビジョンの 2 つの入力欄にも同じ判定があり、ビジョンの [Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524) として立て直した。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で両方とも直り、解決済みとして close（2026-12-23）。Mac の Safari の実機で確かめた |

## Open Questions

- 後継の [[idobata-bot]] に、Issue として引き継ぐものがあるか。上の「後継を作る人へ」の 8 項目は、後継の repo で確かめる方がよい
- [Issue 374](https://github.com/digitaldemocracy2030/idobata/issues/374)・[Issue 301](https://github.com/digitaldemocracy2030/idobata/issues/301)・[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431) がまだ起きるかは、コードを読んで判断しただけ。ブラウザで（431 は Mac の Safari で）動かして確かめてはいない → 431 は 2026-12-23 に Mac の Safari の実機で確かめ、[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直った。374 と 301 は確かめていないまま
- masatosasano2 が何をもって [Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350) を「解決済み」とみたかは分からない。[PR 25](https://github.com/team-mirai/random/pull/25) には性質の分類が無いので、節ごとにまとまれば優先度を決められると考えたのかもしれない（推測）。team-mirai/random のほかのスクリプトや [team-mirai-volunteer/policy-pr-hub](https://github.com/team-mirai-volunteer/policy-pr-hub) に性質の分類があるかは確かめていない

## Updates

- 2026-12-25: [Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431) が [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直って close されたことと、Mac の Safari の実機で確かめた結果を、7 節・「後継を作る人へ」・一覧・Open Questions に反映した。12-23 に直った後も「今の main でも直っていない」と書いたままだった
- 2026-12-22: 7 件（解決済み 3・306・348・375、重複 17・347・398）を close し、一覧に反映した。306 を「手つかず」と書いていたのは誤りで、2025-06-01 に直っていた。まとめて close する予定という記述を、「メンテしない可能性が高いが、それだけを理由には close しない」に改めた。優先度は [[maintenance-status-2026-12-21]]
- 2026-12-21: [Issue 374](https://github.com/digitaldemocracy2030/idobata/issues/374)・[Issue 301](https://github.com/digitaldemocracy2030/idobata/issues/301)・[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431) が今の main（b53e05b）でまだ起きるかを、コードと git log・git blame で確かめた。3 件とも直す変更は入っておらず、431 と同じ判定がいどばたビジョンの 2 つの入力欄にもあった。それまで Open Questions に「今の main でまだ起きるかは確かめていない」と書いていた。7 節と一覧に反映し、「後継を作る人へ」に 8 項目めを足した
- 2026-12-21: [Issue 350](https://github.com/digitaldemocracy2030/idobata/issues/350) を解決したとされる [team-mirai/random の PR 25](https://github.com/team-mirai/random/pull/25) を読んだ。同じ節を変える PR をまとめるスクリプトで、Issue 350 が求めた性質の分類は入っていなかった。それまで Open Questions に「確かめていない」と書いていた。5 節の表と一覧に反映した
- 2026-12-21: 後からラベルが付いた Issue 300・431 を読んで足し、57 件にした。close は急がないことを書いた
- 2026-12-21: このページを書いた後で、[Issue 300](https://github.com/digitaldemocracy2030/idobata/issues/300)（スマホのチャット欄の高さ）と [Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)（Mac Safari で日本語入力の確定の Enter で送信される）にも policy-editor ラベルを付けた。この 2 件はここでは読んでいない（[[maintenance-status-2026-12-21]]）
- 2026-12-21: 冒頭に「要点」を足し、要点・各節の知見・「後継を作る人へ」から出元の Issue へリンクした
- 2026-12-21: 初回作成。55 件の本文とコメントを全部読み、関連 PR は GitHub の cross-reference と 2025-04〜08 の policy に触れる PR の一覧から拾った
- 2026-12-21: 431 と同じ判定がいどばたビジョンにもあるので、[Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524)（vision）として立て直し、431 にリンクをコメントした。431 は政策の Issue として残した。Open Questions の「立て直すかは決めていない」を消した
- 2026-12-25: Issue 341 のラベル付けが入ったのは本家ではなく team-mirai/random だったので、2 か所を直した（[[old-branches-2026-12-25]]）
- 2026-12-29: コードが idobata-policy へ移ったことを冒頭に書いた
