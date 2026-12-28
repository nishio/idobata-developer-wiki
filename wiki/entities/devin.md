---
title: "Devin（2025 年のいどばたの開発で使われた AI コーディングエージェント）"
name: devin
summary: "Slack から指示を受けて実装し PR を出す AI コーディングエージェント。2025-04〜05 のいどばたの急速な開発の中心で、本家の commit の約 3 分の 1（432 件）と PR の約半分（166 件）が Devin のもの。人の発言を Issue に起票する用途にも使われた。速さと引き換えに、設計書だけ残った機能や、本文の整わない Issue も残した"
type: entity
sources:
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - policy-editor-issues-lessons.md
  - idobata-lineage-2026-12-20.md
  - maintenance-status-2026-12-21.md
  - idobata-repo-docs-2026-12-21.md
  - kouchou-ai-developer-wiki/concepts/coding-agents.md
---

## What

**Devin** は、Slack などで頼むと自分でブランチを切って実装し、GitHub に PR を出す AI コーディングエージェント。いどばたでは dd2030 の Slack で `@devin` と呼んで使い、GitHub では `devin-ai-integration` という App として PR と Issue を作った。commit の author 名は `Devin AI`。

広聴AIでの使い方は [広聴AI 開発者Wiki の coding-agents](https://nishio.github.io/kouchou-ai-developer-wiki/concepts/coding-agents) にある。ここでは、いどばたの開発で何をしたかをまとめる。

## 数で見る

2026-12-21 に本家で数えた（commit は main の b53e05b を `git log`、PR と Issue は GitHub の検索）。

- **commit**: 全 1,186 件（merge を含む）のうち 432 件の author が `Devin AI`。2025-04 に 100 件、2025-05 に 303 件で、6 月以降は月に 10 件以下。人で最も多い jujunjun110（433 件）と並ぶ（[[idobata-lineage-2026-12-20]]、[[jujunjun110]]）
- **PR**: 全 320 件のうち 166 件を `devin-ai-integration` が作り、そのうち 110 件が merge された
- **Issue**: 32 件を `devin-ai-integration` が起票した。policy-editor のラベルの Issue は 2026-12-21 の検索で 58 件、そのうち 21 件が Devin（[[policy-editor-issues-lessons]] は 57 件で集計している）
- 最初の commit は 2025-04-23（日本時間）、最後は 2026-07-02

## 何をしたか

- **repo の再編（2025-04-23）**: 2 つの試作を 1 つの repo に置く [PR 10](https://github.com/digitaldemocracy2030/idobata/pull/10)・[PR 11](https://github.com/digitaldemocracy2030/idobata/pull/11)。依頼のプロンプトは「まじで移動するだけで良い。他に何もしないで。」で、2 つのアプリを `idea-discussion/` と `policy-edit/` に置いただけだった（[[idobata-dev-meeting-minutes]]）
- **2025-05 の急速な開発**: jujunjun110 の型は「ChatGPT で指示書の Markdown を作る → ブランチに置く → Slack で `@devin` に渡す → Devin が実装してスクショつきの PR を出す → スクショを見て差し戻す」。新 UI の大半はこの形で作られた。締め切り（体験会、[[team-mirai]] の運用）に間に合わせるため、セルフマージを認めた（[[slack-idobata-2025-03-to-2026-10]]）
- **小さな機能**: 「賛同」ボタンを「興味マーク」のボタンに作り直した [PR 199](https://github.com/digitaldemocracy2030/idobata/pull/199)（2025-05-05、Pin が依頼）。これが今の「気になる」ボタンの元（[[idobata-dev-meeting-minutes]]）。参院選の後に政策のチャットを止める環境変数を足した [PR 430](https://github.com/digitaldemocracy2030/idobata/pull/430)（2025-07）
- **Issue の起票**: Slack での人の発言や試用の感想を Devin に起票させた。2025-04-22〜27 の東京都AI戦略井戸端会議の感想（[Issue 3](https://github.com/digitaldemocracy2030/idobata/issues/3)〜[Issue 9](https://github.com/digitaldemocracy2030/idobata/issues/9) など）と、2025-05-21 にチームみらいの政策チームの困りごとを jujunjun110 の依頼で起票した [Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)〜[Issue 353](https://github.com/digitaldemocracy2030/idobata/issues/353)。確信度レバー（[Issue 57](https://github.com/digitaldemocracy2030/idobata/issues/57)）も Devin の起票（[[policy-editor-issues-lessons]]）
- **2026 年の手入れ**: 2026-06-30〜07-02 の commit 6 件。[[kuboon]] が Devin にディレクトリの整理（`vision/` と `policy/` に分ける [PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）と MCP の廃止（[PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502)）を頼んだ。どちらも PR の作者は kuboon で、commit の author が `Devin AI`（gh で確かめた）。残りは使っていない crypto の削除、LLM のモデル名の環境変数化と docs の整備、政策の対象を特定のフォルダ以下に限る `GITHUB_TARGET_PATH`（069b9ea）で、これが本家の機能の変更として最後の時期にあたる
- 本家の外では、[team-mirai/random の PR 25](https://github.com/team-mirai/random/pull/25)（PR を節ごとにまとめるスクリプト）や、[[cartographer]] の後半の機能の PR も Devin が作った（[[policy-editor-issues-lessons]]、[[cartographer-baisoku-kaigi-code-2026-12-21]]）

## 得意・不得意と、残ったもの

- 苦手だったのは、細かいデザインの調整（Cline の方が早かった）、色の管理（色を個別に定義して散らかすので、デザインガイドとカラートークンで縛った）、認証（「ほぼ書き直し」になった）（[[slack-idobata-2025-03-to-2026-10]]）
- Slack から起票させた Issue は、元の発言の引用と優先度が付いていて読みやすい（[[policy-editor-issues-lessons]]）
- 一方で、政策の側では、設計書の PR だけが merge され、Devin の実装の PR は close されたものがある（[Issue 342](https://github.com/digitaldemocracy2030/idobata/issues/342)。merge されたのは設計書の [PR 354](https://github.com/digitaldemocracy2030/idobata/pull/354)・[PR 359](https://github.com/digitaldemocracy2030/idobata/pull/359)）。[Issue 344](https://github.com/digitaldemocracy2030/idobata/issues/344) の本文には「Devin に頼めばよいので実装は不要でもよい」とある（[[policy-editor-issues-lessons]]）
- Devin に Issue を渡すための運用の案（[Issue 313](https://github.com/digitaldemocracy2030/idobata/issues/313)、Issue のタイトルを Actions で整形）は、2026-12-21 の棚卸しで close された（[[maintenance-status-2026-12-21]]）
- 同じ時期には Cline も使われていた。Cline 向けの `.clinerules` と指示書の置き場 `xxxx/project/` が本家に残っている。2026-12-21 に本家に入った `AGENTS.md` が、今のエージェント向けの文書になっている（[[idobata-repo-docs-2026-12-21]]）

## Open Questions

- Devin の PR のうち、人のレビューを経ずにセルフマージされたものがどれだけあるか（数えていない）
- kasseika の fork の履歴にも `Devin AI` の commit が 426 件あるが、これは分かれる前の本家の履歴を引き継いだもの。fork の作者が Devin を使ったかは見ていない

## Updates

- 2026-12-21: 初回作成。Slack・議事録・policy-editor の Issue・保守の現状のページの記述を集め、本家の commit・PR・Issue の数（git log と GitHub の検索）と、PR 501・502 の作者を確かめた
- 2026-12-21: commit の総数を b53e05b の 1,186 件に直した。Devin が起票した範囲を Issue 341 からに直し、policy-editor のラベルの件数の時点を明記した（検証）
