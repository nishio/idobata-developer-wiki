---
title: "samboofficeota-hue/idobata（教育・地域での実践から新しい製品を探る fork）"
name: samboofficeota-hue-idobata
summary: "いどばた本家の 2025-09-06 の時点から分かれた fork。高校の授業や市のアンケートでの実践を元に、チャットのプロンプトの見直し、広聴AIとの連携、AI メンバー 3 体と話す「いどばた会議室」、一人用の「ひとりいどばた」を作った。v1.0 までの本家と同じ JavaScript のままで、外部の監査に対応した認可などの修正は本家に戻す候補になっている"
type: entity
sources:
  - idobata-forks-observation-2026-12-20.md
  - fork-backport-options-2026-12-21.md
  - idobata-lineage-2026-12-20.md
  - maintenance-status-2026-12-21.md
  - slack-idobata-2026-10-to-12.md
  - idobata-related-gdocs-2025-2026.md
  - https://github.com/samboofficeota-hue/idobata
---

## What

[samboofficeota-hue/idobata](https://github.com/samboofficeota-hue/idobata) は、[[idobata]] 本家の fork。2025-09-07 に作られ、本家の 2025-09-06 の commit から分かれた。ライセンスは GPL-3.0 のまま。最後の push は 2026-11-18（main 6b9d588、AI のモデルを統一する変更）。本家より 231 commit 先に進んでいて、公開 fork の中では [[kasseika-idobata]] と並ぶ大きな枝（[[idobata-forks-observation-2026-12-20]]、[[idobata-lineage-2026-12-20]]）。

commit は本人のものと Claude Code のもの（author 名が `Claude`）が混ざっている。観測の時点で本人 185 件、Claude Code 45 件（[[idobata-forks-observation-2026-12-20]]）。いどばた政策は残している。デプロイ先と LLM の接続先（OpenAI → Anthropic → OpenAI）が何度か変わり、その試行錯誤の md / sh が repo のルートに多数残っている。

## 誰が

GitHub のアカウントにはプロフィールの記載が無い。

2026-12-20、大木はこの fork が現場で価値を出していると Slack に書いた（[[slack-idobata-2026-10-to-12]]）。

## 何を足したか

詳しくは [[idobata-forks-observation-2026-12-20]] の §3。

- **本体への変更**: チャットのプロンプトの全面的な見直し（返答を短く、最後にまとめる、論点ごとに立場を分ける）、「みんなのアイディア」の生成、意見まとめのダウンロード、高校の授業中に参加状況を見るスクリプト、市のアンケート 150 件の取り込み
- **外部の監査への対応**（2026-10）: 指摘された 9 件（認可、レート制限、入力の検証、利用者のトークンなど）に対応し、`docs/セキュリティ対策_2026-10.md` にまとめた
- **広聴AI連携**（2026-10-04）: いどばたの backend が広聴AIの管理 API を中継し、管理キーをブラウザに渡さない（[[kouchou-ai]]）
- **いどばた会議室**: マンションの理事会・PTA・町内会のような会議の設計から始まり、v2 で「1 人で 20 分、AI メンバー 3 体（肯定派・否定派・未定派）と 10 工程」に変わった。芯は「力関係のないところで自分の意見を作り切ってから、人どうしで話す」で、AI は結論を出さない。いどばた本体のデータは読むだけで、「声のプロフィール」と「テーマの 3 軸」を別のコレクションに重ねる。実装状況の文書（2026-10-19）には「本物の AI ではまだ一度も動かしていない」とある
- **ひとりいどばた**（2026-11）: 話すだけで考えが付箋になり整理されていく一人用のボード。2026-11-01 に本体に組み込んだ（GitHub の commit 履歴）

## 本家との関係

- 本家への PR・Issue は出していない。本家からは観測の時点（2026-12-20）で 33 commit 遅れていて（2026-12-21 には本家の main が進んで 39 commit。GitHub の compare）、`vision/` / `policy/` の再編も取り込んでいない（[[idobata-forks-observation-2026-12-20]]、[[idobata-lineage-2026-12-20]]）
- v1.0 までの本家と同じ JavaScript で書かれている。2026-12-23 に本家が TypeScript 版に置き換わったので、今の `main` に入れるには書き直しが要る。[[fork-backport-options-2026-12-21]] は、監査への対応を本家の認可の修正の元にするのがよいとし、会議室・ひとりいどばた・広聴AI連携は新しい製品の探索なので戻さない側に置いている
- 作者に意向を聞くのは、返事待ちになるので後に回している（[[maintenance-status-2026-12-21]]）
- 参加者の識別は「署名付きの利用者トークン」で解いている。kasseika（ログイン必須のモード）、KKA-KBS（ALB の OIDC）と別々の解き方。kasseika の方式は 2026-12-23 に選択肢として本家に入った（[PR 564](https://github.com/digitaldemocracy2030/idobata/pull/564)・[PR 565](https://github.com/digitaldemocracy2030/idobata/pull/565)）。署名付きのトークンと OIDC は入っていない（[Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20)、[[maintenance-status-2026-12-21]]）

## Open Questions

- 会議室を本物の LLM でどこまで確かめたか、記録が無い
- 本家の 2025-09 から分かれているので、監査への対応を本家の今の `vision/` に当てるとき、どれだけ書き換えが要るか

## Updates

- 2026-12-21: 初回作成。fork の観測・戻す方法の検討・系譜のページの記述を集め、GitHub の repo 情報（作成日、最新の commit、commit の author）で確かめた
- 2026-12-21: 本家からの遅れの commit 数に、観測の日付と 2026-12-21 の値を添えた（検証）
- 2026-12-21: GitHub のアカウントを Slack の人と結び付けた推測を消した（本人に確かめていないため）
- 2026-12-29: 本家が TypeScript 版になったことと、kasseika のログイン必須モードが本家に入ったことを反映した
