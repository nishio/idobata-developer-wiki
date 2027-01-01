---
title: "いどばた（本家 digitaldemocracy2030/idobata）"
name: idobata
summary: "AI との対話で意見を集める OSS。テーマへの意見から論点を抽出する「いどばたビジョン」と、施策案への改善提案を GitHub の PR にする「いどばた政策」から成る（政策は 2026-12-23 に別の repo へ分かれた）。2026-07 で機能の変更が止まり、2026-12 から nishio と種延（mtane0412）が保守している。2026-12-25 に TypeScript 版の v2.0.0 を公開した"
type: entity
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - idobata-forks-observation-2026-12-20.md
  - idobata-lineage-2026-12-20.md
  - idobata-dependabot-fix-2026-12-20.md
  - slack-idobata-2026-10-to-12.md
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - idobata-related-gdocs-2025-2026.md
  - audrey-tang-interview-2026-11-21.md
  - kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30.md
---

## What

**いどばた**は [[dd2030]] の OSS。GitHub は [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata)、ライセンスは GPL-3.0。名前の由来は「井戸端会議」で、AI と対話しながら意見を書いてもらい、集まった意見を整理する。

## 2 つのモジュール

2026-12-23 に、いどばた政策は [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれた。本家の `main` はビジョンだけで、v1.0 には両方が入っている。下は、分ける前からの 2 つの関係。

本体の repo はモノレポで、独立した 2 つのモジュールが入っている。単体でも使え、組み合わせると「ビジョンで論点を整理 → 政策で施策を具体化」とつながる。[[idobata-and-idobata-bot-repos-2026-12-11]]より。ただしコードもデータも共有せず、2 つをつなぐ部分は無い（[[idobata-architecture]]）

- **いどばたビジョン**（`vision/`）— テーマを設定し、利用者がチャットで意見や質問を書く。システムが意見を整理し「重要論点」を抽出する
- **いどばた政策**（`policy/`）— Markdown の施策案を公開し、利用者が AI と対話しながら改善提案を作る。提案は GitHub の Pull Request になり、議論・評価・merge を経て施策に反映される。public archive にする案が出ていて、扱いは検討中（決定ではない。[[maintenance-status-2026-12-21]]）

2025 年にチームみらいがいどばた政策をマニフェストの改善に使ったのが、最も大きな利用例。企業の研修・会議や学校の授業で使われているのは主にいどばたビジョン（[[slack-idobata-2026-10-to-12]]、[[idobata-forks-observation-2026-12-20]]）。

## 経緯

年表と通しの説明は [[idobata-history]]。詳しくは [[slack-idobata-2025-03-to-2026-10]]（2025-03〜2026-10）と [[slack-idobata-2026-10-to-12]]（それ以降）。決定の細部は定例の議事録 [[idobata-dev-meeting-minutes]] と、その他の Docs [[idobata-related-gdocs-2025-2026]] にある。

- **2025-03** 初代。Discourse の熟議を AI エージェントで支える 4 repo（idobata-analyst など）
- **2025-04** 作り直し。意見を「課題」と「解決策」に分けて重要論点で束ねる試作（ぶるーも）と、AI と話して文書に PR を作る試作を、1 つの repo にまとめた。バックエンドは統合しない、認証を外部の SaaS に頼らない、と決めた
- **2025-05** Devin を中心にした急速な開発（セルフマージを認めた）。5-17 にチームみらいで実運用が始まった
- **2025-07〜08** 参院選 2025 でいどばた政策に約 8000 人が提案（約 9,000 件。254 件が政策に取り込まれた。[[idobata-dev-meeting-minutes]]）。GitHub に PR を作る形の限界（大量の PR をさばけない、データを機械で処理しにくい、提案した人に何も返らない）がはっきりした。8-16 に新 UI を main に入れた
- **2025-10〜11** 方向を「いどばた政策を汎用にして広げる」と「現場から新しいプロダクトを作る」に絞った。週 1 回の定例を廃止し、PM はぶるーもから [[kuboon]] に移った。dd2030 としてはいどばたビジョンの保守を続けない、という認識だった
- **2026** 新しい試作（[[idobata-bot]]）は進まず、既存版を自分で立ち上げて使う人（企業、自治体、議員）が増えた。「既存版の保守が浮いている」状態が続き、2026-12 に nishio が保守を引き受けた

## 本家の状態

- 本家の機能の変更は、2026-07-03 の [PR 505](https://github.com/digitaldemocracy2030/idobata/pull/505) の後、2026-12-19 まで止まっていた（[[idobata-lineage-2026-12-20]]）
- 2026-12-20、nishio が溜まっていた Dependabot alert を [PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513) でまとめて解消した（[[idobata-dependabot-fix-2026-12-20]]）。あわせて、今後の保守（脆弱性の検査、テストを増やす、fork の改良を取り込む）を nishio が進めることを、PO の [[kuboon]] と Slack で確認した（[[maintenance-status-2026-12-21]]）
- 2026-12-21〜22 に、保守のための土台を整えた（[[maintenance-status-2026-12-21]]）
  - 開いている Issue に、プロダクトのラベル `vision`・`policy-editor`・`repo-wide` を付けた
  - AI のエージェント向けの `AGENTS.md`・`CLAUDE.md`（[PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520)）と、脆弱性の非公開の報告先を示す `SECURITY.md`（[PR 521](https://github.com/digitaldemocracy2030/idobata/pull/521)）を足した。repo の設定で、非公開の脆弱性報告・Dependabot の security updates・secret scanning・push protection を有効にした
  - backend の `production` ステージを起動できるようにし（[PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523)）、いどばたビジョンを本番で動かす手順 `docs/production-setup.md` と設定 `deploy/vision/` を足した（[PR 526](https://github.com/digitaldemocracy2030/idobata/pull/526)）。フロントと管理画面は静的にビルドして nginx で配信する。この形で、本物の LLM を使ってチャットからイラストまとめまで通ることを確かめた
  - Node.js を 24 にした（PR 525・[PR 528](https://github.com/digitaldemocracy2030/idobata/pull/528)）
  - Issue を棚卸しした。`vision` の開いている Issue は 69 件から 39 件になり、残りには優先度のラベル（`priority: high`・`medium`・`low`）を付けた。閉じた多くは 2025-04〜05 の体験会のフィードバックで、2025 年夏の新しい UI で解消していた（[[maintenance-status-2026-12-21]] の「vision の Issue の棚卸し」）
  - いどばたビジョンのセキュリティの問題を直し（PR 527・529〜532）、5 件の Security Advisory を公開した。対応は [[maintenance-status-2026-12-21]] の「セキュリティの修正と Security Advisory」
- 2026-12-23 に最初のリリース [v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0) を出した。`main` ではこの後、互換性の無い大きな変更をするので、安定した版を使う人は `v1.0` ブランチを使う。次の版が出るまで、重大な不具合と脆弱性の修正だけを入れる（下の v2.0.0 で、v1.0 への修正は終わった）
- 2026-12-25 に、backend を止められる不具合を直した [v1.0.1](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.1) を出した（[[release-check-2026-12-25]]）
- 2026-12-23 に、`main` のビジョンを [[kasseika-idobata]] の TypeScript 版に置き換え、v1.0 の修正を積み直した。取り込んだのは kasseika の作者の種延（mtane0412）で、本家のメンテナに加わった（[[idobata-main-changes-2026-12-23]]）
- 2026-12-25 に、その TypeScript 版を [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) として出した。安定版は `v2.0` ブランチで、いどばた政策は入っていない（[[v2-release-2026-12-25]]）
- 公開 fork は 52 件あり、kasseika と samboofficeota-hue が本格的に枝分かれしている。2026-12-20 の時点で、この 2 つは本家に PR を出していなかった（[[idobata-forks-observation-2026-12-20]]）。kasseika 版は 2026-12-23 に本家に取り込まれた（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)）

## 関連

- **コード** — 全体の構成は [[idobata-architecture]]。中身は [[idobata-vision-code-2026-12-21]]（ビジョン）、[[idobata-policy-code-2026-12-21]]（政策）、[[idobata-repo-docs-2026-12-21]]（文書・CI・CLA）。ビジョンの中心の考え方は [[important-points]]、初期の設計判断は [[early-design-decisions]]
- **人と利用者** — 創始者の [[blu3mo]]、2025 年に最も多く commit した [[jujunjun110]]、開発の中心だった AI エージェントの [[devin]]、いどばた政策の最大の利用者の [[team-mirai]]
- **fork** — [[kasseika-idobata]]、[[samboofficeota-hue-idobata]]、和歌山の [[wakayama-talk]]
- **[[idobata-bot]]** — kuboon が、いどばた政策の後継として個人 repo で開発中の試作。いどばた政策と同じく文書に意見を付けるが、GitHub を使わない
- **[[cartographer]]** — いどばたの創始者 blu3mo が新規に作った派生。追加質問の生成や調査設計の理解補助に寄る。まず広く聞いてから深め、yes / no で答えられないときは人ごとに生成した選択肢か自由記述で答える。2025-10〜11 に定例で 3 回試した（[[slack-cartographer-2025-10-to-11]]）。倍速会議 OSS に続く（[[idobata-lineage-2026-12-20]]）
- **[[baisoku-kaigi]]（倍速会議）** — Cartographer の後継。多元現実が 2026-11 に AGPL-3.0 で公開し、ホスト版も出している。5 段階の回答に、候補と自由記述、エージェントによる深掘りの繰り返しを足した
- **wakayama 版いどばた（Wakayama Talk）** — 和歌山県向け。2026-05-23 に地元新聞社向けの記者会見があった（Slack の報告）
- **[[kouchou-ai]]（広聴AI）** — 同じ団体の OSS で、集まった自由記述を分析・可視化する。いどばたは「対話で集める・深く聴く」側、広聴AIは「集めた後に地図にする」側として役割を分ける（[広聴AI 開発者Wiki のいどばたのページ](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)）
- 公開されている利用例は [[idobata-public-practices-2026-06-30]]
- **次の課題についての外からの指摘** — オードリー・タンは、サイボウズの社内での試行（約 50 人が 5 分ずつ AI と対話）を最初の一歩と評価し、次に大事なのは、結果で何が変わったかを公表して「フィードバックループを閉じる」ことと、参加者がまとめを一緒に直せることだとした（[[audrey-tang-interview-2026-11-21]]。今のコードとの比較もある）

## Updates

- 2026-12-21: このページを idobata-developer-wiki に作った。広聴AI 開発者Wiki の [idobata](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)（2026-05-17 作成）から、いどばた自体の記述を移した
- 2026-12-21: 「経緯」の節を足した（[[slack-idobata-2025-03-to-2026-10]]）
- 2026-12-21: 関連に [[cartographer]] と [[baisoku-kaigi]] のページへのリンクを足した
- 2026-12-21: 議事録の数字（約 9,000 件、254 件が採用）と、議事録・Docs のページへのリンクを足した
- 2026-12-21: Cartographer の項に、Slack の専用チャンネルで分かった仕組みと試用を足した（[[slack-cartographer-2025-10-to-11]]）
- 2026-12-21: 手元でいどばたビジョンを起動し、チャットからイラストまとめまで通した記録を [[local-trial-2026-12-21]] に書いた。既定の LLM モデルは差し替えが要る
- 2026-12-21: コード構造・concepts・新しい entity のページへのリンクを「関連」に足した
- 2026-12-22: 「本家の状態」に、2026-12-21〜22 の保守（Issue のラベル、AGENTS.md・SECURITY.md、repo のセキュリティの設定、本番で動かす手順、node 24）を足した
- 2026-12-22: 「本家の状態」に、セキュリティの修正と Security Advisory の公開を足した
- 2026-12-22: 「本家の状態」に、vision の Issue の棚卸しと優先度のラベルを足した
- 2026-12-23: v1.0・v2.0 の予定と、いどばた政策の扱いが検討中であることを書いた
- 2026-12-23: v1.0.0 の公開を書いた
- 2026-12-23: いどばた政策が別の repo に分かれたことを書いた
- 2026-12-23: 関連に、オードリー・タンの書面インタビューでの指摘を足した（[[audrey-tang-interview-2026-11-21]]）
- 2026-12-24: `main` のビジョンが TypeScript 版に置き換わったことを書いた（[[idobata-main-changes-2026-12-23]]）
- 2026-12-25: v2.0.0 の公開を書いた（[[v2-release-2026-12-25]]）
- 2026-12-29: summary に政策の分割・v2.0.0・今の保守の担当を入れ、fork からの PR の記述を直した
- 2027-01-02: 「経緯」に、通しで読めるページ [[idobata-history]] へのリンクを足した
