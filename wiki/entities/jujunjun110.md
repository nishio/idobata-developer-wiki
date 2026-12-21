---
title: "jujunjun110（エディ、2025 年のいどばたの主な開発者）"
name: jujunjun110
summary: "Jun Ito。Slack の表示名はエディ。2025-04〜08 に本家で最も多くの commit を書き、Devin に指示書を渡して実装させる開発の型を作った。いどばた政策のチームみらいでの運用を技術面から支え、2025-07 にその振り返りと「いどばた政策 v2」の提案をまとめた"
type: entity
sources:
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - policy-editor-issues-lessons.md
  - idobata-policy-code-2026-12-21.md
  - https://github.com/jujunjun110
---

## Who

**jujunjun110**（Jun Ito）。本家の commit の author 名は `Jun Ito`。dd2030 の Slack の表示名は「エディ」（[[slack-idobata-2025-03-to-2026-10]]）。議事録に出てくる「Jun」も、Project ボードの自動化を担っていることなどから同じ人と推されている（[[idobata-dev-meeting-minutes]]）。

## いどばたでの活動

- **本家の commit**: 2025-04-26〜08-16 に 433 件で、人の中で最も多い（Devin を除くと 2 位は spinute。author 名 `spinute` の 87 件と、同じ人の別の author 名 `Pin` の 62 件で、合わせて 149 件）。月別では 4 月 125 件、5 月 166 件、6 月 59 件、7 月 58 件、8 月 25 件。触ったファイルの多くは共通の `frontend/` と `policy-edit/`（本家の main を `git log` で数えた、b53e05b）
- **初代と作り直し（2025-03〜04）**: 初代の 4 repo と、2025-04 の作り直しの中心にいた。4-26 に、idea-discussion のフロントを TypeScript にしてトップレベルの共通の `frontend/` に移し始めた（後から policy-edit のフロントも入れる予定だったが、統合は途中で止まった）（[[slack-idobata-2025-03-to-2026-10]]）
- **Devin を使った開発の型（2025-05）**: 「ChatGPT で指示書の Markdown を作る → ブランチに置く → Slack で `@devin` に渡す → Devin が実装してスクショつきの PR を出す → スクショを見て差し戻す」。新 UI の大半はこの形で作られた（[[slack-idobata-2025-03-to-2026-10]]、[[devin]]）。`policy/project/` の設計書・実装手順書（2025-05-21〜06-14）も jujunjun110 の commit で入っている。Cline 向けのルール `policy/.clinerules` が「指示書を `project/` 以下に書き、OK が出るまで実装しない」と決めていた（[[idobata-policy-code-2026-12-21]]）
- **チームみらいでの運用（2025-05〜07）**: 公開から 2 日で約 1,000 件の PR が来た政策チームの困りごとを、Devin に [Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341)〜[Issue 353](https://github.com/digitaldemocracy2030/idobata/issues/353) として起票させた（[[policy-editor-issues-lessons]]、[[team-mirai]]）
- **いどばた政策の振り返り（2025-07-23）**: チームみらい内のフィードバックから、成果（約 9,000 件の提案、254 件が政策に取り込まれた）と、仕様の問題（濃淡を付けて見られない、提案した人が行方を追えない）、技術の問題（GitHub API の rate limit、504 で提案が消える、分析しにくい）をまとめた。結論は、自前の DB を持たず GitHub に依存する構造は「プロトタイプの段階では見つけられなかった問題」で、「いどばた政策 v2」を作り始める方がよいかもしれない、というもの（[[idobata-dev-meeting-minutes]]）
- **離れた時期**: 2025-09-04 に、本業のため数か月は手を動かせないと表明した（[[slack-idobata-2025-03-to-2026-10]]）。本家の最後の commit は 2025-08-16。同じ日に、新 UI を main に入れる [PR 452](https://github.com/digitaldemocracy2030/idobata/pull/452)（作者は spinute）を merge し、その後のパンくずの調整（[PR 460](https://github.com/digitaldemocracy2030/idobata/pull/460)、[PR 461](https://github.com/digitaldemocracy2030/idobata/pull/461)）を入れた

## Issue の書き方について

jujunjun110 が 2025-04-23 に立てた 3 件（[Issue 17](https://github.com/digitaldemocracy2030/idobata/issues/17)、[Issue 18](https://github.com/digitaldemocracy2030/idobata/issues/18)、[Issue 23](https://github.com/digitaldemocracy2030/idobata/issues/23)）は本文が空で、タイトルしか残っていない。一方、Devin に Slack から起票させた Issue は元の発言の引用と優先度が付いていて読みやすい（[[policy-editor-issues-lessons]]）。

## Open Questions

- 初代の 4 repo のうち、どれを jujunjun110 が書いたか（確かめていない）
- 2025-08-16 の後に本家に戻ってきたか（2026-12-21 時点の本家の commit には無い）

## Updates

- 2026-12-21: 初回作成。Slack・議事録・policy-editor の Issue・政策のコードのページの記述を集め、本家の commit の数と期間（b53e05b）で確かめた
- 2026-12-21: 2 位の spinute の数に、同じ人の別の author 名 `Pin` の分を足した。数えた commit を main の b53e05b に直した（c364627 は main に無い）（検証）
