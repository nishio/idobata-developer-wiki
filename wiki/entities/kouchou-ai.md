---
title: "広聴AI（kouchou-ai、同じ団体の OSS。集めた声を分析・可視化する）"
name: kouchou-ai
summary: "dd2030 の OSS で、集まった自由記述を抽出・埋め込み・階層クラスタリングで意見の地図にする。いどばたは「対話で集める・深く聴く」側、広聴AIは「集めた後に地図にする」側として役割を分け、一本化しない。CLA や Issue の運用はいどばたが広聴AIにならった。詳細は広聴AI 開発者Wiki にある"
type: entity
sources:
  - idobata.md
  - dd2030.md
  - idobata-related-gdocs-2025-2026.md
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - idobata-forks-observation-2026-12-20.md
  - idobata-repo-docs-2026-12-21.md
  - slack-idobata-2025-03-to-2026-10.md
  - gotchas.md
  - kouchou-ai-developer-wiki/concepts/kouchou-ai.md
  - kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30.md
---

## What

**広聴AI**（[digitaldemocracy2030/kouchou-ai](https://github.com/digitaldemocracy2030/kouchou-ai)、AGPL-3.0）は [[dd2030]] の OSS。自治体や政党が集めた自由記述（数百〜数万件）を CSV で受け取り、抽出 → 埋め込み → 階層クラスタリング → 可視化の順に処理して意見の地図を作る。Talk to the City を起点にしていて、2025-03-16 に OSS として公開された（[広聴AI 開発者Wiki の概要](https://nishio.github.io/kouchou-ai-developer-wiki/concepts/kouchou-ai)）。いどばたの初代の repo の公開と同じ日にあたる（[[slack-idobata-2025-03-to-2026-10]]）。

広聴AIそのものの仕組み・設計判断・開発の状況は [広聴AI 開発者Wiki](https://nishio.github.io/kouchou-ai-developer-wiki/) にまとめてある。このページは、いどばたの開発者が知っておくとよい関係だけを書く。

## 役割の分け方

- [[idobata]] は「対話で集める・深く聴く」側、広聴AIは「集めた後に地図にする」側（[広聴AI 開発者Wiki のいどばたのページ](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)）。広聴AI 開発者Wiki の [議事録に見る役割境界](https://nishio.github.io/kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30) は、収集・深掘り・分析・可視化を混ぜないよう整理している
- いどばたビジョンが出すのは、チャットで集めた意見と、そこから抽出した論点で、広聴AIの地図と同じく「多数の声を整理する」層に近い。いどばた政策が出すのは、文書のどこをどう変えるかが付いた提案（PR）で、広聴AIが前提とする短い自由記述とは形が違う（[[idobata-and-idobata-bot-repos-2026-12-11]]）
- 2026-08 の広聴AI×いどばた 合同ミーティングの事前まとめで、nishio は「目的に共通する部分はあるが、アーキテクチャが根本的に違うので一本化しない」と書いた（[[idobata-related-gdocs-2025-2026]]）
- 2025-12-17 の広聴AIの定例では、首長は広聴AIを、広聴課はいどばたを「ブロードリスニング」と受け取っていて混乱がある、名前と役割を整理したい、という話が出た（[[idobata-related-gdocs-2025-2026]]）

## つなぐ試み

- 2025-08-06 の広聴AIの定例で、広聴AIといどばたをつなげる計画が話された。2025-09-03 には、立憲民主党がいどばたのテーマを決めるのに広聴AIを使おうとしていた（[[idobata-related-gdocs-2025-2026]]）
- 2025-08-13 のぶるーもの「いどばた2（仮）」は、広聴AIでアジェンダを見つけ、いどばた2 で意思決定者の叩き台をもとに議論する、という流れだった（[[idobata-dev-meeting-minutes]]、[[blu3mo]]）
- 本家どうしをつなぐ実装は無い。fork の [[samboofficeota-hue-idobata]] は、いどばたの backend が広聴AIの管理 API（`/admin/reports`）を中継する連携を作った（2026-10-04）。管理キーは backend だけが持ち、ブラウザに渡さない（[[idobata-forks-observation-2026-12-20]]）
- fork の [[kasseika-idobata]] は、広聴AIの階層クラスタリングの手順を参考に、重要論点を作るクラスタリングを独自に実装した。Issue に「広聴AIは AGPL-3.0、いどばたは GPL-3.0。手法を参考に独自に実装し、コードを流用する場合は事前に互換性を確認する」とある（[[idobata-forks-observation-2026-12-20]]）。広聴AIの側から見た整理は [いどばたの fork から広聴AIが受け取れること](https://nishio.github.io/kouchou-ai-developer-wiki/analyses/idobata-forks-lessons-for-kouchou-ai-2026-12-20)

## いどばたが広聴AIから受け継いだもの

- **CLA**: いどばたの `CLA.md`（2025-04-26）は広聴AIの `CLA.md` と一字一句同じ。PR テンプレートのチェックボックスで同意する形も同じ（[[idobata-repo-docs-2026-12-21]]、[[slack-idobata-2025-03-to-2026-10]]）
- **Issue の運用**: Issue への `/assign` によるセルフアサインは広聴AIにならった（[[slack-idobata-2025-03-to-2026-10]]）

## 開発で気をつけること

- 同じ機械で広聴AIを動かしていると、いどばたの backend のポート 3000 がぶつかり、画面には「データ取得に失敗しました」としか出ない（[[gotchas]]、[[local-trial-2026-12-21]]）
- fork の作者が両方に手を入れていることがある。KKA-KBS は広聴AIでも AWS でのマルチテナント化を、101ta28 は広聴AIで複数ユーザー化と監査記録を進めている（[[idobata-forks-observation-2026-12-20]]）。[[team-mirai]] にも広聴AIの fork がある

## Open Questions

- 広聴AIでテーマを見つけていどばたに渡す「橋」を誰が持つか（広聴AI 開発者Wiki の役割境界のページでも未解決）
- いどばた政策や [[idobata-bot]] で集めた提案を広聴AIの入力にするとき、段落 ID・立場・賛同数のような構造をどこまで使えるか（[[idobata-and-idobata-bot-repos-2026-12-11]]）

## Updates

- 2026-12-21: 初回作成。いどばた側の各ページにある広聴AIとの関係を集め、広聴AIそのものの説明は広聴AI 開発者Wiki へのリンクにした。ライセンスは GitHub の判定で確かめた
