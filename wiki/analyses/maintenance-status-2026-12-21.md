---
title: "いどばた本家の保守の現状 2026-12-21"
type: analysis
summary: "2026-12-21 時点で誰が何を持っているか（本家の保守は nishio、いどばた政策の後継の試作 idobata-bot は kuboon）、本家で開いている Issue とラベルでの仕分け（policy-editor・vision・repo-wide）、repo-wide の見直し、PR の棚卸し（open 0 件にした）、fork から本家に戻す価値が高そうな改良、次にやること"
sources:
  - slack-idobata-2026-10-to-12.md
  - idobata-dependabot-fix-2026-12-20.md
  - idobata-forks-observation-2026-12-20.md
  - idobata-lineage-2026-12-20.md
---

# いどばた本家の保守の現状 2026-12-21

## 今の状態（2026-12-25 の時点。ここは上書きで保つ）

下の節は、その日付の時点の記録。食い違うときはこの節を見る。

- **担当**: 本家の保守は nishio と種延（mtane0412）。いどばた政策の後継の試作 [[idobata-bot]] は [[kuboon]]
- **順番**: v1.0 を出す（済み）→ kasseika の TypeScript 版を本家に入れる（済み）→ 本家だけの変更を積み直す（済み）→ v2.0 を出す（済み）。取り込みの後に入ったものは [[kasseika-merge-followup-2026-12-25]]
- **v2.0**: 2026-12-25 に [v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) を公開した。安定した版を使う人は `v2.0` ブランチを使う。確かめたことと残っていることは [[v2-release-2026-12-25]]
- **v1.0**: 2026-12-23 に [v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0) を公開した。2026-12-25 に、backend を止められる不具合を直した [v1.0.1](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.1) を出した（[[release-check-2026-12-25]]）。v1.0 への修正は、v2.0.0 で終わった
- **メンテナ**: 種延（mtane0412）が `maintain` の権限で加わった（2026-12-23）。kasseika 版の取り込みは、2026-12-24 に本人が区切りを知らせた。見直す候補は [[idobata-review-candidates-2026-12-24]]。取り込みの後に残った作業は nishio の側で進める
- **LLM の設定**: `main` では、接続先・キー・モデルを管理画面で登録する（[PR 554](https://github.com/digitaldemocracy2030/idobata/pull/554)）。v1.0 は `.env` のまま
- **既定の LLM モデル（v1.0）**: [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で置き換えた（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) は close）。いどばた政策のモデルも `POLICY_LLM_MODEL` で替えられる
- **いどばた政策**: 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分けた。本家の `main` はいどばたビジョンだけになった（下の「いどばた政策の分割」）。public archive にするかどうかは決まっていない。意見の募集は 12-31 に終わった（下の「いどばた2027」）
- **使われ方の調査**: 会を開いた人に、集めた意見を何に使ったかを聞く（[Issue 545](https://github.com/digitaldemocracy2030/idobata/issues/545)）

## 誰が何を持っているか

| 対象 | 持っている人 | 状態 |
|---|---|---|
| 本家 [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) の保守 | nishio | 2026-12-20 に Dependabot の alert を解消（[[idobata-dependabot-fix-2026-12-20]]）。保守を進めることを kuboon と確認した |
| いどばた政策の後継の試作 [[idobata-bot]] | [[kuboon]]（PO） | 2026-10-31 に公開。仕様書を載せて意見を募ったときは、ほとんど集まらなかった。2026-12-22 に載せた「いどばた2027」には 12 件付いた（下の節） |

本家の機能の変更は 2026-07-03 で止まっていた。2026 年の本家の commit は、nishio の前に 19 件（kuboon 10、Devin 6、大木 3）で、7-03 の後は 12-19 まで無かった（[[idobata-lineage-2026-12-20]]、[[kuboon]]）。

## 本家で開いている Issue（2026-12-21 時点で把握しているもの）

- [Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511) 他の人の意見を起点に、自分の意見を伝えられるようにしたい（自治体の要望）
- [Issue 512](https://github.com/digitaldemocracy2030/idobata/issues/512) 抽出された意見を公開する前に管理者が確認できるようにしたい（自治体の要望）
- [Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275) 「気になる」ボタンの活用
- [Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514) QuestionLink の pre フックが実質働いていない（依存更新の途中で見つけた既存の不具合）。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23 merge、Issue は close）
- [Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515) Dockerfile の `production` ステージが起動しない（同上）。[PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直した（2026-12-21 merge、Issue は close）。`npm start` が無い `build/server.js` を指していたのに加え、`NODE_ENV=production` のときだけ通る `app.get("*")` が Express 5 で起動時に落ちていた
- [Issue 516](https://github.com/digitaldemocracy2030/idobata/issues/516) プロフィール画像をアップロードではなく、用意したアバターから選べるようにしたい（close した PR 465 の目的を戻したもの）
- [Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) 既定の LLM モデルがどれも OpenRouter で提供終了しており、起動直後の AI チャットが 500 になる（手元で起動して見つけた。[[local-trial-2026-12-21]]）。いったん保留にしたが、[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で直した（2026-12-22 merge、Issue は close）
- [Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518) 管理画面の「イラストまとめ」の更新ボタンが、押した行ではなく前に選んだ重要論点に対して動く（同上）。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23 merge、Issue は close）
- [Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519) MongoDB に触れるテストを足し、mongoose などの破壊的変更を CI で見つけられるようにする（下の「repo-wide の 9 件の見直し」で、閉じた Issue 356 から立て直した）。2026-12-22 に [PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533) で閉じた（[[test-ci-plan-2026-12-22]]）
- [Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524) いどばたビジョンのチャット入力で、Mac の Safari だと日本語の変換を確定する Enter で送信される（とコードから判断した）。いどばた政策の [Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431) と同じ判定がビジョンの入力欄 2 か所にあったので、vision ラベルで立て直した（[[policy-editor-issues-lessons]]）。431 は政策の Issue として残し、524 へのリンクをコメントした。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で両方とも直した（2026-12-23 merge、Issue は close）。Mac の Safari の実機で、修正前は再現し、修正後は直っていることを nishio が確かめた
- [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) Node.js を 20 から 24 に上げる（node 20 は 2026-04-30 に EOL）。Dockerfile・compose・CI・lockfile・本家の AGENTS.md。まっさらな clone と node 24 のコンテナで、`npm ci`・`npm run check`、ビジョンの 4 サービスの起動と保存・取得、2 つの backend の production の build と起動を確かめた（2026-12-22 merge）

### 管理用の書き込み API に認証が無かった（2026-12-22 に直して公表）

いどばたビジョンの backend で、テーマの作成・変更・削除、LLM を呼ぶ生成（重要論点、政策案、ダイジェスト、レポート、イラストまとめ、論点分析）、データの取り込み、埋め込みの生成・検索・クラスタリングに、ログインの検査が付いていなかった。URL に届けば誰でも、テーマを書き換え（`customPrompt` で参加者と話す AI の振る舞いも変えられる）、運営者の OpenRouter・OpenAI の費用を使わせられた。テーマの API が入った 2025-04-27（`086b3a6`）からの状態で、検査があったのは管理者の追加とサイト設定の変更などだけだった。

- 公開の fork が先に直していた: samboofficeota-hue の `c1cae32`（2026-09-10）と、kasseika の [Issue 143](https://github.com/kasseika/idobata/issues/143)（2026-11-09）。どちらも本家には戻っていなかった（[[fork-backport-options-2026-12-21]]）
- nishio の判断で、Advisory の非公開の fork ではなく、CI の走る公開の PR で直した（公開の場で知られているので、早く直すほうを取った）。[PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) で 16 のルートに `protect, admin` を付け、全ルートを走査して参加者用として明示したもの以外の書き込みに検査が付いていることを確かめるテスト（`routes/routeAuth.test.js`）を足した。2026-12-21 15:40 UTC に merge（`342976d`）
- Advisory [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr)（High、CWE-306）を 2026-12-21 15:41 UTC に公表した。本文に、更新できない環境向けの回避策（リバースプロキシで参加者用以外の書き込みを絞る）を書いた
- 修正の後、旧 UI（`/legacy`）の生成ボタン 3 つは、コードの上では 401 になる。今の画面からは呼んでいない。旧 UI は修正の前から、開いた時点でエラーになる作りだった（[[idobata-vision-code-2026-12-21]] の 3 節）
- 残りの穴は、samboofficeota-hue の fork の `docs/セキュリティ対策_2026-10.md`（外部の監査で見つかった 9 件）と kasseika の Issue 135 を手がかりに、本家の main（`342976d`）に当てはまるかを確かめた。どれも公開の場で既知なので、公開の PR で直した。4 本を合わせても衝突せず、`npm run check` が通ることを確かめた。2026-12-21 15:56〜15:57 UTC に nishio が 4 本とも merge し、Advisory を 4 件公表した: チャットの漏れ [GHSA-xgf9-96px-v96p](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-xgf9-96px-v96p)（High）、最初の管理者 [GHSA-m9mj-r35h-64cm](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-m9mj-r35h-64cm)（Medium。CVSS の基本値は 7.0 だが、攻撃できるのは管理者を作るまでの間だけで、乗っ取られれば初期化の失敗で気づけ、管理者でも参加者の会話は読めないので、nishio の指摘で Medium にした）、プロフィール画像の XSS [GHSA-p8gm-fmm7-r62w](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-p8gm-fmm7-r62w)（High）、python-service [GHSA-vpr4-pg8r-h2gw](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-vpr4-pg8r-h2gw)（Medium）。どれも修正の commit、更新できない環境向けの回避策、先に直していた fork を書いた

| 穴 | 本家での状態 | 直す PR |
|---|---|---|
| 参加者のチャットを他人が読み書きできる（fork の 5・6、kasseika の Issue 135） | 課題の一覧（認証なし）が出どころのスレッド ID（`sourceOriginId`）を返し、スレッド ID だけで会話の全文と userId を読めた。userId が分かればなりすましもできた。他人のスレッドへの書き込みは警告のログだけ。本文の `{"$ne": null}` のような値も通った | [PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529): `sourceOriginId` を応答と socket のイベントから外す、スレッドの読み書きは持ち主の userId のときだけ、`$` で始まるキーを 400 |
| 最初の管理者を誰でも作れる（fork の 8） | 管理者がいない間、`/api/auth/initialize` に秘密が要らない | [PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530): `ADMIN_BOOTSTRAP_TOKEN` と `x-admin-bootstrap-token` ヘッダーを必須にし、立ち上げの手順書を直す |
| プロフィール画像に HTML を上げられる（fork の 4） | 形式は送り手の申告、拡張子は元のファイル名から取り、`/uploads` がそのまま配信する。nginx で 1 つのオリジンにまとめると、管理画面の token を盗める XSS になる | [PR 531](https://github.com/digitaldemocracy2030/idobata/pull/531): 先頭のバイトで JPEG・PNG・GIF を判定し拡張子もそこから決める、`/uploads` に nosniff と CSP の sandbox、画像の拡張子だけ配信 |
| python-service が誰でも呼べる（fork の 1） | root の `nginx.conf` が `/api/python/` で外に出し、CORS は全許可、認証なし | [PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532): `PYTHON_SERVICE_API_KEY` の共有の鍵を `x-service-key` で求める、nginx から外す、ポートは 127.0.0.1 だけに出す |
| 管理画面の XSS（fork の 3） | 本家の管理画面にはイラストまとめの表示が無く、利用者画面の iframe は `allow-scripts` の無い sandbox。当てはまらない | なし |
| 回数制限（fork の 2） | 本家に無かった。参加者はログインせずに AI と話せるので、運営者の LLM の費用を際限なく使われる。管理者のログインも総当たりできる。backend は `trust proxy` を設定しておらず、nginx の後ろでは全員が同じ IP に見える | [PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534)（2026-12-22 merge）: チャットは「IP と userId の組」で 1 分 10 回、IP で 1 分 600 回（1 日の上限は既定で無し）、ログインは失敗を 15 分 10 回。研修・授業で同じ IP から大勢来る前提で、1 人は細かく IP は大きく数える。IP ごとの上限は大教室と攻撃を区別できないので、nishio の「研修実行時本番にエラーになるのはまずい」を受けて、最初の 1 分 120 回・1 日 3000 回から緩めた。上限に当たると backend のログにどの上限かを出し、利用者画面は「多すぎます。しばらく待ってから」と出す。回数制限は事故と総当たりを防ぐもので費用の上限にはならない（1 回の送信で LLM はチャット・抽出・論点ごとの結び付けで何回も呼ばれ、論点 6 つ・抽出 2 件なら約 14 回。IP を変えれば逃れられる）ので、費用の上限は OpenRouter の API キーの Credit limit で付けるよう手順書に書いた。`TRUST_PROXY` を足し、既定は `X-Forwarded-For` を信じず、`deploy/vision/compose.yml` は 1。nginx を通して、偽の `X-Forwarded-For` で逃げられないことを確かめた |
| セキュリティヘッダー（fork の 7）、socket の認証（fork の 9） | 本家にも無い。socket はスレッド ID を知らないと購読できず、[PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529) の後はスレッド ID が漏れない | まだ |

- 自分で動かしている人への案内: 動かしている版（2026-06-29 以前・2026-06-30 以降・修正済み）ごとに、更新の手順、`.env` に足す変数、被害の確かめ方、更新できないときの回避策を [Gist](https://gist.github.com/nishio/894f6d13305b8272fc442850885d42d4) にまとめ、nishio が Slack の `#2_開発_いどばた` でアナウンスした（2026-12-22）。2026-06-30 の再編より前の版から更新するとプロフィール画像が表示されなくなることを、実際に試して見つけた（[[gotchas]]）
- 参加者の識別そのもの（ログインが無く、端末の UUID が本人の証明）は [Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20) で扱う。fork の samboofficeota-hue は、署名付きの利用者トークンに移した

このほかに、いどばた政策の Issue（policy-editor ラベル）が 57 件、2025-04〜07 から open のまま残っていた（2026-12-22 に 7 件を close した）。前提のコード（GitHub に PR を作る形）はこの先メンテしない可能性が高いが、それだけを理由には close しない（nishio、2026-12-22。前の日は「メンテしないので、いずれまとめて close する」としていた）。棚卸しの結果は下の「政策の Issue の棚卸し」。全 57 件を読み、分かったことを [[policy-editor-issues-lessons]] にまとめた（うち 2 件は、55 件を読んだ後でラベルを付けたもの。下の節）。

一覧は GitHub の [Issues](https://github.com/digitaldemocracy2030/idobata/issues) が正本。

### Issue のラベルでの仕分け（2026-12-21）

開いている Issue（仕分けた時点で 131 件。うち Issue 80 は close した）は、2025-04〜05 のハッカソン期に立ったものが大半で、どのプロダクトの話かがタイトルだけでは分からなかった。nishio の判断で、プロダクトのラベルを 1 つずつ付けた。

| ラベル | 件数 | 中身 |
|---|---|---|
| [policy-editor](https://github.com/digitaldemocracy2030/idobata/issues?q=is%3Aopen+label%3Apolicy-editor)（既存） | 57 | いどばた政策（`policy/`）。PR の作成・レビュー、チームみらいのマニフェストの話 |
| [vision](https://github.com/digitaldemocracy2030/idobata/issues?q=is%3Aopen+label%3Avision)（新設） | 64 | いどばたビジョン（`vision/`）。チャット・レポート・論点まとめ・キークエスチョン・マイページ・管理画面。2025-05 の体験会のフィードバックの Issue 群を含む |
| [repo-wide](https://github.com/digitaldemocracy2030/idobata/issues?q=is%3Aopen+label%3Arepo-wide)（新設） | 9 | repo 全体: ホスティング、CI、CLAUDE.md、SECURITY.md、JSDoc とテスト、アクセシビリティ、OGP、ログイン |

分けた基準と、迷ったもの:

- タイトルの `[いどばた政策立案]` `[いどばたビジョン]` を最初の手がかりにし、無いものは本文・添付・関連 PR で決めた
- [Issue 300](https://github.com/digitaldemocracy2030/idobata/issues/300)（スマホのチャット欄の高さ）は添付のスクショがいどばた政策の画面（マニフェストの文書とチャット）、[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)（Mac Safari で日本語入力の確定の Enter で送信される）は本文に「マニフェスト提案機能」とあったので、policy-editor にした
- OGP（[Issue 19](https://github.com/digitaldemocracy2030/idobata/issues/19)）は、関連する PR が政策とビジョンの両方を触っていたので repo-wide。ログイン（[Issue 16](https://github.com/digitaldemocracy2030/idobata/issues/16)・[Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20)）は本文が空でどちらの話か決められず repo-wide
- 音声入力（[Issue 406](https://github.com/digitaldemocracy2030/idobata/issues/406)）は本文からは決められなかったが、言葉づかいがビジョン寄りで、ビジョンに同じ要望の [Issue 222](https://github.com/digitaldemocracy2030/idobata/issues/222) があるので vision にし、222 との関係をコメントした
- 中身の無いテスト用の [Issue 80](https://github.com/digitaldemocracy2030/idobata/issues/80) は close した

### repo-wide の 9 件の見直し（2026-12-21）

repo-wide の 9 件を、本文・コメント・関連 PR と今の main（`f6713e9`）のコードで確かめ、nishio の判断で次のように扱った。repo-wide に残ったのは、repo そのものの話の 3 件（83・399・507）。うち 399・507 は PR 520・521 の merge で close し、開いているのは 83 だけになった。83 の前提の Issue 515 は [PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直した（2026-12-21 merge）。83 は [PR 526](https://github.com/digitaldemocracy2030/idobata/pull/526) で、いどばたビジョンを本番で動かす手順（`docs/production-setup.md`）と本番用の compose・nginx の設定（`deploy/vision/`）を足した（2026-12-22 merge、Issue 83 は close）。フロントと管理画面を静的にビルドして nginx で配信する形を、まっさらな clone で動かして確かめてから書いた。同時に merge された node 24 化（PR 525）と行き違って `web.Dockerfile` だけ node 20 だったので、[PR 528](https://github.com/digitaldemocracy2030/idobata/pull/528) で 24 に揃えた（2026-12-22 merge）。その確認で、本物の OpenRouter のキーを使い、チャット → 意見の抽出 → 重要論点の生成 → 市民意見レポート例・論点まとめ・イラストまとめの生成と表示まで、本番の形で最後まで通した（LLM の費用は約 0.25 ドル）

| Issue | 今の main で分かったこと | 扱い |
|---|---|---|
| [Issue 16](https://github.com/digitaldemocracy2030/idobata/issues/16) メールでのログイン | 本文が空。Issue 20 と同じ目的 | 20 の重複として close |
| [Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20) Google でのログイン | ビジョンの参加者は localStorage の UUID（`idobataUserId`）で識別しているだけ。ログインは管理者（メールとパスワード、JWT）だけ。fork は別々に解いている（kasseika はログイン必須のモード、KKA-KBS は OIDC、samboofficeota-hue は署名付きのトークン、[[idobata-forks-observation-2026-12-20]]） | 「参加者を識別し、意見や貢献を本人に紐づけられるようにする（ログインの方式を決める）」に書き直し、vision へ |
| [Issue 19](https://github.com/digitaldemocracy2030/idobata/issues/19) OGP | 政策の `index.html` には OGP がある。ビジョンには無い | vision へ |
| [Issue 339](https://github.com/digitaldemocracy2030/idobata/issues/339) アクセシビリティ | ビジョンの `index.html` が `lang="en"` のまま | vision へ。最初の一歩として `ja` にすることをコメント |
| [Issue 83](https://github.com/digitaldemocracy2030/idobata/issues/83) クラウドで動かす仕組み | docs にあるのは手元の docker compose だけ。本番用の `production` ステージは起動しない（Issue 515） | 「本番で動かす手順を docs に書く」に絞って改題 |
| [Issue 313](https://github.com/digitaldemocracy2030/idobata/issues/313) Issue のタイトルを Actions で整形 | Devin に Issue を渡していた 2025-05 の運用のための案 | close（not planned） |
| [Issue 356](https://github.com/digitaldemocracy2030/idobata/issues/356) JSDoc とユニットテスト | テストの対象だった `policy-edit/mcp` は PR 502 で無くなった | close し、DB に触れるテストを [Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519) に立て直した |
| [Issue 399](https://github.com/digitaldemocracy2030/idobata/issues/399) CLAUDE.md | AI 向けの指示は `.clinerules`（2025-06、Cline 向け、6 行）だけ | [PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520) で `AGENTS.md` と `CLAUDE.md`（`@AGENTS.md` の 1 行）を足した（2026-12-21 merge、Issue は close） |
| [Issue 507](https://github.com/digitaldemocracy2030/idobata/issues/507) SECURITY.md | SECURITY.md も、GitHub の非公開の脆弱性報告も無かった | 非公開の脆弱性報告を有効にし、[PR 521](https://github.com/digitaldemocracy2030/idobata/pull/521) で SECURITY.md を足した（2026-12-21 merge、Issue は close） |

見直しの後の件数は policy-editor 58・vision 70・repo-wide 3（2026-12-21、GitHub の API で数えた）。vision が増えたのは、移した 3 件と、新しく立った Issue 517（policy-editor と両方）・518・519 の分。

PR 520 の `AGENTS.md` には、リポジトリの構成、よく使うコマンド、作業の約束（CLA への同意のチェックはコントリビュータ本人が付け、エージェントは付けない、など）と、[[gotchas]] から選んだつまずきやすい点を書いた。`.clinerules`（`xxxx/project/` に指示書を書いてから実装する、という当時の運用）は触らず、残すか消すかは PR で相談することにした（merge の時点では決めていない）。その後 nishio の判断で消すことにし、[PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522) で消した（2026-12-21 merge）。

## セキュリティの修正と Security Advisory（2026-12-21）

いどばたビジョンのセキュリティの問題を nishio が直し、5 件の Security Advisory を公開した。中身はそれぞれの advisory を見る。

| 修正の PR | Security Advisory |
|---|---|
| [PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) 管理用の書き込み API に認証を付ける | [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr) 管理用の書き込み API に認証が無く、テーマの改変や LLM の費用の消費を誰でもできる（high） |
| [PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529) 参加者のチャットを他人が読み書きできないようにする | [GHSA-xgf9-96px-v96p](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-xgf9-96px-v96p) 参加者のチャットの会話を誰でも読め、なりすまして書き込める（high） |
| [PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530) 最初の管理者の作成に `ADMIN_BOOTSTRAP_TOKEN` を必須にする | [GHSA-m9mj-r35h-64cm](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-m9mj-r35h-64cm) 立ち上げ直後、誰でも最初の管理者を作れる（medium） |
| [PR 531](https://github.com/digitaldemocracy2030/idobata/pull/531) プロフィール画像の形式を中身で判定し、`/uploads` を安全に配信する | [GHSA-p8gm-fmm7-r62w](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-p8gm-fmm7-r62w) プロフィール画像として HTML を上げられ、同じオリジンで配信される（high） |
| [PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532) python-service を共有の鍵で守り、nginx から外す | [GHSA-vpr4-pg8r-h2gw](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-vpr4-pg8r-h2gw) 同梱の nginx.conf が python-service（埋め込み）を認証なしで外に出している（medium） |

穴を見つけてから公表するまでの経緯と、穴ごとの本家での状態は、上の「管理用の書き込み API に認証が無かった」の節にある。動かしている版ごとの更新の手順は [Gist](https://gist.github.com/nishio/894f6d13305b8272fc442850885d42d4) にまとめ、Slack でアナウンスした。

自分の組織でいどばたビジョンを動かしている人は、これらの修正を含む main に更新する。PR 530 から、最初の管理者を作るには `.env` の `ADMIN_BOOTSTRAP_TOKEN` が要る（本家の `docs/production-setup.md` も同じ PR で直っている）。

## vision の Issue の棚卸し（2026-12-22）

`vision` ラベルの開いている Issue 69 件を、本文・コメントと今の main（`0b662ee`）のコードで確かめた。多くは 2025-04〜05 の体験会のフィードバックで、2025 年夏の新しい UI（PR 452）や、その後の修正で解消していた。

- **閉じた（20 件）**: 解決済みの 13 件（[130](https://github.com/digitaldemocracy2030/idobata/issues/130)・[235](https://github.com/digitaldemocracy2030/idobata/issues/235)・[132](https://github.com/digitaldemocracy2030/idobata/issues/132)・[127](https://github.com/digitaldemocracy2030/idobata/issues/127)・[205](https://github.com/digitaldemocracy2030/idobata/issues/205)・[273](https://github.com/digitaldemocracy2030/idobata/issues/273)・[217](https://github.com/digitaldemocracy2030/idobata/issues/217)・[257](https://github.com/digitaldemocracy2030/idobata/issues/257)・[266](https://github.com/digitaldemocracy2030/idobata/issues/266)・[272](https://github.com/digitaldemocracy2030/idobata/issues/272)・[377](https://github.com/digitaldemocracy2030/idobata/issues/377)・[277](https://github.com/digitaldemocracy2030/idobata/issues/277)・[265](https://github.com/digitaldemocracy2030/idobata/issues/265)）と、前提が無くなった 7 件（[364](https://github.com/digitaldemocracy2030/idobata/issues/364)・[214](https://github.com/digitaldemocracy2030/idobata/issues/214)・[36](https://github.com/digitaldemocracy2030/idobata/issues/36)・[38](https://github.com/digitaldemocracy2030/idobata/issues/38)・[40](https://github.com/digitaldemocracy2030/idobata/issues/40)・[39](https://github.com/digitaldemocracy2030/idobata/issues/39)・[133](https://github.com/digitaldemocracy2030/idobata/issues/133)）。36・38・39・40 は 2025-04 の試作の「AI レポート」の書式への指摘で、今のレポートは構造化したデータを画面の部品で表示していて Markdown を使わない。どれも根拠をコメントしてから閉じた。開いている `vision` は 49 件になった。**訂正（2026-12-22）**: 217（レポートの書き出し）は解決していなかった。ダウンロードのボタンはあったが、押しても何も起きなかった。再開し、動かないボタンは [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で外した
- **判断待ちだった 10 件**: 9 件を nishio の判断で close した（同じ日）。[228](https://github.com/digitaldemocracy2030/idobata/issues/228)・[271](https://github.com/digitaldemocracy2030/idobata/issues/271)（新しい UI にタブが無い。271 のキーボード操作の観点と [126](https://github.com/digitaldemocracy2030/idobata/issues/126) の文字サイズは [339](https://github.com/digitaldemocracy2030/idobata/issues/339) に寄せた）、[264](https://github.com/digitaldemocracy2030/idobata/issues/264)（PR 531 と 516 で置き換わる）、[21](https://github.com/digitaldemocracy2030/idobata/issues/21)（20 の重複として）、[207](https://github.com/digitaldemocracy2030/idobata/issues/207)（チャットの system prompt に「質問攻めを避ける」「4 文以内」がある）、[261](https://github.com/digitaldemocracy2030/idobata/issues/261)（管理画面のテーマごとのプロンプト `customPrompt` が system prompt を置き換えるので、運営者が背景を渡せる）、[269](https://github.com/digitaldemocracy2030/idobata/issues/269)・[274](https://github.com/digitaldemocracy2030/idobata/issues/274)（not planned）。[441](https://github.com/digitaldemocracy2030/idobata/issues/441)（意見を X に自動で投稿する）は、そのあと nishio の判断で not planned として close した（参加者の同意、個人情報や誹謗中傷の確認、運営者の負担を先に決める必要があり、今の優先度より後）。開いている `vision` は 39 件になった
- **残すもの（高）**: [20](https://github.com/digitaldemocracy2030/idobata/issues/20)（参加者の識別）、[512](https://github.com/digitaldemocracy2030/idobata/issues/512)（抽出した意見を公開前に確かめる）、[524](https://github.com/digitaldemocracy2030/idobata/issues/524)（と政策側の 431）、[514](https://github.com/digitaldemocracy2030/idobata/issues/514)・[518](https://github.com/digitaldemocracy2030/idobata/issues/518)・[517](https://github.com/digitaldemocracy2030/idobata/issues/517)
- **残すもの（中）**: [511](https://github.com/digitaldemocracy2030/idobata/issues/511)・[275](https://github.com/digitaldemocracy2030/idobata/issues/275)（賛同と「気になる」）、[516](https://github.com/digitaldemocracy2030/idobata/issues/516)・[397](https://github.com/digitaldemocracy2030/idobata/issues/397)・[50](https://github.com/digitaldemocracy2030/idobata/issues/50)・[204](https://github.com/digitaldemocracy2030/idobata/issues/204)・[203](https://github.com/digitaldemocracy2030/idobata/issues/203)・[336](https://github.com/digitaldemocracy2030/idobata/issues/336)・[477](https://github.com/digitaldemocracy2030/idobata/issues/477)・[19](https://github.com/digitaldemocracy2030/idobata/issues/19)・[339](https://github.com/digitaldemocracy2030/idobata/issues/339)。今のコードで分かったこと: チャットは Markdown を表示せず素の文字列（203）、重要論点のページのパンくずにテーマが無い（336）、コメントを受け付けないテーマでも「お題を変える」が押せる（477）、`index.html` は `lang="en"` で OGP が無い（339・19）
- **残すもの（低）**: レポートの質のまとめ役の [185](https://github.com/digitaldemocracy2030/idobata/issues/185)（配下に 215・216・221・258）、[220](https://github.com/digitaldemocracy2030/idobata/issues/220)・[260](https://github.com/digitaldemocracy2030/idobata/issues/260)・[267](https://github.com/digitaldemocracy2030/idobata/issues/267)・[268](https://github.com/digitaldemocracy2030/idobata/issues/268)・[270](https://github.com/digitaldemocracy2030/idobata/issues/270)・[206](https://github.com/digitaldemocracy2030/idobata/issues/206)・[208](https://github.com/digitaldemocracy2030/idobata/issues/208)・[210](https://github.com/digitaldemocracy2030/idobata/issues/210)・[262](https://github.com/digitaldemocracy2030/idobata/issues/262)・[263](https://github.com/digitaldemocracy2030/idobata/issues/263)・[276](https://github.com/digitaldemocracy2030/idobata/issues/276)・[219](https://github.com/digitaldemocracy2030/idobata/issues/219)・[222](https://github.com/digitaldemocracy2030/idobata/issues/222)・[406](https://github.com/digitaldemocracy2030/idobata/issues/406)・[332](https://github.com/digitaldemocracy2030/idobata/issues/332)・[41](https://github.com/digitaldemocracy2030/idobata/issues/41)。262・263: チャットの system prompt に参加者の表示名を渡していないので、LLM が名前を作って呼ぶことがある。41: 政策ドラフトの生成のプロンプト（`workers/policyGenerator.js`）に「M 個の提案」という例文が残っていて、そのまま出る原因になりうる（今の管理画面からは呼ばれない）
- **優先度のラベル**: 上の高・中・低を、新しく作ったラベル `priority: high`・`priority: medium`・`priority: low` として GitHub に付けた（nishio の依頼）。高は 20・512・524・514・518・517 と、524 と一緒に直す政策側の 431。低には、判断から漏れていた [218](https://github.com/digitaldemocracy2030/idobata/issues/218)（貢献者の可視化。参加人数の表示は済み、残りは 20 が先）と、185 の配下の 215・216・221・258 も入れた。開いている `vision` の 39 件すべてに付いている

## 政策の Issue の棚卸し（2026-12-22）

`policy-editor` ラベルの開いている Issue 58 件（[517](https://github.com/digitaldemocracy2030/idobata/issues/517) を含む）を、今の main（`0b662ee`）のコードと照らした。コードを読んだだけで、動かしてはいない。政策のコードはメンテしない可能性が高いが、決まったわけではないので、それを理由には閉じず、解決済みと重複だけを閉じた（nishio）。開いているのは 51 件になった。

- **閉じた（7 件）**: 解決済みの [3](https://github.com/digitaldemocracy2030/idobata/issues/3)・[306](https://github.com/digitaldemocracy2030/idobata/issues/306)・[348](https://github.com/digitaldemocracy2030/idobata/issues/348)・[375](https://github.com/digitaldemocracy2030/idobata/issues/375) と、重複の [17](https://github.com/digitaldemocracy2030/idobata/issues/17)（→ [343](https://github.com/digitaldemocracy2030/idobata/issues/343)）・[347](https://github.com/digitaldemocracy2030/idobata/issues/347)（→ [18](https://github.com/digitaldemocracy2030/idobata/issues/18)）・[398](https://github.com/digitaldemocracy2030/idobata/issues/398)（→ [327](https://github.com/digitaldemocracy2030/idobata/issues/327)）。重複の具体案は残す側にコメントで移した
- **残すもの（高）**: [517](https://github.com/digitaldemocracy2030/idobata/issues/517)。政策のモデル名は `policyChatService.ts` の 2 か所に直書きで、`.env` で替えられない。提供が終わっているので、コードを直さない限り政策のチャットは動かないはず。ビジョンの既定のモデルを差し替えるときに一緒に直す。[431](https://github.com/digitaldemocracy2030/idobata/issues/431)（Safari の変換の確定の Enter で送信される）も、高にしたビジョンの [524](https://github.com/digitaldemocracy2030/idobata/issues/524) と一緒に直すので高
- **残すもの（中）**: 今も残っている不具合で、小さく直せる見込みのもの。[309](https://github.com/digitaldemocracy2030/idobata/issues/309)（backend が LLM のエラーの文をそのまま返し、画面に出る）、[374](https://github.com/digitaldemocracy2030/idobata/issues/374)（見出しに `id` が無い）、[301](https://github.com/digitaldemocracy2030/idobata/issues/301)（入力の改行が潰れる）、[283](https://github.com/digitaldemocracy2030/idobata/issues/283)（下書きの表示は更新されるようになったが、同じブランチの 2 回目以降の commit は、1 時間のキャッシュのため古いまま見える見込み）。どれも、政策を触る機会があるときに直す
- **残すもの（低）**: ほかの 45 件。政策を使う人か直したい人が出るまで着手しない。政策を再び動かすなら、最初に差分の問題（[35](https://github.com/digitaldemocracy2030/idobata/issues/35)・[330](https://github.com/digitaldemocracy2030/idobata/issues/330)・[351](https://github.com/digitaldemocracy2030/idobata/issues/351)・[352](https://github.com/digitaldemocracy2030/idobata/issues/352)）を見る。AI がファイル全体を書き直す作りが共通の原因とみられる。[353](https://github.com/digitaldemocracy2030/idobata/issues/353)（デザインをビジョンに合わせる）は、土台は入ったが見比べていないので残した
- **優先度のラベル**: ビジョンと同じ `priority: high`・`priority: medium`・`priority: low` を、開いている 51 件すべてに付けた（高 2・中 4・低 45）

Issue から得た知見は [[policy-editor-issues-lessons]]。

## 本家の PR の棚卸し（2026-12-21）

棚卸しの前は、本家で PR が 4 本開いていた。nishio の判断で 1 本を merge し、3 本を close して、open は 0 件になった。

| PR | 内容 | 扱い |
|---|---|---|
| [PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506)（2026-07、noritaka1166） | CI のチェックで `npm install` を `npm ci` に変える（1 行） | 2026-12-21 に merge |
| [PR 465](https://github.com/digitaldemocracy2030/idobata/pull/465)（2025-08、blu3mo） | マイページで、画像のアップロードの代わりに 6 種類のアバターから選ぶ | close |
| [PR 427](https://github.com/digitaldemocracy2030/idobata/pull/427)（2025-07、chaspy、Draft） | README のページから、政策マニフェスト全体を GitHub の検索 API で探す | close |
| [PR 407](https://github.com/digitaldemocracy2030/idobata/pull/407)（2025-06、UYAMO、承認済み） | チャットで Markdown を表示する（[Issue 203](https://github.com/digitaldemocracy2030/idobata/issues/203)） | close |

close の理由は 3 本で共通している。PR が出てから merge されないうちに、`vision/` と `policy/` をトップレベルのフォルダに分ける整理（[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）と、いどばた政策の MCP 機構の廃止（[PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502)）が入り、コードベースが大きく変わった。今の main に `git merge-tree` で当ててみると、PR 427 は消えた `policy-edit/mcp/` を触っていて衝突し、PR 407 は `ExtendedChatHistory.tsx` で衝突した。PR 465 は git のリネーム検出で当たったが、GitHub は衝突と表示していた。どれも CI は今の main で走っていない。

PR 465 の目的（アバターを選ぶ）は [Issue 516](https://github.com/digitaldemocracy2030/idobata/issues/516) に戻した。PR 407 は元の [Issue 203](https://github.com/digitaldemocracy2030/idobata/issues/203) が開いたまま。PR 427（マニフェスト全体の検索）は Issue に戻さない（nishio「なくていいかも」）。今のいどばた政策のチャットも、表示中のファイルの中身だけを渡していて、全体を検索するツールは無い。

## fork から本家に戻す候補

[[idobata-forks-observation-2026-12-20]] で、複数の fork が同じ問題を別々に解いていると分かった。本家に戻す価値が高そうなもの:

- kasseika の認可の修正（kasseika の Issue 135・143）、レート制限（研修では同じグローバル IP から来るので「IP × userId」で数える）
- kasseika の最小寄与人数 k（k 人未満しか言っていない論点を出さない）と参考資料の機能
- kasseika の「管理画面に非アクティブなテーマが出ない」の修正
- LLM の接続先の差し替え（各 fork が別々に実装している）

kasseika は本家の 2026-02-18 の時点から分かれ、その後の `vision/` / `policy/` の再編を取り込んでいない。差分は 716 ファイルあるので、機能ごとに切り出して持ってくる必要がある。

どう戻すかは [[fork-backport-options-2026-12-21]] で比べた。kasseika は backend を TypeScript に移していて commit を持ってこられない一方、本家の Issue 515・517・518 を先に解いていた（515・517 は、その後本家でも直した）。機能ごとに書き直すより、作者の同意を得て kasseika のビジョンを本家に PR で入れてもらう方がよい、という見立て。作者の反応は前向きで、この形で進める予定になった（2026-12-22。下の「v1.0 から v2.0 までの予定」）。本家の backend は将来 TypeScript にしたい（nishio、2026-12-22。idobata-bot・kasseika と揃える）。B が通ればそれも一度に済むので、本家で独自に TypeScript 化を始めるのは B の行方が見えてからにする。

## 2027 年の進め方の案「いどばた2027」（2026-12-22。募集は 2026-12-31 に終了）

nishio が、2027 年の進め方についての自分の意見を [いどばた2027](https://idobata-bot.kuboon.workers.dev/d/2efb78d7-3115-41b2-a418-98b89b97cc26) として [[idobata-bot]] に載せ、反論を募った（2026-12-31 の終わりまで。締め切り後のまとめは下）。**決定ではない**。意見を書くにはログインが要る。同じ日に dd2030 の Slack で告知した。

- **リポジトリを policy と vision に分け、policy は public archive にする**。「叩き台をみんなで更新すること」の使いみちは企業にも自治体にも多いが、GitHub をバックエンドにする作り方は、実装が難しく、使う人の準備のハードルも高い。idobata-bot がよりよい方法で解決している、という理由
- **vision を TypeScript に移す**。tanenobu の kasseika 版の実装を取り込むのがよいと考え、本人に意見を聞く。メンテナ権限も与える（[[fork-backport-options-2026-12-21]] の B にあたる）
- **idobata-bot を dd2030 のドメインで提供するか、しないか**は論点として置いた。提供するときのブロッカーを突き止め、費用の負担を考える
- **各自の環境にデプロイする方法を説明する**。自治体や企業は dd2030 のサーバーに情報を置きたくないはず、という見立て
- **idobata-bot のログインを id.kbn.one 以外にも切り替えられるようにする**

### 付いた意見（2026-12-23 01:26 時点）

12 件。書いたのは mtane0412（3）、小野（3）、kuboon（2）、大木（2）、nishio（2）。文書と意見は、ログインしなくても読める。

- **policy の凍結**: 賛否を直接書いた意見は無い。mtane0412 がこの段落に、いどばたを「声を集める → 反映させる」という一連の流れと捉え、集める側の vision と反映させる側の idobata-bot を、つなぐ仕組みを作って統合するか、別々のものとして使うか、という問いを付けた
- **TypeScript への移行**: mtane0412 は賛成。ただし kasseika には企業向けの試験機能が多く、そのまま取り込むのは無理があるので、エージェントに作業させる、という案（賛同 1）。nishio は、移行の前に今の版を v1.0 とすることと、締め切りを待たずにメンテナの権限を付けることを書いた
- **dd2030 での提供**: 大木は反対。提供を前提に置いているように見える。開発の方向性と、dd2030 としてサービスを提供する話は別なので、まず方向性を議論し、その結果として決めるべき
- **費用**: 小野は、理想の形をたたき台にしてボードで話し合う（賛同 1）、dd2030 が負担するのが理想、寄付を募る形も一案。kuboon は、予算がつくなら dd2030 で共有する Cloudflare、手軽にはさくらの無料の AI
- **自分の環境とログイン**: 小野は、企業なら Docker で簡単に動かし、オーナーが招待する形。自治体は開かれた場で集めたいこともあるので、公開と招待制を選べるようにする。mtane0412 は、vision が企業に受けた理由の一つはログイン無しで試せる手軽さで、パスキーだけのログインは企業ではハードルになるので、柔軟に設定できるほうがよい
- **聞き方**: 大木は、idobata-bot が何にどう使えるかが見えないまま手段を聞かれても答えにくい。先に「誰が、何を目的に、どう使うか」を示すとよい
- ほかに kuboon が、文書の太字が表示されない箇所を指摘した

「dd2030 のサーバーに置けない情報の境目はどこか」という質問に、直接答えた意見はまだ無い。

### 締め切り後のまとめ（2026-12-31 に終了）

意見は 18 件。12-23 の後に増えた 6 件は、どれも 12-26 に nishio が書いた。nishio のほかは 4 人の 10 件で、すべて初日の 12-22 のもの。

12-26 に足された意見:

- **提供のしかた**: ユーザー管理や秘密情報の管理を含む SaaS の提供には反対。公開で誰でも参加できる体験の場ならあってよい（大木の意見への支持として）
- **費用**: 無償で使える代わりに、発言者を匿名にして会話の入力と出力を公開するインスタンスがあるとよい（賛同 1）
- **policy**: 運用ではマージが AI の仕組みの中に入っていなかった。そこが進化すれば policy も面白くなるかもしれない
- **ユースケース**: 主催者と参加者に分けて体験を聞く「いどばた」を用意する（賛同 1）。役割を分ける以前に、体験を聞く場があること自体がよい
- まとめのページが無い。まとめを見ることで考えが整理されることがある

意見への対応:

| 話題 | 2027-01-02 の時点 |
|---|---|
| TypeScript への移行、先に v1.0 を出す、メンテナの権限 | 実施済み（上の予定） |
| policy の分割 | 実施済み。archive するかは未決。凍結への賛否を直接書いた意見は無い |
| dd2030 で提供するか | 未決 |
| 費用の負担 | 未決。提供するかが先 |
| vision と idobata-bot の関係（つなぐか、別々に使うか） | 未決 |
| ログインの切り替え、Docker での公開・招待制の選択 | 未着手 |
| ユースケースを集める | [Issue 545](https://github.com/digitaldemocracy2030/idobata/issues/545) がある。コメントはまだ無い |
| dd2030 に置けない情報の境目 | 直接の答えは無いまま |

読み取れること（解釈）:

- **policy を凍結する理由が、途中で動いている。** 本文は「GitHub を裏側に使う作り」を問題にした。12-26 の意見と Slack では、提案の差分が多すぎてマージできなかったことを挙げている。詰まりがマージなら、意見を本文に反映する仕組みがまだ動かない idobata-bot に移るだけでは解けない（[[idobata-bot]]）
- **反応が無いことは、合意ではない。** 書いたのは 5 人で、募集は広く告知していない

nishio は 12-26 に Slack で、参加者を無理に広げずに締め切り、議論を踏まえて新しい文書を作る考えを書いている。

## v1.0 から v2.0 までの予定（2026-12-22、nishio が Slack で共有）

「いどばた2027」のうち vision を TypeScript に移す件は、募集の締め切りを待たずに進める。tanenobu（種延。GitHub は mtane0412）の反応が前向きだったので、nishio がメンテナの権限を付けてよいかを kuboon に尋ね、「12/31 まで待つ必要はない」とした。そのうえで次の予定を共有した（[[slack-idobata-2026-10-to-12]] の 7 節）。

1. 細かい修正を片付けて v1.0 をリリースする → 済み（2026-12-23、[v1.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v1.0.0)）
2. 大きく変える間、新しく使いたい人には v1.0 を案内するよう、文書を直す → 済み（[PR 543](https://github.com/digitaldemocracy2030/idobata/pull/543)）
3. tanenobu にメンテナの権限を付け、kasseika から本家に移してよいコードを push してもらう。このとき、本家の既存のコードは残さなくてよく、テストも通さなくてよい → 済み（2026-12-23、[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)）
4. その後でテストを通し、v1.0 にあって TypeScript 版に無い機能を移す（nishio がやってもよい） → 積み直しは済み（2026-12-23、[PR 553](https://github.com/digitaldemocracy2030/idobata/pull/553)・[PR 554](https://github.com/digitaldemocracy2030/idobata/pull/554)）。画面の導線の突き合わせも済み（2026-12-24、[[v1-main-screen-parity-2026-12-24]]）
5. v1.0 の上位互換になったら v2.0 としてリリースする → 済み（2026-12-25、[v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0)）

既存のコードを残さないのは、分かれた後の変更の量が kasseika の方が明らかに多く、kasseika を入れてから本家の修正を積み直す方が安いから。v1.0 に入れるのは重大な不具合と脆弱性の修正だけで、期間は次の版が出るまで（[PR 543](https://github.com/digitaldemocracy2030/idobata/pull/543)）。

### v1.0.0 に入れたもの（2026-12-23）

リリースの直前に、次を直した。取り込みで `vision/` を置き換えると消えるので、積み直すときの一覧に入れる。

| PR | 内容 | 積み直すときの注意 |
|---|---|---|
| [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) | 既定の LLM モデルを `google/gemini-3.8-flash` に置き換え | このモデルは、政策ドラフトの JSON の末尾に余分な `}` を付けることがある（9 回中 2 回）。`callLLM` で 1 つ外して読み直す |
| [PR 542](https://github.com/digitaldemocracy2030/idobata/pull/542) | 横幅の広い画面で、フッターがテーマのページのチャットの入力欄を覆い、クリックできなかった | 1440×900 以上の画面で、入力欄をクリックできるかを見る |
| [PR 543](https://github.com/digitaldemocracy2030/idobata/pull/543) | `SECURITY.md` と本番の手順に v1.0 を書いた | 本番の手順は `v1.0` ブランチを clone する形。次の版を出すときに直す |
| [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) | Safari の確定の Enter（524・431）、イラストまとめのボタン（518）、QuestionLink の動かないフック（514）、動かないダウンロードのボタン（217） | Safari の判定は `isComposing` だけでは足りず、`keyCode` の 229 も見る（[[gotchas]]） |

出す前に、開発の構成と本番の構成の両方で、本物の LLM を使ってビジョンを一通り動かした。12-22 の修正より前の DB の引き継ぎも確かめた。**試していないもの**: いどばた政策から本物の GitHub への書き込み、埋め込みとクラスタリング（python-service は起動だけ）、本番の HTTPS の前段。

わかっている問題として、レポートの書き出しが無いこと（[Issue 217](https://github.com/digitaldemocracy2030/idobata/issues/217)）、参加者のログインが無いこと（[Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20)）、LLM のモデルが提供終了しうることをリリースノートに書いた。

### いどばた政策の分割（2026-12-23）

kasseika 版には政策が無く、試しの合成では政策の衝突と vitest の版のずれが余計な手間になった（[[fork-backport-options-2026-12-21]]）。そこで nishio の判断で、取り込みの前に政策を [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分け、本家から外した（[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。archive するかどうかとは別の話で、PR を revert すれば戻せる。

- **履歴**: `git filter-repo` で、`policy/` と、前のフォルダ名（`policy-edit/`・`mcp/` など）の commit を残した。commit メッセージの `#123` は `idobata-123` に書き換えた。元のままだと新しい repo の別の番号を指し、`owner/repo#123` の形にすると、push したときに本家の Issue に参照が付いたり、Issue が閉じたりしうるため
- **形**: `policy/backend` が `backend/`、`policy/frontend` が `frontend/` になった。依存の版、compose のサービス名、環境変数の名前は同じ
- **政策を `main` で動かしている人**: `git pull` で `policy/` が消える。`v1.0` ブランチ（政策も入ったまま）か新しい repo に移る。DB の移し方は新しい repo の [開発環境構築ガイド](https://github.com/digitaldemocracy2030/idobata-policy/blob/main/docs/development-setup.md)にある
- **Issue**: `policy-editor` の Issue は、扱いが決まるまで本家に残す。新しい repo の Issue 機能は切ってある
- **試していないもの**: 本物の GitHub への書き込み（偽のサーバーで、下書きの保存までは確かめた）

この予定から決まること:

- 3 で入れるのは kasseika の全部ではない。mtane0412 は、企業向けの試験機能が多いのでそのまま取り込むのは無理がある、と書いている（上の「付いた意見」）
- 署名付きの匿名トークンなど、`vision/` の backend の作りを変えるものは、3 の後に TypeScript 版の上で作る。先に JavaScript で作ると、入れ直しになる
- 4 の「上位互換」を確かめるには、v1.0 にあるものの一覧が要る。API は結合テストで確かめられるが、画面の導線は確かめられない（[[wiki-review-2026-12-23]]）

## 次にやること（nishio が 2026-12-20 に挙げたもの）

### 2026-12-22 時点の整理

2026-12-21〜22 に入れた変更（Issue の仕分け、AGENTS.md・SECURITY.md、repo のセキュリティの設定、本番の手順、node 24、セキュリティの修正、結合テスト、回数制限、LLM の送り先の設定）を踏まえて、次にやるとよいことを並べ直した。下の 1〜4 は、この整理の元になった項目。

- **急ぐもの**: なし。いどばたビジョンには、外から悪用できる既知の穴は残っていない（いどばた政策は、この確認の範囲に入っていない）。一日で大きく変えたので、コミュニティが受け止める時間を置く（nishio）
- **設計の順番に沿って進めるもの**（TypeScript 版を入れた後に作る。上の「v1.0 から v2.0 までの予定」。[[organization-internal-use-design]] の入れる順番。1 の LLM の送り先は [PR 535](https://github.com/digitaldemocracy2030/idobata/pull/535) で済んだ）
  1. 署名付きの匿名トークンを既定にする（[Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20)、[[participant-identification]] の B）。参加者からの見え方は変わらない。samboofficeota-hue の実装が本家と同じ JavaScript で持ってきやすい。今の UUID の参加者の引き継ぎ方を決める
  2. 信頼できるプロキシのモード。まず ID（`sub`）だけ、次に署名を検証した属性
  3. テーマごとの参加できる区分と、情報区分の表示
  4. LLM の入出力の監査ログ（仮名の ID 付き）と、管理画面の SSO
- **Issue の優先度**: 2026-12-22 の棚卸しで、`vision` の Issue に優先度のラベルを付けた。いま手を付けるなら [`priority: high`](https://github.com/digitaldemocracy2030/idobata/issues?q=is%3Aopen+label%3Avision+label%3A%22priority%3A+high%22) から（参加者の識別 20、公開前の確認 512。524・431・514・518・517 は v1.0.0 までに直した）
- **小さく直せるもの**（緊急ではないので、しばらくたってから。下の 4 も同じ扱い）
  - ~~[Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514) QuestionLink の `pre("save")`。結合テストが今の誤った振る舞いを期待値にしているので、直すときはテストも直す~~ → [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23）
  - ~~[Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524)（ビジョン）と [Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)（政策）: Mac の Safari で、日本語の確定の Enter で送信される。両方の入力欄をまとめて直せる~~ → [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23）
  - ~~[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518) イラストまとめの更新ボタン~~ → [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23）
  - ~~[Issue 19](https://github.com/digitaldemocracy2030/idobata/issues/19) ビジョンの OGP、[Issue 339](https://github.com/digitaldemocracy2030/idobata/issues/339) のうち `index.html` の `lang="en"` を `ja` にする~~ → [PR 614](https://github.com/digitaldemocracy2030/idobata/pull/614) と [PR 599](https://github.com/digitaldemocracy2030/idobata/pull/599) で入れた（2026-12-25）
  - root の `nginx.conf`: 開発サーバ（5173・5175）を前提にし、`/api/idea/` を剥がして渡す書き方が backend の `/api/...` と合っていない。本番の形は `deploy/vision/` に移ったので、消すか直すかを決める
  - ~~生成された重要論点の文が崩れることがある（「〜状態になるの望ましいだろうか」）。プロンプトの見直し~~ → [PR 617](https://github.com/digitaldemocracy2030/idobata/pull/617) で、この型の問いを作らなくした（2026-12-25）
- **確かめること**
  - Azure OpenAI の v1 API に `LLM_BASE_URL` で送れるか（PR 535 は OpenAI 互換の受け口と OpenRouter でしか試していない）。python-service の埋め込みを `OPENAI_BASE_URL`・`EMBEDDING_MODEL` で別の送り先に向けられるか（構文しか確かめていない）
  - ALB の OIDC と各 IdP の組み合わせで、`x-amzn-oidc-data` にグループや雇用区分が入るか（[[organization-internal-use-design]] の Open Questions）
- **決めること**
  - ~~[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) 既定の LLM モデルの差し替え~~ → [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で置き換えた（2026-12-22）
  - `.github/dependabot.yml` による定期の依存更新を入れるか（security updates だけは有効）→ GitHub Actions の Action だけ、月 1 回の更新を入れた（[PR 644](https://github.com/digitaldemocracy2030/idobata/pull/644)、2026-12-29）。最初の更新の [PR 647](https://github.com/digitaldemocracy2030/idobata/pull/647) も入った。npm などは入れていない
- **他人の返事を待つもの**（後ろに回す）: samboofficeota-hue の作者に意向を聞く（[[fork-backport-options-2026-12-21]]）。kasseika の作者からは前向きな反応があり、予定が決まった
- 機能の要望で開いているもの: [Issue 516](https://github.com/digitaldemocracy2030/idobata/issues/516)（アバターを選ぶ）、[Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511)・[Issue 512](https://github.com/digitaldemocracy2030/idobata/issues/512)（自治体の要望）。→ 511 は 2026-12-24 に close。512 は第 1 段階（公開済みの意見を 1 件ずつ非公開にする。[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)）が入った


1. 脆弱性の検査をかける
2. テストを増やす（DB に触れるテストが無いため、mongoose 9 の破壊的変更も単体テストでは見つからなかった）。[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519) に立てた
   - 2026-12-22: 大きな変更（kasseika のビジョンを入れる、TypeScript に移す）の前に、テストと CI を固める（nishio）。順番の案は [[test-ci-plan-2026-12-22]]。中身を置き換えても使える、API と画面を外から叩くテストを先に書く
   - 2026-12-22: 結合テスト（[PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533)）と、Stryker で見つかった穴のテスト・`npm run test:mutation`・title の重複で 500 になる不具合の修正（[PR 537](https://github.com/digitaldemocracy2030/idobata/pull/537)）が main に入った。ビジョンの backend のテストは 142 件
3. fork のコードを見て、取り入れる機能を選ぶ
   - 2026-12-21: 候補と戻し方を [[fork-backport-options-2026-12-21]] にまとめた。作者に意向を聞くこと（kasseika の作者にはビジョン全体を本家に入れる案、samboofficeota-hue の作者には認可などの監査対応）は、返事を待つことになるので後ろに回す。先に、本家の中だけで完結すること（本家での自前の修正、テスト、調査）を片付ける（nishio の「急がない」の意味。2026-12-21）
- 2026-12-22: 一日で大きな変更（PR 525〜534、Advisory 5 件）を入れたので、コミュニティが受け止める時間を置き、緊急でない細かいもの（下の 4、helmet、socket の購読の本人確認、Issue 518・524）はしばらくたってから進める（nishio）。いどばたビジョンには、外から悪用できる既知の穴は残っていない

4. チャットの送信に失敗したときの振る舞いを直す（2026-12-22 に検討した。2026-12-29 に [PR 656](https://github.com/digitaldemocracy2030/idobata/pull/656) で、下の (1) の「入力欄に戻す」と (2) を `main` に入れた。(3) は時間切れの案内だけを分けた。500 を 502・503 に分けるのは残っている）
   - 今は送信ボタンを押すと入力欄がすぐ空になり、失敗しても自分の発言は送れたように履歴に残る。その下に「エラーが発生しました」が出るだけで、打った文を打ち直すことになる
   - あるべき形: (1) 失敗した発言に「送れませんでした」と「もう一度送る」を付けるか、文を入力欄に戻す。(2) チャットの送信（繰り返すとそのたびに LLM を呼び、履歴に残る）は自動でやり直さない。読み出し（GET）の自動のやり直しは残す。(3) 失敗の理由を分けて見せる。送りすぎは 429（[PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534)）、AI が答えられない（モデルの提供終了、OpenRouter の障害）は今の 500 を 502 か 503 にして運営者向けのログを残す（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) のような事態にすぐ気づける）、回線が切れたら通信を確かめるよう促す
   - もっと手厚くするなら、発言ごとに ID を付け、サーバーが同じ ID の 2 回目には LLM を呼ばず前の返事を返す（冪等にする）。二重に送られる場面はまれなので、いどばたの規模なら (1)〜(3) で足りる、という見立て
   - 前提の事実は [[gotchas]] の「利用者画面はチャットの送信も自動でやり直す」

あわせて、Dependabot の security updates を有効にするか（今は無効で、`.github/dependabot.yml` も無い）を決める。→ 2026-12-21 に nishio の判断で、本家の repo の Dependabot の security updates、secret scanning、secret scanning の push protection、非公開の脆弱性報告を有効にした（`.github/dependabot.yml` による定期の依存更新は入れていない）

## 使われかたについて分かっていること

- 企業の研修・会議で使われているのはいどばたビジョンで、いどばた政策は使われていない。受ける理由は、試す敷居の低さと「みんなの声を集める」という共通の悩み（[[slack-idobata-2026-10-to-12]]）
- 非同期に置いておくだけでは、意見は集まりにくい。idobata-bot の最初の試行でも、企業での経験でも同じだった。ただし「いどばた2027」には、非同期でも 5 時間ほどで 12 件付いた。告知で名指しした人が書いたもので、それ以外の人からも集まるかは分からない（[[wiki-review-2026-12-23]]）。同期的に一斉に試す場（研修・ワークショップ）が最初の一歩になりやすい
- 企業への導入では、機能より「国内の取引先が請求書で提供すること」と、導入の決裁の段階が先に要る

## Open Questions

- いどばた政策を GitHub なしで使える形にする（idobata-bot の方向）のと、本家のいどばた政策を保守するのを、どう並べるか。→ 2026-12-22: nishio は policy を archive する案を出し、意見を募っている（「いどばた2027」の節）
- policy を archive する場合、開いている Issue 51 件をどう扱うか、今のリポジトリを vision と policy のどちらが引き継ぐか
- ~~fork の作者に本家へ PR を出してもらうか、本家の側で取り込むか~~ → kasseika は、作者がメンテナの権限で本家に push する予定（2026-12-22）。ほかの fork は未定
- ビジョンを組織で使うとき、契約・更新・障害の対応を誰が引き受けるか。dd2030 は何を引き受けないか

## Updates

- 2026-12-22: 「いどばた2027」の節を足した。Slack で告知したことも書いた
- 2026-12-22: 政策の Issue にも優先度のラベルを付けた。431 は中と書いていたのを、524 に合わせて高に直した
- 2026-12-22: 「政策の Issue の棚卸し」の節を足した。「メンテしないので、いずれまとめて close する」を「メンテしない可能性が高いが、それだけを理由には close しない」に改めた
- 2026-12-21: 初回作成
- 2026-12-21: 「本家の PR の棚卸し」の節を足した（PR 506 を merge、PR 465・427・407 を close）
- 2026-12-21: PR 465 の目的を Issue 516 に戻した。PR 427 は戻さない
- 2026-12-21: policy-editor ラベルの Issue 55 件を読み、[[policy-editor-issues-lessons]] にまとめた
- 2026-12-21: 手元で起動して見つけた Issue 517・518 を足した（[[local-trial-2026-12-21]]）
- 2026-12-21: 開いている Issue をプロダクトのラベルで仕分けた（policy-editor 57・vision 64・repo-wide 9）。Issue 80 を close
- 2026-12-21: policy-editor の Issue の close は急がないことにした。後からラベルが付いた 2 件も読み、[[policy-editor-issues-lessons]] に足した
- 2026-12-21: fork の改良を戻す方法の検討（[[fork-backport-options-2026-12-21]]）へのリンクと、Issue 517 の修正を保留にしたことを書いた
- 2026-12-21: fork の取り込みの次の一手（作者に意向を聞く）と、急がないという判断を書いた
- 2026-12-21: 「急がない」を「後でよい」と書いていたのを、「他人のアクションが要るものより、一人で完結するものを先に片付ける」という意味に直した
- 2026-12-21: repo-wide の 9 件を見直した（16・313・356 を close、20・19・339 を vision へ、83 を改題、Issue 519 を新設）。Issue 399・507 に PR 520・521 を出し、非公開の脆弱性報告を有効にした
- 2026-12-21: 本家の repo で Dependabot の security updates、secret scanning、push protection を有効にした
- 2026-12-21: PR 520（AGENTS.md・CLAUDE.md）と PR 521（SECURITY.md）が merge され、Issue 399・507 が close した
- 2026-12-21: `.clinerules` を消す PR 522 と、Issue 515 を直す PR 523 を出した
- 2026-12-21: いどばた政策の Issue 431 を、いどばたビジョンの Issue 524 として立て直した
- 2026-12-21: PR 522（`.clinerules` の削除）と PR 523（Issue 515 の修正）が merge された
- 2026-12-22: 本家の backend を将来 TypeScript にしたいという方向を書いた
- 2026-12-22: テストと CI を固める計画（[[test-ci-plan-2026-12-22]]）へのリンクを書いた
- 2026-12-22: node 24 に上げる [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) を出した
- 2026-12-22: Issue 83 に PR 526（本番で動かす手順と設定）を出した
- 2026-12-22: PR 526 が merge され Issue 83 が close。web.Dockerfile の node 24 化を PR 528 に出し、本物のキーで本番の形を最後まで通した
- 2026-12-22: 管理用の書き込み API に認証が無かったのを [PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) で直し、Advisory [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr) を公表した
- 2026-12-22: PR 528（web.Dockerfile の node 24 化）が merge された
- 2026-12-22: fork の監査の 9 件を本家に当てはめ、[PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529)・[PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530)・[PR 531](https://github.com/digitaldemocracy2030/idobata/pull/531)・[PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532) を出した
- 2026-12-22: PR 529〜532 が merge され、Advisory を 4 件公表した
- 2026-12-22: 最初の管理者の Advisory の重大度を High から Medium に直した（nishio「攻撃機会が狭いからHighではないのでは？」）
- 2026-12-22: セキュリティの修正の PR（527・529〜532）と、公開した 5 件の Security Advisory の対応を足した
- 2026-12-22: 運用している人向けの更新の案内を Gist にまとめた
- 2026-12-22: 更新の案内の Gist を、nishio が Slack でアナウンスした
- 2026-12-22: 回数制限の PR 534 を出した
- 2026-12-22: PR 534 の IP ごとの上限を、研修を止めないよう緩めた
- 2026-12-22: 「次にやること」に、チャットの送信に失敗したときの振る舞いの検討を足した
- 2026-12-22: PR 534 の手順書に、費用の上限は OpenRouter のキーに付けることを足した
- 2026-12-22: 細かいものはしばらく間を置く、という判断を書いた
- 2026-12-22: 「セキュリティの修正と Security Advisory」の節から、経緯の節と更新の案内の Gist へリンクした
- 2026-12-22: 「次にやること」の頭に、2026-12-22 時点の整理（急ぐもの、設計の順番、小さく直せるもの、確かめること、決めること、返事待ち）を足した
- 2026-12-22: Issue 519 が PR 533 で閉じたことと、PR 537 で入ったものを書いた
- 2026-12-22: vision の Issue の棚卸しの節を足した（20 件を close、判断待ち 11 件、残すものの優先度）
- 2026-12-22: 判断待ちだった vision の Issue のうち 9 件を close した（441 は残す）
- 2026-12-22: Issue 441 も not planned で close した（開いている vision は 39 件）
- 2026-12-22: vision の Issue に優先度のラベル（priority: high・medium・low）を付けた
- 2026-12-22: 「次にやること」に、優先度のラベルで Issue を絞る案内を足した
- 2026-12-23: 頭に「今の状態」を、後ろに「v1.0 から v2.0 までの予定」を足した。PR 525・534、Issue 517 の状態を直し、「既知の穴は残っていない」がビジョンについての確認であることを書いた
- 2026-12-23: v1.0.0 の公開、入れた修正と試していないもの、メンテナの招待を書いた。217 を解決済みとした棚卸しの誤りを訂正した
- 2026-12-23: 「いどばた2027」に付いた意見 12 件の要点を足した
- 2026-12-23: いどばた政策を idobata-policy に分けたことを書いた
- 2026-12-23: 「非同期では集まらない」に、「いどばた2027」の結果を足した
- 2026-12-24: TypeScript 版への置き換えと積み直しが済んだことを「今の状態」と「v1.0 から v2.0 までの予定」に反映した（[[idobata-main-changes-2026-12-23]]）
- 2026-12-24: 移行の区切りを「今の状態」に反映した（[[idobata-review-candidates-2026-12-24]]）
- 2026-12-24: v1.0.0 の前の確認に使ったブラウザ操作のスクリプトを repo に置いた（[画面を通した確認](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/v1.0-walkthrough-2026-12-22)、[PR 542](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/pr-542-footer)、[PR 544](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/pr-544-ime-and-buttons)）。古い画面 `/legacy` は開いた時点でエラーになり、PR 544 の `ChatInput.tsx` の修正はブラウザでは確かめられていない
- 2026-12-25: v2.0.0 の公開と、v1.0 への修正の終了を「今の状態」に反映した（[[v2-release-2026-12-25]]）
- 2026-12-28: 開いている Issue を v2.0 の後のコードと照らし直した（[[issue-triage-2026-12-28]]）
- 2026-12-29: 「次にやること」に、Dependabot の定期の更新、Issue 511・512 のその後を書いた
- 2026-12-29: Dependabot の定期の更新の最初の PR（PR 647）が入ったことを足した
- 2026-12-29: 「次にやること」の、チャットの送信に失敗したときの振る舞いが一部入ったことを書いた（PR 656）
- 2027-01-01: root の `nginx.conf` は、開発用の compose の nginx と一緒に `main` から消した（[PR 693](https://github.com/digitaldemocracy2030/idobata/pull/693)）
- 2027-01-02: 「いどばた2027」の締め切り後のまとめ（18 件）と、意見への対応の表を足した
