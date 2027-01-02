---
title: "チームみらい（いどばた政策の最大の利用者）"
name: team-mirai
summary: "2025 年の参院選で生まれた国政政党。党首の安野貴博はいどばたの初代の repo を公開した人でもある。2025-05-17 から参院選 2025 まで、いどばた政策でマニフェストへの改善提案を集め、約 9,000 件のうち 254 件を政策に取り込んだ。この運用で、GitHub に PR を作る形の限界がはっきりした"
type: entity
sources:
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - policy-editor-issues-lessons.md
  - idobata-public-practices-2026-06-30.md
  - gotchas.md
  - slack-idobata-2026-10-to-12.md
  - https://team-mir.ai
  - https://github.com/team-mirai/policy
---

## What

**チームみらい**は、2025 年の参院選で生まれた国政政党。党首は参議院議員の安野貴博（[公式サイト](https://team-mir.ai)、2026-12-21 に確かめた）。GitHub の organization は [team-mirai](https://github.com/team-mirai)（2025-05-04 作成）。

いどばたの開発者にとっては、いどばた政策の最大の利用者で、2025 年の [[idobata]] の開発を最も強く引っぱった現場。

## いどばたとの関係

- **始まり**: 2025-03-16 に安野がいどばたの初代の 4 repo を公開した（当初は takahiroanno2024 の下で、数日後に digitaldemocracy2030 へ移した）。4 月の作り直しの時期には、作るものを小さくする判断（4/9）や、認証を外部の SaaS に頼らない決定（4-19）をした（[[slack-idobata-2025-03-to-2026-10]]、[[idobata-dev-meeting-minutes]]）。いどばた政策の「確信度レバー」も安野の発案（[Issue 57](https://github.com/digitaldemocracy2030/idobata/issues/57)、[[policy-editor-issues-lessons]]）
- **締め切り**: 2025-05 に Devin を使って一気に作り、セルフマージを認めたのは、体験会とチームみらいの運用に間に合わせるためだった（[[slack-idobata-2025-03-to-2026-10]] の設計判断の表、[[devin]]）

## 参院選 2025 での運用

- マニフェストの repo [team-mirai/policy](https://github.com/team-mirai/policy) は 2025-05-15 に作られた。README は「いどばたシステムという熟議プラットフォームを活用しており、あなたの疑問に答えたり、変更提案を受け付けることも可能」と書いている
- **2025-05-17 に運用が始まった**。いどばた政策は公開から 2 日で約 1,000 件の PR を集めた。いどばたビジョンはワークショップで課題 276 件と解決策 346 件を集めた（[[slack-idobata-2025-03-to-2026-10]]）
- 参院選までに約 8,000 人が提案し、件数では約 9,000 件、うち **254 件が政策に取り込まれた**（2025-07-23 の振り返り、[[idobata-dev-meeting-minutes]]）。GitHub の検索では team-mirai/policy の PR は 9,686 件、そのうち GitHub の上で merge されたものは 194 件（2026-12-21 に gh で数えた）。254 件との差は数え方の違いと見られるが、確かめていない
- 公式の [政策ページ](https://policy.team-mir.ai/policies/digital-democracy) は、GitHub・いどばた・ブロードリスニングなどで政策を改善し、短期間に 1,000 件を超える意見を集めた、と説明している（[[idobata-public-practices-2026-06-30]]）
- 投票日の後、README に「本リポジトリのアップデートは終了」と追記され（7/26）、repo はアーカイブされた。いどばた側では、政策のフロントでチャットを止める環境変数 `VITE_DISABLE_CHAT` を足した（[PR 430](https://github.com/digitaldemocracy2030/idobata/pull/430)、2025-07-26 merge）

### 提案を採用する方針は、公開されている

repo の「[改善提案の反映方針](https://github.com/team-mirai/policy/blob/main/60_%E6%94%B9%E5%96%84%E6%8F%90%E6%A1%88%E3%81%AE%E5%8F%8D%E6%98%A0%E6%96%B9%E9%87%9D.md)」に書かれている（2027-01-02 に読んだ）。

- 前提は、党のミッション・ビジョンとマニフェストの方向性に合うこと、実行できること。具体性と裏付けも見る。足りなければチームが補って検討する
- AI は自動のラベル付け、同じ箇所への提案の一覧、広聴AI での可視化に使う。**採否は AI が決めない。** テーマごとの担当者が読み、安野が一件ずつ確認して決める
- 似た提案は、チームが新しい PR にまとめ直して反映する。元の提案には「thankyou」ラベルを付けるか、新しい PR からリンクする

2027-01-02 の時点で、PR は 9,686 件、merge は 194 件、「thankyou」は 129 件。まとめ直しがあるので、**merge の数は採用の数ではない**。repo は読み取り専用のアーカイブで、提案も変更履歴も今も読める。多くの提案は開いたまま残っている。

## この運用で分かったこと

いどばた政策の設計の弱点の多くは、ここで表に出た。

- **PR が多すぎてさばけない**: ラベル付け、似た PR の検出、同じ箇所を触る PR の比較が要った。jujunjun110 が Devin に [Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)〜[Issue 353](https://github.com/digitaldemocracy2030/idobata/issues/353) を起票させた。チームみらいの側でも、同じ節を変える PR をまとめるスクリプト（[team-mirai/random の PR 25](https://github.com/team-mirai/random/pull/25)）や、PR 全体を LLM に読ませる実験（[team-mirai-volunteer/policy-pr-hub](https://github.com/team-mirai-volunteer/policy-pr-hub)）があった（[[policy-editor-issues-lessons]]）
- **GitHub に依存する構造**: rate limit が頻発し、GitHub 側の 504 で一定数の提案が消えた。差分が大きいと 502 になった（[[gotchas]]）。データの本体が GitHub にあるので分析しにくく、提案した人に何も返らない。振り返りの結論は、自前の DB を持たない構造は「プロトタイプの段階では見つけられなかった問題」だった（[[idobata-dev-meeting-minutes]]）
- **ビジョンの出口**: ぶるーもは、イベントで試したビジョンのアウトプットが政策立案に活用されなかったと振り返り、「政策チームとしてヒアリングしたいこと、検証したい仮説」から出発して運用するべきか、と書いた（[[idobata-dev-meeting-minutes]]、[[blu3mo]]）

2025-10 の方向の再整理では、いどばた政策は「政策決定に影響を与えるデジタル民主主義を最も実現できた」ものとされ、ただしチームみらい専用になっているので汎用にする、という案が出た（[[slack-idobata-2025-03-to-2026-10]]）。

## その後

- 2025-12 の kuboon の整理では、dd2030 の管理下で公開しているインスタンスは無く、チームみらいのサブドメインにビジョンと政策が 1 つずつあり、ビジョンは古い commit のまま使われていた（[[slack-idobata-2025-03-to-2026-10]]）。2026-03 に大木が Slack に貼った利用事例の一覧にも、チームみらいの「みらいいどばた会議」がいどばたビジョンの例として載っている（Slack の公開ログ）
- 2025-10 には、新 UI で情報の階層を 1 段にしたことへの反動として、チームみらいと和歌山から「テーマの機能が欲しい」という声が出た（[[idobata-dev-meeting-minutes]]）。和歌山では 2026 年に、県議会議員がいどばたを元にした [[wakayama-talk]] を公開している
- 2026-11 には、チームみらいの note（対立から始めて意見を集める試み）をめぐる議論が dd2030 の Slack であった（[[slack-idobata-2026-10-to-12]]）
- 国会の議案を紹介するサイト「みらい議会」（[team-mirai/mirai-gikai](https://github.com/team-mirai/mirai-gikai)、AGPL-3.0）に、議案ごとの AI インタビューがある。いどばたビジョンとの比べは [[mirai-gikai-interview-and-idobata-2026-12-29]]
- team-mirai には広聴AIの fork（[team-mirai/kouchou-ai](https://github.com/team-mirai/kouchou-ai)、2025-05-27 作成）もある（[[kouchou-ai]]）
- 2026-12-25 に確かめると、「みらいいどばた会議」のサイトと、いどばた政策の閲覧ページは 404 だった。政策集のサイトは 2026 年版に変わっている。dd2030.org の[いどばたの活用事例](https://dd2030.org/idobata/case)は、チームみらいの事例を過去形に直し、リンク先を当時のマニフェストの repo（[team-mirai/policy](https://github.com/team-mirai/policy)）にした（[website PR 238](https://github.com/digitaldemocracy2030/website/pull/238)）

## Open Questions

- 「254 件が政策に取り込まれた」の数え方。merge 以外に、まとめ直した PR での取り込みがあったことは分かった（上の節）。194 件・129 件との対応は確かめていない
- 大木が戦略会議で言った「チームみらいのコードベース」がどの repo を指すか

## Updates

- 2026-12-25: サイトの今の状態を「その後」に書き、Open Questions の「今も動いているか」を外した
- 2026-12-21: 初回作成。Slack・議事録・policy-editor の Issue のページの記述を集め、チームみらいの公式サイト（党首、参院選で生まれたこと）、team-mirai/policy の README と PR の数（gh）、PR 430 の中身で確かめた
- 2026-12-21: Issue 341〜353 は jujunjun110 の依頼で Devin が起票したものなので、書き方を直した（検証）
- 2026-12-29: 2025-07-23 のぶるーものメモの引用を、議事録の原文に合わせた（「運営者が」は「政策チームとして」、言い切りは疑問符付きの案だった）
- 2027-01-02: 採用の方針の節を足した。道具どうしの比べは [広聴AI 開発者Wiki](https://nishio.github.io/kouchou-ai-developer-wiki/analyses/transparency-of-opinion-tools-2027-01-02) にある
