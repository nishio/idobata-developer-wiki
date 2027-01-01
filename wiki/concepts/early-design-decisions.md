---
title: "いどばたの初期の設計判断（2025-03〜05）と、今のコードに残る影響"
type: concept
summary: "立ち上げの 2025-03〜05 に決めた 4 つの判断（SaaS にせず OSS として配り使う側がホストする、2 つの試作を 1 つの repo にまとめるがバックエンドは統合しない、認証を外部の SaaS に頼らない、Devin を中心にセルフマージを認めて速さを優先する）を、理由と出典とともに並べ、それぞれが 2026-12-21 の main（b53e05b。TypeScript 版に置き換わる前）のどこに表れているかを示す。CONTRIBUTING.md のマージの決まりは、Slack で告知した原則と主従が逆になっている"
sources:
  - https://github.com/digitaldemocracy2030/idobata/pull/81
  - slack-idobata-2025-03-to-2026-10.md
  - slack-idobata-2026-10-to-12.md
  - idobata-dev-meeting-minutes.md
  - idobata-strategy-meeting-2026-10-28.md
  - idobata-repo-docs-2026-12-21.md
  - idobata-vision-code-2026-12-21.md
  - idobata-policy-code-2026-12-21.md
  - idobata-lineage-2026-12-20.md
  - idobata-forks-observation-2026-12-20.md
  - https://github.com/digitaldemocracy2030/slack-logs
  - https://github.com/digitaldemocracy2030/idobata
---

# いどばたの初期の設計判断（2025-03〜05）と、今のコードに残る影響

想定読者: 本家のコードを読んで「なぜこうなっているのか」と思った開発者。とくに、2 つのアプリが同居している理由、利用者にログインが無い理由、テストが少なく TypeScript への移行が途中で止まっている理由を知りたい人。

判断の一覧は [[slack-idobata-2025-03-to-2026-10]] の末尾の表にもある。このページは、そのうちコードの形に効いている 4 つを取り出し、2026-12-21 の main（`b53e05b`）のどこに表れているかまで辿る。意見のモデル（課題・解決策・重要論点）の判断は [[important-points]]、いどばた政策の提案を GitHub の PR にした判断とその見直しは [[prevent-duplicates-before-posting]] と [[policy-editor-issues-lessons]] にある。

