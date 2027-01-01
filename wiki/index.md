---
title: いどばた開発者Wiki
type: index
summary: いどばた（digitaldemocracy2030/idobata）と、その周りの fork・派生を開発する人のための入口。
---

[いどばた](entities/idobata.md)は、AI と対話しながら意見を書いてもらい、集まった意見を整理する OSS です。この Wiki には、開発に参加する人が早く文脈をつかめるように、本家の現状、fork と派生、依存更新で踏んだ落とし穴をまとめています。

## 目的から選ぶ

- **いどばたが何かを知る**　[いどばた](entities/idobata.md)の 2 つのモジュール（ビジョンと政策。政策は 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれた）と、[公開されている利用例](sources/idobata-public-practices-2026-06-30.md)
- **どんな場で使えるかを知る**　[ユースケース](analyses/use-cases.md)（社内ワークショップの当日の流れと、研修・選挙・住民・授業の使い方の違い）
- **会を開く**　本家の[手引き](https://github.com/digitaldemocracy2030/idobata/blob/main/docs/hosting-a-session.md)（準備、当日の流れ、参加者に伝えることのひな形）
- **歴史を知る**　[いどばたの歴史](analyses/idobata-history.md)（2025-01 の初代から 2026-12 の v2.0.0 までを、年表と短い説明で）
- **なぜ今の形になったかを詳しく知る**　[Slack で追う 2025-03〜2026-10 の経緯](sources/slack-idobata-2025-03-to-2026-10.md)（初代、作り直し、チームみらいでの運用、定例の廃止、保守が浮くまで）。決定の細部は[開発会議の議事録](sources/idobata-dev-meeting-minutes.md)
- **いま誰が何をしているかを知る**　[本家の保守の現状](analyses/maintenance-status-2026-12-21.md)（頭の「今の状態」と「v1.0 から v2.0 までの予定」）と、[Slack での議論](sources/slack-idobata-2026-10-to-12.md)
- **2026-12-23 に `main` で何が変わったかを知る**　[v1.0.0 の公開と TypeScript 版への置き換え](analyses/idobata-main-changes-2026-12-23.md)（使っている人への影響と、v2.0 の前に残っていること）
- **v2.0.0 について知る**　[リリースまでに確かめたことと、AI のまとめで見つかった弱点](analyses/v2-release-2026-12-25.md)。そこまでの経緯は[取り込みから 2026-12-25 までの作業のまとめ](analyses/kasseika-merge-followup-2026-12-25.md)
- **2027 年の進め方に意見を言う**　[いどばた2027 その2](https://idobata-bot.kuboon.workers.dev/d/f839bfee-e480-4cc7-b06c-9bf6e16cedfd)（決まっていない 4 つについての nishio の案。2027-01-16 の終わりまで）
- **これまでの 2027 年の進め方の議論を知る**　[意見募集「いどばた2027」の顛末と結果](analyses/idobata2027-opinion-call.md)（nishio の案に付いた 18 件の意見と、決まったこと・決まっていないこと。募集は 2026-12-31 に終了）
- **コードの全体像をつかむ**　[全体構成](concepts/idobata-architecture.md)（ビジョンと政策はコードもデータも共有しない 2 つのアプリ。今は別の repo）から、[ビジョンのコード](sources/idobata-vision-code-2026-12-21.md)（v1.0 まで。`main` は TypeScript 版に変わった）・[政策のコード](sources/idobata-policy-code-2026-12-21.md)へ
- **手元で動かす**　[いどばたビジョンと idobata-bot を起動して試した記録](analyses/local-trial-2026-12-21.md)（2026-12-21。その後に変わった手順も書いてある）
- **自分の組織でホスティングする**　本家の [`docs/production-setup.md`](https://github.com/digitaldemocracy2030/idobata/blob/v2.0/docs/production-setup.md)（いどばたビジョンを docker compose と nginx で本番の形で動かす手順）。安定した版の [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を使う。確かめた経緯は[本家の保守の現状](analyses/maintenance-status-2026-12-21.md)
- **すでに動かしている環境を更新する**　v1.0 への修正は終わったので、[v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) に移る（[手順](https://github.com/digitaldemocracy2030/idobata/blob/v2.0/docs/production-setup.md#v10-から移すとき)。`git pull` だけでは移れない）。2026-12-22 にセキュリティの穴を 5 件直した（[一覧と Security Advisory](analyses/maintenance-status-2026-12-21.md)）。動かしている版ごとの更新の手順、`.env` に足す変数、被害の確かめ方は [Gist](https://gist.github.com/nishio/894f6d13305b8272fc442850885d42d4)
- **開発に参加する**　[本家の文書と PR を出すまでの流れ](sources/idobata-repo-docs-2026-12-21.md)（CLA・CI）と[つまずきやすい点](analyses/gotchas.md)を読んでから（AI のエージェントで開発するなら、本家の `AGENTS.md` も）、本家の [Issue](https://github.com/digitaldemocracy2030/idobata/issues) へ。プロダクトのラベル（`vision`・`policy-editor`・`repo-wide`）と優先度のラベル（`priority: high`・`medium`・`low`）で絞れる。まずは[いどばたビジョンの優先度の高いもの](https://github.com/digitaldemocracy2030/idobata/issues?q=is%3Aopen+label%3Avision+label%3A%22priority%3A+high%22)
- **fork や派生を知る**　[系譜の樹形図](sources/idobata-lineage-2026-12-20.md)と、[公開 fork の観測](sources/idobata-forks-observation-2026-12-20.md)

## プロダクトと人

- [idobata](entities/idobata.md) — 本家。いどばたビジョンといどばた政策
- [idobata-bot](entities/idobata-bot.md) — kuboon が、いどばた政策の後継として開発中の試作。GitHub を使わずに文書へ意見を集める。デプロイ済みで、使った意見を求めている段階（2026-12-22）
- [kuboon](entities/kuboon.md) — いどばたの PO
- [Cartographer](entities/cartographer.md) — いどばたの創始者による試作（2025-10）。断定文に 5 段階で答えてもらい、合意と対立を地図にする
- [倍速会議](entities/baisoku-kaigi.md) — Cartographer の後継。多元現実の OSS（AGPL-3.0）とサービス
- [dd2030](entities/dd2030.md) — いどばたを作るプロジェクト
- [blu3mo](entities/blu3mo.md) — ぶるーも。いどばたの創始者で 2025-11 までの PM。課題と解決策を重要論点で束ねる形を作り、その後 Cartographer・倍速会議へ
- [jujunjun110](entities/jujunjun110.md) — 2025 年の本家で最も多く commit した開発者。Devin に指示書を渡す開発の型を作った
- [devin](entities/devin.md) — 2025 年の開発の中心だった AI コーディングエージェント。本家の commit の約 3 分の 1・PR の約半分
- [team-mirai](entities/team-mirai.md) — チームみらい。参院選 2025 でいどばた政策を使った最大の利用者
- [kouchou-ai](entities/kouchou-ai.md) — 広聴AI。同じ団体の、集めた声を分析・可視化する OSS。いどばたとの役割分担
- [kasseika-idobata](entities/kasseika-idobata.md) — 企業研修向けにいどばたビジョンを深掘りした fork。2026-12-23 に本家のビジョンがこの版に置き換わった
- [samboofficeota-hue-idobata](entities/samboofficeota-hue-idobata.md) — 教育・地域での実践から新しい製品を探る fork（広聴AI連携、いどばた会議室）
- [wakayama-talk](entities/wakayama-talk.md) — 和歌山でいどばたを元に作られた、住民の声を集めるサイト Wakayama Talk

## 考え方

- [idobata-architecture](concepts/idobata-architecture.md) — 本家の全体構成。ビジョンと政策はコードもデータも共有しない 2 つのアプリで、共通なのは workspace・.env・compose・CI だけ
- [important-points](concepts/important-points.md) — 重要論点: 意見を課題と解決策に分け、問いで束ねる。経緯と今のコードとのずれ
- [prevent-duplicates-before-posting](concepts/prevent-duplicates-before-posting.md) — idobata-bot の「重複は投稿前に防ぎ、投稿後にまとめない」
- [deepening-dialogue](concepts/deepening-dialogue.md) — AI と対話して意見を深める: ビジョン・政策・Cartographer と倍速会議・idobata-bot の聞き方の比べ
- [participant-identification](concepts/participant-identification.md) — 参加者の識別: 匿名の端末 ID、署名付きトークン、入口だけのログイン、組織の SSO。fork・派生の実装と、ハードルを下げたい場面と社員であることを保証したい場面、参加者からの見え方
- [early-design-decisions](concepts/early-design-decisions.md) — 2025-03〜05 の 4 つの設計判断と、今のコードへの影響

## 設計の検討

- [organization-internal-use-design](analyses/organization-internal-use-design.md) — 組織の中で使うための設計の要件: 参加者の区分と情報区分、LLM と埋め込みの送り先、監査のためのログと識別。今の本家で足りないところと入れる順番

## 調べた記録

- [idobata-vision-code-2026-12-21](sources/idobata-vision-code-2026-12-21.md) — いどばたビジョンのコード構造（サービス、MongoDB のモデル、チャットから重要論点・まとめまでの処理、環境変数、テスト）
- [idobata-policy-code-2026-12-21](sources/idobata-policy-code-2026-12-21.md) — いどばた政策のコード構造（Drizzle のスキーマ、チャットから Draft PR まで、GitHub App と LLM、環境変数、テスト）
- [idobata-repo-docs-2026-12-21](sources/idobata-repo-docs-2026-12-21.md) — 本家の開発者向け文書と実態のずれ、PR を出すまでの流れ（CLA・CI）、workspace と compose
- [idobata-and-idobata-bot-repos-2026-12-11](sources/idobata-and-idobata-bot-repos-2026-12-11.md) — 本家の 2 つのモジュールと idobata-bot の repo を読んだ記録
- [idobata-forks-observation-2026-12-20](sources/idobata-forks-observation-2026-12-20.md) — 公開 fork 52 件の観測
- [idobata-lineage-2026-12-20](sources/idobata-lineage-2026-12-20.md) — 初代から fork・派生までの樹形図
- [slack-idobata-2025-03-to-2026-10](sources/slack-idobata-2025-03-to-2026-10.md) — Slack のいどばたのチャンネル（2025-03〜2026-10、立ち上げから保守が浮くまで）
- [idobata-dev-meeting-minutes](sources/idobata-dev-meeting-minutes.md) — いどばた開発会議の議事録（2025-03〜11、設計メモ・運用の振り返り・ヒアリングのタブを含む）
- [idobata-related-gdocs-2025-2026](sources/idobata-related-gdocs-2025-2026.md) — Slack から辿れるその他の Google Docs（ツール整理、パブコメ・ミラーの提案、合同ミーティングの事前まとめ など）
- [slack-idobata-2026-10-to-12](sources/slack-idobata-2026-10-to-12.md) — Slack のいどばたのチャンネル（2026-10〜12）
- [idobata-strategy-meeting-2026-10-28](sources/idobata-strategy-meeting-2026-10-28.md) — いどばた戦略会議の議事メモ（デモを作って試す、新規はスクラッチ、既存も保守、Coreloop で dogfooding）
- [slack-cartographer-2025-10-to-11](sources/slack-cartographer-2025-10-to-11.md) — Slack の Cartographer のチャンネル（定例で 3 回試した感想と改善点）
- [slack-plural-reality-baisoku-2025-12-to-2026-03](sources/slack-plural-reality-baisoku-2025-12-to-2026-03.md) — Slack に見る多元現実と倍速会議（Cartographer のその後。現場での利用、OSS にするかの相談、倍速アンケート）
- [cartographer-baisoku-kaigi-code-2026-12-21](sources/cartographer-baisoku-kaigi-code-2026-12-21.md) — Cartographer と倍速会議 OSS のコードを読んだ記録（問いの生成、深掘り、レポートと地図）
- [idobata-public-practices-2026-06-30](sources/idobata-public-practices-2026-06-30.md) — 公開されている利用例
- [audrey-tang-interview-2026-11-21](sources/audrey-tang-interview-2026-11-21.md) — オードリー・タンの書面インタビューのうち、いどばたに関わる部分。次の課題は「フィードバックループを閉じる」こと
- [civic-ai-6-pack-of-care-2026-12-28](sources/civic-ai-6-pack-of-care-2026-12-28.md) — civic.ai の要約。影響を受ける人が確かめ、直し、止められる AI のための 6 つの原則と指標、Kami
- [idobata-merge-report-2026-12-24](sources/idobata-merge-report-2026-12-24.md) — TypeScript 版を本家に取り込んだ報告書の要約。動作確認の結果と、残った不具合 5 件
- [starley-repair-after-merge-2026-12-25](sources/starley-repair-after-merge-2026-12-25.md) — Starley のブログ記事の要約。レビューで止めず、merge の後にエージェントが監査して直す仕組みと、その限界

## 作業の記録と考察

- [idobata-history](analyses/idobata-history.md) — いどばたの歴史。初代から v2.0.0 までの年表と、時期ごとの短い説明
- [idobata2027-opinion-call](analyses/idobata2027-opinion-call.md) — 2027 年の進め方への意見募集「いどばた2027」の記録。やり方、顛末、全 18 件の意見と状況
- [maintenance-status-2026-12-21](analyses/maintenance-status-2026-12-21.md) — 本家の保守の現状、PR の棚卸し、次にやること
- [idobata-main-changes-2026-12-23](analyses/idobata-main-changes-2026-12-23.md) — 2026-12-23 の本家の更新のまとめ
- [kasseika-merge-followup-2026-12-25](analyses/kasseika-merge-followup-2026-12-25.md) — kasseika 版の取り込みから 2026-12-25 までの作業のまとめ。入った PR、決めたこと
- [v2-release-2026-12-25](analyses/v2-release-2026-12-25.md) — v2.0.0 のリリースと、本物の LLM での通しの確認。AI のまとめに、誰も言っていないことが混ざった例
- [grounded-summaries-2026-12-26](analyses/grounded-summaries-2026-12-26.md) — AI のまとめに、意見に無いことを書かせないようにした変更（PR 623）と、本物の LLM での前後の比較
- [mock-sessions-2026-12-27](analyses/mock-sessions-2026-12-27.md) — 架空の参加者の会で、関係のない発言の抽出・無い対立の答え・空の論点まとめを測って直した結果（PR 624〜627）と、論点の作り方の 2 方式の比較
- [persona-discovery-2026-12-29](analyses/persona-discovery-2026-12-29.md) — いどばたを知らない架空の 12 人が、検索から始めて試すところまで行けるかの実験。検索で公式の案内に着かない、触れる見本と相談先が無い
- [persona-sessions-2026-12-29](analyses/persona-sessions-2026-12-29.md) — 架空の会 4 つ（町内会・授業・研修・マンション規約）を画面で開いた記録。確認なしの公開と、賛成・反対がまとめから消える仕組み
- [event-simulation-2026-12-29](analyses/event-simulation-2026-12-29.md) — 会を開いた想定で、いどばたビジョン（8 つの会）と idobata-bot（4 つの会）を架空の人に使わせ、自由記述フォームと比べた結果。向く会、向かない会、直すと効く所
- [vision-misbehavior-causes-2026-12-29](analyses/vision-misbehavior-causes-2026-12-29.md) — いどばたビジョンで、取り消した意見が残る・1 人の話が合意になる・意味が変わる・発言が保存されない原因を再現して確かめ、直しの案の効き目と副作用を測った記録
- [idobata-bot-persona-test-2026-12-29](analyses/idobata-bot-persona-test-2026-12-29.md) — idobata-bot で、意見がたまると会話が続けられなくなる不具合など、架空の読者で見つけたものと原因
- [question-methods-at-scale-plan-2026-12-28](analyses/question-methods-at-scale-plan-2026-12-28.md) — 論点の作り方の 2 方式を、数百件の意見で比べる測定の案と結果（既定は変えない）
- [issue-triage-2026-12-28](analyses/issue-triage-2026-12-28.md) — 開いている Issue 77 件を v2.0 の後の `main` と照らした結果と、先に決めることがある Issue の一覧
- [repair-after-merge-for-idobata-2026-12-28](analyses/repair-after-merge-for-idobata-2026-12-28.md) — 「merge の後に修復する」という記事の考え方をいどばたに当てはめた考察。merge の後の監査と、欠陥の種類ごと塞ぐ直し方
- [post-merge-audit-2026-12-28](analyses/post-merge-audit-2026-12-28.md) — v2.0.0 から `main` までの差分をまとめて監査した記録。意見を非公開にしても同じ内容が残る場合を 3 つ見つけた（PR 636）
- [exposure-audit-2026-12-28](analyses/exposure-audit-2026-12-28.md) — 見せない値に目印を入れ、API の応答とチャットの AI への入力に出ないかを総当たりで調べた記録（PR 637）
- [opinion-order-quint-2026-12-28](analyses/opinion-order-quint-2026-12-28.md) — 裏で走る抽出・結び付け・論点の作り直しの順序を Quint で全探索し、順序しだいで起きる不具合を 3 件見つけた記録
- [voice-input-chibi-asr-2026-12-29](analyses/voice-input-chibi-asr-2026-12-29.md) — チャットに声で入力する案と、ブラウザの中だけで動く音声認識 chibi-asr の精度を測った記録
- [races-quint-lean-2026-12-29](analyses/races-quint-lean-2026-12-29.md) — 管理者の操作の競合と生成の重なりを Quint で調べて 4 件を再現し、同じ会話の抽出が重ならないことを Lean で証明した記録
- [security-audit-2026-12-29](analyses/security-audit-2026-12-29.md) — main を 6 つの見方で監査した記録。公開したのは 8 件（PR 674・676〜680、Issue 664・675）。読みだけの指摘が動かすと外れた例も
- [opinion-hiding-mutation-pbt-2026-12-28](analyses/opinion-hiding-mutation-pbt-2026-12-28.md) — 意見の非公開（PR 635）に mutation test と、操作の順番をランダムに変えるテストを当てた記録。見つかったテストの穴と、この方法で見つからないもの
- [idobata-in-civic-ai-2026-12-28](analyses/idobata-in-civic-ai-2026-12-28.md) — civic.ai の 6 つの原則にいどばたを当てはめた考察。聴く量を増やすより、主催者の返事と、自分の声の使われ方を確かめる道筋を先に作る案
- [mirai-gikai-interview-and-idobata-2026-12-29](analyses/mirai-gikai-interview-and-idobata-2026-12-29.md) — みらい議会の AI インタビューといどばたビジョンの比べ。2025-07 にぶるーもが書いた「ヒアリングボットとしての価値に全振り？」から、誰が問いを決め、誰が使うかの違いを読む
- [release-check-2026-12-25](analyses/release-check-2026-12-25.md) — v2.0 の前の mutation test と脆弱性の検査、直したこと、v1.0.1 のリリース
- [idobata-review-candidates-2026-12-24](analyses/idobata-review-candidates-2026-12-24.md) — TypeScript 版の移行の区切りと、v2.0 までに見直す候補 5 つ
- [v1-main-screen-parity-2026-12-24](analyses/v1-main-screen-parity-2026-12-24.md) — v1.0.0 と main の画面の機能の突き合わせ。v2.0 の前に直すもの 3 つ（修正済み）と、決めること 4 つ（うち 1 つが残る）。関連度 0.8 の基準の意味
- [wiki-review-2026-12-23](analyses/wiki-review-2026-12-23.md) — wiki 全体を読み直した考察。集めた意見で何が決まったかの記録が無いこと、置き換えで落ちうるもの など
- [local-trial-2026-12-21](analyses/local-trial-2026-12-21.md) — いどばたビジョンと idobata-bot を手元で起動して試した記録（Issue 517・518 を立てた）
- [policy-editor-issues-lessons](analyses/policy-editor-issues-lessons.md) — いどばた政策の Issue 57 件（policy-editor ラベル）から分かったこと。後継を作る人向けの一覧つき
- [idobata-dependabot-fix-2026-12-20](analyses/idobata-dependabot-fix-2026-12-20.md) — Dependabot の alert 246 件をまとめて解消した記録
- [test-ci-plan-2026-12-22](analyses/test-ci-plan-2026-12-22.md) — 大きな変更の前にテストと CI を固める計画
- [fork-ideas-2026-12-29](analyses/fork-ideas-2026-12-29.md) — v2.0.0 の後の本家を基準に、全 fork から取り入れるとよいことを選んだ考察。先に進める小さな直し 10 件（main に入った）
- [fork-backport-options-2026-12-21](analyses/fork-backport-options-2026-12-21.md) — fork（kasseika）の改良を本家に戻す方法の比較と見立て
- [docs-entry-and-reader-guide-2026-12-24](analyses/docs-entry-and-reader-guide-2026-12-24.md) — 文書の入口と読者別の案内。足りない文書、全体の案内の置き場所、改名の注意、更新計画の Issue
- [vision-behavior-for-organizers-2026-12-24](analyses/vision-behavior-for-organizers-2026-12-24.md) — 会を開く人に効く、いどばたビジョンの挙動。参加者に見える範囲、v1.0 と main の違い
- [old-branches-2026-12-25](analyses/old-branches-2026-12-25.md) — 本家に残っている 2025 年のブランチ 9 本の中身。今の `main` に取り込むものは無い
- [gotchas](analyses/gotchas.md) — つまずきやすい点の一覧

## 関連する Wiki

- [広聴AI 開発者Wiki](https://nishio.github.io/kouchou-ai-developer-wiki/) — 同じ団体の広聴AIの開発者向け。いどばたの記述は 2026-12-21 にこちらへ移した。広聴AIから見たいどばたの位置づけは[そちらのいどばたのページ](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)
- [dd2030-wiki](https://github.com/digitaldemocracy2030/dd2030-wiki) — プロジェクト全体の記録

作業の履歴は[直近 7 日](log.md)と[全件](log.txt)にあります。
