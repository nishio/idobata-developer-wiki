---
title: "kasseika 版の取り込みから 2026-12-25 までの作業のまとめ"
type: analysis
summary: "いどばたビジョンを kasseika の TypeScript 版に置き換えた PR 549（2026-12-23）から、2026-12-25 0:51 までに main に入った 36 本の PR のまとめ。何を直し、何を決めたか。v1.0 との差で先に直すとした 3 つも、本物の LLM での通しの確認も済み、2026-12-25 に v2.0.0 を出した"
sources:
  - idobata-main-changes-2026-12-23.md
  - idobata-merge-report-2026-12-24.md
  - idobata-review-candidates-2026-12-24.md
  - v1-main-screen-parity-2026-12-24.md
  - https://github.com/digitaldemocracy2030/idobata
---

# kasseika 版の取り込みから 2026-12-25 までの作業のまとめ

想定読者: 取り込みの後に何が起きたかを 1 ページで知りたい開発者。細かい経緯は、各節からリンクしたページにある。時刻は日本時間で、対象は [PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)（2026-12-23 12:01 merge）から [PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597)（2026-12-25 0:51 merge）まで。

## 要点

- 本家の `main` のいどばたビジョンは、[[kasseika-idobata]] の TypeScript 版になった。取り込みは種延（mtane0412）、その後の修正は主に nishio の側で進めた
- この間に `main` に入った PR は 36 本。取り込みとその手直しが 17 本、取り込み後の修正・改善・文書が 16 本、Dependabot の更新が 3 本
- v1.0.0 と画面を突き合わせ、v2.0 の前に直すとした 3 つは直した
- その後、本物の LLM で通しの確認をし、2026-12-25 に [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を出した（[[v2-release-2026-12-25]]）

## 流れ

| 時期 | したこと | 詳しいページ |
|---|---|---|
| 12-23 | `vision/` を置き換え、消えた v1.0 の修正を積み直した。LLM の接続先を管理画面で選べるようにし、v1.0 から移す手順を書いた | [[idobata-main-changes-2026-12-23]] |
| 12-24 の昼まで | プロフィール画像の 404、API キーがログに出る問題、モデル設定の分かりにくさを直した。種延が移行の区切りを知らせ、報告書を共有した | [[idobata-merge-report-2026-12-24]] |
| 12-24 の夕方 | 会を開く人向けの手引きを足した。v1.0.0 と `main` の画面を 148 項目で比べた | [[v1-main-screen-parity-2026-12-24]] |
| 12-24 の夜〜12-25 | 突き合わせと報告書で見つかったものを直し、残すか落とすかを決めた | このページの下 |

## 12-24 の夕方から後に入ったもの

### v1.0 から移る人が困ること

| PR | 直したこと |
|---|---|
| [PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581) | 公開中の古いテーマが「下書き」になり、参加者に見えなくなる（[Issue 576](https://github.com/digitaldemocracy2030/idobata/issues/576)） |
| [PR 587](https://github.com/digitaldemocracy2030/idobata/pull/587) | 終了したテーマを、公開中に戻せない |
| [PR 588](https://github.com/digitaldemocracy2030/idobata/pull/588) | v1.0 で書いた AI プロンプトが管理画面に出ず、既定にも戻せない |
| [PR 590](https://github.com/digitaldemocracy2030/idobata/pull/590) | `.env` の回数制限の値が空だと起動しない |
| [PR 594](https://github.com/digitaldemocracy2030/idobata/pull/594) | `TRUST_PROXY=true` では起動しないので、段数に変えることを移行の手順に足した（文書） |

### 安全

- [PR 586](https://github.com/digitaldemocracy2030/idobata/pull/586): 本文に MongoDB の演算子を含むリクエストを断る。v1.0 にあった対策が、置き換えで落ちていた。`main` だけの問題で、v1.0.0 には影響しない
- [PR 585](https://github.com/digitaldemocracy2030/idobata/pull/585): 置き換えで前の版に戻っていた依存を上げ直した。Dependabot の [PR 550](https://github.com/digitaldemocracy2030/idobata/pull/550)・[PR 551](https://github.com/digitaldemocracy2030/idobata/pull/551)・[PR 580](https://github.com/digitaldemocracy2030/idobata/pull/580) も入れ、開いている alert は 0 件になった（2026-12-24 21:09 の時点）

### 会を開く人・管理者の使い勝手

| PR | 内容 |
|---|---|
| [PR 575](https://github.com/digitaldemocracy2030/idobata/pull/575) | 会を開く人向けの手引き（[Issue 566](https://github.com/digitaldemocracy2030/idobata/issues/566)） |
| [PR 595](https://github.com/digitaldemocracy2030/idobata/pull/595) | 重要論点を 1 件ずつ公開・追加・取り下げできる。取り下げた論点と理由は、必ず参加者に見える（[Issue 593](https://github.com/digitaldemocracy2030/idobata/issues/593)） |
| [PR 582](https://github.com/digitaldemocracy2030/idobata/pull/582) | OpenRouter 以外の接続先でも、LLM の設定が足りないことを知らせる（[Issue 578](https://github.com/digitaldemocracy2030/idobata/issues/578)） |
| [PR 583](https://github.com/digitaldemocracy2030/idobata/pull/583) | 類似度など、管理画面の表示の誤り 3 点（[Issue 579](https://github.com/digitaldemocracy2030/idobata/issues/579)） |
| [PR 589](https://github.com/digitaldemocracy2030/idobata/pull/589) | 管理画面で会話を読めない、テーマを書き出せない、「気になる」が断られたことが分からない |
| [PR 591](https://github.com/digitaldemocracy2030/idobata/pull/591)・[PR 597](https://github.com/digitaldemocracy2030/idobata/pull/597) | システム設定でモデルが変わったことも、テーマの変更履歴に残し、見やすくまとめる |
| [PR 592](https://github.com/digitaldemocracy2030/idobata/pull/592) | LLM の呼び出しごとに、処理名とトークン数をログに出す |
| [PR 584](https://github.com/digitaldemocracy2030/idobata/pull/584) | 画面の無い政策ドラフトとダイジェストの API を外した。保存済みのドラフトは残る（[Issue 577](https://github.com/digitaldemocracy2030/idobata/issues/577)） |

## 決めたこと

| こと | 決定（nishio） |
|---|---|
| 重要論点を選べるか | 1 件ずつ選べるようにする。恣意的に選ばれる心配には、禁止ではなく、取り下げを見せることで応える（[[important-points]]） |
| 論点に結び付ける意見の基準 | 関連度 0.8 のまま。ただし、LLM が適切に採点できるかには疑いがある |
| 政策ドラフトとダイジェスト | 外す |
| v2.0 を出した後の版の扱い | v1.0 への修正は v2.0 で終える。`v2.0` ブランチを作り、次の版が出るまで重大な不具合と脆弱性だけを直す（2026-12-25） |
| 重要論点の数と形 | 必ず 6 個をやめ、話題の数に合わせて 1〜6 個にする。形は「どうすれば〜できるだろうか？」にそろえる（[PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617)、2026-12-25） |
| 公開中のプロンプトの変更に、理由の入力と公開を求め続けるか | **保留**（2026-12-25）。決めるまでは今の動き（理由は必須で、透明性の表示が ON なら参加者にも見える）のまま |

## どう確かめたか

- 突き合わせ、テーマの状態の移行、管理画面の修正、論点を 1 件ずつ選ぶ機能は、本番用の構成などで実際に起動して確かめた。スクリプトは [scripts/verify](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify) にある
- **この間（12-25 0:51 まで）の動作の確認は、すべて偽の LLM で行った。** 本物の LLM では、その後に確かめた（[[v2-release-2026-12-25]]）

置き換えで分かったこと: 本家で直したものが、fork の版に戻ると静かに消える。コードの修正（[PR 553](https://github.com/digitaldemocracy2030/idobata/pull/553) で積み直し、[PR 586](https://github.com/digitaldemocracy2030/idobata/pull/586) で漏れを補った）も、依存の版（[PR 585](https://github.com/digitaldemocracy2030/idobata/pull/585)）もそうだった。消えると落ちるテストがあれば気づける（[[gotchas]]）。

## 残っていること

**v2.0 の前** → どれも済み（[[v2-release-2026-12-25]]）。この後にかけた検査と、その修正は [[release-check-2026-12-25]]

1. 本物の LLM での通しの確認。会話からレポートまでを 1 回で通す台本（[scripts/verify/v2-llm-walkthrough](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/v2-llm-walkthrough)）で確かめた → 済み
2. 文書を v2.0 に合わせる [PR 619](https://github.com/digitaldemocracy2030/idobata/pull/619)。リリースの直前に merge した → 済み
3. `v2.0` ブランチと `v2.0.0` タグ、リリースノート → 済み。移る人に知らせる変化は [[v1-main-screen-parity-2026-12-24]] に並べてある
4. `v1.0` ブランチの文書に、修正が終わったことと v2.0 への案内を書く → [PR 622](https://github.com/digitaldemocracy2030/idobata/pull/622) → 済み

**急がないもの**

- 取り下げた論点の文だけを伏せる操作（[Issue 596](https://github.com/digitaldemocracy2030/idobata/issues/596)）→ [PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615) で済んだ
- 本番用の構成では、`ALLOW_DELETE_THEME=true` にしても、管理画面にテーマの削除ボタンが出ない。画面のビルドに設定が渡らないため（`main` の `aa5bc59` の `web.Dockerfile` で確かめた）
- 「気になる」の並べ替えと、「私もそう思う」の件数の表示（[Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275) の残り）→ [PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609) で済んだ
- 参考資料の全文を渡す上限と、抽出に渡す会話の範囲。[PR 592](https://github.com/digitaldemocracy2030/idobata/pull/592) のログで実際の量を見てから決める
- 参加者の識別（[Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20)、[[participant-identification]]）

**まだ確かめていないもの**: 本物の埋め込みと Azure OpenAI での動き、Safari と Firefox での画面。

## Updates

- 2026-12-25: 初回作成
- 2026-12-25: 過去の Issue を見直し、v2.0 の前に入れられる小さなものの PR を 3 本出した（同じ日に `main` に入った）
  - [PR 598](https://github.com/digitaldemocracy2030/idobata/pull/598): チャットで AI の Markdown を整形して表示する（[Issue 203](https://github.com/digitaldemocracy2030/idobata/issues/203)）。AI が書いた URL は、リンクにも画像にもしない
  - [PR 599](https://github.com/digitaldemocracy2030/idobata/pull/599): 利用者画面の言語、拡大の禁止、入力欄とボタンの名前（[Issue 339](https://github.com/digitaldemocracy2030/idobata/issues/339) の一部）
  - [PR 600](https://github.com/digitaldemocracy2030/idobata/pull/600): 古い計画のままの `project_status.md` を廃止する（[Issue 567](https://github.com/digitaldemocracy2030/idobata/issues/567) の一部）
  - [Issue 336](https://github.com/digitaldemocracy2030/idobata/issues/336)（論点ページのパンくず）と [Issue 477](https://github.com/digitaldemocracy2030/idobata/issues/477)（終了したテーマの「話題を変える」）は、`main` の `250a36e` で直っていることを画面で確かめて close した。[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)（書き出し）は、ブラウザの印刷画面から PDF にできる。テキストと Markdown での書き出しは無い
  - 見つけた不具合: 参考資料を引用した AI の発言で、引用のラベル（`[資料1-段落2]`）が `main` ではボタンにならない。`ChatProvider` の `addMessage` が引用のデータを受け取らず、途中で落ちている。[PR 602](https://github.com/digitaldemocracy2030/idobata/pull/602) で直した（同じ日に `main` に入った）
- 2026-12-25: v2.0 の前の検査（mutation test と脆弱性の検査）をかけ、見つかったものを直して [v1.0.1](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.1) を出した。[[release-check-2026-12-25]]
- 2026-12-25: 過去の Issue から、さらに 4 本の PR を出した（レビュー待ち）
  - [PR 606](https://github.com/digitaldemocracy2030/idobata/pull/606): 会話を始める前に、案内と 3 つのボタンを出す（[Issue 204](https://github.com/digitaldemocracy2030/idobata/issues/204)）
  - [PR 607](https://github.com/digitaldemocracy2030/idobata/pull/607): AI が参加者を知らない名前で呼ばないよう、すべてのチャットで指示する（[Issue 262](https://github.com/digitaldemocracy2030/idobata/issues/262)）
  - [PR 608](https://github.com/digitaldemocracy2030/idobata/pull/608): 論点まとめの「対立軸」と「対立点」の重複を減らす（[Issue 221](https://github.com/digitaldemocracy2030/idobata/issues/221)）
  - [PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609): 「私もそう思う」などの件数を管理画面に出し、重要論点を「気になる」の多い順に並べ替えられるようにする（[Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275)）。参加者には見せない。見せると多数派に流れやすくなると考えたため
  - 本物の LLM での確認のときに見るもの: 607 で誤った名前の呼びかけが減るか、608 で重複が減るか、606 のボタンの文から意見が誤って抽出されないか
  - 見つけた不具合: 管理画面でテーマごとに変えたプロンプトが、論点分析・意見まとめ・イラスト要約の 3 つでは生成に使われない（`debateAnalysisGenerator.ts`・`reportGenerator.ts`・`questionVisualReportGenerator.ts` は、設定からモデルだけを読む）。`main` の `97cefbb` のコードで確かめた
- 2026-12-25: [PR 606](https://github.com/digitaldemocracy2030/idobata/pull/606)・[PR 607](https://github.com/digitaldemocracy2030/idobata/pull/607)・[PR 608](https://github.com/digitaldemocracy2030/idobata/pull/608)・[PR 609](https://github.com/digitaldemocracy2030/idobata/pull/609) が `main` に入った。Issue 204 と 275 は閉じ、221 と 262 は本物の LLM で効果を確かめるまで開けておく
- 2026-12-25: 管理画面で変えたプロンプトが 3 つの処理で使われない不具合を直す [PR 610](https://github.com/digitaldemocracy2030/idobata/pull/610) を出した（レビュー待ち）。既定のプロンプトは、これまで実際に使っていたものにそろえた。すでにこの 3 つのプロンプトを変えて保存しているテーマでは、merge 後の生成からその内容が効き始める
- 2026-12-25: [PR 610](https://github.com/digitaldemocracy2030/idobata/pull/610) が `main` に入った（`95baeaa`）。本物の LLM での確認では、論点まとめ・意見まとめ・イラスト要約で、変えたプロンプトが効くことも見る
- 2026-12-25: リリースノートの下書きを作り、その途中で見つけたことを直す [PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611) を出した（レビュー待ち）
  - `main` では、AI のプロンプトとモデル、変更の履歴と理由が、既定で参加者に表示される。隠すための値（`showTransparency`）はあったが、管理画面にも API にも変える手段が無かった。サイト設定にチェックを足した。既定は ON のまま
  - サイト設定が 2 件できている環境では、管理画面が保存する設定と、公開を決めるときに読む設定が食い違うことがあった。同じ 1 件を読むようにした
  - 公開中のプロンプトの変更に理由の入力を求め続けるかは、保留のまま。OFF にすると、理由は参加者に出ない
  - 本番用の構成とブラウザで切り替えを確かめた。スクリプトは [scripts/verify/transparency-toggle](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/transparency-toggle)
- 2026-12-25: 秘密の値を `.env` に書かず、1Password から渡す手順書の [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612) を出した（レビュー待ち）。方針は、1Password を必須にせず、使っている人には手軽にすること
  - `.env` に `JWT_SECRET=${JWT_SECRET}` と書けば、docker compose が起動時の環境変数の値を入れるので、compose の変更は要らない
  - 本番用の compose の `environment` に、値なしで `JWT_SECRET:` と足す案は採らなかった。環境変数が無いとき、`env_file` で読んだ値まで消えることを `docker compose config` で確かめたため（Docker Compose 2.40.3）
- 2026-12-25: [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612) の手順を、本物の 1Password で確かめた。Linux のサーバーで、読み取りだけのサービスアカウントを使い、本番用の compose を起動できた（`scripts/verify/pr-612-1password/`）。初めて使う人がつまずいたのは、サービスアカウントの作り方と、`op://保管庫/項目/欄の名前` の欄の名前だったので、手順書に足した
- 2026-12-25: 論点まとめと意見まとめを Markdown でコピー・保存できるようにする [PR 613](https://github.com/digitaldemocracy2030/idobata/pull/613) を出した（レビュー待ち、[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)）
  - それまで無かった理由を Issue と PR で探したが、付けないと決めた記録は見つからなかった
  - 冒頭に設問・テーマ名・元のページの URL を入れる。取り下げた論点は、取り下げの日付と理由も必ず入れる。画面と同じく、取り下げが見えるようにするため
  - AI の文に含まれる Markdown の記号はエスケープする。貼り付けた先で、文中の画像やリンクが有効にならないようにするため
  - HTTPS でないページでは `navigator.clipboard` が使えないので、別の方法でコピーする
  - イラスト要約は PDF のまま。Issue 217 の要望のうち、意見一覧の書き出しは入っていない
  - Chromium で、貼り付けた中身・保存したファイル・印刷を確かめた。Safari・Firefox・スマホの実機では確かめていない。スクリプトは [scripts/verify/report-markdown](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/report-markdown)
- 2026-12-25: 本物の LLM で確かめた（`main` の `95baeaa`、各処理の既定のモデル、架空の市のデータ。`scripts/verify/llm-check-2026-12-25/`）
  - 論点まとめの重複（[Issue 221](https://github.com/digitaldemocracy2030/idobata/issues/221)・[PR 608](https://github.com/digitaldemocracy2030/idobata/pull/608)）: 減った。4 つの論点で 3 回ずつ作ると、「対立点」は前のプロンプトの計 47 件から 10 件になった。前は対立軸の言い換えが目立ち、今は見当たらない（軸に関連する論点は 3 件ほど残る）。12 件のうち 4 件は「対立点」が空。その代わり、財源や採算のような、対立軸に無かった論点も出にくくなった
  - 名前の呼びかけ（[Issue 262](https://github.com/digitaldemocracy2030/idobata/issues/262)・[PR 607](https://github.com/digitaldemocracy2030/idobata/pull/607)）: 今の既定のモデルでは、指示を外しても誤った名前で呼ぶことは無かった（73 回中 0 回）。指示を入れても 0 回。問題を再現できていないので、指示の効果は示せていない。名乗った人は、どちらでもその名前で呼ぶ
  - 指示を入れると、参加者が話に出したほかの人（「近所の山本さん」）も名前で呼ばず「その方」と言うようになった（5 回中 5 回。外すと 5 回とも「山本さん」）
  - 会話の始め方のボタン（[PR 606](https://github.com/digitaldemocracy2030/idobata/pull/606)）: 3 つのボタンを 5 回ずつ試し、意見が誤って抽出されることは無かった
  - 変えたプロンプト（[PR 610](https://github.com/digitaldemocracy2030/idobata/pull/610)）: 論点分析・レポート・ビジュアルレポートの 3 つとも、足した指示どおりの目印が出力に入った（1 回ずつ）
- 2026-12-25: [PR 612](https://github.com/digitaldemocracy2030/idobata/pull/612) が `main` に入った。本物の LLM での結果をコメントして、[Issue 221](https://github.com/digitaldemocracy2030/idobata/issues/221) と [Issue 262](https://github.com/digitaldemocracy2030/idobata/issues/262) を閉じた
- 2026-12-25: 過去の Issue から 2 本の PR を出した（どちらも同じ日に `main` に入った）
  - SNS で共有したときの題名・説明・画像を入れる [PR 614](https://github.com/digitaldemocracy2030/idobata/pull/614)（[Issue 19](https://github.com/digitaldemocracy2030/idobata/issues/19)）。画像の絶対 URL は、本番の nginx が、開かれたホスト名から組み立てる。サイト共通のもので、テーマごとの表示と「サイト設定」の名前の反映は含まない。実際の SNS での表示は確かめていない
  - 取り下げた重要論点の文を伏せられるようにする [PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)（[Issue 596](https://github.com/digitaldemocracy2030/idobata/issues/596)）。文は DB に残し、管理者だけが見られ、戻せる。論点から作ったレポートとその論点での会話も、参加者向けの API が返さない。書き出したファイルには元の文が入るので、この機能より前の版に取り込むと文が見える
- 2026-12-25: [Issue 41](https://github.com/digitaldemocracy2030/idobata/issues/41)（「M個の提案」という表示）と [Issue 276](https://github.com/digitaldemocracy2030/idobata/issues/276)（ロシア語の混入）を、理由をコメントして閉じた
- 2026-12-25: 重要論点を 1〜6 個にし、すべて「どうすれば〜できるだろうか？」と問う [PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617) を、本物の LLM で変更の前後を比べた（`scripts/verify/llm-question-count/`、各処理の既定のモデル、架空の市のデータ）
  - 個数: 前は課題が 1 件でも毎回 6 個だった。後は、課題 1 件で 2 個、話題 1 つの 3 件で 3 個、話題 2 つの 8 件で 2 個、評価用データの課題すべてで 5〜6 個。課題が 1 件のときは、後でも似た論点が 2 個できる
  - 「〜は望ましいだろうか？」の形は、毎回 6 個中 3 個から 0 個になった
  - 意見との結び付け（判定のプロンプトの例文を替えた影響）: 適合率は前が 69〜73%、後が 70〜76% で、回ごとの揺れの範囲。再現率は 84% から 81% で、差は正解 32 組のうちの 1 組。回数が少なく、データも 1 種類なので、小さな差の有無までは言えない
- 2026-12-25: 取り下げた論点のコメント一覧で、反応のボタンが押せるのに会話が始まらない不具合を直す [PR 620](https://github.com/digitaldemocracy2030/idobata/pull/620) を出した。論点のページと同じく、ボタンを出さない。画面で再現と修正を確かめた（`scripts/verify/withdrawn-comments-reactions/`）
- 2026-12-25: 各セッションが持っていた v2.0 向けの変更を合わせて確かめ、[PR 611](https://github.com/digitaldemocracy2030/idobata/pull/611)・[PR 613](https://github.com/digitaldemocracy2030/idobata/pull/613)・[PR 614](https://github.com/digitaldemocracy2030/idobata/pull/614)・[PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)・[PR 616](https://github.com/digitaldemocracy2030/idobata/pull/616)・[PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617) が `main` に入った
  - 611・613・614・615 と下の 616 を 1 つにして、本番用の compose とブラウザで動かした（[scripts/verify/v2-combined-prs](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/v2-combined-prs)）。伏せた論点の文が、画面・API の応答・印刷に出ず、Markdown のボタンも押せないことを見た。PR を 1 本ずつ見るだけでは確かめられない組み合わせである
  - 見つけた不具合: 論点のページを開き直すと、前の会話が表示されなかった。[PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) で、サーバーが論点とテーマの一致を確かめるようになったのに、画面がテーマ ID の代わりに `any` を送っていた。[PR 616](https://github.com/digitaldemocracy2030/idobata/pull/616) で直した。会話のデータは消えておらず、v1.0.1 には影響しない（[[gotchas]]）
- 2026-12-25: 文書を v2.0 に合わせる [PR 619](https://github.com/digitaldemocracy2030/idobata/pull/619) を出した（リリースの直前に merge する）。会を開く人向けの手引きは v2.0 の操作だけにし、v1.0 との違いは前の版へのリンクで残した
- 2026-12-25: [PR 620](https://github.com/digitaldemocracy2030/idobata/pull/620) が `main` に入った
- 2026-12-25: [PR 619](https://github.com/digitaldemocracy2030/idobata/pull/619) と [PR 621](https://github.com/digitaldemocracy2030/idobata/pull/621) が `main` に入り、[v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を出した。本物の LLM での結果と、リリースの前の確認は [[v2-release-2026-12-25]]
- 2026-12-25: [PR 622](https://github.com/digitaldemocracy2030/idobata/pull/622) が `v1.0` ブランチに入った（`87b1563`）。v1.0 の README と本番の手順の冒頭に、修正が終わったことと v2.0 への行き先が出る
