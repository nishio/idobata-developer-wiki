---
title: "いどばたの系譜（樹形図）2026-12-20"
type: source
summary: "いどばたの歴史を樹形図にした記録。Discourse 上の熟議を AI で支える初代（2025-01〜03、アーカイブ済み）、2025-04 に 2 つの試作を 1 つにまとめた今の本家、本家の merge ごとに分かれた fork 28 件、git の履歴を引き継がずに作り直した派生（Cartographer、idobata-bot）を、分かれた日付つきで並べる"
last_checked: 2026-12-20
coverage: "GitHub API で、digitaldemocracy2030/idobata の直接の fork 52 件のうち push のあった 28 件について、いちばん先に進んだブランチと本家 main の分岐点（merge base）を取得（2026-12-20）。本家の履歴は local clone の main（7035ffa）。初代の repo 4 件、blu3mo/idobata-prototype-20250409、tkgshn/cartographer、plural-reality/baisoku-kaigi-oss、kuboon/idobata-bot は作成日・最初のコミット・README を見た。fork の孫は API で 0 件。コードは実行していない"
sources:
  - idobata.md
  - idobata-forks-observation-2026-12-20.md
  - idobata-and-idobata-bot-repos-2026-12-11.md
---

## Freshness

2026-12-20 に GitHub の状態を読んだ。fork の分岐点は、各 fork のいちばん先に進んだブランチと本家 main の merge base の日付。fork を作った日ではない（古い時点で fork し、後から本家に追いついた fork は、追いついた時点が分岐点になる）。push の無い fork 24 件は木に入れていない。fork の機能の中身は [[idobata-forks-observation-2026-12-20]] にある。

## 樹形図

実線は git の履歴を引き継いだ枝（fork）。点線は、git の履歴は引き継がず、考え方や人がつながっている派生。

```mermaid
flowchart LR
    G0["初代いどばた PJ<br/>2025-01〜03<br/>Discourse の熟議 + AI<br/>（アーカイブ済み）"]
    T0["東京都AI戦略井戸端会議<br/>2025-03 Discourse"]
    P1["idea-discussion の試作<br/>blu3mo 2025-04-09"]
    P2["policy-edit の始まり<br/>2025-04-13 MCP"]
    M["本家 digitaldemocracy2030/idobata<br/>2025-04-22 モノレポ化"]
    G0 -.-> T0
    G0 -.-> P1
    G0 -.-> P2
    P1 --> M
    P2 --> M
    M --> E1["2025-05〜08<br/>本家への PR 用の fork 群"]
    M --> E2["2025-09-06 分岐<br/>samboofficeota-hue ★<br/>orca-k46 / shinya-chigita"]
    M --> E3["2025-10 分岐<br/>yukihoz / ota-dd2030 / aoko-aka"]
    M --> E4["2026-02-18 分岐<br/>kasseika ★<br/>kosuke-miyagi / yama36 / 101ta28"]
    M --> E5["2026-07-03 分岐<br/>KKA-KBS / tahashika0712<br/>MORI-cloud-ux / noritaka1166"]
    M -.-> C["Cartographer<br/>2025-10-12 新規<br/>→ 倍速会議 OSS 2026-11-06"]
    M -.-> B["idobata-bot<br/>2026-10-28 新規<br/>いどばた政策の系譜"]
```

文字だけの版（`ahead` は本家 main に無いコミットの数）:

```text
初代いどばた PJ（2025-01〜03、Discourse + AI エージェント。4 repo ともアーカイブ済み）
│   idobata-analyst（投稿を分析しレポート）/ idobata-discourse-agent（モデレーション）
│   idobata-sns-agent（SNS の収集・投稿）/ idobata-infra（フォーラムの基盤）
├┄ 東京都AI戦略井戸端会議（2025-03、Discourse。成果物を repo で公開）
│
├┄ blu3mo/idobata-prototype-20250409（2025-04-09）─┐
└┄ digitaldemocracy2030/idobata（2025-04-13、MCP）─┤
                                                   ▼
本家 digitaldemocracy2030/idobata（2025-04-22 に 2 つを idea-discussion / policy-edit としてまとめる。GPL-3.0）
│
├─ 2025-05〜08 分岐: ttizze, itoz, masatosasano2, YoshihisaSaitou, machidatomohiko,
│                   UYAMO, chaspy, blu3mo …（ahead 1〜12。ほとんどが本家への PR 用）
├─ 2025-09-06 分岐（本家 PR 464 の直後）
│   ├─ samboofficeota-hue ★ ahead 231（2025-09〜2026-11）教育・地域、広聴AI連携、会議室
│   ├─ orca-k46            ahead 21  （2025-09〜10）文書管理とナレッジグラフ
│   └─ shinya-chigita      ahead 17  （2025-09）デプロイ調整
├─ 2025-10-02 分岐（PR 428「重要論点」への用語統一の直後）
│   └─ ota-dd2030          ahead 2
├─ 2025-10-29 分岐（PR 469 の直後）
│   ├─ yukihoz             ahead 28  （2025-12）
│   └─ aoko-aka            ahead 1
├─ 2026-02-18 分岐（PR 468 の直後）
│   ├─ kasseika ★          ahead 203（2026-03〜12、活発）組織内研修、最小寄与人数、参考資料
│   ├─ 101ta28             ahead 12  （2025-12〜2026-06）Railway / Vercel へのデプロイ
│   ├─ kosuke-miyagi       ahead 9   （2026-06〜07）いどばた政策だけ、生徒会選挙
│   └─ yama36              ahead 3   （2026-03〜08）中学校の授業向け
├─ 2026-07-03 分岐（PR 505 = 本家の最後の機能変更の直後）
│   ├─ MORI-cloud-ux       ahead 23  （2026-09）デプロイ調整
│   ├─ KKA-KBS             ahead 13  （2026-11〜12）AWS、マルチテナント、ALB の OIDC
│   ├─ tahashika0712       ahead 11  （2026-11〜12）VRChat ワールド連携
│   └─ noritaka1166        ahead 1
│
├┄ Cartographer（tkgshn/cartographer、2025-10-12 に Next.js で新規。AGPL-3.0、アーカイブ済み）
│   └─ 倍速会議 OSS（plural-reality/baisoku-kaigi-oss、2026-11-06 公開。AGPL-3.0）
└┄ idobata-bot（kuboon/idobata-bot、2026-10-28 に新規。MIT）いどばた政策の考え方を GitHub なしで
```

