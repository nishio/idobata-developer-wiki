---
title: "civic.ai と「6-Pack of Care」の要約 2026-12-28"
type: source
summary: "オードリー・タンと Caroline Emmer De Albuquerque Green の研究プロジェクト civic.ai の要約。影響を受ける人が確かめ、直し、止められる AI を目指し、ケアの倫理から取った 6 つの原則と 6 つの公開指標、小さな共同体が世話をする AI「Kami」を提案している。指標は未検証の提案だと、サイト自身が断っている"
last_checked: 2026-12-28
sources:
  - https://civic.ai/
  - https://github.com/audreyt/civic.ai
---

# civic.ai と「6-Pack of Care」の要約

想定読者: いどばたの設計や使い方を、civic.ai の考え方と比べたい人。いどばたに当てはめた考察は [[idobata-in-civic-ai-2026-12-28]]。

## 出典

[civic.ai](https://civic.ai/)（CC0）。オックスフォード大学の Institute for Ethics in AI での、オードリー・タンと Caroline Emmer De Albuquerque Green の研究プロジェクト。書籍『The 6-Pack of Care』は 2027 年 2 月に Wiley から出る予定（トップページ）。

2026-12-28 に、[公開 repo](https://github.com/audreyt/civic.ai) の `264b6db` で、トップページ、6 つの Pack、[Map & Measures](https://civic.ai/measures/)、[Set up your own Kami](https://civic.ai/kami/)、[Who Counts](https://civic.ai/who-counts/)、[A Dialogue on Civic AI](https://civic.ai/civic-ai-dialogue/) を読んだ。[FAQ](https://civic.ai/faq/) と [Sources](https://civic.ai/sources/) は一部だけ。講演録や書籍は読んでいない。

## Civic AI とは

「影響を受ける人が、確かめ、直し、止められる AI」という目標に付けた名前（トップページ）。AI をよく振る舞わせることを開発元に任せるのではなく、使われる場所の人が続けて正せるようにする、という考え方。

## 6 つの原則

最初の 4 つは、Berenice Fisher と Joan Tronto が 1990 年に示したケアの 4 段階に対応する。Pack 5 はそれを組織の間に広げ、Pack 6 は大きくなりすぎないように限る。

| Pack | 問うこと | 主な道具 | 公開の指標 |
|---|---|---|---|
| 1 気づく（Attentiveness） | 制度が見落としているものを、近くにいる人は何と見ているか | 広く聴く（broad listening）、橋渡しの地図、自分の言葉の使われ方を確かめて直せる受領証（perspective receipt） | 代表されていない人の差 |
| 2 引き受ける（Responsibility） | 誰が、どの権限で責任を負い、守れなければどうなるか | 約束の文書（engagement contract）、採用するか理由を説明する（adopt-or-explain） | 約束が守られた割合 |
| 3 やり遂げる（Competence） | 実際に働くか。後から調べられるか | 判断の記録、まず見習いとして動かす（shadow mode） | 検査に通った割合 |
| 4 応える（Responsiveness） | 影響を受けた人が異議を出し、直させられるか | 異議の窓口、停止ボタン、修復の記録、当事者が書く評価 | 不利な結果の後の信頼 |
| 5 連帯する（Solidarity） | 囲い込みより、協力と離脱のしやすさが報われるか | データの持ち運び、オープンな規約、連合 | 立場をまたいだ合意の割合 |
| 6 共に生きる（Symbiosis） | 1 つの場所の 1 つの仕事にとどまり、終われるか | 終了日、範囲を広げない約束、引き継ぎの訓練 | 終える準備 |

日本語の名前は、このページでの仮の訳。

### Civic AI と呼ぶ前の 6 つの問い

[Map & Measures](https://civic.ai/measures/) は、どれかの答えがあいまいなら、その運用はまだ準備ができていないとする。

1. 必要以上に身元を明かさずに、影響を受ける本人だと示せるか
2. 偽の参加者や大量投稿を、何が止めるか
3. 出力が決定を縛るのはどこで、助言にとどまるのはどこか
4. 誰が異議を出せて、誰が償い、直した記録はどこにあるか
5. サービスを途切れさせずに、移る・分かれる・止めることができるか
6. 何を扱わないか。それは誰が代わりに引き受けているか

## Kami

既にある AI のモデルに、指示と 3 つの短いメモを足し、1 つの場所の人たちが世話をするもの。始める前に、誰が世話をするか、何が損なわれうるか、誰が覆せるか、いつ終えるか、の 4 つに答える。答えられなければ、AI を使わないことも正しい選択とされる。

守りの強さは、破られたときの害で決める。

- **その場限りの部屋**（1 回のワークショップなど）: 失うのは時間と好意
- **関係の部屋**（支え合いの会など）: 尊厳や私的な事柄
- **主権の部屋**: 安全、公権力、公正な投票

## 広く聴くことについて書いていること

- 道具は抜けに気づく助けになるが、気づくのは人の判断（[Pack 1](https://civic.ai/1/)）
- AI は言われたことを整理できるが、話していない人の声は埋められない（同）
- 立派な報告書が出て結果は変わらない「聴いたふり」（listening theatre）を、失敗の型に挙げている（同）
- 出力が何も縛らないのに熟議だけがほめられる「助言のお芝居」（advisory theatre）も同じ（[Pack 2](https://civic.ai/2/)）
- よい介入の印は、関わった人が後で AI を**あまり必要としなくなる**こと（[A Dialogue on Civic AI](https://civic.ai/civic-ai-dialogue/)）
- AI が議題の設定に加わるのはありうるが、AI の言葉を 1 票として数えるのは、まだ待つべき（[Who Counts](https://civic.ai/who-counts/)）

## 日本の事例

[Sources](https://civic.ai/sources/) の事例の一覧にある日本の項目は、チームみらいと、安野貴博の 2024 年の都知事選の取り組み。いどばたという名前は、読んだ版の `.md` のファイルには出てこない。

## 読むときの注意

- 6 つの指標は提案で、測定の基準としては検証されていない、とサイト自身が書いている（[Map & Measures](https://civic.ai/measures/)）
- 全体を通して出てくる洪水の給付ボットの例は、架空のもの
- 台湾の詐欺広告が減ったことは、法律・通報・検知・取り締まりが合わさった結果で、市民会議だけの効果は分けられない、と断っている（[Sources](https://civic.ai/sources/)）
- 事例のいくつかには著者自身が関わっている（同）
- 2026-12-28 に短く検索した範囲では、第三者による検証や批評は見つからなかった

## Updates

- 2026-12-28: 初回作成
