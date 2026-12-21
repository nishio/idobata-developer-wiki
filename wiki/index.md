---
title: いどばた開発者Wiki
type: index
summary: いどばた（digitaldemocracy2030/idobata）と、その周りの fork・派生を開発する人のための入口。
---

[いどばた](entities/idobata.md)は、AI と対話しながら意見を書いてもらい、集まった意見を整理する OSS です。この Wiki には、開発に参加する人が早く文脈をつかめるように、本家の現状、fork と派生、依存更新で踏んだ落とし穴をまとめています。

## 目的から選ぶ

- **いどばたが何かを知る**　[いどばた](entities/idobata.md)の 2 つのモジュール（ビジョンと政策）と、[公開されている利用例](sources/idobata-public-practices-2026-06-30.md)
- **なぜ今の形になったかを知る**　[Slack で追う 2025-03〜2026-10 の経緯](sources/slack-idobata-2025-03-to-2026-10.md)（初代、作り直し、チームみらいでの運用、定例の廃止、保守が浮くまで）。決定の細部は[開発会議の議事録](sources/idobata-dev-meeting-minutes.md)
- **いま誰が何をしているかを知る**　[本家の保守の現状](analyses/maintenance-status-2026-12-21.md)（2026-12-21）と、[Slack での議論](sources/slack-idobata-2026-10-to-12.md)
- **手元で動かす**　[いどばたビジョンと idobata-bot を起動して試した記録](analyses/local-trial-2026-12-21.md)（2026-12-21。既定の LLM モデルは差し替えが要る）
- **開発に参加する**　[つまずきやすい点](analyses/gotchas.md)を読んでから、本家の [Issue](https://github.com/digitaldemocracy2030/idobata/issues) へ
- **fork や派生を知る**　[系譜の樹形図](sources/idobata-lineage-2026-12-20.md)と、[公開 fork の観測](sources/idobata-forks-observation-2026-12-20.md)

## プロダクトと人

- [idobata](entities/idobata.md) — 本家。いどばたビジョンといどばた政策
- [idobata-bot](entities/idobata-bot.md) — kuboon の後継の試作。GitHub を使わずに文書へ意見を集める
- [kuboon](entities/kuboon.md) — いどばたの PO
- [Cartographer](entities/cartographer.md) — いどばたの創始者による試作（2025-10）。断定文に 5 段階で答えてもらい、合意と対立を地図にする
- [倍速会議](entities/baisoku-kaigi.md) — Cartographer の後継。多元現実の OSS（AGPL-3.0）とサービス
- [dd2030](entities/dd2030.md) — いどばたを作るプロジェクト

## 調べた記録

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

## 作業の記録と考察

- [maintenance-status-2026-12-21](analyses/maintenance-status-2026-12-21.md) — 本家の保守の現状、PR の棚卸し、次にやること
- [local-trial-2026-12-21](analyses/local-trial-2026-12-21.md) — いどばたビジョンと idobata-bot を手元で起動して試した記録（Issue 517・518 を立てた）
- [policy-editor-issues-lessons](analyses/policy-editor-issues-lessons.md) — いどばた政策の Issue 55 件（policy-editor ラベル）から分かったこと。後継を作る人向けの一覧つき
- [idobata-dependabot-fix-2026-12-20](analyses/idobata-dependabot-fix-2026-12-20.md) — Dependabot の alert 246 件をまとめて解消した記録
- [fork-backport-options-2026-12-21](analyses/fork-backport-options-2026-12-21.md) — fork（kasseika）の改良を本家に戻す方法の比較と見立て
- [gotchas](analyses/gotchas.md) — つまずきやすい点の一覧

## 関連する Wiki

- [広聴AI 開発者Wiki](https://nishio.github.io/kouchou-ai-developer-wiki/) — 同じ団体の広聴AIの開発者向け。いどばたの記述は 2026-12-21 にこちらへ移した。広聴AIから見たいどばたの位置づけは[そちらのいどばたのページ](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata)
- [dd2030-wiki](https://github.com/digitaldemocracy2030/dd2030-wiki) — プロジェクト全体の記録

作業の履歴は[直近 7 日](log.md)と[全件](log.txt)にあります。
