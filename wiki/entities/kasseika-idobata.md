---
title: "kasseika/idobata（企業研修向けにいどばたビジョンを深掘りした fork）"
name: kasseika-idobata
summary: "種延（GitHub の mtane0412）が会社の organization で開発している、いどばた本家の fork。6〜20 人の組織内研修で使い続けるために、いどばたビジョンだけを残して backend を TypeScript に移し、最小寄与人数（後に廃止）・参考資料・クラスタリングで作る重要論点などを足した。公開 fork の中で最も活発で、2026-12-23 に本家のいどばたビジョンがこの版に置き換わった"
type: entity
sources:
  - idobata-forks-observation-2026-12-20.md
  - fork-backport-options-2026-12-21.md
  - idobata-lineage-2026-12-20.md
  - maintenance-status-2026-12-21.md
  - slack-idobata-2025-03-to-2026-10.md
  - slack-idobata-2026-10-to-12.md
  - idobata-related-gdocs-2025-2026.md
  - https://github.com/kasseika/idobata
---

## What

[kasseika/idobata](https://github.com/kasseika/idobata) は、[[idobata]] 本家の fork。GitHub の organization `kasseika` に置かれていて、2026-03-16 に作られた。ライセンスは本家と同じ GPL-3.0 のまま（GitHub の判定、2026-12-21）。

README は目的を「PoC のいどばたビジョンを組織内で継続的に活用するため、本番 VPS へのセルフホスティング」と書き、fork 元との差分として「いどばた政策（policy-edit）を削除してビジョンに絞ったこと」と「VPS での本番運用の設定一式（Caddy、MongoDB の認証、本番用の compose、GitHub Actions による CD）」を挙げている（`README.md`、74e0440）。

開発は実質 mtane0412（種延）の 1 人で、分かれた後の 203 commit のうち 170 件が本人、残りは Dependabot（[[idobata-forks-observation-2026-12-20]]）。2026-12-21 にも commit があり（7b987e8、重要論点のクラスタリングで解決策を最も近いクラスタに割り当てる）、公開 fork の中で最も活発に動いている。

## 誰が、何のために

- 作者の種延（Slack の表示名は「たねのぶ」、GitHub は [mtane0412](https://github.com/mtane0412)）は dd2030 の Slack にいて、企業へのいどばたの導入を手伝っている（[[slack-idobata-2026-10-to-12]]）
- 2026-03-20 に `#2_開発_いどばた` で「いどばたはうちの会社で fork して色々追加してます」と書き、この repo を貼った。大木は翌日、fork の修正のうちいどばたビジョンに関するものは「取り込んじゃって良さそう」と返した（[[fork-backport-options-2026-12-21]]、Slack の公開ログ）
- 2026-03-31 に大木が Slack に貼った利用事例の一覧では、「改善を加え、岩手県の企業にて活用中」とされている（Slack の公開ログ `#2_開発_いどばた`）
- 使われ方の記録: 2025-12 に地方の中小企業の IT 担当者たちで試し、100 人を超える組織では自己評価シートなど社内の声を拾う仕組みに限界がある、という感想を得た（2025-12-16 の Slack）。2026-03 には大学関係者向けの体験会（約 50 人）を開いた（[[slack-idobata-2025-03-to-2026-10]]）
- 2026-03-20 のコミュニティ運営定例で、種延は「いどばたは一度振り返りが必要。中心の人が倍速会議に移り、当初目指した 1 億人の熟議とは別の、企業などの用途で使われている。方向が定まらないと開発できない」と発言した（[[idobata-related-gdocs-2025-2026]]）
- 2026-12 の Slack での報告: いどばたビジョンは企業に受けがよく、研修などに使った。いどばた政策は使う機会が無いのでデプロイから削っている。導入には「国内の取引先が請求書で提供すること」が重要で、ツールの手軽さは決め手にならない（[[slack-idobata-2026-10-to-12]]）

## 本家との違い（2026-12-21 の時点）

多くは 2026-12-23 に本家に入ったので、今の `main` との違いではない（下の「本家との関係」）。

詳しくは [[idobata-forks-observation-2026-12-20]] の §2。主なもの:

- **最小寄与人数 k**（本家への取り込みの前に外した。[[idobata-merge-report-2026-12-24]]）: 少人数の研修では、抽出した後の意見でも書き手が推定できる、という実験（20 人で 1 位的中 13.3%）を根拠に、寄与した人数が k 未満の重要論点を出さない。管理者も脅威モデルに含める
- **参考資料**: PDF・docx などからテキストを抜き、AI が資料を引きながら対話する
- **クラスタリングで重要論点を作る**: 広聴AIの階層クラスタリングの手順を参考に独自に実装した（コードは流用していない。ライセンスの違いを Issue に書いている。[[kouchou-ai]]）
- **その他の意見**: どの論点にも結び付かなかった課題を要約して残す
- **運用の作り**: テーマの状態遷移、プロンプトとモデルの変更履歴を透明性ページで公開、OpenRouter のキーを管理画面から設定、認可の修正、レート制限、承認制の本番反映
- **構成**: backend を TypeScript に移した（2026-03-21）。ディレクトリは分かれた時点の `idea-discussion/`・`frontend/`・`admin/` のまま。テストのファイルは 167 本（本家は 5 本。どちらも `*.test.*` の数）。Node 22（[[fork-backport-options-2026-12-21]]）

## 本家との関係

**2026-12-23 に、作者が本家のメンテナになり、本家の `vision/` をこの fork の版（`3db4c0e`）に置き換えた**（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)、[[idobata-main-changes-2026-12-23]]）。fork の運用に固有のもの（CD や VPS の設定など）は入れていない。ログイン必須モードは最初は外したが、同じ日に、既定では OFF の選択肢として入れた。下は、それより前の記録。

- 本家の 2026-02-18 の commit（46412f1）から分かれ、その後の本家の変更（`vision/` / `policy/` への再編など）は取り込んでいない。差分は 716 ファイル（[[idobata-lineage-2026-12-20]]、[[maintenance-status-2026-12-21]]）
- 本家への PR・Issue は出していない（[[idobata-forks-observation-2026-12-20]]）
- 本家の [Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)・[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)・[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)・[Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511)・[Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275) を、kasseika はすでに解いている
- backend が TypeScript なので commit を本家に cherry-pick できない。[[fork-backport-options-2026-12-21]] は、機能ごとに JavaScript で書き直すより、作者の同意を得て kasseika のビジョンを本家の `vision/` に PR で入れてもらう案（B）を勧めている。作者の反応は前向きで、メンテナの権限を付けて本人に push してもらう予定になり、2026-12-23 に招待を送った（[[maintenance-status-2026-12-21]]）
- repo には本家と同じ CLA の文書がある。CLA は本家に貢献するときに作者が同意するものなので、本家の保守者が勝手に持ち込むのではなく、作者に PR を出してもらうのが筋になる（[[fork-backport-options-2026-12-21]]）

## Open Questions

- ~~作者に、本家に戻す意向や共同保守者になる意向があるか~~ → 反応は前向き（2026-12-22、[[slack-idobata-2026-10-to-12]] の 7 節）
- organization `kasseika` は GitHub のプロフィールに説明が無く、会社の名前は公開の出典で確かめていない
- 2026-12-18 以降の commit（クラスタリングの解決策への適用など）は、[[idobata-forks-observation-2026-12-20]] の観測に入っていない

## Updates

- 2026-12-21: 初回作成。fork の観測・戻す方法の検討・Slack のページの記述を集め、GitHub の repo 情報（作成日、最新の commit）と Slack の公開ログ（2025-12・2026-03 の種延の投稿、大木の利用事例の一覧）で確かめた
- 2026-12-21: テストの「167 本」がファイルの数であることを明記した（検証）
- 2026-12-23: 本家に入れる予定になったことを書いた
- 2026-12-23: メンテナの招待を送ったことを書いた
- 2026-12-24: 本家のビジョンがこの fork の版に置き換わったことを書いた（[[idobata-main-changes-2026-12-23]]）
- 2026-12-24: 最小寄与人数 k を外したことを書いた
- 2026-12-29: 「本家との違い」が、取り込みの前の時点のものであることを書いた
