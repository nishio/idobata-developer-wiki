---
title: "ぶるーも（blu3mo、いどばたの創始者で初期の PM）"
name: blu3mo
summary: "Shutaro Aoyama。2025-04 にいどばたの土台になった試作を作り、2025-11 まで PM として方向を決めた。いどばたビジョンの「課題と解決策を重要論点で束ねる」形を作った人。2025-10 から Cartographer（後の倍速会議）を作り、関心はそちらに移った。合同会社多元現実の共同創業者"
type: entity
sources:
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - idobata-related-gdocs-2025-2026.md
  - slack-cartographer-2025-10-to-11.md
  - slack-plural-reality-baisoku-2025-12-to-2026-03.md
  - idobata-lineage-2026-12-20.md
  - idobata-forks-observation-2026-12-20.md
  - https://github.com/blu3mo
---

## Who

**ぶるーも**（Shutaro Aoyama、青山）。GitHub は [blu3mo](https://github.com/blu3mo)。本家の commit の author 名は `Shutaro Aoyama` と `Bluemo` の 2 つがある。dd2030 の Slack の表示名は「ぶるーも」（[[slack-idobata-2025-03-to-2026-10]]）。

合同会社多元現実（Plural Reality）の共同創業者で、2025-12-13 に本人が Slack に「多元現実は自分の会社の名前です」と書いている（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）。

## いどばたでの活動

- **初代（2025-03）**: 安野貴博、jujunjun110 とともに、Discourse の熟議を AI エージェントで支える初代の 4 repo に関わった（[[slack-idobata-2025-03-to-2026-10]]）
- **作り直しの土台（2025-04）**: ダブルダイヤモンドの議論を経て、意見を「課題」と「解決策」に分け、How might we 形式の「シャープな問い」（後の「重要論点」）で束ねるモデルに変えた。4-10 に 1 日で試作を作り（[blu3mo/idobata-prototype-20250409](https://github.com/blu3mo/idobata-prototype-20250409)）、これを土台にすることで合意した。この試作が後のいどばたビジョン（`idea-discussion/`）になった。データをテーマ単位にする変更（PR 49、4-27〜）も入れた（[[slack-idobata-2025-03-to-2026-10]]、[[idobata-lineage-2026-12-20]]）
- **構想の文書（2025-04-15）**: 「ツール整理」で、ビジョンを「AI を仲介人として、一億人と議論する」もの、政策を「都知事選のときに GitHub で行ったことを、非エンジニアにも関われる形にする」ものと書いた（[[idobata-related-gdocs-2025-2026]]）
- **メンテナの分担（4/16）**: ビジョンの側を Pin、政策の側を稲原、両方の検証をぶるーもが持った。バックエンドを統合するかの議論では「政策の側は MCP サーバーに、ビジョンの側はデータベースに依存していて、どちらに寄せても同じくらい大変」と書いた（[[idobata-dev-meeting-minutes]]）
- **本家の commit**: 2025-04-13〜10-28 に 90 件（`Shutaro Aoyama` 54 件、`Bluemo` 36 件）。4 月 31 件、5 月 38 件で、その後は月に数件（本家の main を `git log` で数えた、b53e05b）
- **振り返りと出口（2025-07〜09）**: 7/23 に、チームみらいのイベントで試したビジョンのアウトプットが政策立案に活用されなかったと振り返り、「ヒアリングボットとしての価値に全振り？」と疑問符付きの案を書いた（[[mirai-gikai-interview-and-idobata-2026-12-29]]）。いどばた政策の振り返りでは「集まった提案について議論・投票する場所」と組み合わせる案を出した。8/13 には、意思決定者が示した叩き台をもとに議論する「いどばた2（仮）」を書いた（[[idobata-dev-meeting-minutes]]、[[team-mirai]]）
- **方向の再整理（2025-09〜11）**: 9-22 にコミッターの「再キックオフ」を提案し、10-01 に方向を「いどばた政策を汎用にして広げる」と「現場から新しいプロダクトを作る」の 2 つに絞った。10-29 には、GitHub を政策のデータソースにする形は政策を磨く実際の進み方に合っていなかった、と説明した。11-25 に、いどばたビジョンは「dd2030 としては特に保守を続けない」という認識を示し、PM は [[kuboon]] に移った（[[slack-idobata-2025-03-to-2026-10]]）
- GitHub には、LLM の接続先を Azure OpenAI にする 1 commit だけの fork（blu3mo/idobata、2025-08）がある（[[idobata-forks-observation-2026-12-20]]）。アバターを 6 種類から選ぶ [PR 465](https://github.com/digitaldemocracy2030/idobata/pull/465)（2025-08）は main に入らず、2026-12-21 に close された（[[maintenance-status-2026-12-21]]）

## いどばたの後

- 2025-10-12 に [[cartographer]] を作り始めた。いどばたビジョンと一長一短があるので「v3」とは呼ばず、Slack のチャンネルを分けた。2025-10〜11 に dd2030 の定例で 3 回試した（[[slack-cartographer-2025-10-to-11]]）
- Cartographer は合同会社多元現実の「倍速会議」として、構想日本の自分ごと化会議や dd2030 のコアループの市民熟議で使われ、2026-11 に [[baisoku-kaigi]] として公開された（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）
- 2026-03 のコミュニティ運営定例では「中心のぶるーもさんがいどばたの開発を活かして倍速会議に移っている」という発言があった（[[idobata-related-gdocs-2025-2026]]）
- 2026-08 の広聴AI×いどばた 合同ミーティングの事前まとめでは、いどばたについて具体的な次の動きは浮かんでいない、と書いた（[[idobata-related-gdocs-2025-2026]]）

## Open Questions

- 本家の commit の author 名が 2 つ（`Shutaro Aoyama` と `Bluemo`）あるのは、使った機械や設定の違いと見られるが確かめていない
- 初代の 4 repo のうち、どれをぶるーもが書いたか（[[idobata-lineage-2026-12-20]] は作成日と README しか見ていない）

## Updates

- 2026-12-21: 初回作成。Slack・議事録・Docs・Cartographer・多元現実のページの記述を集め、GitHub のプロフィールと本家の commit の数（b53e05b）で確かめた
- 2026-12-21: 数えた commit を main の b53e05b に直した（c364627 は main に無い。数は同じ）（検証）
- 2026-12-29: 2025-07-23 のぶるーものメモの引用を、議事録の原文に合わせた（「運営者が」は「政策チームとして」、言い切りは疑問符付きの案だった）
