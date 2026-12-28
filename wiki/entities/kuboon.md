---
title: "kuboon（Ohkubo KOHEI、いどばたの PO）"
name: kuboon
summary: "Ohkubo KOHEI。2025-11 からいどばたの PO。2026-06〜07 に本家の docs 整備と小さな修正を行い、2026-10 からは、いどばた政策の後継となる試作 idobata-bot を個人 repo で作っている"
type: entity
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - slack-idobata-2026-10-to-12.md
  - slack-idobata-2025-03-to-2026-10.md
  - kouchou-ai-developer-wiki/entities/kuboon.md
---

## Who

**kuboon（Ohkubo KOHEI、大久保）**。[[dd2030]] でドキュメント基盤（Outline の self-host）や website を担当してきた。2025-11 から [[idobata]] の PO（dd2030 の wiki の記述より）。GitHub の commit の author 名は `Ohkubo KOHEI`。

## いどばたでの活動

- **参加と PM の引き継ぎ（2025-07〜11）**: 2025-07 に参加し、いどばた政策が PR を作るのに MCP を経由する構成を問い、やめる修正を出した（[PR 429](https://github.com/digitaldemocracy2030/idobata/pull/429)、2025-07-27 に inactivity で自動で閉じられ、2025-12-22 に開き直し、PR 502 と同じ日に閉じた）。MCP は 2026-07-01 に Devin に頼んだ [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) で廃止した。2025-11 にぶるーもから PM を引き継ぎ、新しいプロジェクト（後の [[idobata-bot]]）を始めた。週 1 回の定例の廃止にも賛成した（[[slack-idobata-2025-03-to-2026-10]]）
- **本家の手入れ（2026-02〜07）**: 2026 年の本家の commit 19 件のうち 10 件が kuboon（2026-02-18 に 3 件、06-23〜07-03 に 7 件）。README と docs の整備、LLM のモデル名を環境変数で選べるようにする変更、使われていないコードの削除（[PR 503](https://github.com/digitaldemocracy2030/idobata/pull/503)〜[PR 505](https://github.com/digitaldemocracy2030/idobata/pull/505)）
- **[[idobata-bot]]（2026-10〜）**: 2026-10-28 の戦略会議の後、手持ちの Cloudflare で新しい試作を作り始めた。会議では、新しいものはスクラッチで作り、既存のいどばたも当面自分が保守すると答えていた（[[idobata-strategy-meeting-2026-10-28]]）
- **引き継ぎの経緯**: 本人の説明では、旧版をメンテするつもりで引き継ぎの会議に出たが、会議の席で「メンテより新バージョン」と言われたので作ることになった（2026-12-20）。旧版の保守を nishio が進めることには「進めてくれるのは助かります」と答えている（[[slack-idobata-2026-10-to-12]]、[[maintenance-status-2026-12-21]]）
  - 2026-12-22 の詳しい説明（本人も「よく覚えてない」と断っている）: チームみらいのドメインで公開されたまま放置されていたインスタンスについて、あちこちに連絡して収拾をつけた。その後のオンライン会議で正式に引き継ぐのかと思ったら「もうメンテはしないで新しいのを作ろう」と言われ、了承した。その後も利用の声があり、やはりメンテした方がよいのではという気配もあった
  - 引き継ぎは非公開のチャンネルと音声でほとんど進み、公開のログは残っていない（本人の 2026-04-01 の発言、[[slack-idobata-2025-03-to-2026-10]]）

## Updates

- 2026-12-21: 初回作成。広聴AI 開発者Wiki の [kuboon](https://nishio.github.io/kouchou-ai-developer-wiki/entities/kuboon) から、いどばたに関わる部分を抜き出し、本家の commit と Slack の記録を足した
- 2026-12-21: 2025-07〜11 の参加と PM の引き継ぎを足した（[[slack-idobata-2025-03-to-2026-10]]）
- 2026-12-21: MCP を廃止した PR 502 を足した
- 2026-12-22: 引き継ぎの経緯に、本人の詳しい説明と、公開のログが無い理由を足した