## 本家の幹

本家 main の first-parent のコミット数を月ごとに数えると、2025-04 が 61、05 が 129 で、06 以降は 15・9・10・3・3、2026 年は 02 が 3、06 が 3、07 が 4、12 が 1。

| 時期 | 本家で起きたこと |
|---|---|
| 2025-01〜03 | 初代のいどばた PJ。オンラインの政策熟議の場（Discourse）に、モデレーション・分析・SNS 連携の AI を付ける構成。4 つの repo は今はアーカイブ |
| 2025-04-09〜13 | blu3mo がテーマへの意見をチャットで集める試作（後の idea-discussion）と、MCP で文書を直す試作（後の policy-edit）を作る |
| 2025-04-22 | 2 つを 1 つの repo の `idea-discussion/` と `policy-edit/` にまとめる |
| 2025-05 | いちばん活発な月。埋め込みの Python サービス（05-01）。Devin のコミットが多い（全体でも人と並ぶ 432 件） |
| 2025-09〜10 | 月 3 コミットに減る。PR 464（開発サーバーの設定）、PR 428（用語を「重要論点」に統一）、PR 469 など、外部の開発者からの PR |
| 2026-06-23〜07-03 | `vision/` と `policy/` の 2 つのトップレベルに整理（06-30）、docs を更新。PR 505 が最後の機能変更 |
| 2026-12-20 | 依存の更新（[PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513)、[[idobata-dependabot-fix-2026-12-20]]） |

## 読み取れること

- **fork は本家の merge の直後にまとまって分かれる**。2025-09 以降の分岐点は 5 つの commit（PR 464・428・469・468・505 の merge）に集まっている。本家が動いた時に誰かが見つけて fork し、そのまま本家には戻らない、という形
- **本家が止まった後も、枝は伸びている**。本家の機能の変更は 2026-07 で止まったが、kasseika・samboofficeota-hue・KKA-KBS・tahashika0712 は 2026 年の秋から冬にも開発している。この時点で本家に戻った枝は無い（[[idobata-forks-observation-2026-12-20]]）
- **大きな枝ほど本家の古い時点から分かれている**。samboofficeota-hue は本家に 33 コミット、kasseika は 17 コミット遅れたまま。本家の `vision/` / `policy/` 再編を取り込んだ大きな枝は無い
- **作り直した派生は、git の上では親子ではない**。Cartographer の最初のコミットは Create Next App で、いどばたの履歴を持たない（README にいどばたへの言及も無い）。始めた人（blu3mo）がいどばたの創始者と同じなのが系譜のつながり。idobata-bot は本家に PR を出した kuboon が一から書いた。どちらもライセンスが本家（GPL-3.0）と違う（AGPL-3.0、MIT）
- **名前が同じ別物が多い**。GitHub で「idobata」を探すと、2013 年からあるチャットサービス idobata.io の周辺ツールが大半を占める。いどばたの系譜を探すときは、digitaldemocracy2030 の fork 一覧から辿るほうが確実

## Open Questions

- wakayama 版いどばた（Wakayama Talk）は公開 repo が見つからなかった（[[idobata]] にある Slack の報告だけ）。木のどこに付くかは分からない
- fork の孫は API で 0 件だった（101ta28 の fork 数は 1 と出るが、一覧は空）。削除されたか非公開になったと見られる
- push の無い fork 24 件は、使っているが変えていないのか、置いてあるだけなのかを区別できない

## Updates

- 2026-12-20: 初回作成
- 2026-12-21: 広聴AI 開発者Wiki から idobata-developer-wiki に移した
- 2026-12-21: Cartographer を定例で試した記録は [[slack-cartographer-2025-10-to-11]] にある
- 2026-12-21: Cartographer と倍速会議 OSS のコードを読んだ記録は [[cartographer-baisoku-kaigi-code-2026-12-21]]。製品のページは [[cartographer]]、[[baisoku-kaigi]]
- 2026-12-21: Cartographer の repo の持ち主 tkgshn は、ぶるーもと同じ合同会社多元現実のたか（nishio が確認）。Cartographer → 倍速会議 OSS の間（改名、現場での利用、2026-02 の OSS にするかの相談）は [[slack-plural-reality-baisoku-2025-12-to-2026-03]]
- 2026-12-29: この後、2026-12-23 に kasseika の枝が本家に戻った（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)、[[idobata-main-changes-2026-12-23]]）
