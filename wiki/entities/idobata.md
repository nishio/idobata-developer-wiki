---
title: "いどばた（本家 digitaldemocracy2030/idobata）"
name: idobata
summary: "AI との対話で意見を集める OSS。テーマへの意見から論点を抽出する「いどばたビジョン」と、施策案への改善提案を GitHub の PR にする「いどばた政策」の 2 モジュール。2026-07 で機能の変更が止まり、2026-12 から nishio が依存更新と保守を引き受けた"
type: entity
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - idobata-forks-observation-2026-12-20.md
  - idobata-lineage-2026-12-20.md
  - idobata-dependabot-fix-2026-12-20.md
  - slack-idobata-2026-10-to-12.md
  - kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30.md
---

## What

**いどばた**は [[dd2030]] の OSS。GitHub は [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata)、ライセンスは GPL-3.0。名前の由来は「井戸端会議」で、AI と対話しながら意見を書いてもらい、集まった意見を整理する。

## 2 つのモジュール

本体の repo はモノレポで、独立した 2 つのモジュールが入っている。単体でも使え、組み合わせると「ビジョンで論点を整理 → 政策で施策を具体化」とつながる。[[idobata-and-idobata-bot-repos-2026-12-11]]より

- **いどばたビジョン**（`vision/`）— テーマを設定し、利用者がチャットで意見や質問を書く。システムが意見を整理し「重要論点」を抽出する
- **いどばた政策**（`policy/`）— Markdown の施策案を公開し、利用者が AI と対話しながら改善提案を作る。提案は GitHub の Pull Request になり、議論・評価・merge を経て施策に反映される

2025 年にチームみらいがいどばた政策をマニフェストの改善に使ったのが、最も大きな利用例。企業の研修・会議や学校の授業で使われているのは主にいどばたビジョン（[[slack-idobata-2026-10-to-12]]、[[idobata-forks-observation-2026-12-20]]）。

## 本家の状態

- 本家の機能の変更は 2026-07-03 の [PR 505](https://github.com/digitaldemocracy2030/idobata/pull/505) が最後（[[idobata-lineage-2026-12-20]]）
- 2026-12-20、nishio が溜まっていた Dependabot alert を [PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513) でまとめて解消した（[[idobata-dependabot-fix-2026-12-20]]）。あわせて、今後の保守（脆弱性の検査、テストを増やす、fork の改良を取り込む）を nishio が進めることを、PO の [[kuboon]] と Slack で確認した（[[maintenance-status-2026-12-21]]）
- 公開 fork は 52 件あり、kasseika と samboofficeota-hue が本格的に枝分かれしている。どの fork も本家に PR を出していない（[[idobata-forks-observation-2026-12-20]]）

## 関連

- **[[idobata-bot]]** — kuboon が個人 repo で作っている後継の試作。いどばた政策と同じく文書に意見を付けるが、GitHub を使わない
- **Cartographer** — いどばたの創始者 blu3mo が新規に作った派生。追加質問の生成や調査設計の理解補助に寄る。倍速会議 OSS に続く（[[idobata-lineage-2026-12-20]]）
- **wakayama 版いどばた（Wakayama Talk）** — 和歌山県向け。2026-05-23 に地元新聞社向けの記者会見があった（Slack の報告）。公開 repo は見つかっていない
- **広聴AI** — 同じ団体の OSS で、集まった自由記述を分析・可視化する。いどばたは「対話で集める・深く聴く」側、広聴AIは「集めた後に地図にする」側として役割を分ける（[広聴AI 開発者Wiki のいどばたのページ](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)）
- 公開されている利用例は [[idobata-public-practices-2026-06-30]]

## Updates

- 2026-12-21: このページを idobata-developer-wiki に作った。広聴AI 開発者Wiki の [idobata](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)（2026-05-17 作成）から、いどばた自体の記述を移した
