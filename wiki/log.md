# Log

> 直近 7 日分のみ。全件 compact 履歴は [log.txt](log.txt)、それより古い entry の詳細は `git log -- wiki/log.md` で参照。
> 更新は `python3 scripts/refresh_logs.py` で log.txt と log.md を再生成する。

## [2026-12-28 14:28] analysis | 見せない値に目印を入れて参加者への露出を調べ、取り込んだ意見の出所の情報を除く PR 637 を出した

- [PR 637](https://github.com/digitaldemocracy2030/idobata/pull/637)（ドラフト）。書き込み API の応答と、チャットの AI に渡る入力では見つからなかった
- 新規: [[exposure-audit-2026-12-28]]。更新: index

## [2026-12-28 14:24] update | 主催者の約束と返事を載せる欄の Issue 638 を立てた

- [Issue 638](https://github.com/digitaldemocracy2030/idobata/issues/638)。テーマに自由記述の欄を 2 つ足す案。作る前に、会を開いた人に聞き、今の機能で試す
- 更新: [[idobata-in-civic-ai-2026-12-28]]

## [2026-12-28 13:37] analysis | v2.0.0 から `main` までの差分を監査し、意見を非公開にしても同じ内容が残る場合を 3 つ見つけて PR 636 を出した

- [PR 636](https://github.com/digitaldemocracy2030/idobata/pull/636)（ドラフト）。反応から生まれた意見、v2.0.0 で作った「その他の意見」、v2.0.0 への取り込みの 3 つ。v2.0.0 の利用者には関係ない
- 新規: [[post-merge-audit-2026-12-28]]、`scripts/verify/audit-2026-12-28-hidden-opinions/`。更新: [[repair-after-merge-for-idobata-2026-12-28]]、[[issue-triage-2026-12-28]]、index

## [2026-12-28 13:32] analysis | civic.ai の「6-Pack of Care」を要約し、いどばたの居場所とこれからを考えた

- いどばたは「気づく」ための道具で、聴いた後の返事が弱い、という見立て。提案（主催者の返事の欄など）はまだ決まっていない
- 新規: [[civic-ai-6-pack-of-care-2026-12-28]]、[[idobata-in-civic-ai-2026-12-28]]。更新: [[audrey-tang-interview-2026-11-21]]、index

## [2026-12-28 13:11] update | 公開済みの意見を 1 件ずつ非公開にする PR 635 が入った

- [PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)。衝突した [PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630)・[631](https://github.com/digitaldemocracy2030/idobata/pull/631)・[633](https://github.com/digitaldemocracy2030/idobata/pull/633) は main に合わせ直した。631 では、表示を止めているイラスト要約の作成日時も返さない
- 更新: [[issue-triage-2026-12-28]]

## [2026-12-28 13:10] analysis | Starley の「merge の後に修復する」の記事を要約し、いどばたに当てはめた考察を書いた

- 本家で 2026-12-19〜28 に merge された PR 97 本を数え、レビュー待ちでは止まっていないことを確かめた。提案（まとめての監査など）はまだ決まっていない
- 新規: [[starley-repair-after-merge-2026-12-25]]、[[repair-after-merge-for-idobata-2026-12-28]]。更新: index

## [2026-12-28 13:08] update | E2E が `main` に入り、CI の 3 つのジョブが必須のチェックになった

- [PR 634](https://github.com/digitaldemocracy2030/idobata/pull/634) を merge した。`check`・`python`・`e2e` が赤のままでは merge できず、merge queue が最新の `main` と合わせた形で検査する
- 更新: [[test-ci-plan-2026-12-22]]

## [2026-12-28 05:07] update | 公開済みの意見を 1 件ずつ非公開にする PR 635 を出した（Issue 512 の第 1 段階）

- [PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)（ドラフト）。本番用の compose と偽の LLM、Chromium で通した。本物の LLM では確かめていない。PR 630・631・633 とは衝突するので、merge の順に直す
- 更新: [[issue-triage-2026-12-28]]

## [2026-12-28 05:04] update | 本番の構成でいつもの手順を画面から通す E2E と、python-service のテストを CI に足す PR を出した

- [PR 634](https://github.com/digitaldemocracy2030/idobata/pull/634)（ドラフト）。CI は緑。わざと 3 通りに壊して赤になることを確かめた。必須のチェックにする設定はまだ
- 更新: [[test-ci-plan-2026-12-22]]

## [2026-12-28 03:10] update | 意見を公開前に確かめる Issue 512 に、3 段階の設計案を書いた

- [設計案](https://github.com/digitaldemocracy2030/idobata/issues/512#issuecomment-8127059467)。まず、公開済みの意見を 1 件ずつ非公開にする機能から作る。決めることが 3 つあり、まだ実装していない
- 更新: [[issue-triage-2026-12-28]]

## [2026-12-28 03:09] update | 終わりの条件が無い Issue 7 件に、2027-01-31 を期限に条件を募集した

- 決定: 期限までに進展が無ければ、いったん閉じる（nishio）。対象は [185](https://github.com/digitaldemocracy2030/idobata/issues/185)・[206](https://github.com/digitaldemocracy2030/idobata/issues/206)・[208](https://github.com/digitaldemocracy2030/idobata/issues/208)・[210](https://github.com/digitaldemocracy2030/idobata/issues/210)・[332](https://github.com/digitaldemocracy2030/idobata/issues/332)・[339](https://github.com/digitaldemocracy2030/idobata/issues/339)・[397](https://github.com/digitaldemocracy2030/idobata/issues/397)
- 更新: [[issue-triage-2026-12-28]]

## [2026-12-28 02:58] analysis | 開いている Issue 77 件を v2.0 の後のコードと照らし、20 件にコメントして PR を 3 本出した

- [PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630)・[PR 631](https://github.com/digitaldemocracy2030/idobata/pull/631)・[PR 632](https://github.com/digitaldemocracy2030/idobata/pull/632)（ドラフト、レビュー待ち）。閉じた Issue は無い
- 新規: [[issue-triage-2026-12-28]]、`scripts/verify/issues-215-217-339/`。更新: [[maintenance-status-2026-12-21]]、index

## [2026-12-28 02:42] analysis | 架空の参加者の会で測った結果と、4 つの修正から分かったことを書いた

- 新規: [[mock-sessions-2026-12-27]]（関係のない発言の抽出、無い対立の答え、論点まとめが空になる割合、論点の作り方の 2 方式の比較）
- [[gotchas]] に、UMAP を同時に動かさないこと、「書かない」指示の副作用、時々落ちるテスト、`gh pr edit` の失敗を足した
- 更新: [[grounded-summaries-2026-12-26]]、[[v2-release-2026-12-25]]、[[idobata-review-candidates-2026-12-24]]、[[important-points]]、index

## [2026-12-28 02:34] update | 関係のない発言の抽出、無い対立の答えなど、4 つの修正が `main` に入った

- [PR 624](https://github.com/digitaldemocracy2030/idobata/pull/624)（テーマと関係のない発言を抽出しない）、[PR 625](https://github.com/digitaldemocracy2030/idobata/pull/625)（論点のページの会話で、無い対立を答えない）、[PR 626](https://github.com/digitaldemocracy2030/idobata/pull/626)（論点まとめの返事の形が崩れたとき、前の版を残す）、[PR 627](https://github.com/digitaldemocracy2030/idobata/pull/627)（論点のクラスタ分けを同時に動かしても壊れない）。v2.0.0 には入っていない
- 決定: テーマの外の困りごと（別の施設や道路の話など）は、意見として拾わない（nishio）
- 更新: [[grounded-summaries-2026-12-26]]、[[v2-release-2026-12-25]]

## [2026-12-28 00:32] update | idobata-bot を「後継の試作」ではなく「経験をもとにした新しいプロジェクト」と書くことにした

- いどばたビジョンが終わるように読めるため。[website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) の案も同じ書き方に直した（ドラフトのまま）
- 更新: [[idobata-bot]]、[[idobata]]、[[kuboon]]、[[maintenance-status-2026-12-21]]、[[early-design-decisions]]、[[idobata-policy-code-2026-12-21]]、[[policy-editor-issues-lessons]]、[[docs-entry-and-reader-guide-2026-12-24]]、index

## [2026-12-28 00:30] update | 日本語以外の言語で使うときのノウハウを集める Issue を立てた

- [Issue 629](https://github.com/digitaldemocracy2030/idobata/issues/629)（英語と日本語の併記。出力を日本語に固定しているコードの場所の一覧つき）
- 更新: [[docs-entry-and-reader-guide-2026-12-24]]

## [2026-12-28 00:28] update | dd2030.org のいどばたのページが、v2.0.0 が公開済みという今の状態になった

- [website PR 252](https://github.com/digitaldemocracy2030/website/pull/252) を merge し、日英の公開ページで確かめた。目的別の案内にする [website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) は v2.0 に合わせて直した（ドラフトのまま）
- 更新: [[docs-entry-and-reader-guide-2026-12-24]]

## [2026-12-28 00:26] update | 日本語を読まない人の入口を見直し、英語の README が入った

- [PR 628](https://github.com/digitaldemocracy2030/idobata/pull/628) が `main` に入った。dd2030.org の古い記述を直す [website PR 252](https://github.com/digitaldemocracy2030/website/pull/252) はレビュー待ち
- 更新: [[docs-entry-and-reader-guide-2026-12-24]]

## [2026-12-26 13:54] analysis | AI のまとめに、意見に無いことを書かせないようにして、前後を比べた

- [PR 623](https://github.com/digitaldemocracy2030/idobata/pull/623) が `main` に入った（v2.0.0 には入っていない）。意見に無い項目や文は大きく減り、論点まとめは空になることが増える
- 新規: [[grounded-summaries-2026-12-26]]、`scripts/verify/grounded-summaries/`。更新: [[v2-release-2026-12-25]]、index

## [2026-12-25 23:54] update | v1.0 の文書に、修正の終了と v2.0 への案内が入った

- [PR 622](https://github.com/digitaldemocracy2030/idobata/pull/622) が `v1.0` ブランチに入った。v2.0 のリリースの作業はこれで終わり
- 更新: [[v2-release-2026-12-25]]、[[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 23:37] analysis | 本家に残っている古いブランチ 9 本の中身を調べた

- 今の `main` に取り込むものは無い。nishio と Dependabot の merge 済みのブランチ 54 本は消した
- 新規: [[old-branches-2026-12-25]]。訂正: [[policy-editor-issues-lessons]]（Issue 341 のラベル付けは本家に入っていない）

## [2026-12-25 22:03] update | v2.0.0 を出した

- 新規: [[v2-release-2026-12-25]]（本物の LLM での通しの結果と、リリースの前の確認）、`scripts/verify/docs-clone/`、`scripts/verify/footer-illustration/`
- `v1.0` ブランチに案内を書く [PR 622](https://github.com/digitaldemocracy2030/idobata/pull/622) を出した（レビュー待ち）
- 更新: [[kasseika-merge-followup-2026-12-25]]、[[idobata]]、[[maintenance-status-2026-12-21]]、[[idobata-review-candidates-2026-12-24]]、index

## [2026-12-25 20:43] update | 重要論点の数と形、文を伏せる機能の考え方と、つまずいた点を書いた

- 更新: [[important-points]]（1〜6 件にした理由と比較の結果、伏せるものと伏せきれないもの）、[[gotchas]]（伏せた論点を参加者に返さない確かめ方、比べる台本で両側が動いたことの確かめ方）
- 済んだものを反映: [[idobata-review-candidates-2026-12-24]]・[[maintenance-status-2026-12-21]]・[[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 20:13] update | v2.0 向けの変更を合わせて確かめ、merge した

- [PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611)・[PR 613](https://github.com/digitaldemocracy2030/idobata/pull/613)〜[PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617) が `main` に入った。合わせて動かし、論点のページで前の会話が出ない不具合を見つけて直した（616）
- 決定: v1.0 への修正は v2.0 で終え、`v2.0` ブランチを作る。文書の [PR 619](https://github.com/digitaldemocracy2030/idobata/pull/619) はリリースの直前に merge する
- 新規: `scripts/verify/v2-combined-prs/`、`scripts/verify/v2-llm-walkthrough/`（本物の LLM ではまだ動かしていない）。更新: [[kasseika-merge-followup-2026-12-25]]、[[gotchas]]、[[idobata]]

## [2026-12-25 20:09] update | 取り下げた論点のコメント一覧の、反応のボタンを直す PR を出した

- [PR 620](https://github.com/digitaldemocracy2030/idobata/pull/620)（レビュー待ち）。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 19:47] update | 重要論点の個数の変更を、本物の LLM で前後で比べた

- [PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617)。話題が少ないと論点が減り、結び付けの精度はほぼ変わらなかった。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 19:45] update | mongoose の非推奨の書き方を直す PR 618 を merge した

- [PR 618](https://github.com/digitaldemocracy2030/idobata/pull/618)。PR 513 で直したものが、[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) の取り込みで戻っていた。更新: [[gotchas]]、[[idobata-dependabot-fix-2026-12-20]]

## [2026-12-25 17:50] update | OGP と、取り下げた論点の文を伏せる PR を出した

- [PR 614](https://github.com/digitaldemocracy2030/idobata/pull/614) と [PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)（レビュー待ち）。Issue 41・276 は閉じた。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 17:42] ingest | いどばたの公開の利用例を確かめ直し、dd2030.org に載せる PR を出した

- 8 件を載せる [website PR 242](https://github.com/digitaldemocracy2030/website/pull/242)（merge 済み、[website 207](https://github.com/digitaldemocracy2030/website/issues/207) は close）。更新: [[idobata-public-practices-2026-06-30]]
- 次は、太田市の「いどばたマニュフェスト」がいどばた政策をもとにしたものかを確かめる

## [2026-12-25 17:12] update | dd2030.org のいどばたの活用事例ページを直した

- リンク切れと古くなった記述を直し、運用が中止になった立憲民主党の項目を外した（[website PR #238](https://github.com/digitaldemocracy2030/website/pull/238)、merge 済み）。中止の記録は [[slack-idobata-2025-03-to-2026-10]]。更新: [[team-mirai]]
- 残り: Slack の利用事例の一覧にあるほかの事例を載せる（[website 207](https://github.com/digitaldemocracy2030/website/issues/207)）。公開資料で確かめてから足す

## [2026-12-25 16:38] update | PR 612 の merge と、Issue 221・262 の close

- 1Password の手順書の [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612) が `main` に入った
- 更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 16:37] analysis | 本物の LLM で、論点まとめの重複などを確かめた

- 論点まとめの重複は減った。名前の呼びかけは、直す前でも再現しなかった。ボタンからの誤抽出は無く、変えたプロンプトは 3 つの処理で効いた
- 新規: `scripts/verify/llm-check-2026-12-25/`。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 16:35] update | レポートを Markdown でコピー・保存できるようにする PR を出した

- [PR 613](https://github.com/digitaldemocracy2030/idobata/pull/613)。論点まとめと意見まとめが対象（[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217) の一部）
- 新規: `scripts/verify/report-markdown/`。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 15:21] update | PR 612 の手順を本物の 1Password で確かめた

- [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612) に、サーバーでの使い方と、欄の名前の確かめ方を足した
- 新規: `scripts/verify/pr-612-1password/`。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 14:25] update | 秘密の値を 1Password から渡す手順書の PR を出した

- [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612)。1Password は任意のまま。本物の 1Password とはまだつないでいない
- 更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 14:22] update | リリースノートの下書きと、プロンプトの公開を切り替える PR

- v2.0 のリリースノートを下書きし、v1.0 から移すとプロンプトとモデル名が参加者に表示され、止める手段が無いことを見つけた。サイト設定で切り替えられるようにする [PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611) を出した
- [PR 605](https://github.com/digitaldemocracy2030/idobata/pull/605)（テスト）は merge 済み
- 新規: `scripts/verify/transparency-toggle/`。更新: [[v1-main-screen-parity-2026-12-24]]、[[kasseika-merge-followup-2026-12-25]]、[[release-check-2026-12-25]]、[[idobata-review-candidates-2026-12-24]]

## [2026-12-25 13:38] update | PR 610 が main に入った

- 管理画面で変えたプロンプトを 3 つの処理で使うようにする [PR 610](https://github.com/digitaldemocracy2030/idobata/pull/610)
- 更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 13:35] update | PR 606〜609 の merge と、変えたプロンプトが使われない不具合の PR

- [PR 606](https://github.com/digitaldemocracy2030/idobata/pull/606)〜[PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609) が `main` に入った
- 論点分析・レポート・ビジュアルレポートで、管理画面のプロンプトを使うようにする [PR 610](https://github.com/digitaldemocracy2030/idobata/pull/610) を出した
- 更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 13:21] update | 過去の Issue 204・221・262・275 の PR を出した

- [PR 606](https://github.com/digitaldemocracy2030/idobata/pull/606)・[PR 607](https://github.com/digitaldemocracy2030/idobata/pull/607)・[PR 608](https://github.com/digitaldemocracy2030/idobata/pull/608)・[PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609)。607 と 608 の効果は、本物の LLM で確かめるまで分からない
- 管理画面で変えたプロンプトが、3 つの処理で使われていないことを見つけた
- 新規: `scripts/verify/issues-204-221-275/`。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 13:09] analysis | v2.0 の前の検査をかけ、見つかったものを直して v1.0.1 を出した

- nishio の依頼で、backend に mutation test と脆弱性の検査をかけた。[PR 601](https://github.com/digitaldemocracy2030/idobata/pull/601)・[PR 603](https://github.com/digitaldemocracy2030/idobata/pull/603)・[PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) は merge 済み、[PR 605](https://github.com/digitaldemocracy2030/idobata/pull/605)（テスト）は未 merge
- 最も影響の大きいものもサービスが止まるだけなので、公開の PR で直すと nishio が判断した
- 新規: [[release-check-2026-12-25]]。更新: [[kasseika-merge-followup-2026-12-25]]、[[maintenance-status-2026-12-21]]、[[idobata]]、index

## [2026-12-25 12:49] update | 引用のボタンを直す PR が main に入った

- [PR 602](https://github.com/digitaldemocracy2030/idobata/pull/602)。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 12:43] update | 過去の Issue からの PR 3 本が main に入り、引用のボタンを直す PR を出した

- [PR 598](https://github.com/digitaldemocracy2030/idobata/pull/598)・[PR 599](https://github.com/digitaldemocracy2030/idobata/pull/599)・[PR 600](https://github.com/digitaldemocracy2030/idobata/pull/600) は merge 済み。[Issue 203](https://github.com/digitaldemocracy2030/idobata/issues/203)・[Issue 336](https://github.com/digitaldemocracy2030/idobata/issues/336)・[Issue 477](https://github.com/digitaldemocracy2030/idobata/issues/477) は close
- [PR 602](https://github.com/digitaldemocracy2030/idobata/pull/602): AI の発言の引用のラベルを、押せるボタンにする
- 更新: [[kasseika-merge-followup-2026-12-25]]、`scripts/verify/issue-203-339/`

## [2026-12-25 12:29] update | 過去の Issue から、v2.0 の前に入れられるものの PR を 3 本出した

- [PR 598](https://github.com/digitaldemocracy2030/idobata/pull/598)（チャットの Markdown）、[PR 599](https://github.com/digitaldemocracy2030/idobata/pull/599)（アクセシビリティ）、[PR 600](https://github.com/digitaldemocracy2030/idobata/pull/600)（古い計画の文書の廃止）
- [Issue 336](https://github.com/digitaldemocracy2030/idobata/issues/336)・[Issue 477](https://github.com/digitaldemocracy2030/idobata/issues/477) は `main` で直っていることを確かめた。引用のラベルがボタンにならない不具合を見つけた
- 新規: `scripts/verify/issue-203-339/`。更新: [[kasseika-merge-followup-2026-12-25]]

## [2026-12-25 00:58] analysis | kasseika 版の取り込みから今までの作業をまとめた

- nishio の依頼。[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) から [PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597) までの 36 本を、直したこと・決めたこと・残っていることに分けて 1 ページにした
- 公開中のプロンプトの変更に理由の入力と公開を求め続けるかは、保留（nishio）
- 新規: [[kasseika-merge-followup-2026-12-25]]。更新: [[v1-main-screen-parity-2026-12-24]]、[[idobata-review-candidates-2026-12-24]]、[[idobata-main-changes-2026-12-23]]、[[maintenance-status-2026-12-21]]、index

## [2026-12-25 00:53] update | 本物の LLM での確認の進め方と、費用の内訳を書いた

- 次に再開するときの手順。更新: [[idobata-review-candidates-2026-12-24]]

## [2026-12-25 00:53] update | 運営が重要論点を選ぶことの考え方と、残った課題を書いた

- 恣意的に選ばれる心配に、禁止ではなく見えるようにすることで応える、という変更（[Issue 593](https://github.com/digitaldemocracy2030/idobata/issues/593)、[PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595)）の経緯を足した。取り下げた論点の文だけを伏せる操作は [Issue 596](https://github.com/digitaldemocracy2030/idobata/issues/596) に分けた
- 更新: [[important-points]]、[[vision-behavior-for-organizers-2026-12-24]]、[[v1-main-screen-parity-2026-12-24]]

## [2026-12-25 00:51] update | TRUST_PROXY=true の直し方が、v1.0 からの移行の手順に入った

- [PR 594](https://github.com/digitaldemocracy2030/idobata/pull/594)。`v1.0.0` と `main` の、値を読む関数に同じ 5 つの値を渡して比べ、違うのは `true` だけだった
- [PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595)（論点を 1 件ずつ選ぶ）も merge 済み。v2.0 の前に決めることの残りは、公開中のプロンプト変更の扱いだけ
- 更新: [[v1-main-screen-parity-2026-12-24]]

## [2026-12-25 00:51] update | 変更履歴の表示を直す PR が main に入った

- [PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597)。更新: [[idobata-review-candidates-2026-12-24]]

## [2026-12-25 00:36] update | 自動テストだけで merge した PR の画面をブラウザで確かめた

- [PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582)・[PR 583](https://github.com/digitaldemocracy2030/idobata/pull/583)・[PR 589](https://github.com/digitaldemocracy2030/idobata/pull/589)・[PR 591](https://github.com/digitaldemocracy2030/idobata/pull/591)・[PR 592](https://github.com/digitaldemocracy2030/idobata/pull/592) の 21 項目が OK。見つかった表示の問題 2 つは [PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597) で直す
- 新規: `scripts/verify/pr-582-591-screens/`
- 更新: [[idobata-review-candidates-2026-12-24]]

## [2026-12-25 00:20] update | Issue 431 が直ったことを、政策の Issue のページに反映した

- [[policy-editor-issues-lessons]] が、[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直った後も 431 を「今の main でも直っていない」と書いたままだった。Mac の Safari の実機で確かめた結果（直す前は送信、直した後は送信されず次の Enter で送信）と一緒に、7 節・「後継を作る人へ」・一覧・Open Questions を直した

## [2026-12-25 00:10] decision | 重要論点を 1 件ずつ選べるようにする（Issue 593）

- nishio: 「都合よく選べない」ことはマイナスの価値。恣意的に選ばれる心配には、禁止ではなく、取り下げた論点を理由とともに見せることで応える。[Issue 593](https://github.com/digitaldemocracy2030/idobata/issues/593)
- 実装の PR を用意し、本番の構成と偽の LLM で、ブラウザから 12 項目を確かめた。スクリプトは `scripts/verify/issue-593/`
- 更新: [[v1-main-screen-parity-2026-12-24]]

## [2026-12-24 23:45] update | モデルの変更履歴と、トークン数のログが main に入った

- [PR 591](https://github.com/digitaldemocracy2030/idobata/pull/591)・[PR 592](https://github.com/digitaldemocracy2030/idobata/pull/592) が merge 済み
- 更新: [[idobata-review-candidates-2026-12-24]]、[[organization-internal-use-design]]

## [2026-12-24 23:44] decision | 論点に結び付ける意見の基準は、関連度 0.8 のままにする

- nishio の決定。いったん受け入れるが、LLM が適切に採点できるかには疑いがある。リリースノートに書く
- `.env` の回数制限が空だと起動しない点は、[PR 590](https://github.com/digitaldemocracy2030/idobata/pull/590) で直って merge 済み
- 更新: [[v1-main-screen-parity-2026-12-24]]、index

## [2026-12-24 23:41] update | 見直しの残りの作業と、先に決めることをまとめた

- 小さな修正はほぼ終わり、残りは本物の LLM での確認と、パイプラインの編集の範囲の判断が先に要る。まだブラウザで見ていない PR も並べた
- 更新: [[idobata-review-candidates-2026-12-24]]、[[organization-internal-use-design]]

## [2026-12-24 23:34] update | モデルの変更履歴と、トークン数のログの PR を出した

- [PR 591](https://github.com/digitaldemocracy2030/idobata/pull/591): システム設定からのモデルの変更を、テーマの変更履歴に残す
- [PR 592](https://github.com/digitaldemocracy2030/idobata/pull/592): LLM の呼び出しごとに、処理名とトークン数をログに出す
- 画面はブラウザでは見ておらず、本物の LLM でも動かしていない
- 更新: [[idobata-review-candidates-2026-12-24]]

## [2026-12-24 23:25] update | v2.0 の前に直すもの 3 つと、「いいね」の脆弱性の修正が main に入った

- [PR 586](https://github.com/digitaldemocracy2030/idobata/pull/586): 本文に MongoDB の演算子を含むリクエストを断る。TypeScript 版への置き換えで落ちていた [PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529) の対策を積み直した
- [PR 587](https://github.com/digitaldemocracy2030/idobata/pull/587): 終了したテーマを公開中に戻せる。[PR 588](https://github.com/digitaldemocracy2030/idobata/pull/588): v1.0 の AI プロンプトを管理画面に出し、既定に戻せる
- [PR 589](https://github.com/digitaldemocracy2030/idobata/pull/589) も merge 済み
- 更新: [[v1-main-screen-parity-2026-12-24]]、[[vision-behavior-for-organizers-2026-12-24]]、index

## [2026-12-24 21:20] update | main の新しい機能の不具合 3 つを直す PR を出した

- [PR 589](https://github.com/digitaldemocracy2030/idobata/pull/589): 管理画面で会話を読めない、取り込みデータのあるテーマを書き出せない、「気になる」が断られたことが分からない。画面はブラウザでは見ていない
- [PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581)・[PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582)・[PR 583](https://github.com/digitaldemocracy2030/idobata/pull/583)・[PR 584](https://github.com/digitaldemocracy2030/idobata/pull/584) は merge 済み
- 更新: [[v1-main-screen-parity-2026-12-24]]、[[idobata-merge-report-2026-12-24]]、[[gotchas]]

## [2026-12-24 21:09] analysis | PR 585 を merge し、開いている Dependabot alert が 0 件になった

[PR 585](https://github.com/digitaldemocracy2030/idobata/pull/585)。[[gotchas]] の記述も merge 後の形に直した。

## [2026-12-24 20:00] analysis | 残りの Dependabot alert を直す PR 585 を出した

[PR 585](https://github.com/digitaldemocracy2030/idobata/pull/585)。取り込みで戻った `overrides` と依存の版を入れ直した。fork の取り込みで戻ることがある点を [[gotchas]] に足した。

## [2026-12-24 19:56] update | 政策ドラフトとダイジェストの API を外す PR を出した

- [Issue 577](https://github.com/digitaldemocracy2030/idobata/issues/577) は「外す」に決まった（nishio）。[PR 584](https://github.com/digitaldemocracy2030/idobata/pull/584) で、生成・取得の API と worker を外す。保存済みのドラフトと、テーマのエクスポート・インポート・削除での扱いは残す
- 更新: [[idobata-merge-report-2026-12-24]]、[[idobata-review-candidates-2026-12-24]]

## [2026-12-24 18:56] analysis | v1.0.0 と main の画面の機能を突き合わせた

- 2 つの版を同じデータと偽の LLM で並べて起動し、148 項目を比べた。v2.0 の前に直すもの 3 つ、残すか落とすかを決めるもの 4 つを分けた
- 新規: [[v1-main-screen-parity-2026-12-24]]、`scripts/verify/v1-main-screen-parity/`。更新: index

## [2026-12-24 18:48] work | Dependabot の PR 3 件の衝突を解いて merge した

- nishio「dependabotもresolve conflictしてmergeする方針で」。[550](https://github.com/digitaldemocracy2030/idobata/pull/550)・[551](https://github.com/digitaldemocracy2030/idobata/pull/551)・[580](https://github.com/digitaldemocracy2030/idobata/pull/580)。551 は vite 7 への更新なので、本番の構成で起動して画面を確かめた
- 更新: [[gotchas]]、[[idobata-main-changes-2026-12-23]]

## [2026-12-24 18:46] update | Issue 576・578・579 を直す PR を出した

- nishio「未完了のTODOはこっちで進める方針で」。[PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581)（移行で古いテーマが下書きになる）、[PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582)（LLM の設定が足りないことの案内）、[PR 583](https://github.com/digitaldemocracy2030/idobata/pull/583)（表示の誤り 3 点）。581 は再現スクリプトで直ったことを確かめた。582・583 の画面はブラウザでは見ていない
- 更新: [[gotchas]]、[[idobata-merge-report-2026-12-24]]

## [2026-12-24 18:31] update | 報告書に残った不具合を Issue 3 件にし、残りの作業をこちらで進めることを書いた

- nishio「はい、3件に分けてIssueを立てて」「未完了のTODOはこっちで進める方針で」。[Issue 577](https://github.com/digitaldemocracy2030/idobata/issues/577)・[Issue 578](https://github.com/digitaldemocracy2030/idobata/issues/578)・[Issue 579](https://github.com/digitaldemocracy2030/idobata/issues/579)
- 更新: [[idobata-merge-report-2026-12-24]]、[[idobata-review-candidates-2026-12-24]]、[[maintenance-status-2026-12-21]]

## [2026-12-24 18:29] work | 会を開く人向けの手引きが本家に入った

- nishio「CIが通ったらPR 575をmergeして」。[PR 575](https://github.com/digitaldemocracy2030/idobata/pull/575) を merge し、Issue 566 が閉じた。入口から手引きへ案内した
- 更新: [[vision-behavior-for-organizers-2026-12-24]]、index

## [2026-12-24 18:28] work | Issue 511 を close し、275 に残りを書いた

- nishio「Issue 511と275への書き込みもやって」「511は確認できたらcloseして」。`dac8160` で確かめ直し、`cde3eef` と同じ結果だった。[511](https://github.com/digitaldemocracy2030/idobata/issues/511) は close、[275](https://github.com/digitaldemocracy2030/idobata/issues/275) は並べ替えと「私もそう思う」の件数が残っている
- 更新: [[idobata-main-changes-2026-12-23]]

## [2026-12-24 18:26] update | v1.0 の前の画面の確認で分かったことを、コードの記録とテストの計画に戻した

- nishio「file back」。古い画面 `/legacy` は開いた時点でエラーになり、v1.0 では政策ドラフトとダイジェストを画面から作れないことを、コードで原因を確かめて書いた。画面のテストを自動化するときに効くことを 4 つ足した
- 更新: [[idobata-vision-code-2026-12-21]]、[[test-ci-plan-2026-12-22]]、[[important-points]]、[[maintenance-status-2026-12-21]]

## [2026-12-24 18:24] work | 会を開く人向けの手引きを本家に PR で出した

- nishio「mtaneの作業はひと段落したっぽいよ」。`main`（`dac8160`）のコードで挙動を確かめ直し、[PR 575](https://github.com/digitaldemocracy2030/idobata/pull/575) を出した
- 更新: [[vision-behavior-for-organizers-2026-12-24]]

## [2026-12-24 18:24] update | 移行で古いテーマが「下書き」になる不具合を本家の Issue にした

- nishio「はい、Issueを立てて」。[Issue 576](https://github.com/digitaldemocracy2030/idobata/issues/576)
- 更新: [[gotchas]]、[[idobata-review-candidates-2026-12-24]]

## [2026-12-24 18:22] update | v1.0 から移すと古いテーマが「下書き」になることを再現した

- nishio「はい、再現確認を始めて」。2025-05 の版、v1.0.0、`main` の `dac8160` を同じ DB で順に起動した。古い版で作って保存し直していないテーマだけが、公開中から下書きに変わり、参加者には 404 になった。管理者が公開中に戻せば見える。スクリプトは `scripts/verify/theme-status-migration/`
- 更新: [[gotchas]]、[[idobata-merge-report-2026-12-24]]、[[idobata-main-changes-2026-12-23]]、[[idobata-review-candidates-2026-12-24]]

## [2026-12-24 18:18] update | v1.0 の前の確認に使ったブラウザ操作のスクリプト 14 個を repo に置いた

- `scripts/verify/` に、画面を通した確認・PR 542・PR 544 の 3 つに分けて置いた。当時の結果と、失敗した 2 個の理由を README に書いた。動かし直してはいない
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-24 18:17] update | v1.0 からの移行でテーマが「下書き」になる場合を、移行する人が見るページに足した

- nishio「まず、wikiにfile back」。報告書の要約にだけ書いていた落とし穴を、つまずきやすい点の一覧と、使っている人への影響の節に足した。再現の確認はまだしていない
- 更新: [[gotchas]]、[[idobata-main-changes-2026-12-23]]、[[idobata-review-candidates-2026-12-24]]

## [2026-12-24 18:16] analysis | 広聴AI の「広聴AI2027」を idobata-bot に載せた

- 広聴AI の 2027 年の進め方の意見と、Kami の憲章の全文を 1 つの文書にして登録した。箇条書きと表は丸ごと 1 単位になるので、長い箇条書きは段落に分けた。[[idobata-bot]] に記録

## [2026-12-24 18:13] ingest | 本家への取り込みの報告書を取り込んだ

- nishio が貼った報告書の本文を要約し、残った不具合 5 件を `main` の `dac8160` のコードで確かめた。見直す候補のページの、モデルの選択と重要論点の案を直した
- 新規: [[idobata-merge-report-2026-12-24]]。更新: [[idobata-review-candidates-2026-12-24]]、[[idobata-main-changes-2026-12-23]]、[[slack-idobata-2026-10-to-12]]、[[kasseika-idobata]]、index

## [2026-12-24 18:00] analysis | 移行の区切りの知らせを取り込み、見直す候補 5 つをコードと照らした

- 種延の 2026-12-24 13:56 の Slack の投稿を公開ログで確かめ、挙がった 5 点を `main` の `dac8160` のコードと照らした。動かしてはいない。公開中のテーマのモデルがシステム設定から変わっても履歴に残らないことを見つけた。投稿に付いた報告書はまだ取り込んでいない
- 新規: [[idobata-review-candidates-2026-12-24]]。更新: [[slack-idobata-2026-10-to-12]]、[[idobata-main-changes-2026-12-23]]、[[maintenance-status-2026-12-21]]、index

## [2026-12-24 12:54] update | 過去の動作確認と fork 調査のスクリプトを repo に置いた

- 一時フォルダだけにあったものを `scripts/verify/` に移した（手元での試用、PR 525、PR 541、fork の調査）。当時の記録で、動かし直してはいない
- 更新: [[local-trial-2026-12-21]]、[[idobata-forks-observation-2026-12-20]]

## [2026-12-24 12:19] update | Issue 511 と 275 の確認に使ったスクリプトを repo に置いた

- nishio「再起動で消えるようなところに実験スクリプトを置くのはどうなの。再現できないじゃん？」。一時フォルダにあったものを `scripts/verify/issue-511-275/` に移し、どこでも動くように直した。`cde3eef` で動かし直し、前と同じ結果になった
- 更新: [[idobata-main-changes-2026-12-23]]、AGENTS.md

## [2026-12-24 06:04] update | 事例の書き方の決まりと、会の後に残すものを足した

- nishio「file back」。名前の出る事例には確かめられたことだけを書く、という決まりを AGENTS.md に足した。ワークショップを開く人への助言に、終わった後に短く残すものを足した
- 更新: [[use-cases]]、AGENTS.md

## [2026-12-24 05:58] update | ユースケースのページを、確かめられた項目だけを書く形に直した

- 更新: [[use-cases]]、[[audrey-tang-interview-2026-11-21]]

## [2026-12-24 05:35] analysis | 主催者向けの手引きの下書きを書き、会を開く人に効く挙動をまとめた

- nishio「566の主催者向け手引きの下書きを作って」「いまはしない mtaneの作業が終わってから」。`v1.0` と `main` のコードを読んだ。手元では動かしていない。手引きの PR は `main` の作業が落ち着いてから
- 新規: [[vision-behavior-for-organizers-2026-12-24]]。更新: [[use-cases]]、[[docs-entry-and-reader-guide-2026-12-24]]、index

## [2026-12-24 05:02] update | Issue 511 と 275 が `main` で解決しているかを動かして確かめた

- nishio「Issue 511と275の動きを確かめて」「操作するのは修正が落ち着いてからでいいんじゃない？」「wikiにだけ残しておいて」。511 は要望どおり動き、275 は一部だけだった。Issue への書き込みは、`main` の修正が落ち着いてから
- 更新: [[idobata-main-changes-2026-12-23]]

## [2026-12-24 03:58] analysis | 文書の入口と読者別の案内を考察し、更新計画を Issue 3 件にした

- nishio「色々なニーズの人がドキュメントを見て、自分の興味関心に従ってどこを見ればいいかわかる仕組みが必要」「そもそもdocsがないのか？」「ドキュメント更新計画をIssuesにして」。本家の文書は開発者とサーバーを動かす人向けだけだった
- 立てた Issue: [idobata 566](https://github.com/digitaldemocracy2030/idobata/issues/566)、[idobata 567](https://github.com/digitaldemocracy2030/idobata/issues/567)、[website 236](https://github.com/digitaldemocracy2030/website/issues/236)
- 新規: [[docs-entry-and-reader-guide-2026-12-24]]。更新: [[use-cases]]、[[idobata-repo-docs-2026-12-21]]、index

## [2026-12-24 01:49] analysis | 本家の 2026-12-23 の更新をまとめ、TypeScript 版への置き換えを関連ページに反映した

- nishio「idobata repoの現状を観察しといて」「12/23の更新に関してまとめといて」。`main` の `cde3eef` までの PR・Issue の本文とコードを読んだ。手元では動かしていない
- 新規: [[idobata-main-changes-2026-12-23]]。更新: [[maintenance-status-2026-12-21]]、[[idobata]]、[[kasseika-idobata]]、[[fork-backport-options-2026-12-21]]、[[idobata-architecture]]、[[idobata-vision-code-2026-12-21]]、[[participant-identification]]、[[organization-internal-use-design]]、[[gotchas]]、index

## [2026-12-23 02:12] update | 「いどばた2027」の結果を関連ページに反映し、付いた意見の読み方を書いた

- nishio「file back」。[[idobata-bot]] に結果と、AI のエージェントが意見を読む方法（ヘッドレスブラウザで開く）を足した。「非同期では集まらない」「試行の結果が無い」と書いていた [[maintenance-status-2026-12-21]]・[[prevent-duplicates-before-posting]] に、12 件付いたことを足した

## [2026-12-23 02:11] analysis | ユースケースのページを作り、社内ワークショップを 1 つ目として詳しく書いた

- nishio「具体的なユースケースをもっと詳細化することに有益さを感じる、サイボウズの事例はワークショップでの使い方の紹介として一つのユースケースである」。公開の記事から当日の流れを起こし、研修・選挙・住民・授業は、分かっていることと空いているところを表にした
- 新規: [[use-cases]]。更新: [[idobata-public-practices-2026-06-30]]、index

## [2026-12-23 02:11] update | 使われていない GitHub Project への自動追加をやめ、Dependabot の PR の見方を書いた

- nishio「どうみても今使われてるようには見えないので連携のactionは止めていいよ」。失敗し続けていた workflow を無効にし、[PR 548](https://github.com/digitaldemocracy2030/idobata/pull/548) で消した
- nishio「dependabotのPRはmergeしたが、これでいい？」。[PR 547](https://github.com/digitaldemocracy2030/idobata/pull/547) は `vision/frontend` の lockfile だけを直していた。本番のビルドが使う root の lockfile を確かめ、追加の作業は要らないと分かった
- 更新: [[idobata-repo-docs-2026-12-21]]、[[gotchas]]

## [2026-12-23 02:02] source | オードリー・タンの書面インタビューから、いどばたに関わる部分を要約した

- nishio が公開の記録（[archive.tw](https://archive.tw/2026-11-21-cybozu-shiki-civic-ai-in-the-workplace)）を共有した。「go」。指摘された「フィードバックループを閉じる」「まとめを一緒に直す」を、今のいどばたビジョンのコードと比べた
- サイボウズ式の公開記事（2025-12-04）を利用例に足し、企業での利用に公開ページは無いとしていた記述を直した
- 新規: [[audrey-tang-interview-2026-11-21]]。更新: [[idobata]]、[[idobata-public-practices-2026-06-30]]、index

## [2026-12-23 01:38] work | いどばた政策を idobata-policy に分けた

- nishio「policyを別のrepoに分割する作業まで僕が先にやった方がいいかな？」「go」。kasseika 版の取り込みを楽にするため、履歴ごと [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) に移し、本家から [PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546) で外した。archive するかどうかは決めていない
- 更新: [[maintenance-status-2026-12-21]]、[[idobata]]、[[idobata-architecture]]、[[idobata-policy-code-2026-12-21]]、[[early-design-decisions]]、[[idobata-repo-docs-2026-12-21]]、[[fork-backport-options-2026-12-21]]、[[gotchas]]、index

## [2026-12-23 01:29] update | 「いどばた2027」に付いた意見 12 件を読んで書いた

- nishio「いどばた2027は読めてる？」「go」。それまで現物を読んでいなかったので、公開ページを開いて本文と意見を読んだ。要点を [[maintenance-status-2026-12-21]] に足し、意見が集まっていない前提で書いていた [[wiki-review-2026-12-23]] の節を書き直した

## [2026-12-23 01:20] work | いどばた v1.0.0 を公開し、種延にメンテナの招待を送った

- nishio「現状のバージョンに v1.0 のタグを打ってリリースをする」「既知の問題を一旦こっちで直してしまうのではだめ？」。既定のモデル（PR 541）、フッターが入力欄を覆う不具合（PR 542）、v1.0 の文書（PR 543）、Safari の Enter ほか 4 件（PR 544）を入れてから、[v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0) と `v1.0` ブランチを作った。Safari は nishio が実機で確かめた
- 棚卸しで解決済みとして閉じた Issue 217 は、ボタンがあるだけで動いていなかったので、再開して訂正した
- 種延（mtane0412）に `maintain` で招待を送った。取り込みの進め方は本人に任せる
- 更新: [[maintenance-status-2026-12-21]]、[[gotchas]]、[[idobata]]、[[kasseika-idobata]]、[[fork-backport-options-2026-12-21]]、[[idobata-repo-docs-2026-12-21]]、index

## [2026-12-23 01:05] analysis | wiki 全体を読み直し、古くなった記述を直し、使われ方を聞く Issue 545 を立てた

- nishio「Wikiを全体的にみて考察して」。5 つの観点で分担して読み、別のエージェントが反証した。残ったものを [[wiki-review-2026-12-23]] に書いた
- nishio「Slackを読んで」。公開ログの 12-22 の夜までを読み、kasseika の作者の反応が前向きなことと、v1.0 → TypeScript 版の取り込み → v2.0 の予定を [[slack-idobata-2026-10-to-12]] と [[maintenance-status-2026-12-21]] に書いた
- nishio「直して」。PR 522・525・534・540・541 と Issue 517 の状態、いどばた政策の扱い（未定に統一）、起動の手順の `ADMIN_BOOTSTRAP_TOKEN` を直し、答えの出ていた Open Questions を閉じた。[[local-trial-2026-12-21]]・[[idobata-vision-code-2026-12-21]]・[[idobata-repo-docs-2026-12-21]] に、その後に変わったことを足した
- nishio「Issueにして」。会を開いた人に、集めた意見を何に使ったかを聞く [Issue 545](https://github.com/digitaldemocracy2030/idobata/issues/545) を本家に立てた

## [2026-12-22 14:21] work | まだ叩いていなかった API の認可のテストと、PBT を手元で書いた

- nishio「mutation testはしたね」「go」。etude-verification の「自分のプロジェクトで何から始めるか」と今の状態を照らし、残っていた所を進めた。重要論点ごとのチャットと管理者のアカウントに結合テストを 10 件書き、認可の穴は見つからなかった。PR は数日おいてから出す
- 更新: [[test-ci-plan-2026-12-22]]

## [2026-12-22 14:06] update | 本家の PR に CodeRabbit の自動レビューが付くようになったことを書いた

- nishio「CodeRabbitはONになってない？」「file back」。対象の repo に入っていなかったので nishio が加え、[PR 539](https://github.com/digitaldemocracy2030/idobata/pull/539) で日本語の設定を置いた。[PR 540](https://github.com/digitaldemocracy2030/idobata/pull/540) でレビューが付くことと、無料枠の上限で [PR 538](https://github.com/digitaldemocracy2030/idobata/pull/538) のレビューが止まったことを確かめた
- 更新: [[idobata-repo-docs-2026-12-21]]

## [2026-12-22 13:40] update | 「いどばた2027」の作り方と、登録して分かったことを書いた

- nishio「file back. いどばた2027を作って意見募集した話は書いた？」。募集したことは書いてあったが、作り方の経緯と登録の仕様が抜けていた
- 更新: [[idobata-bot]]

## [2026-12-22 13:39] analysis | 入口・概要・次にやることに、Issue の棚卸しと優先度のラベルを反映した

- nishio「file back」
- index.md の「開発に参加する」に、プロダクトと優先度のラベルで Issue を絞れることと、ビジョンの優先度の高い Issue へのリンクを足した。[[idobata]] の「本家の状態」に棚卸し（vision 69 → 39 件）を足した。[[maintenance-status-2026-12-21]] の「次にやること」に `priority: high` の案内を足した

## [2026-12-22 13:24] analysis | kasseika の TypeScript 実装を本家の vision に入れられるか試した

- nishio「kasseikaのTypeScript実装を現状のvisionにマージすることの実現可能性と困難について技術的に検討して」。合成ツリーでテストと、本家で作った DB からの更新を試した。実現できるが、`vision/` を置き換えて本家だけの変更を入れ直す形になる
- 更新: [[fork-backport-options-2026-12-21]]

## [2026-12-22 13:05] update | 「いどばた2027」を Slack で告知した

- nishio「告知した。file back」。意見の募集は 2026-12-31 の終わりまで
- 更新: [[maintenance-status-2026-12-21]]、[[slack-idobata-2026-10-to-12]]

## [2026-12-22 13:00] update | 「いどばた2027」を idobata-bot に載せて意見の募集を始めた

- nishio が 2027 年の進め方の案（policy の archive、vision の TypeScript への移行、idobata-bot の提供のしかた）を [いどばた2027](https://idobata-bot.kuboon.workers.dev/d/2efb78d7-3115-41b2-a418-98b89b97cc26) として登録した。決定ではなく、2026-12-31 の終わりまで反論を募る
- 更新: [[maintenance-status-2026-12-21]]、[[idobata-bot]]、index

## [2026-12-22 12:29] update | idobata-bot のいまの段階を kuboon の答えで確かめて書いた

- nishio が Slack のやりとり（12-21〜22、#2_開発_いどばた）を共有した。idobata-bot はデプロイ済みで使った意見が欲しい段階であり、各自が手元で動かすことは前提にしていない。このまま dd2030 のドメインでホストして提供できる仕組みになっている
- 更新: [[idobata-bot]]、[[slack-idobata-2026-10-to-12]]、[[local-trial-2026-12-21]]、index

## [2026-12-22 12:26] update | kuboon の引き継ぎの経緯の説明を足した

- nishio が Slack の kuboon の説明（12-22）を共有した。公開ログの過去の発言と突き合わせ、「引き継ぎの会議」は 2026-10-28 の戦略会議ではなく 2025 年の会とみられること、公開のログが無い理由、idobata-bot が文書を DB に持つ理由を書いた
- 更新: [[kuboon]]、[[idobata-bot]]、[[slack-idobata-2026-10-to-12]]、[[slack-idobata-2025-03-to-2026-10]]、[[idobata-strategy-meeting-2026-10-28]]

## [2026-12-22 12:08] analysis | 政策の Issue にも優先度のラベルを付けた

- nishio「file back」。ビジョンの側で「優先度判断したものはラベルを反映しておいてね」と頼まれていたのに合わせ、開いている policy-editor の 51 件すべてに付いている状態にした（高 2・中 4・低 45）。431 は棚卸しで中としたが、先に付いていた高（524 と一緒に直す）に揃えた
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 12:01] analysis | 政策の Issue 58 件を棚卸しし、7 件を close した

- nishio「政策の側のIssueを読んで閉じるか閉じないか、優先度をどうするかを考えて」。最初は「メンテしない」を前提に 56 件を閉じる案を出したが、nishio「『メンテしない可能性が高い』ぐらいに前提を緩めて。そうすると閉じるのは適切ではないね」で、解決済みの 4 件（3・306・348・375）と重複の 3 件（17・347・398）だけを閉じる案に改めた。「go」で根拠をコメントして close した。開いている policy-editor は 51 件
- 優先度は、高 517、中 431・309・374・301・283、ほかの 45 件は低
- 更新: [[maintenance-status-2026-12-21]]、[[policy-editor-issues-lessons]]

## [2026-12-22 11:57] analysis | vision の Issue に優先度のラベルを付けた

- nishio「優先度判断したものはラベルを反映しておいてね」
- ラベル `priority: high`・`priority: medium`・`priority: low` を作り、棚卸しの優先度を付けた（高 7 件、中 11 件、低 22 件）。判断から漏れていた 218 は低にした。政策側の 431 は 524 と一緒に直すので高。開いている vision の 39 件すべてに付いていることを確かめた
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 11:55] analysis | Issue 441（意見を X に自動で投稿する）を close した

- nishio「閉じる」。参加者の同意、個人情報や誹謗中傷の確認（Issue 512）、運営者の負担を先に決める必要があり、今の優先度より後、とコメントして not planned で close した。開いている vision は 39 件
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 11:50] analysis | vision の Issue の判断待ちのうち 9 件を close した

- nishio「go」。228・271（タブが無い）、126（339 に寄せる）、264（PR 531・516）、21（20 の重複）、207・261（プロンプトで対応済み）、269・274（not planned）に根拠をコメントして close した。339 に、寄せた 2 件のことをコメントした
- 441（X への自動投稿）は、案が条件付きで決まっていなかったので残した。判断待ちを「11 件」と数え違えていたのを「10 件」と直して伝えた。開いている vision は 40 件
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 11:40] analysis | vision の Issue 69 件を棚卸しし、20 件を close した

- nishio「Issueのビジョンに対するものを見て、優先順位や、closeすべきものの棚卸しをして」「OK」
- 本文・コメントと今の main（0b662ee）のコードで確かめた。解決済み 13 件と前提が無くなった 7 件に、根拠をコメントしてから close した（開いている vision は 49 件に）。最初に「22 件」と数え違えていたのを、閉じる前に 20 件と直して伝えた
- 判断待ち 11 件と、残すものの優先度を [[maintenance-status-2026-12-21]] に書いた

## [2026-12-22 11:38] update | 参加者の識別のページに、管理者・主催者と認可の比べを足した

- nishio「改めて、他の fork での認可認証の仕組みの選択を見比べてみて」→「file back」
- [[participant-identification]] に「管理者・主催者と認可」の節: 入口・人・役割の 3 つの層、本家・kasseika・KKA-KBS・Cartographer・倍速会議 OSS・idobata-bot の管理者の入り方と役割の決め方（全体の役割・作った人だけ・秘密の URL、テナント）、組織の中で使う観点の比べ、id.kbn.one が持つもの（パスキーと Google の `sub` の対応だけ）。Open Questions の仮名の切り離しに、鍵付き HMAC と、idobata-bot の API が `author.id`・`owner.id` を誰にでも返すことを追記
- [[organization-internal-use-design]] の設計の案 5 に、仮名の ID を鍵付き HMAC にする手を追記
- [[local-trial-2026-12-21]] の Open Questions に、OpenAI 互換の API（Ollama の qwen3:4b-instruct）でツールの呼び出しが回るかを試した結果を足した（`get_selection`・`select_segments`・`search_opinions` は回った、`draft_opinion` は呼ばなかった、`reasoning_effort` は受け付けた）

## [2026-12-22 02:20] update | テストと CI の計画の残りと、Issue 519 が閉じたことを書いた

- nishio「file back」。[[test-ci-plan-2026-12-22]] に「次にやること」（後回しにした branch protection・`--passWithNoTests`・`checkJs`、Stryker の残り、案の 4〜6、Issue 514）を書き、案の 2 の `mockLlmService` の記述を直した。[[maintenance-status-2026-12-21]] に Issue 519 が PR 533 で閉じたことと、PR 537 で入ったものを書いた

## [2026-12-22 02:19] cleanup | PR 537 が merge されたので、作業ブランチを消した

- nishio「削除して」。PR 537 は merge 済みだった。本家の test/db-integration・test/mutation・fix/land-536 の中身がすべて main に入っていることを確かめてから、GitHub と手元の両方で消した。[[test-ci-plan-2026-12-22]] と [[gotchas]] の「merge 待ち」を直した

## [2026-12-22 02:18] analysis | 次にやるとよいことを並べ直した

- nishio「次にやると良いこととして file back」
- [[maintenance-status-2026-12-21]] の「次にやること」の頭に、2026-12-22 時点の整理を足した。急ぐものは無し、設計の順番に沿うもの（署名付きの匿名トークン → 信頼できるプロキシ → テーマごとの区分 → 監査ログ）、しばらくたってから直す小さなもの（Issue 514・524/431・518・19・root の nginx.conf・重要論点の文の崩れ）、確かめること（Azure の v1 API、埋め込みの送り先、ALB の属性）、決めること（Issue 517、定期の依存更新、政策の Issue の close）、返事待ち（fork の作者）

## [2026-12-22 02:17] analysis | 入口と保守の現状から、セキュリティの更新の案内へ辿れるようにした

- nishio「file back」。別のセッションが足した「セキュリティの修正と Security Advisory」の節（一覧）と、経緯を書いた「管理用の書き込み API に認証が無かった」の節をつないだ。index に「すでに動かしている環境を更新する」を足し、一覧と更新の案内の Gist へリンクした
- 更新: [[maintenance-status-2026-12-21]]、index

## [2026-12-22 02:16] analysis | PR 535（LLM と埋め込みの送り先の設定）が merge された

- main とぶつかった（PR 534 の回数制限と、`docs/production-setup.md` の変数の表の同じ所）ので、main を PR のブランチに merge して両方の行を残した。費用の上限の説明に、OpenRouter 以外に送るときの一文を足した。nishio が merge した
- これで [[organization-internal-use-design]] の入れる順番の 1 が済んだ

## [2026-12-22 02:16] fix | PR 536 の merge が main に入っていなかったので、PR 537 で出し直した

- nishio「まちがえたかも」。PR 533 は 16:18 に main に merge されていたのに、その後に PR 536 の base を PR 533 のブランチ（test/db-integration）にして出したので、PR 536 の merge は main ではなくそのブランチに入っていた。私の確認漏れ
- 同じ中身を main 向けの [PR 537](https://github.com/digitaldemocracy2030/idobata/pull/537) で出し直した。main に入っていた回数制限（PR 534）に結合テストのログインの失敗が当たって 429 になったので、結合テストでは回数制限を外す変更を足した。CI は通っている。PR 536 には PR 537 へ移ったことをコメントした
- [[gotchas]] に「PR を積むとき」の節と、結合テストで回数制限を外すことを書いた。[[test-ci-plan-2026-12-22]] の PR 番号を直した

## [2026-12-22 02:13] analysis | 細かいものは、しばらく間を置いてから進めることにした

- nishio「今日は大きなものを色々追加して、コミュニティがそれを受け止める心の状態が必要だから、細かいものはしばらくたってからでいいよ。緊急ではないってことだよね」。外から悪用できる既知の穴は直して知らせ済みで、残り（チャットの失敗時の振る舞い、helmet、socket の購読の本人確認、Issue 517・518・524、Project の自動化の workflow）は緊急ではない。PR 534 の merge も nishio の都合でよい
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 02:07] fix | 同じ title のテーマで 500 になる不具合を PR 536 で直した

- nishio「簡単に直るなら直しといて」。作成と更新で、MongoDB の重複エラー（code 11000）を 400 として返すようにし、テストの期待値を 500 から 400 に変えた。更新の API でも同じ不具合があった。修正だけを戻すとテスト 2 件が落ちることを確かめ、[PR 536](https://github.com/digitaldemocracy2030/idobata/pull/536) に足した。[[test-ci-plan-2026-12-22]]・[[gotchas]] を直した

## [2026-12-22 02:05] analysis | 回数制限は費用の上限にならないことを PR 534 の手順書に書いた

- nishio「回数制限は今の状況でいいの？」。事故（1 人のループ）と総当たりは防げ、300 人規模の研修は止まらない。ただ費用の上限にはならない: 1 回の送信で LLM はチャット 1 回・抽出 1 回・抽出した意見ごとに全部の重要論点と結び付けの判定（`linkingWorker.js`）で呼ばれ、論点 6 つ・抽出 2 件なら約 14 回。IP を変えれば逃れられ、`TRUST_PROXY` を設定しない前段のプロキシの後ろでは IP ごとの上限がサイト全体の上限になる
- 費用の上限は OpenRouter の API キーの Credit limit（日・週・月ごとのリセット付き）で付ける、と手順書の「研修や授業で使うとき」に足した。nishio「go」
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 02:01] analysis | LLM と埋め込みの送り先を設定できるようにする PR 535 を出した

- nishio「go」（[[organization-internal-use-design]] の入れる順番の 1）
- PR 535: backend の LLM の送り先を `LLM_BASE_URL`、キーを `LLM_API_KEY` で替えられるようにした（未設定なら OpenRouter と `OPENROUTER_API_KEY`）。python-service の埋め込みのモデル名を `EMBEDDING_MODEL` で替えられるようにした。`docs/production-setup.md` に「外部への送り先」の節
- 確かめたこと: node 24 で `npm run check`（backend 113 件）。手作りの OpenAI 互換の受け口にパス・キー・モデル名が届くこと。本物の OpenRouter に明示の設定で 2 回呼べること。CI 通過、未 merge
- 途中で、arm64 のホストで `npm ci` の結果に 0 バイトの `package.json` が残り、Biome が起動しなかった。`node_modules` を消して入れ直すと通った（ディスクが一杯だった時の名残とみられる）
- 更新: [[organization-internal-use-design]]

## [2026-12-22 02:00] work | Stryker を当て、守れていなかった所にテストを足す PR 536 を出した

- nishio「stryker go」。本家のビジョンの backend に Stryker を当てた（1 回目 14 分、2 回目 20 分）。PR 533 の結合テストでも、NoSQL インジェクション対策・テーマ一覧の絞り込み・別のテーマのスレッド・本人の 2 通目・抽出結果の付け先・管理者だけのルートの多くは、壊してもどのテストも落ちなかった。テストを足して [PR 536](https://github.com/digitaldemocracy2030/idobata/pull/536)（PR 533 の上に積んだ）を出した
- テストを足す途中で、同じ title のテーマを作ると 500 になる不具合と、一意のインデックスが非同期で作られるために結果がタイミングで変わるテストを見つけた
- [[test-ci-plan-2026-12-22]] の「進み具合」と [[gotchas]] に書いた

## [2026-12-22 01:58] analysis | チャットの送信に失敗したときの振る舞いを検討した

- 前の entry の「本体が 500 を返すと同じメッセージが最大 4 回送られる」は不正確だった。nishio「500で帰ってきたのはトークンを消費してないのでは？」のとおりで、チャットの処理は LLM の返事を得てから初めて保存するので、500（ほぼ LLM の呼び出しの失敗）ではトークンは使われず、データも残らない。二重になるのは、回線が途中で切れてやり直したときと、LLM の成功後の保存の失敗のときだけ（[[gotchas]]）
- nishio「なにがどうなるべき？」。失敗したら利用者が送り直せる（今は入力欄が先に空になり、送れたように履歴に残る）、チャットの送信は自動でやり直さない、失敗の理由を分けて見せる（429・AI が答えられない・回線）、の 3 つを [[maintenance-status-2026-12-21]] の「次にやること」に書いた。まだ手を付けていない
- 作業の途中でディスクが一杯になり、scratchpad の自分の clone（push 済み）を消した
- 更新: [[maintenance-status-2026-12-21]]、[[gotchas]]

## [2026-12-22 01:52] analysis | 組織の中で使うための設計の要件をまとめた

- nishio から、組織の中で使うときに要る要件を設計の段階で考えておきたい、との依頼（出どころは非公開の事例なので、ここには一般的な要件の形だけを書く）
- 新規: [[organization-internal-use-design]]。要件（区分ごとに書いてよい情報が違う、情報区分は LLM の送り先とセット、IdP の設定はプロキシに任せる、誰の意見かを見せすぎない、社内のセキュリティの基準: 台帳・審査・入出力のログ・監査のための識別・利用の申請）、今の本家で足りないところ（LLM の送り先が OpenRouter に固定、入出力のログが無いなど）、設計の案と入れる順番
- [[participant-identification]] からリンクし、index.md に「設計の検討」の節を足した

## [2026-12-22 01:45] analysis | 研修を止めないよう、PR 534 の IP ごとの回数制限を緩めた

- nishio「研修実行時本番にエラーになるのはまずいよな」。1 人あたりの 1 分 10 回は、利用者画面が送信中に次の送信を止めるので普通は届かない。危ないのは IP ごとの上限（1 分 120 回・1 日 3000 回）で、100 人が 1 日 30 回ずつ送れば 1 日の上限に届く。しかも画面には一般的なエラーしか出なかった
- IP ごとの上限は大教室と攻撃を区別できないので、本番の研修を止めないことを優先した。IP は 1 分 600 回、1 日の上限は既定で無し。上限に当たったら backend のログにどの上限かを出し（IP は出さない）、利用者画面は 429 のときにサーバーの「多すぎます」を見せる。手順書に「研修や授業で使うとき」を足した
- ついでに見つけた既存の挙動: 利用者画面は 500 を最大 3 回まで自動でやり直す。チャットの送信は冪等でないので、本体が 500 を返すと同じメッセージが最大 4 回送られる（今回は直していない）
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 01:38] analysis | AI のチャットと管理者のログインに回数制限を付ける PR 534 を出した

- nishio「go」（残りの穴のうち回数制限）。[PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534): express-rate-limit 8。チャットは「IP と userId の組」と「IP」の 2 段（研修・授業では同じ IP から大勢来るので、kasseika の「IP × userId」に倣った）。ログインは失敗だけを数える。どの値も環境変数で変えられる
- 設計の要は利用者の IP の取り方だった。backend は `trust proxy` を設定しておらず、nginx の後ろでは全員が同じ IP になる。無条件に `X-Forwarded-For` を信じると、直接さらした構成で偽の IP を名乗れる。`TRUST_PROXY` を足して既定は信じず、本番用の compose では 1 にした。nginx を通して確かめた
- 別のセッションの結合テスト（PR 533）も含めて通った。vitest の globalSetup が MongoDB を起動するので、node:24-slim（libcurl が無い）ではなく node:24 で走らせる必要があった
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 01:37] concept | 参加者の識別の方式を、fork・派生のコードを読んで比べた

- nishio「参加者の識別の方法について、いろいろなfork/derivedではどのようにしているのか」「ユーザのハードルを下げたいケースと、ユーザが社員などであることを保証したい(SSOなど)のケースとがある、ユーザからの見え方も考慮して」
- 本家・kasseika・samboofficeota-hue・KKA-KBS・倍速会議 OSS のコードを読んだ。3 系統（端末の ID をそのまま信じる、サーバーが署名した匿名トークン、外部の IdP）と、kasseika の「入口だけログイン」に分かれる。samboofficeota-hue と倍速会議は、監査の指摘から独立にほぼ同じ HMAC の署名付きトークンに行き着いていた
- 新規: [[participant-identification]]。2 つの場面、各実装、参加者からの見え方、向き不向き、本家への示唆（既定は署名付きトークン、任意で入口のログインと SSO）

## [2026-12-22 01:27] analysis | 更新の案内を Slack でアナウンスした

- nishio「Slackでアナウンスした」。運用している人向けの [Gist](https://gist.github.com/nishio/894f6d13305b8272fc442850885d42d4) のリンクを `#2_開発_いどばた` に貼った
- あわせて、手順書の `docker compose exec` に `-T` を足す PR は出さなかった。Docker Compose v2 は出力をファイルに流すと端末を割り当てず、`-T` の有無で書き出しは同じだった（データが壊れるのは v1 の話）
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 01:22] analysis | 運用している人向けの更新の案内を Gist にまとめた

- nishio「稼働した時期ごとに何が必要かをGistにまとめて、リンクをSlackに書くイメージ」。穴は 5 件とも 2025-04〜05 に入っていて、修正前の版すべてに当てはまるので、時期ごとに変わるのは更新のしかただった。境目は 2026-06-30 のディレクトリの再編
- 2 つを実際に試した。名前の無いボリュームが古い `node_modules` を残す心配は外れた。再編より前の版から更新するとプロフィール画像が壊れることは当たっていて、直す手順も確かめた（[[gotchas]]）
- [Gist](https://gist.github.com/nishio/894f6d13305b8272fc442850885d42d4)（シークレット）: 版の見分け方、共通の手順（書き出し、更新、`.env` の `LLM_MODEL` 3 つ・`PYTHON_SERVICE_API_KEY`・`ADMIN_BOOTSTRAP_TOKEN`、作り直し）、再編より前の版の画像の直し方、被害の確かめ方、fork の人へ、更新できないときの回避策
- 更新: [[maintenance-status-2026-12-21]]、[[gotchas]]

## [2026-12-22 01:15] work | 本家に結合テストを足す PR 533 を出した

- nishio「go」（案の 2）。本家に [PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533) を出した（merge は nishio の判断）。server.js から app.js を切り出し、本物の Express と MongoDB を通す結合テスト 20 件を足した。Issue 519 を閉じる。手で入れた 3 つの変異はどれも結合テストが落ちた。CI は通っている
- 同じ時間に別のセッションが認可の修正（PR 529〜532）を出していたので、Issue 519 を持つことを伝えて重ならないようにした
- [[test-ci-plan-2026-12-22]] に「進み具合」、[[gotchas]] に「結合テストを書くとき」（`it.fails` の空振り、MongoDB 7.0 の配布物、mongod の起動の競合、mongodb-memory-server の無印と -core）を書いた

## [2026-12-22 01:14] analysis | セキュリティの修正の PR と、公開された Security Advisory の対応を書いた

- nishio「前者OK、後者はSecurity Advisoryを出したよ」
- 本家で公開された 5 件の Security Advisory と、修正の PR 527・529〜532 の対応を [[maintenance-status-2026-12-21]] に表で書いた。中身は advisory へのリンクに任せ、題名と重大度だけを書いた
- Issue 431（政策のチャットで、Mac の Safari の日本語の確定の Enter で送信される）に、同じ判定のしかたがビジョンにもあることと Issue 524 へのリンクをコメントした（524 から 431 へのリンクは本文にある）
- 更新: [[maintenance-status-2026-12-21]]、[[idobata]]

## [2026-12-22 01:01] analysis | 最初の管理者の Advisory の重大度を Medium に直した

- nishio「攻撃機会が狭いからHighではないのでは？」。影響を C:H/I:H/A:H にしていたのを、管理者にできることに合わせて C:L/I:H/A:L に直すと CVSS の基本値は 7.0（High の下限）。機会の狭さ（管理者を作るまでの間だけ）と、乗っ取りに気づけることは基本値に入らないので、ベクトルは削らず、重大度だけを Medium と明示し、理由を本文に書いた（GitHub では重大度を付けると CVSS のベクトルは外れる）
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 00:59] analysis | PR 529〜532 が merge され、Advisory を 4 件公表した

- nishio「mergeした」「Advosoryつくって」。4 件を作って公表した（GHSA-xgf9-96px-v96p・GHSA-m9mj-r35h-64cm・GHSA-p8gm-fmm7-r62w が High、GHSA-vpr4-pg8r-h2gw が Medium）。影響する範囲は各 PR の merge commit より前の main
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 00:59] analysis | いどばたの概要と入口に、2026-12-21〜22 の保守の結果を反映した

- nishio「file back」
- [[idobata]] の「本家の状態」に、Issue のラベル、AGENTS.md・SECURITY.md、repo のセキュリティの設定、本番で動かす手順と設定、node 24 を足した。「機能の変更は 2026-07-03 が最後」を「2026-12-19 まで止まっていた」に直した
- index.md の「目的から選ぶ」に「自分の組織でホスティングする」を足し、「開発に参加する」に AGENTS.md を添えた

## [2026-12-22 00:57] analysis | fork の監査で見つかった穴を本家に当てはめ、PR 529〜532 を出した

- nishio「file backしてから続きの脆弱性も修正して」。samboofficeota-hue の fork の監査の 9 件と kasseika の Issue 135 を手がかりに本家を確かめ、当てはまった 4 件を公開の PR で直した（既知の問題なので、memory の「既知の脆弱性は公開 PR で早く直す」に従った）
- 一番重いのは、参加者のチャットを誰でも読めたこと（課題の一覧のスレッド ID → スレッドのメッセージ）。これは自分で直し（[PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529)）、管理者の初期化（[PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530)）、プロフィール画像（[PR 531](https://github.com/digitaldemocracy2030/idobata/pull/531)）、python-service（[PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532)）は 3 つのサブエージェントに別々の clone で用意させ、差分を読んでから出した。どれも docker compose で攻撃の手順を再現して止まることを確かめ、4 本を合わせた `npm run check` と CI も通った
- 更新: [[maintenance-status-2026-12-21]]（穴ごとの表）

## [2026-12-22 00:53] analysis | PR 528（web.Dockerfile の node 24 化）が merge された

- nishio が merge した。これで本家の Dockerfile と CI はすべて node 24 になった。作業ブランチは消した
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 00:43] fix | Node の版の記述を最新の情報に直した

- nishio「Node は 20 ではないよね、最新の情報を見て」。Node の公式のリリーススケジュール（nodejs/Release の schedule.json）を確かめた。20 は 2026-04-30 に EOL、24 は 2026-10-20 から Maintenance LTS、26 が 2026-10-28 から Active LTS。本家は別のエージェントの [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) で Node 24 に揃っていた。[[test-ci-plan-2026-12-22]] の「Node を 20 に固定する」と [[fork-backport-options-2026-12-21]] の Node の版を直した

## [2026-12-22 00:42] analysis | 管理用の書き込み API に認証を付ける PR 527 を merge し、Advisory を公表した

- 前の turn で、いどばたビジョンの管理用の書き込み API に認証が無いことを手元で見つけた（公表前なので wiki には書かず、会話の中でだけ報告した）。nishio「Security Advisory」で非公開の下書きと一時的な fork を作り、そこで直した
- nishio「fork先で修正されている長期的に既知の問題と思う、正しい？ならばさっさと治した方がいい」。確かめると samboofficeota-hue（2026-09-10）と kasseika（Issue 143、2026-11-09）が公開の repo で直していた。非公開の fork をやめ、CI の走る公開の [PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) で出した。nishio が CLA にチェックして merge（`342976d`）、「Advisory go」で [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr) を公表した。公表には非公開の fork の PR を閉じる必要があった
- 更新: [[maintenance-status-2026-12-21]]（経緯と残り 2 件）、[[idobata-vision-code-2026-12-21]]、[[fork-backport-options-2026-12-21]]、[[gotchas]]

## [2026-12-22 00:39] analysis | 本番の形（deploy/vision）で、本物の OpenRouter のキーを使って最後まで通した

- nishio「merged. OpenRouterのkeyを使って最後までテストしていいよ、費用が高くなりすぎないように気をつけてね。Nodeは24になりました。」
- PR 526 が merge され Issue 83 が close。PR 525（node 24）と行き違い `deploy/vision/web.Dockerfile` だけ node 20 だったので、24 にして [PR 528](https://github.com/digitaldemocracy2030/idobata/pull/528) を出した
- その版をまっさらな clone で起動し、`.env` のモデル（flash・3.1 pro・sonnet 5.5）で通した: 3 人がブラウザから 2 回ずつ発言 → AI の応答と課題 3・解決策 3 の抽出 → 管理画面の「重要論点生成」で 40 秒後に 6 件 → 1 件について市民意見レポート例・論点まとめ・イラストまとめが 40 秒以内にでき、利用者画面に表示。ブラウザの JS エラーは無し
- 費用: 先にキーの使用額と上限、モデルの単価を確かめ、+1 ドルで止める目安にした。実際は約 0.25 ドル
- 気づいたこと: 生成された重要論点の文に「〜状態になるの望ましいだろうか」のような崩れがある（プロンプトかモデルの問題。配信の形とは無関係）
- 試したコンテナ・イメージと、キーの入った `.env` を置いた clone は消した
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-22 00:35] analysis | テストと CI の計画を、etude-verification の枠組みで直した

- nishio「まともなテストがない状況と言えるな」と etude-verification の「自分のプロジェクトで何から始めるか」を勧められ、リンク先 4 ページと合わせて読んだ。いどばたのビジョンは「テストが核に届いていない」状況。[[test-ci-plan-2026-12-22]] に、今の CI が「通った」が空になっていること、壊れたら困るものの一覧、過去の不具合の形（ほとんど値の扱いと 1 回の操作の検査漏れ）を書き、順番の案を「通った」が空の解消 → 拒否の側を含む核に届く土台 → 変異を当てる、に直した

## [2026-12-22 00:17] analysis | いどばたビジョンを本番の形で動かして確かめ、Issue 83 に PR 526 を出した

- nishio「go」（静的ビルドが nginx の後ろで動くかを確かめてから docs を書く）
- まっさらな clone で、利用者画面と管理画面を静的にビルドして nginx で配信し、`/api`・`/uploads`・`/socket.io` を backend の `production` ステージに渡す形を試した。Playwright の Chromium で、管理画面のログイン、利用者画面の表示、socket.io の WebSocket 接続、チャットの送信が OpenRouter に届くところまで確かめた（キーはダミー）。python-service も起動を確かめた
- PR 526: `docs/production-setup.md`（.env の変数、起動、公開前の最初の管理者、2 人目の管理者は API で、更新、バックアップ、トラブル時）と `deploy/vision/`（compose・web.Dockerfile・nginx.conf）。手順どおりに一から動かし直して確かめた。CI 通過、未 merge
- 分かったこと: 2 人目の管理者を作る画面は無い。`API_BASE_URL` は `.env.template` に無いが、プロフィール画像の URL に要る。root の `nginx.conf` は開発サーバ前提で `/api/idea/` の書き換えが backend と合っていない
- `web.Dockerfile` は今の main に合わせて node 20。node 24 にする PR 525 と、後から merge する方で揃える必要がある
- 更新: [[maintenance-status-2026-12-21]]、[[gotchas]]

## [2026-12-22 00:16] analysis | 本家の今のテストを読んで走らせた

- nishio「現状のテストの状態を解説して」。本家 0a2758f のテストのファイルを読み、node 20 のコンテナで走らせた（47 件すべて通る）。ビジョンの本体（controllers・workers・画面）には 1 件も無く、backend の型検査は JavaScript を見ていない、使われていないテストの部品が 3 つある、と分かった。[[test-ci-plan-2026-12-22]] に「テストの中身」の節として書いた

## [2026-12-22 00:14] analysis | node 20 が EOL なので、本家を node 24 に上げる PR 525 を出した

- nishio「両方」（node 24 の PR と、管理用 API の認可の確認）。認可の確認の結果は公開境界により wiki に書かない
- [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525): Dockerfile 3 本・compose・CI（`node-version: 24`）・root の lockfile（npm 11 の形式）・本家の AGENTS.md。まっさらな clone と node 24 のコンテナで、`npm ci`・`npm run check`、`npm install` の 2 回目で差分なし、ビジョンの 4 サービスの起動と保存・取得、2 つの backend の production の build と起動を確かめた。CI も通った
- 途中でディスクが一杯（空き 505M）で node のイメージを展開できず、nishio に空けてもらった
- 更新: [[gotchas]]（lockfile と最終確認の node の版）、[[maintenance-status-2026-12-21]]、[[idobata-repo-docs-2026-12-21]]、AGENTS.md の作業の注意

## [2026-12-22 00:12] analysis | 大きな変更の前にテストと CI を固める計画を書いた

- nishio「大幅な変更をする前にテストや CI をしっかりさせたいね」。本家（0a2758f）の CI とテストを確かめ、[[test-ci-plan-2026-12-22]] に今の状態と順番の案を書いた。kasseika を入れても TypeScript に移しても捨てずに済むよう、API と画面を外から叩くテストを先に書く。[[maintenance-status-2026-12-21]] の「次にやること」からリンクした

## [2026-12-22 00:07] decision | 本家の backend を将来は TypeScript にしたい

- nishio「将来的には TypeScript にしたいな。idobata-bot も kasseika も TypeScript だし」。[[fork-backport-options-2026-12-21]] の「見立て」と [[maintenance-status-2026-12-21]] に書いた。kasseika のビジョンを本家に入れる案（B）が通れば一度で TypeScript になる。本家で独自に移すと別の TypeScript のコードができて B が難しくなるので、独自の TypeScript 化は B の行方が見えてからにする

## [2026-12-21 18:28] analysis | PR 522（`.clinerules` の削除）と PR 523（Issue 515 の修正）が merge された

- nishio が merge した（どちらも 18:27）。Issue 515 は自動で close した。作業ブランチは消した
- これで Issue 83（本番で動かす手順を docs に書く）の前提が整った
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-21 18:27] analysis | Issue 431 をいどばたビジョンの Issue 524 として立て直した

- nishio「431建て直し」。いどばたビジョンの入力欄 2 か所（`ChatInput.tsx`・`ChatSheet.tsx`）が政策と同じく `isComposing` だけで判定しているので、[Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524)（bug・vision）を立て、431 にリンクをコメントした。431 は政策の Issue として残した（close は急がない方針のまま）
- nishio「node 20, EOLは？」。node 20 は 2026-04-30 に EOL。CI は版の指定が無く node 24 で動き、Dockerfile と compose は node 20。[[idobata-repo-docs-2026-12-21]] の Open Questions に書いた
- 更新: [[policy-editor-issues-lessons]]、[[maintenance-status-2026-12-21]]、[[idobata-repo-docs-2026-12-21]]

## [2026-12-21 18:16] analysis | コード構造・concepts・entities を書き、Open Questions を 5 つ確かめた

- nishio「情報のたりてないところはある？」への答え（コード構造が無い、concepts/ が無い、よく出る人・組織のページが無い、一人で確かめられる Open Questions）を受けて、「コード構造調べて書いて」「concepts作るべき」「entity作るべき」「2:確かめて」「dynamic workflow でやって」。9 エージェントのワークフローで並行して書き、最後に 1 エージェントが主な主張約 110 件をコードと突き合わせて 13 件を直した
- 作成（source）: [[idobata-vision-code-2026-12-21]]、[[idobata-policy-code-2026-12-21]]、[[idobata-repo-docs-2026-12-21]]。分かったこと: ビジョンの結び付けは埋め込みを使わず論点×意見の組ごとに LLM が判定する、抽出・まとめは setTimeout でジョブキューが無い、テストは mock の 2 ファイルだけ。政策はモデルを直書きしていて LLM_MODEL が効かない、DB は interaction_logs だけを書く。CI は node を指定しておらず実際は node 24
- 作成（concept、`concepts/` を新設）: [[idobata-architecture]]、[[important-points]]、[[prevent-duplicates-before-posting]]、[[deepening-dialogue]]、[[early-design-decisions]]
- 作成（entity）: [[blu3mo]]、[[jujunjun110]]、[[devin]]、[[team-mirai]]、[[kouchou-ai]]、[[kasseika-idobata]]、[[samboofficeota-hue-idobata]]、[[wakayama-talk]]。fork の作者を Slack の人と名前の対応で結び付けた推測は、本人に確かめていないので消した
- Open Questions: [[policy-editor-issues-lessons]]（Issue 374・301・431 は main で直っていない。431 と同じ判定がビジョンの入力欄 2 か所にもある。Issue 350 のチームみらい側の PR を読んだ）、[[idobata-dev-meeting-minutes]]（バックエンドを統合しなかったのは 2 つの運用を並行するため。「関心がある」ボタンは「気になる」とは別の案で、コードには入っていない）、[[local-trial-2026-12-21]]（Workers AI は手元でも remote で動きアカウントが要る。OpenAI 互換の API を呼ぶ AiBinding に差し替えれば手元で対話できることを確かめた）
- 更新: [[idobata]]、[[idobata-bot]] からリンク。[[idobata-forks-observation-2026-12-20]] の実在しない「PR 500」を PR 504 に直した。index

## [2026-12-21 18:12] source | Cartographer と倍速会議のコードの記録に改名の時期を足した

- nishio「file back」。別のセッションが Slack から見つけた改名の時期（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）を、[[cartographer-baisoku-kaigi-code-2026-12-21]] の Open Questions にも反映した

## [2026-12-21 17:56] analysis | `.clinerules` を消す PR 522 と、Issue 515 を直す PR 523 を出した

- nishio「go」（`.clinerules` を消すことと、Issue 83 の前提の Issue 515 を直すこと）
- PR 522: 2025-06 の Cline 向けの 6 行の指示を消した。AI 向けの指示は AGENTS.md に移っている
- PR 523: backend の `start` を `node server.js` にし、`NODE_ENV=production` のときだけ通る静的配信の分岐（Express 5 で起動時に落ちる `app.get("*")`、実在しない `../frontend/dist`）を消した。まっさらな clone で `--target production` のイメージを作り、MongoDB 7 につないで、起動・管理者の作成とログイン・テーマの作成と一覧を確かめた
- どちらも CI は通過、未 merge。PR テンプレートの CLA のチェックは nishio が付ける
- 更新: [[maintenance-status-2026-12-21]]、[[gotchas]]

## [2026-12-21 17:49] source | Slack を「多元現実」「倍速」で検索し、Cartographer のその後を書いた

- nishio「"多元現実" で検索してみて」「"たか"=tkgshn」「まとめてpush」
- 多元現実はぶるーもが共同創業した会社で、たか（tkgshn）もその一員。Cartographer は 2025-12 には「倍速会議」の名前で、構想日本の自分ごと化会議（太田市）と dd2030 のコアループの市民熟議（2026-01-10）で使われていた。たかは「いどばたどうする？」の会議の後、多元現実はすでに現場に入っていた、と書いている
- 2026-02 の OSS にするか・AGPL にするかの相談、yes / no の問いで熟議ができるかの議論、派生の倍速アンケート（鈴木健の「意見を持った人には向かないのでは」という指摘と作り直し）と Flux
- 動いている URL、個人の連絡先、「非公開情報から抜いた」とされた個人の経歴は書かなかった
- 作成: [[slack-plural-reality-baisoku-2025-12-to-2026-03]]。更新: [[cartographer]]、[[baisoku-kaigi]]（改名の時期の Open Question に答えた）、[[idobata-lineage-2026-12-20]]、[[slack-cartographer-2025-10-to-11]]、index

## [2026-12-21 17:47] source | Cartographer と倍速会議 OSS の repo を clone して読み、製品のページを作った

- nishio「clone して、baisoku-kaigi-oss もね」「概念ページとして Cartographer と倍速会議をページにすべきだね」。製品は AGENTS.md で entities/ に置く決まりなので entities にした
- `work/cartographer`（af41c10。コードは 2025-10-24 まで）と `work/baisoku-kaigi-oss`（8673299）に clone した。cartographer は自分で読み、baisoku-kaigi-oss はエージェントに読ませて要の主張を手で確かめた
- 分かったこと: cartographer の repo は 2025-10-24 のスナップショットで、その後の開発は非公開の repo で続き、2026-11-06 に倍速会議 OSS として切り出された。Slack の「3 段階」はコードに段階の上限があるのではなく、管理者が問いを 10 個ずつ足す繰り返し。倍速会議は、Yes でも No でもないときの候補と自由記述、回答 8 割で進むエージェント（既定は off）、じぶんレポートの埋め込みで作る地図、Decidim からの取り込みを持つ。README は Haskell backend を任意と書くが、セッション作成には必須
- 作成: [[cartographer-baisoku-kaigi-code-2026-12-21]]、[[cartographer]]、[[baisoku-kaigi]]。更新: [[slack-cartographer-2025-10-to-11]]（Open Questions の 1 つに答えた）、[[idobata]]、[[idobata-lineage-2026-12-20]]、index

## [2026-12-21 17:45] source | いどばた戦略会議（2026-10-28）の議事メモを読んだ

- nishio「議事メモは読むべきだ」。Slack に貼られた 2 本（大木の議事録 PDF、Gemini のメモの Google Doc）は認証が要って取れなかったので、nishio が落として `raw/gdocs/` に置いた。以前 `raw/gdocs/` にあった同じ Doc の書き出しは、中身ではなくログイン画面だった
- 貼られていたのは #2_開発_いどばた ではなく #2_いどばたボット の告知スレッド
- 分かったこと: 「コアループ」は Coreloop というプロジェクト。その要望を PRD にする作業をいどばたで行い、次に Coreloop の提言書で意見を募る 2 段。新しいものは kuboon がスクラッチで作り、既存のいどばたも当面 kuboon が保守する、という暫定の方針だった
- 作成: [[idobata-strategy-meeting-2026-10-28]]。更新: [[slack-idobata-2026-10-to-12]]（Open Questions の 1 つを消した）、[[dd2030]]、[[kuboon]]、index

## [2026-12-21 17:23] source | Slack の Cartographer とパブコメミラーのチャンネルを読んだ

- nishio「SlackっていどばたボットとかCartographerのものも読んでる？」「go」
- slack-logs のいどばた関連 6 チャンネルのうち、#2_開発_cartographer と #2_いどばたp1_opt2_パブコメミラー を読んでいなかった。Cartographer は発言 30 件（2025-10-23〜11-24）、パブコメミラーは参加の通知だけ。#8_開発_いどばた_github は GitHub の通知なので読まなかった
- Cartographer を定例で 3 回試したこと（10-16 いどばた、10-22 広聴AI、11-15）、深掘り質問を足したことが参加者に伝わらない問題、生成のタイムアウト、yes / no で答えられないときの選択肢と自由記述（11-24）を書いた。nishio の公開 Scrapbox の初見の感想も出典にした
- 作成: [[slack-cartographer-2025-10-to-11]]。更新: [[idobata]]、[[idobata-lineage-2026-12-20]]、[[slack-idobata-2025-03-to-2026-10]]、index

## [2026-12-21 17:11] analysis | PR 520（AGENTS.md）と PR 521（SECURITY.md）が merge された

- nishio が CLA のチェックを付けて merge した（PR 521 は 17:05、PR 520 は 17:06）。Issue 399・507 は自動で close し、開いている repo-wide は Issue 83 だけになった
- 本家に `AGENTS.md`・`CLAUDE.md`・`SECURITY.md` が入った。作業ブランチは消した
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-21 17:10] analysis | idobata-bot の開発サーバーが止まりきっていなかったので止め、止め方を書いた

- nishio「何が走ってる？」「file back」
- 16:55 の entry で「止めた」と書いた idobata-bot の開発サーバーは、ポート 8000 は閉じていたが、`deno serve --watch` と親の `deno task dev` が残っていた。起動したタスクごと止め、`deno` のプロセスが無いことを確かめた
- 更新: [[local-trial-2026-12-21]] の「再開するとき」に止め方

## [2026-12-21 17:09] analysis | 本家の repo のセキュリティの設定を有効にした

- nishio「有効にしよう」「push protectionもOK」
- 本家の repo で Dependabot の security updates、secret scanning、secret scanning の push protection を有効にした（非公開の脆弱性報告は 16:55 の entry で有効にした）。secret scanning の初回の alert は nishio の判断で処理した（中身は公開境界により書かない）
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-21 16:55] analysis | repo-wide の Issue 9 件を見直し、Issue 399・507 に PR を出した

- nishio「9件を詳細にみよう」「go」「file backと399, 507をやって」
- repo-wide の 9 件を、本文・コメント・関連 PR と今の main のコードで確かめた。16・313・356 を close、20 を「参加者を識別し、意見や貢献を本人に紐づけられるようにする（ログインの方式を決める）」に書き直して 19・339 と一緒に vision へ、83 を「本番で動かす手順を docs に書く」に改題。DB に触れるテストを Issue 519 に立てた
- 本家の repo で GitHub の非公開の脆弱性報告を有効にした。Issue 399 に PR 520（`AGENTS.md` と `CLAUDE.md`）、Issue 507 に PR 521（`SECURITY.md`）を出した。どちらも未 merge で、PR テンプレートの CLA のチェックは nishio が付ける
- 件数は policy-editor 58・vision 70・repo-wide 3
- 更新: [[maintenance-status-2026-12-21]]

## [2026-12-21 16:55] analysis | 手元で試した環境を止めて残し、再開のしかたを書いた

- nishio「止めて」「file back」
- いどばたビジョンの 4 コンテナは `docker compose stop` で止め、データは残した。idobata-bot の開発サーバーも止めた
- ポートを 3100 に逃がす上書き用の compose ファイルを `work/idobata-compose.port.yml` に置いた
- 更新: [[local-trial-2026-12-21]] に「再開するとき」の節

## [2026-12-21 16:54] fix | 「急がない」の意味を直した

- nishio「『急がない』の意味は『他人のアクションが必要なものより一人で完結することを優先して片付ける』ということ」。直前の entry では「後でよい」として書いていた。[[maintenance-status-2026-12-21]] の fork の取り込みの行を、「作者に意向を聞くのは後ろに回し、本家の中だけで完結することを先に片付ける」に直した

## [2026-12-21 16:52] decision | fork の取り込みは急がない

- nishio「いそがない、wiki に file back しといて」。fork の作者（kasseika、samboofficeota-hue）に意向を聞くのが次の一手だが、急がないと決めた。[[maintenance-status-2026-12-21]] の「次にやること」に書いた。Issue 517 の修正も保留のまま

## [2026-12-21 16:47] analysis | kasseika 以外の fork の改良も、本家に戻す候補として調べた

- nishio「kasseika 以外の fork は検討した？」。前回は kasseika しか詳しく見ていなかった
- 本家より先に進んだブランチを持つ 8 つの fork を GitHub の compare で調べ、[[fork-backport-options-2026-12-21]] に「kasseika 以外の fork」の節を足した。2026-07-03 の後に分かれた fork（KKA-KBS、tahashika0712、MORI-cloud-ux）は本家と同じ構成で JavaScript のまま。samboofficeota-hue の監査対応は JavaScript なので、認可の修正の元として kasseika より向いている。トップをテーマ単位で出す変更は 3 つの fork が別々に実装している

## [2026-12-21 16:35] analysis | fork の改良を本家に戻す方法を検討した。MCP の廃止を反映した

- nishio「file back、1（Issue 517）は一旦保留。3（fork の改良を本家に戻す）を検討」
- 新しく書いたページ: [[fork-backport-options-2026-12-21]]。kasseika と本家を work/ に clone して比べた。kasseika は backend を TypeScript に移していて cherry-pick できない。分かれた後に本家のビジョンに入った変更は実質 5 件だけで、kasseika は本家の Issue 515・517・518・511・275 にあたるものをすでに解いている。見立ては「作者の同意を得て、kasseika のビジョンを本家に PR で入れてもらう」。認可の修正だけは先に入れる価値がある（中身は書かない）
- 更新: [[maintenance-status-2026-12-21]] に検討へのリンクと Issue 517 の保留。[[slack-idobata-2025-03-to-2026-10]]・[[idobata-dev-meeting-minutes]]・[[kuboon]] に、いどばた政策の MCP が 2026-06-30 の PR 502 で廃止済みだったことを書いた

## [2026-12-21 16:33] analysis | 古い PR が今の main に当たるかの確かめ方を gotchas に足した

- nishio「file back」。PR の棚卸しで分かったことのうち、まだ wiki に無かったものを [[gotchas]] に足した
- 2026-06-30 の PR 501 より前の PR は、パスが今の main と違う（`frontend/`・`idea-discussion/`・`policy-edit/` が `vision/`・`policy/` の下へ移った。`policy-edit/mcp/` は PR 502 で無くなった）
- 古い PR が当たるかは、GitHub の mergeable ではなく `git merge-tree --write-tree` で確かめる。GitHub は PR 465 を CONFLICTING と出したが、手元ではリネームを追って当たった

## [2026-12-21 16:32] analysis | いどばた政策の Issue の close は急がないことにし、後からラベルが付いた 2 件も読んだ

- nishio「close はいそがない」。[[policy-editor-issues-lessons]] と [[maintenance-status-2026-12-21]] に書いた
- 開いている Issue をプロダクトごとに仕分けた際に [Issue 300](https://github.com/digitaldemocracy2030/idobata/issues/300)（スマホのチャット欄の高さ）と [Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)（Mac Safari で日本語の確定の Enter で送信される）に policy-editor ラベルが付き、57 件になった。2 件を読んでページの要点・7 節・一覧に足した
- Issue 431 は PR を作る形に依らない。今の main のいどばたビジョンのチャット入力も `isComposing` だけで判定しているので、ビジョンでも起きる可能性がある（未確認）。Open Questions に入れた

## [2026-12-21 16:31] analysis | いどばたビジョンと idobata-bot を手元で起動して試し、見つけた不具合を Issue 517・518 にした

- nishio「work/ の中に idobata を clone して起動し、vision 部分が使えるか試してみて」「idobata-bot も同様に clone して起動してみて」「go」
- いどばたビジョン（f6713e9）を docker compose で起動し、チャット → 抽出 → 重要論点生成 → 論点まとめ・市民意見レポート・イラストまとめまで通した。既定の LLM モデルが 3 つとも OpenRouter で提供終了していて、`.env` で差し替えた
- 管理画面のイラストまとめのボタンが、前に選んだ重要論点に対して動く不具合を Playwright で確かめた
- 本家に [Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)（既定のモデルの提供終了）と [Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)（イラストまとめのボタン）を立てた
- idobata-bot（82a2dc2）は `deno task dev` で起動し、テスト 95 件が通った。文書の表示と段落の選択までは動くが、AI との対話は Workers AI が要るので手元では 503
- 新規: [[local-trial-2026-12-21]]。更新: [[gotchas]]、[[maintenance-status-2026-12-21]]、[[idobata]]、[[idobata-bot]]

## [2026-12-21 16:30] analysis | 本家の開いている Issue をプロダクトのラベルで仕分けた

- nishio「いどばた政策系にラベルをつけて分ける」「全体IssueとビジョンIssueを分けたい」「80は閉じて」
- 既存の `policy-editor` に加え、`vision` と `repo-wide` のラベルを作り、開いている Issue 全件に 1 つずつ付けた（policy-editor 57・vision 64・repo-wide 9）。タイトルの接頭辞を手がかりにし、無いものは本文・添付のスクショ・関連 PR で決めた
- Issue 300・431 は政策側と分かり policy-editor にした。[[policy-editor-issues-lessons]] で読んだ 55 件には入っていないので、そのページの Updates に書いた
- Issue 406（音声入力）は vision にし、同じ要望の Issue 222 との関係をコメントした。中身の無い Issue 80 は close した
- 更新: [[maintenance-status-2026-12-21]]、[[policy-editor-issues-lessons]]

## [2026-12-21 16:07] analysis | いどばた政策の Issue のまとめに要点を足し、出元の Issue へリンクした

- nishio「わかったことを Wiki にまとめて、それらのまとめからは出元の Issue へリンクして」
- [[policy-editor-issues-lessons]] の冒頭に「要点」10 項目を足し、各項目から出元の Issue と該当の節を示した。各節の「知見:」の行と「後継を作る人へ」の 7 項目にも出元の Issue のリンクを付けた

## [2026-12-21 16:01] analysis | いどばた政策の Issue（policy-editor ラベル 55 件）を全部読み、分かったことをまとめた

- nishio「policy-edit のタグが付いた Issue は、ベースのコードをメンテしないのでまとめて close したい。人々の貢献を無為にしないよう、まず全部読んで実験の知見としてまとめよう」。ラベルの実名は `policy-editor`
- 55 件（全件 open、2025-04-22〜06-17、Devin 21・masatosasano2 19 ほか）の本文とコメントを読み、関連 PR を cross-reference と 2025-04〜08 の policy に触れる PR から拾った。ファイル選択とファクトチェックは設計書だけが merge され、実装の PR は close されていた
- 知見は 8 つ: Git を見せない、LLM の応答が手順書になる、tool がファイル全体を書き直すので差分が揺れる、1 会話 = 1 PR の縛り、入口を広げると受け手が詰まる、意見を言いたいだけの人、文書を読む体験、MCP は不要だった。全 55 件の一覧と「後継を作る人へ」の 7 項目を付けた
- 新規: [[policy-editor-issues-lessons]]。更新: [[maintenance-status-2026-12-21]]
- まだ close していない

## [2026-12-21 15:53] analysis | close した PR 465 の目的を Issue 516 に戻した

- nishio「戻して」「427 はなくていいかも」。PR 465（アバターを選ぶ）の目的を [Issue 516](https://github.com/digitaldemocracy2030/idobata/issues/516) に立て、PR 465 にリンクのコメントを書いた。PR 427 は戻さない。PR 407 は元の Issue 203 が開いたまま
- Issue には、今の main のマイページがアップロードの形のままであること、PR 465 の実装の要点、選んだアバターは localStorage ではなくサーバー側に保存するのがよさそうなことを書いた
- 更新: [[maintenance-status-2026-12-21]]、[[slack-idobata-2025-03-to-2026-10]]

## [2026-12-21 15:46] analysis | 本家の PR を棚卸しした（open 4 → 0）

- nishio「PR 506 は merge。残りの 3 本と Draft は、作ってから merge するまでに policy と vision の分割が入ってコードベースが大きく変わったので close。何を解決したかったかは Issue に戻すかも」
- PR 506（CI で `npm ci` を使う）は nishio が merge 済みだった。PR 465・427・407 は、PR 501・502 で変わったことを書いたコメントを付けて close した
- 閉じる前に、各 PR を今の main に `git merge-tree` で当てた。PR 427 と PR 407 は衝突し、PR 465 はリネーム検出で当たった
- 更新: [[maintenance-status-2026-12-21]] に「本家の PR の棚卸し」の節、[[slack-idobata-2025-03-to-2026-10]] の PR 465 の記述

## [2026-12-21 15:43] ingest | Slack から辿れる Google Docs（定例の議事録など）を読んだ

- nishio「Slack は公開なので、そこから辿れる Google Docs も公開である」。AGENTS.md の公開境界の節にこの扱いを書き足し、raw/init.txt に Docs の取り方を書いた
- Slack に貼られた Docs 14 件のうち 13 件を txt で取り（1 件は共有が無く 401）、議事録は 3 つに分けて、その他は 1 つにまとめてエージェントに読ませ、[[slack-idobata-2025-03-to-2026-10]] と突き合わせた
- 新しく書いたページ: [[idobata-dev-meeting-minutes]]（2025-04 の設計メモ、チームみらいでの運用の振り返り、いどばたビジョンの範囲と出口）、[[idobata-related-gdocs-2025-2026]]（ツール整理、パブコメ・ミラーの提案、合同ミーティングの事前まとめ、コミュニティ運営定例、広聴AI の議事メモの中のいどばた）
- 訂正: [[slack-idobata-2025-03-to-2026-10]] で、PR 465 は未 merge（gh で確認）、PR 428 の merge は 2025-10-02、PR 429 は開き直されて 2026-06-30 に閉じた、種延の発言は 3-20 の定例
- 更新: [[gotchas]]（vite の開発サーバでの運用、いどばた政策の GitHub 待ち、minify、非アクティブなテーマ）、[[idobata]]（約 9,000 件のうち 254 件が採用）
- 読んでいないもの: Deep Research の結果の文書 4 本、各回の「今週の進捗」の外部リンク

## [2026-12-21 15:31] ingest | Slack のいどばたのチャンネルを 2025-03〜2026-10 まで読んだ

- nishio「idobata の slack log を読んで把握して」。slack-logs の raw 層から #2_開発_いどばた（約 2,900 件）、#2_いどばたボット、小布施のコラボのチャンネルを書き出し、2025-03〜09 は 6 つに分けてエージェントに全行を読ませ、2025-10 以降は直接読んだ
- 新しく書いたページ: [[slack-idobata-2025-03-to-2026-10]]（時期ごとの経緯と、時期をまたぐ設計判断の理由）
- 更新: [[idobata]] に「経緯」の節、[[kuboon]] に 2025-07〜11 の参加と PM の引き継ぎ、[[gotchas]] に Slack で報告されてきた落とし穴（今の main にコードの形が残っていることを work/idobata の clone で確かめた）、[[slack-idobata-2026-10-to-12]] から前の期間へのリンク
- 書かなかったもの: 会議と議事録の URL、動いているインスタンスの URL、secret まわりの出来事、私的な事情。#8_devinと人間たちの部屋 の Devin の出力は読んでいない

## [2026-12-21 15:30] setup | Wiki を作り、広聴AI 開発者Wiki からいどばたの記述を移した

- nishio「今後ガンガン開発していくなら、広聴AI 開発者Wiki に間借りするより idobata-developer-wiki を作るべき」。Quartz と GitHub Pages の仕組み、lint・index・log・公開境界の検査のスクリプトを広聴AI 開発者Wiki から写した
- 移したページ: [[idobata-and-idobata-bot-repos-2026-12-11]]、[[idobata-forks-observation-2026-12-20]]、[[idobata-lineage-2026-12-20]]、[[idobata-dependabot-fix-2026-12-20]]。[[idobata]]・[[idobata-bot]]・[[kuboon]] は、いどばたの側から書き直した
- 新しく書いたページ: [[slack-idobata-2026-10-to-12]]（Slack の公開ログ）、[[maintenance-status-2026-12-21]]、[[gotchas]]、[[dd2030]]、[[idobata-public-practices-2026-06-30]]
- 広聴AI 開発者Wiki 側には、移したページに行き先のリンクを残し、広聴AIに関わる考察はそちらに残した
