---
title: "Cartographer（いどばたの創始者による試作。倍速会議の前身）"
name: cartographer
summary: "ぶるーも（blu3mo）が 2025-10 に作った、参加者の認識を集めて可視化する試作。LLM が作った断定文に 5 段階で答えてもらい、合意点・対立点・分からない点をレポートにする。いどばたのコードは引き継いでいない。2025-10〜11 に dd2030 の定例で 3 回試し、その後は倍速会議として非公開で開発が続いた"
type: entity
sources:
  - cartographer-baisoku-kaigi-code-2026-12-21.md
  - slack-cartographer-2025-10-to-11.md
  - slack-plural-reality-baisoku-2025-12-to-2026-03.md
  - idobata-lineage-2026-12-20.md
  - kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30.md
---

## What

**Cartographer** は、あるテーマについて複数の人の認識を集め、どこで合意し、どこで割れ、どこが誰にも分かっていないかを地図にする Web アプリの試作。いどばたの創始者ぶるーも（blu3mo）が 2025-10-12 に作り始めた。repo は [tkgshn/cartographer](https://github.com/tkgshn/cartographer)（AGPL-3.0）で、2025-10-24 のスナップショットのままアーカイブされている。続きは [[baisoku-kaigi]]（倍速会議）。[[cartographer-baisoku-kaigi-code-2026-12-21]]より

## 仕組み

- 管理者がテーマと目的を書くと、LLM が「YES/NO で答えられる短い断定文」を 15 個作る。問いは、答えから参加者の立場と、その背後の価値観・利害・優先順位が分かるものにする
- 参加者は名前を入れ、1 問ずつ 5 段階（Strong Yes〜Strong No、「わからない」を含む）で答える
- 管理者は、全体レポート（合意している点・対立している点・分かっていない点、次に確かめる仮説）を作り、それを踏まえて問いを 10 個ずつ足す。Slack で「3 段階まで重ねる」と説明されていたのはこの繰り返しで、コードに段階の上限は無い
- 参加者ごとに「じぶんレポート」（他の人と意見が異なりそうな点を優しく指摘する）が出る
- 回答の行列を PCA にかけ、参加者を 2 次元の地図に置く

詳細とプロンプトは [[cartographer-baisoku-kaigi-code-2026-12-21]]。

## いどばたとの違い

- **聞き方**: [[idobata]] のいどばたビジョンは、AI との自由な対話から意見と課題を抜き出す。Cartographer は、LLM が作った断定文に 5 段階で答えてもらう。まず広く聞いてから深めるので、最初に言ったことを掘り下げ続ける、といういどばたの問題を避けられる（nishio の初見の感想、[[slack-cartographer-2025-10-to-11]]）
- **人数**: いどばたは匿名性のために 30 人以上を想定する。Cartographer は 4 人の議論でも使える。参加者が 10 人以下なら、名前付きの回答を全体レポートに使う
- **役割**: 広聴AI 開発者Wiki の整理では、Cartographer は「追加質問の生成、会議や調査の設計の理解補助、論点の抜けの検出」に置かれている（[議事録に見る役割境界](https://nishio.github.io/kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30)）
- **コード**: いどばたの履歴も README での言及も無い。系譜のつながりは作った人が同じことだけ（[[idobata-lineage-2026-12-20]]）

## 経緯

- 2025-10-16、いどばたの定例で話が出た。いどばたビジョンと一長一短があるので「v3」とは呼ばず、Slack のチャンネルを分けた（[[slack-idobata-2025-03-to-2026-10]]）
- 2025-10-16・10-22・11-15 に dd2030 の定例で試した。出た課題（足した問いに参加者が気づかない、レポートの前に誤解を正したい、生成のタイムアウト）と、11-24 の「Yes でも No でもないときの選択肢と自由記述」の追加は [[slack-cartographer-2025-10-to-11]]
- 2025-10-24 以降の開発は非公開の repo で続き、2026-11-06 に [[baisoku-kaigi]] として公開された
- repo の持ち主 `tkgshn` は、ぶるーもと同じ合同会社多元現実のたか（高木）。2025-12〜2026-01 には「倍速会議」の名前で、構想日本の自分ごと化会議（群馬県太田市）や dd2030 のコアループの市民熟議（2026-01-10）で使われていた（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）

## Updates

- 2026-12-21: 初回作成。repo を読んだ結果（[[cartographer-baisoku-kaigi-code-2026-12-21]]）と、Slack・系譜のページの記述をまとめた
- 2026-12-21: repo の持ち主 tkgshn が多元現実のたかであることと、倍速会議としての現場での利用を足した（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）