> **コードの記述は 2026-12-21 の版（`b53e05b`）のもの。** 2026-12-23 に、ビジョンは TypeScript 版に置き換わり（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)）、政策は別の repo に分かれた（[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。今の `main` では、LLM の設定は `.env` ではなく管理画面にあり、TypeScript への移行は終わり、テストも大きく増えた（[[idobata-main-changes-2026-12-23]]、[[test-ci-plan-2026-12-22]]）。

## 要点

| 判断 | いつ | 理由 | コードに表れているところ（`b53e05b`） |
|---|---|---|---|
| SaaS にせず OSS として配り、使う側がホストする | 2025-03 | 自治体・政党に対する規制、ホストする側の責任、認証の費用 | 設定はすべて `.env`、サイト名と配色も環境変数。マルチテナントの仕組みは無い |
| 2 つの試作を 1 つの repo にまとめ、バックエンドは統合しない | 2025-04 | 締め切りの近い 2 つの運用を並行して進めるため。統合は手間に見合わない | `vision/` と `policy/` がコードもデータも共有しない（[[idobata-architecture]]）。そのため 2026-12-23 に、政策だけを別の repo に分けられた |
| 認証を外部の SaaS に頼らない | 2025-04 | OSS として使うハードルを上げないため | 管理者はメールとパスワードの自前の JWT。利用者はログインなしの UUID。Google のログインは欄だけある |
| Devin を中心に、セルフマージを認めて速さを優先する | 2025-04〜05 | 体験会とチームみらいの運用の締め切りに間に合わせるため | テストが少ない、TypeScript への移行が途中、prompt がコードに直書き、指示書の置き場が残る |

## 1. SaaS にせず OSS として配り、使う側がホストする

**決めたこと**: いどばたを SaaS として提供せず、OSS として配る。使う側が自分でホストする（2025-03、[[slack-idobata-2025-03-to-2026-10]] の 1 節）。

**理由**: 自治体や政党に対する規制、ホストする側が負う責任、認証の費用。2025-09-10 の外部への導入の方針（モアイ）は、「導入する側が、ある程度分かるエンジニアを用意する。ランニングコストも導入する側が持つ。dd2030 はキックオフや質疑で支援する」だった（同 4 節）。2026-07-03 に kuboon は、各自がデプロイする方式なら利用者も coding agent を使う前提になり、使えない層まで支えるならマルチテナントの SaaS を運用するしかないが、その資源はこの組織に無い、と書いた（同 6 節）。

**コードに表れているところ**

- 設定は root の `.env` 1 つに集まり、compose がそのまま全サービスに渡す（[[idobata-repo-docs-2026-12-21]]）。サイト名・ロゴ・配色も環境変数で差し替える。発端は 2025-04-16 の「各政党が自分の色を使えるように」で、2025-06-03 に入った（[[idobata-dev-meeting-minutes]]。政策の側の変数は [[idobata-policy-code-2026-12-21]] の 5 節）
- 1 つのデプロイが 1 つの組織を前提にしている。マルチテナントの仕組みは無く、fork の KKA-KBS がマルチテナントと ALB の OIDC を足している（[[idobata-lineage-2026-12-20]]）
- 本番向けのデプロイの手順は本家に無かった（→ [PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523)・[PR 526](https://github.com/digitaldemocracy2030/idobata/pull/526) で、`production` ステージを直し、`docs/production-setup.md` を足した）。compose の画面は Vite の開発サーバーのままで、ビジョンの backend の `production` ステージはビルドの行がコメントアウトされている（[[idobata-vision-code-2026-12-21]] の 5 節、[[gotchas]]）。fork はそれぞれ Cloud Run・Railway・AWS・VPS などに別々に合わせている（[[idobata-forks-observation-2026-12-20]]）

**その後**: 「使う側がホストする」は、使いたい人が使えない原因にもなった。2026-10-28 の戦略会議で大木は、OSS とデモを公開するだけでは、自治体などが使い続けるときの導入・設定・保守・責任の空白が埋まらないと説明した（[[idobata-strategy-meeting-2026-10-28]]）。2026-12 に企業への導入を手伝う種延は、いどばたを自力で構築できる企業は無く、「国内の取引先が請求書で提供することが重要」と答えた（[[slack-idobata-2026-10-to-12]] の 4 節）。

## 2. 2 つの試作を 1 つの repo にまとめ、バックエンドは統合しない

**決めたこと**: ぶるーもの「課題と解決策」の試作と、AI と話して文書に PR を作る試作を、2025-04-23 に 1 つの repo の `idea-discussion/` と `policy-edit/` に置いた（Devin への依頼は「まじで移動するだけで良い。他に何もしないで。」。[PR 10](https://github.com/digitaldemocracy2030/idobata/pull/10)、[PR 11](https://github.com/digitaldemocracy2030/idobata/pull/11)）。バックエンドは統合しない。フロントは「数週間は統合しない」（[[idobata-dev-meeting-minutes]]）。

**理由**: 4-19 の設計メモは逆に「1 つの express で全部をまかなう」方針だった。4-17 からの Slack のスレッドで、ぶるーもは「政策の側は MCP サーバーに、ビジョンの側はデータベースに依存していて、どちらに寄せても同じくらい大変」と書いた。4-24 のぶるーものまとめで、当面の目的を「5 月上旬の立憲民主党での運用に向けてビジョンを急いで整える」「東京都 AI 戦略いどばた会議の運用をもとに政策を安定させる」の 2 つとし、バックエンドは統合不要とした。4-29 のプロジェクト概要（commit `6b34147`）も「Backend は、それぞれ独立したまま運用を続ける（統合メリットが薄いため）」と書く（[[idobata-dev-meeting-minutes]]）。

**コードに表れているところ**

- `vision/` と `policy/` は互いを import せず、DB も別（MongoDB と PostgreSQL）、言語の構成も別（JavaScript と TypeScript）（[[idobata-architecture]]）
- 共通なのは npm workspaces・`.env`・compose・CI だけ。そのため、ビジョンだけを使う人も政策の GitHub の秘密鍵や PostgreSQL の準備に引き込まれる（[[slack-idobata-2025-03-to-2026-10]] の 5 節、[[gotchas]]）
- `docs/project_status.md` の「将来のシステム構成」（政策の画面をビジョンの画面に統合する）は行われていない（[[idobata-repo-docs-2026-12-21]]）
- 2026-06-30 に、混ざっていたディレクトリを `vision/` と `policy/` に分け直した（[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）。kuboon は 2025-12-19 に「統合しようとして途中でやめたため、ディレクトリが混ざっている」と書いていた（[[slack-idobata-2025-03-to-2026-10]] の 5 節）

## 3. 認証を外部の SaaS に頼らない

**決めたこと**: 認証は外部の SaaS に頼らず、OSS のライブラリで自前に実装する。メールと Google を優先し、当面は cookie での疑似ログインにする（2025-04-19、安野が決定。[[slack-idobata-2025-03-to-2026-10]] の 2 節）。

**理由**: 外部の SaaS に頼ると、OSS として使うハードルが上がる（同）。判断 1 の「使う側がホストする」と組になっている。

**コードに表れているところ**

- **管理者**: `AdminUser` にメールとパスワード（bcrypt）で登録し、`POST /api/auth/login` が JWT を返す。認証プロバイダは差し替えられる形（`authProviderInterface.js`）だが、実装は `localAuthProvider.js` だけ（[[idobata-vision-code-2026-12-21]] の 4 節）。2025-04-29 の手順書（commit `adb74fe`、`admin-login.md`）は、最初はメールとパスワードにし、将来 Google OAuth（passport）を足せるようにする計画だった。`AdminUser.googleId` の欄はそのときに入り（commit `0e0b35c`、Devin）、Google のログインは実装されないまま残っている
- **利用者**: ログインは無い。ブラウザが UUID を作って `localStorage` に置き、それを送るだけ（いどばたビジョン）。いどばた政策は名前を聞くだけ（[[idobata-policy-code-2026-12-21]]）。Devin を中心にした開発でも認証は苦手で、「ほぼ書き直し」になった（[[slack-idobata-2025-03-to-2026-10]] の 3 節）
- 政策の PostgreSQL には、Auth.js のアダプタに似た `users`・`accounts`・`sessions`・`verification_tokens` のテーブルが作られているが、どのコードからも使われていない（[[idobata-policy-code-2026-12-21]] の 2 節）

**その後**: ログインが無いことは、いどばた政策で「提案した人が自分の提案の行方を追えない」原因になった（[[idobata-dev-meeting-minutes]]、[[policy-editor-issues-lessons]] の 4 節）。画面の「参加人数」も、人ではなく端末の数になる（[[idobata-dev-meeting-minutes]]）。一方、企業の研修では「全員のログイン環境が要らない」ことが受ける理由になっている（[[slack-idobata-2026-10-to-12]] の 4 節）。いどばた政策の後継として開発中の [[idobata-bot]] は kuboon の自前の IdP を使い、戦略会議ではマイナンバーカードによる認証も話に出た（[[idobata-strategy-meeting-2026-10-28]]）。外部の SaaS に頼らない線は続いている。

## 4. Devin を中心に、セルフマージを認めて速さを優先する

**決めたこと**

- 2025-04-02 に「顔の見えるメンバーなら相互に LGTM でマージしてよい、クリティカルでないものはセルフマージしてよい」と口頭で決めた（[[idobata-dev-meeting-minutes]]）
- 2025-05-03、jujunjun110 が Slack で「スピード優先で、原則レビュイーがそのままマージまでするが、レビュワーがマージしても良い」と決めたと告知し、CONTRIBUTING.md に追記した（Slack の公開ログ `#2_開発_いどばた`、2025-05-03）
- 開発の型は「ChatGPT で指示書の Markdown を作る → ブランチに置く → Slack で Devin に渡す → Devin がスクショつきの PR を出す → スクショを見て差し戻す」（jujunjun110。[[slack-idobata-2025-03-to-2026-10]] の 3 節）

**理由**: 2025-05-04 の体験会と、5-17 に始まるチームみらいの運用に間に合わせるため（同）。5-01 には jujunjun110 が、手元で動作を確かめた PR を「マージボタンを押してほしい」と何度も頼み、ぶるーもが「マージボタンを押すことがボトルネックになっている開発、さすがに不思議」と書いている（Slack の公開ログ、2025-05-01）。5-02 の時点で「この 1 週間で 5 人で 80 PR、430 コミット、46,000 行」だった。

**CONTRIBUTING.md の文面は告知と主従が逆**。CONTRIBUTING.md の追記は Devin の 2 commit（`c3361c9`・`ae2da2e`、2025-05-03）で、今の文面は「メンテナーの approve を得ると、原則としてレビューを行ったメンテナーがそのままマージを行います。ただし、approve されたがマージされていない PR については、PR を作成した側もマージして構いません」（`docs/CONTRIBUTING.md`、b53e05b）。Slack の告知の「原則レビュイーがマージ、レビュワーがしてもよい」とは、原則と例外が入れ替わっている。どちらも approve を前提にしているように読めるが、Slack の告知の文面だけでは、approve の無いセルフマージを認めたのかは決められない。

**コードに表れているところ**

- main の commit の作者は、Jun Ito（jujunjun110）が 433、Devin AI が 432 で、人と Devin がほぼ並ぶ（`git log --format=%an` を数えた。[[idobata-lineage-2026-12-20]] にも同じ数）。本家の first-parent の commit は 2025-04 が 61、05 が 129 で、06 以降は月に 15 以下
- テストが少ない。5 つの workspace でテストのファイルは合わせて 5 本（ビジョンの backend に 2 本、政策の backend に 2 本、政策の画面に 1 本）で、どれも DB に触れない。チャットの処理、抽出・結び付け・生成の worker、政策のツールにはテストが無い（[[idobata-vision-code-2026-12-21]] の 6 節、[[idobata-policy-code-2026-12-21]] の 6 節）
- ビジョンの backend は TypeScript への移行の途中で止まっていて、使われない古い `models/*.ts` が `.js` と並ぶ（`backend/typescript-migration-plan.md`。[[idobata-vision-code-2026-12-21]] の 1 節）。移行の「フェーズ 2：重要なモデルとインターフェースの移行」は [PR 122](https://github.com/digitaldemocracy2030/idobata/pull/122) で 2025-05-01 に merge された（jujunjun110 が Slack でマージを頼んでいた）。使われない `models/*.ts` はこの PR のものと見られる（PR のファイルの中身は確かめていない）
- prompt はどれもコードの中の文字列で、prompt を集めたファイルは無い（[[idobata-vision-code-2026-12-21]] の 3 節）
- AI 向けの指示書の置き場（`xxxx/project/`）と Cline 向けの `.clinerules` が残っている。`policy/project/` の 21 本は 2025-05〜06 の設計書で、一部は実装されなかった（[[idobata-policy-code-2026-12-21]] の 4 節、[[idobata-repo-docs-2026-12-21]]）。root の `.clinerules` を消す [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522) で消した（2026-12-21 merge）
- 2026-12-21 に入った `AGENTS.md` は、Issue で相談してから着手する、CLA のチェックはエージェントが代わりに付けない、と約束している（[[idobata-repo-docs-2026-12-21]]）。速さを優先した時期とは別の運用に移っている

**その後**: 2025-06 以降は月に数 commit に減り、2026-07 で機能の変更が止まった（[[idobata-lineage-2026-12-20]]）。テストの無さは、依存を上げたときに `npm run check` が通っても壊れる、という形で表れている（[[gotchas]] の mongoose 9 の項、[[idobata-dependabot-fix-2026-12-20]]）。

## 5. 指示書に残っていた、小さな設計の理由

2025-04〜05 に AI のエージェントへ渡した実装の指示書が、本家の `project/` などに残っている（リンクは 2026-12-31 の版 [`f7fed3a`](https://github.com/digitaldemocracy2030/idobata/tree/f7fed3a/vision)）。多くは済んだ作業の手順で、今のコードの説明には使えない。その中から、今のコードを見て「なぜ」と思う所の答えになるものを抜き出した。

| 今のコード | 当時の理由 | 出典（`vision/` から） |
|---|---|---|
| 抽出や結び付けを `setTimeout` で走らせ、ジョブキューが無い | 最初から仮の作りだった。手順書は `setTimeout` を「簡易」「本番向けではない」とし、本番では BullMQ などのキューか、MongoDB の Change Streams に移すよう書いていた。移行はされていない | `idea-discussion/project/todo.md` の Step 9・13、`system.md` の 3.4 |
| スレッド ID で抽出を読む API（`GET .../chat/threads/:threadId/extractions`）を、画面が使っていない | 初めの画面は、この API を 5 秒ごとに呼んでいた。WebSocket の通知に替えるとき（2025-05）、画面の移行が終わるまで両方を残すと決め、そのまま残った | `idea-discussion/docs/socket-extraction-implementation-plan.md` |
| WebSocket の通知が、backend を 1 つだけ動かす前提になっている | 複数に増やすときは Redis でつなぐことを「将来的に検討」としていた。今も入っていない | 同上 |
| テーマのページが、`GET /api/themes/:themeId/detail` の 1 回で全部を受け取る | 画面ごとに要る形を backend で組み立て、通信の回数と、画面の側のエラー処理を減らすため（BFF と呼んでいた） | `frontend/project/fetch-theme-detail.md` |
| `?mock=true` で見本のデータが出た（2027-01-01 に [PR 692](https://github.com/digitaldemocracy2030/idobata/pull/692) で消した） | デザインの作業用。API につないだ後も、見本の画面を残すために付けた | 同上 |
| 利用者画面だけ、型の検査が緩い（`strict: false`） | 2025-04-27 に JavaScript から移すとき、まず移し終えることを優先して緩めた。後で厳しくする予定だった | `frontend/project/typescript-toplevel-frontend.md` |
| 初期の画面にテストがほとんど無かった | 「仕様が変わりやすいプロトタイピングなので、unittest は最小限にしたいです。指示されるまでテストは記載しないでください」と、エージェントに指示していた | 同上 |
| 管理画面はパソコン向け、利用者画面はスマホ優先 | 管理画面は最初の要件が「PC 向けのみで OK」、利用者画面は「モバイルファースト」だった | `admin/project/admin-task.md`、2 つの `design-guidelines.md` |

## Open Questions

- 2025-05-03 の Slack の告知と CONTRIBUTING.md の文面の主従が逆なのは、Devin が書き換えたときの取り違えか、議論の場（告知が指すスレッドは別のチャンネル）で変わったのか。そのスレッドは読んでいない
- 判断 3 の「当面は cookie での疑似ログイン」は、利用者画面では `localStorage` の UUID になった。管理画面の JWT を HttpOnly Cookie に入れ CSRF 対策をする話（[[slack-idobata-2025-03-to-2026-10]] の 2 節）は、Devin の最初の実装（`0e0b35c`、2025-04-29 の昼）の数時間後に jujunjun110 が書いた計画書（`75d5f8d`、`vision/admin/project/security-enhancement-task.md` として今も残る）で、`vision/` のコードに `httpOnly` も CSRF の処理も無い（grep で確かめた）。今の管理画面は token を `localStorage` に置き Bearer で送る（[[idobata-vision-code-2026-12-21]] の 4 節）。計画は [PR 81](https://github.com/digitaldemocracy2030/idobata/pull/81) で実装されたが、入らなかった。2025-04-30 に jujunjun110 が「実装はうまくいっていそうだが、この状態だと初期Adminユーザーを作るコマンドが通らなくなってしまう」と書き、その後動きが無く、2025-05-09 に Devin が「7 日以上動きが無い」として閉じた。今は最初の管理者を `ADMIN_BOOTSTRAP_TOKEN` で作るので、止まった理由は当てはまらない。移すかどうかは決まっていない
- 判断 1 の「認証の費用」が何を指していたか（外部の IdP の利用料か、本人確認の費用か）

## Updates

- 2026-12-21: 初回作成。既存の source の判断の表から 4 つを取り出し、Slack の公開ログ（2025-05-01〜03）と本家の git の履歴（`adb74fe`・`0e0b35c`・`c3361c9`・`ae2da2e`）で確かめた
- 2026-12-21: PR 522 は 2026-12-21 の時点で open なので、「消した」を「消す PR を出した」に直した（検証）
- 2026-12-23: PR 522 が merge 済みであることを反映した
- 2026-12-29: コードの記述が、TypeScript 版に置き換わる前のものであることを書いた
- 2027-01-01: 指示書に残っていた小さな設計の理由（5 節）と、管理画面のトークンを Cookie に移す計画が止まった経緯（PR 81）を足した
