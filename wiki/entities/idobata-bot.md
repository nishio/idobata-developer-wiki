---
title: "idobata-bot（文書への意見募集。kuboon の試作）"
name: idobata-bot
summary: "kuboon の個人 repo の意見募集サービス（proof of concept）。文書を読んだ AI と対話して意見を定型化し、似た意見は投稿前に示す。いどばた政策と違い GitHub を使わず、版と段落を自前で持つ。2026-10-31 に自分の仕様書で試したが、意見はほとんど集まらなかった"
type: entity
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - slack-idobata-2026-10-to-12.md
---

## What

**idobata-bot** は [[kuboon]] の個人 repo [kuboon/idobata-bot](https://github.com/kuboon/idobata-bot)（MIT）で作られている、文書への意見募集サービス。トップページで proof of concept と明示している。2026-10-28 のいどばた戦略会議の後に作られた。[[idobata-and-idobata-bot-repos-2026-12-11]]より

kuboon の説明では「任意の文書をアップロードしていどばたできる」のがコンセプト（2026-12-17、[[slack-idobata-2026-10-to-12]]）。

読者は、文書を読み込んだ AI と対話して意見を聞き出してもらい、対象の段落・立場・タイトル・本文の形にして投稿する。似た意見があれば AI が対話の中で示し、賛同や、その意見への応答として書くことを勧める。集めた後に AI でまとめることはしない（一部の意見が黙殺される懸念があるため）。この設計原理と、そこに至る流れは [[prevent-duplicates-before-posting]]。

## 本家との関係

[[idobata]] の 2 つのモジュールのうち、**いどばた政策**と同じく「文書に意見を付ける」使われかたをする。違いは、GitHub を裏側に使わず、文書の版・段落・意見を自前の DB で持つこと。これで Markdown 以外の文書にも広げられるようにする。git の履歴は本家から引き継いでいない（[[idobata-lineage-2026-12-20]]）。

文書を DB に持つ形にした理由として、kuboon は「使う側に個別にデプロイさせるデザインに無理があるのでは、という話もあった」ことを挙げている（2026-12-22、[[slack-idobata-2026-10-to-12]]）。

## 構成の要点

- Remix v3 + Deno、Cloudflare Workers・D1・Workers AI
- 認証は kuboon の IdP。Web は DPoP、MCP は OAuth 2.1 の Bearer token
- 段落 ID を `<!-- #ID -->` の行としてオーナーの Markdown に見せ、版をまたいで意見を引き継ぐ
- 対話の履歴はブラウザだけに置き、サーバーは保存しない
- 文書オーナー向けの remote MCP（`/mcp`、ツール 11 個）。Web API と同じ関数とオーナー確認を使う

詳細は [[idobata-and-idobata-bot-repos-2026-12-11]]。

## 試した結果

- 2026-10-31、戦略会議で決めた「いどばたボットの仕様設計書自体をいどばたする」を実行し、仕様書を載せた
- 試した人からの指摘: 文章をクリックすると AI と対話するボタンが出るのは楽しい。tool call の名前（`get_selection` など）が見えると、エージェントに慣れていない人は不安になる。区切りでまとめがモーダルで出るのはよい
- 2026-11-14 時点で意見は 1 件。締め切りを 2 週間延ばし、12-03 に雑談チャンネルでも呼びかけたが反応は少なかった

出典はどれも [[slack-idobata-2026-10-to-12]]。

2026-12-21 に手元（`deno task dev`）で起動すると、文書の表示と段落の選択までは動いた。AI との対話は Cloudflare Workers AI の binding が要るので 503 になり、文書の登録と意見の投稿は id.kbn.one でのログインが要る。手元では通しては試せない（[[local-trial-2026-12-21]]）。

## Updates

- 2026-12-21: このページを idobata-developer-wiki に作った。広聴AI 開発者Wiki の [idobata-bot](https://nishio.github.io/kouchou-ai-developer-wiki/entities/idobata-bot)（2026-12-11 作成）から移し、Slack で分かった試行の結果を足した
- 2026-12-21: 手元で起動して試した結果を足した（[[local-trial-2026-12-21]]）
- 2026-12-21: 設計原理のページ [[prevent-duplicates-before-posting]] へのリンクを足した
- 2026-12-22: 文書を DB に持つ形にした理由（個別のデプロイの無理）を足した
