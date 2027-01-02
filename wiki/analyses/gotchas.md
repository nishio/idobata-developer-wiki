---
title: "いどばたの開発でつまずきやすい点"
type: analysis
summary: "いどばた本家の開発・依存更新・手元での起動で踏んだ、非自明な落とし穴の一覧。既定の LLM モデルの提供終了、v1.0 まではトップに重要論点しか出ないこと、イラストまとめのボタン、mongoose 9 の pre フック、npm の override と lockfile、親ディレクトリの node_modules、npm の版、Dockerfile が前提にする依存の配置、backend の NODE_ENV=production の経路が動いたことがなかったこと、vision/frontend の自前の lockfile、古い PR が今の main に当たるかの確かめ方、v1.0 から 2026-12-23〜24 の main に移すとテーマが下書きになった場合（v2.0.0 では直っている）。Slack で報告されてきたもの（ビジョンだけ使いたいのに政策の準備までしてしまう、ポート 3000 の衝突、instanceof によるメッセージの判定、テーマが一覧に出ない、vite の開発サーバでの運用、いどばた政策の GitHub 待ち、出力への他言語の混入）"
sources:
  - idobata-dependabot-fix-2026-12-20.md
  - slack-idobata-2025-03-to-2026-10.md
  - idobata-dev-meeting-minutes.md
  - local-trial-2026-12-21.md
  - maintenance-status-2026-12-21.md
  - idobata-merge-report-2026-12-24.md
---

# いどばたの開発でつまずきやすい点

前半は、依存更新（[[idobata-dependabot-fix-2026-12-20]]）と、その後の開発・起動で踏んだもの。後半の「Slack で報告されてきた落とし穴」は、2025〜2026 年に Slack で報告されたもの。

## mongoose 9 は pre フックに `next` を渡さない

`function (next) { ...; next(); }` のままだと保存のたびに TypeError で落ちる。async 関数にしてエラーは throw する形に直す（mongoose 8 でも動く）。[PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533)（2026-12-22）より前は、本家のテストが DB に触れなかったので、依存を上げただけでは `npm run check` が通ってしまった。

## mongoose 9 は、配列で書く更新（更新パイプライン）を既定で拒否する

`findByIdAndUpdate(id, [{ $set: ... }])` のように配列を渡すと、`Cannot pass an array to query updates` で落ちる。options に `{ updatePipeline: true }` を渡す。model を mock にした単体テストでは捕まらないので、本物の MongoDB を通す結合テストで確かめる（[Issue 556](https://github.com/digitaldemocracy2030/idobata/issues/556)、[PR 561](https://github.com/digitaldemocracy2030/idobata/pull/561)）。

## mongoose 9 では、`findOneAndUpdate` に `new: true` ではなく `returnDocument: "after"` を渡す

`new: true` でも動作は同じだが、実行時に「the `new` option ... is deprecated」という警告が出る。`findByIdAndUpdate` も同じ。lint・型検査・テストは落ちないので、`new: true` が新しく書かれても CI では気づかない。`main` に残っていた 9 か所は [PR 618](https://github.com/digitaldemocracy2030/idobata/pull/618) で置き換えた。

## mongoose 9 は、条件に配列を渡すと「どれかに合う」で探す

文字列の項目に配列を渡して `findOne({ userId: ["a", "b"] })` とすると、エラーにならず `$in` として扱われ、どれかに合うものが返る。Express は `?userId=a&userId=b` を配列にするので、`if (!userId)` だけの確認では通り抜ける。`req.query as { userId?: string }` と書いても、型検査はこれを見つけない。クエリの値を検索に渡す前に、`typeof userId !== "string" || userId === ""` で断る。

チャットを読む 2 つの API（`thread` と `thread-by-question`）がこの形だった（[PR 652](https://github.com/digitaldemocracy2030/idobata/pull/652)）。合う `userId` を知らなければ何も返らないので、他人の会話が新しく読めるようになるものではなかった。

本文の値でも同じことが起きる。ログインの `email` に配列を送ると、候補のどれかで照合し、1 回の要求で何千件ものアドレスを試せた（[PR 674](https://github.com/digitaldemocracy2030/idobata/pull/674)）。`$` で始まるキーを断る仕組みは、配列を止めない。配列にはキーが無いため。

CodeQL の `js/sql-injection` の指摘を誤検知として閉じる前にも、同じことを見る。「`$` で始まるキーは `createJsonParser` が断る」「クエリは入れ子にならない」だけでは、閉じる理由に足りない。検索に渡す値が文字列だと、その処理の中で確かめているかまで読む。

閉じた指摘と同じ処理でも、場所を移すと、新しい指摘としてもう一度出る。[PR 687](https://github.com/digitaldemocracy2030/idobata/pull/687) では、画像の一時ファイルを消す行を `finally` に移したら、`js/path-injection` が出直して CodeQL のチェックが落ちた。前に閉じた理由が今も当てはまるかをコードで確かめてから閉じる。

## 画面が 200 を返しても、表示されているとは限らない

`deploy/vision` の nginx は、無いパスにも `index.html` を 200 で返す。vite の `base` と配信するパスが食い違うと、JavaScript の代わりに `index.html` が返り、画面は真っ白なのに、どのリクエストも 200 になる。ビルドや配信の設定を変えたら、ブラウザで開いて確かめる（[Issue 557](https://github.com/digitaldemocracy2030/idobata/issues/557)、[PR 562](https://github.com/digitaldemocracy2030/idobata/pull/562)）。

## npm の override は lockfile の既存のエントリを消さないと効かない

`overrides` を足して `npm install` しても、lockfile にある版は残る。エントリを消して入れ直すと効くが、子の依存が lockfile から黙って欠けることがある（`npm install` も `npm audit` も成功する）。lockfile の各エントリの依存が解決できるかを確かめ、欠けたら親のエントリも消して入れ直す。

## fork を取り込むと、直した依存の版と `overrides` が戻ることがある

fork が古い lockfile を持っていると、取り込みで lockfile が前の版に戻る。[PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513) で上げた推移依存の一部と `vision/frontend/package.json` の `overrides` が、[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) の取り込みで戻った。テストは通るので気づきにくい。取り込みの PR では、`package.json` の `overrides` が残っているかと、`npm audit` が root と `vision/frontend` の両方で 0 件かを見る。[PR 585](https://github.com/digitaldemocracy2030/idobata/pull/585) で入れ直した。

戻るのは依存だけではない。PR 513 で直した mongoose の書き方（`new: true` の置き換え）も、同じ PR 549 で元に戻っていた。警告が出るだけで落ちなかったため、2026-12-25 に [PR 618](https://github.com/digitaldemocracy2030/idobata/pull/618) で直すまで残っていた。取り込みの後は、本家で前に直した書き方が戻っていないかも grep で見る。

入力の確認も同じで、v1.0 のチャットの API にあった「`userId` が文字列か」の確認が、取り込んだ版の 2 つの API には無かった（[PR 652](https://github.com/digitaldemocracy2030/idobata/pull/652)）。前の版に向けて書いたテストを今の版に書き直して走らせると、こうした抜けが見つかる。

## 開発者 wiki の `work/` に clone すると、wiki の `node_modules` で依存の欠けが隠れる

この wiki の root には Quartz 用の `node_modules` がある。`work/idobata` で動かすと、lockfile から欠けた依存が wiki 側から読まれて動いてしまう。最終確認は `work/` の外のまっさらな clone と、CI と同じ版の node のコンテナで行う（[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) の merge 後は node 24）。

## npm の版で結果が変わる

- npm 9.2・10.9 は workspace の依存更新の途中で `Cannot read properties of null (reading 'edgesOut')` で落ちた。npm 11 なら通る
- npm 11 が書く lockfile は npm 10 と形が違う（esbuild のプラットフォーム別パッケージの `"peer": true` の有無など）。最後に CI と Docker と同じ版の node のコンテナで `npm install` し直して形式を揃え、2 回目の install で差分が出ないことを確かめる。CI は版の指定が無く実際は node 24（npm 11）、Docker は node 20 だった。node 20 は 2026-04-30 に EOL なので、[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) で Docker と CI を node 24 に揃え、lockfile も npm 11 の形式にした（2026-12-22 merge）

## Dockerfile は依存の配置を前提にしている

idea-discussion の backend の Dockerfile は root の `node_modules` だけをコピーし、compose も同じ場所を匿名ボリュームで覆う。依存の入れ直しで express などが workspace の下の `node_modules` に置かれると、コンテナで起動しない。lockfile の検査では分からないので、イメージを実際に起動して確かめる。

## `vision/frontend` は workspace なのに自前の lockfile を持つ

docker compose がこのディレクトリだけをマウントして `npm install` するため。依存を更新するときは root と `vision/frontend` の 2 つの lockfile の両方が対象になる。

使われる場面が違う。本番のビルド（`deploy/vision/web.Dockerfile`）と CI は root の lockfile を、開発の compose は `vision/frontend` の lockfile を使う。Dependabot の PR は片方だけを直すことがあり、CI が通っても `vision/frontend` の lockfile を確かめたことにはならない。merge する前に、もう片方に入っている版を見る。例: [PR 547](https://github.com/digitaldemocracy2030/idobata/pull/547) は `vision/frontend` だけを直したが、本番で使う root の側はもともと新しい版だったので、追加の作業は要らなかった。v1.0 の開発の compose には古い版が残るが、v1.0 への修正は終わった。v2.0.0 では上がっている。

2 つの lockfile は、中身もずれている。2026-12-31 の `main`（`f7fed3a`）で比べると、`vision/frontend` の lockfile の 346 個のうち 83 個で、root と版が違う。直接の依存では `react`・`react-dom` が開発の compose で 19.2.4、本番のビルドと CI で 19.1.0。`socket.io-client`・`tailwindcss`・`tailwind-merge` なども違う。開発の compose で見えた動きは、本番と同じ版で見たものではない。片方でだけ起きる不具合を調べるときは、先に 2 つの版を比べる。

## Dependabot の PR の lockfile の衝突は、main の版から作り直す

衝突した `package-lock.json` を手で直さず、`main` の版に戻してから、node 24 のコンテナで `npm install --package-lock-only` を流し、もう一度流して差分が出ないことを見る（2026-12-24、[PR 551](https://github.com/digitaldemocracy2030/idobata/pull/551) など）。気をつけること:

- `^` の範囲だと、PR が上げようとした版より新しい版が入ることがある（[PR 580](https://github.com/digitaldemocracy2030/idobata/pull/580) は axios 1.22.0 の PR なのに 1.23.0 が入った）。PR の版に合わせるなら、版を指定して入れ直す
- `package.json` の版も変わる PR では、`vision/frontend` の lockfile も作り直す。Dependabot は root の側しか直していなかった
- 1 本 merge すると残りの PR がまた衝突するので、1 本ずつ順に進める

## 版の指定が無い Python の依存は、検査の「0 件」を安全の根拠にしない

`vision/python-service/requirements.txt` には、版を書いていない依存があり、lockfile も無い（2026-12-31 の時点）。OSV-Scanner や Dependabot のようにファイルに書かれた版を見る検査は、版が分からない依存を照らし合わせられない。0 件と出ても「問題が無い」ではなく「調べられていない」かもしれない。

実際に入る版を決めてから調べる。`pip-audit -r requirements.txt` は、依存の依存まで版を解決して照らし合わせる。入る版は Python の版でも変わるので、`vision/python-service/Dockerfile` と同じ Python のイメージの中で走らせる。版を固定していない間は、イメージを作り直すたびに入る版が変わりうるので、前の結果も使い回さない。

## 確かめ方: main とブランチで同じことを流して比べる

「動いた」だけでなく、更新前と同じ振る舞いかを見る。比べることで、見つけた不具合が今回の変更によるものか、前からあるものかも切り分けられる（[Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514)・[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515) はどちらも main で同じ結果だった）。

### 比べる台本では、両側が動いたことを確かめる

LLM のプロンプトを前後で比べた台本で、前の側が 1 回も動いていないのに「失敗 0」と出た。両側が同じ題名のテーマを作り、題名は一意なので、片方がエラーになっていた。エラーは結果のファイルに入るだけで、画面には出なかった。偽の LLM での試しでも同じ失敗が起きていたのに、呼び出しの数を見ていなかった（2026-12-25、[scripts/verify/llm-question-count](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/llm-question-count)）。

- 呼び出しの数を先に計算し（論点 × 意見 × 回数など）、合わなければ止める
- 片側の失敗を結果に書いて続けず、全体を失敗にする

## backend の `NODE_ENV=production` の経路は動いたことがなかった

いどばたビジョンの backend（`vision/idea-discussion/backend`）は、compose でも各地の運用でも `NODE_ENV=development` で動いてきた。`production` で動かすと、`server.js` の静的配信の分岐にある `app.get("*")` が Express 5（2025-04 の最初から 5 系）の書き方ではないので、起動の時点で `PathError` で落ちる。この分岐がフロントの dist として指す `../frontend/dist` も、[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501) の前も後も実在しない場所だった。Dockerfile の `production` ステージの `npm start` も、作られない `build/server.js` を指していた（[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)、[PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直した）。

手元でイメージを起動して確かめるときは、`.env.template` の変数を一通り渡す。`JWT_EXPIRES_IN` が無いと、管理者のログインが「認証に失敗しました」になる（ログには jsonwebtoken の `"expiresIn" should be a number of seconds...` が出る）。

## 書き込みのルートを足すときは認証を付ける

いどばたビジョンの backend は、ルートごとに `protect, admin` を付ける作り（router 全体には掛けない。埋め込みのルーターは他のルーターと同じパスに mount されているので、`router.use` で掛けると無関係のリクエストまで 401 になる）。付け忘れが 2025-04 から約 1 年 8 か月残っていた（[PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527)、Advisory [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr)）。今は `vision/idea-discussion/backend/tests/routeAuth.test.ts` が全ルートを走査するので、付け忘れると `npm run check` が落ちる。参加者が使う書き込みなら、同じテストの `PUBLIC_WRITES` に足す

## API の検査を厳しくしたら、画面が何を送っているかも見る

[PR 604](https://github.com/digitaldemocracy2030/idobata/pull/604) で、論点の会話を返す API が、URL のテーマに論点が属するかを確かめるようになった。画面は以前から、テーマ ID の代わりに `any` を送っていたので、404 になり、論点のページを開き直すと前の会話が出なくなった（[PR 616](https://github.com/digitaldemocracy2030/idobata/pull/616) で修正）。backend のテストは正しいテーマ ID を送り、frontend のテストは API を丸ごと差し替えていたので、どちらも通っていた。API が断る条件を増やすときは、`vision/frontend` と `vision/admin` の `apiClient.ts` でその URL を探し、画面と本物の backend をつないで 1 回動かす。

## 重要論点を参加者に返す処理を足すときは、伏せた論点かを確かめる

取り下げた論点の文は、伏せても DB に残っている（[PR 615](https://github.com/digitaldemocracy2030/idobata/pull/615)）。`SharpQuestion` を読んで参加者に返す API を足すと、確かめない限り、伏せた文がそのまま出る。`constants/questionStatuses.ts` の `isQuestionRedacted` で判定する。論点まとめなどの `questionText` の写しや、論点での会話にも同じ文が入る。`tests/integration/questionRedaction.test.ts` が主な API の応答を見ているので、足した API もそこに加える。

取り下げた論点を読むだけにする判定は、画面ごとに書かれている。論点のページにはあったが、コメント一覧には無く、押しても会話が始まらないボタンが出ていた（[PR 620](https://github.com/digitaldemocracy2030/idobata/pull/620)）。

## 意見（課題・解決策）を読む処理を足すときは、非公開の意見を除く

管理者が非公開にした意見も、文は DB に残っている（[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)）。`Problem`・`Solution` を読んで参加者に返す、または AI に渡す処理を足すと、条件を付けない限り、その文が出る。

- **条件は `constants/opinionVisibility.ts` の `shownOpinionCondition` か `isOpinionShownToParticipants` を使う。** 「hidden でない」とは書かない。状態を足したとき（公開前の確認待ちなど）に、見せる側に倒れるため
- **例外は意見の抽出。** AI に渡す「抽出済みの意見」から非公開の意見を外すと、本人が同じことを言い直したときに、同じ文が新しい公開の意見になる。ここでは除かない
- **ID や件数からも分かる。** `QuestionLink` のように意見の状態を持たないデータを数えるときも除く。参加者への応答に、材料にした意見の ID を入れない
- **AI の順番を待つ間に、非公開になることがある。** まとめて読んで順に AI に渡す処理では、渡す直前に確かめ直す（`workers/linkingWorker.ts` の `isItemCurrent`。[PR 645](https://github.com/digitaldemocracy2030/idobata/pull/645) までは `isItemStillShown`）
- **意見から何かを作って保存するなら、材料の意見の ID をすべて記録する。** 参加者に返すときは `services/opinionOutputs.ts` の `withholdOutput` に通す。記録が漏れると、意見を非公開にしても、言い換えた文が残る
- **材料にする意見の種類を増やしたら、ID を読む箇所を全部直す。** 「その他の意見」に解決策を足したとき（[PR 651](https://github.com/digitaldemocracy2030/idobata/pull/651)）は、要約を止める判定のほかに、作り直しの案内、要約への反応の追跡、書き出し、取り込みと、その前の検証も直した。材料の ID は `services/otherOpinionSources.ts` の `findGroupSourceIds` で読む

足した API は `tests/integration/opinionHiding.test.ts` にも加える。意見から派生したものの追い方は [[post-merge-audit-2026-12-28]]、テストで気づける範囲は [[opinion-hiding-mutation-pbt-2026-12-28]] にある。

## 2026-06-30 より前の版から更新すると、プロフィール画像が表示されなくなる

[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501) で `idea-discussion/` が `vision/idea-discussion/` に移った。開発用の compose は backend のディレクトリをそのままマウントしていて、プロフィール画像は git に入らない `idea-discussion/backend/uploads/` に置かれている。データベースの `users.profileImagePath` にはコンテナの中の絶対パス（`/app/idea-discussion/backend/uploads/...`）が入り、URL は今のディレクトリからの相対パスで作る。そのため更新すると、画像のファイルは古い場所に取り残され、URL は `../../../idea-discussion/...` の形に壊れる。MongoDB のボリューム（`mongo_data`）とコンテナ名は変わらないので、ほかのデータはそのまま使える。直すには、画像を `vision/idea-discussion/backend/uploads/` に移し（コンテナが root で作ったので sudo が要る）、`profileImagePath` の `/app/idea-discussion/` を `/app/vision/idea-discussion/` に書き換える。2026-06-23 の版（`7be7549`）で画像を上げてから main に更新して、壊れることと、この手順で直ることを確かめた（2026-12-22）。開発用の compose で backend の `node_modules` を覆う名前の無いボリュームは、依存が root の `node_modules` に入るので、更新しても古い依存は残らない（同じ日に確かめた）

## v1.0 から 2026-12-23〜24 の `main` に移すと、テーマが「下書き」になって参加者から見えなくなることがあった

**[v2.0.0](https://github.com/digitaldemocracy2030/idobata/releases/tag/v2.0.0) では直っている**（[PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581)、2026-12-24 に merge）。公開中のテーマは公開中のまま移る。v1.0 で無効にしていたテーマは、今も下書きになる。下は、直す前の `main` に移した環境の記録。

直す前の `main` は起動時に、v1.0 の `isActive` と `disableNewComment` からテーマの状態を 1 回だけ決めていた（`vision/idea-discussion/backend/server.ts`）。次のテーマは「下書き」になった。

- v1.0 で無効にしていたテーマ
- 有効でも、`disableNewComment` の欄が DB に無いテーマ。この欄は 2025-05-22 の `20157f1` で足されたので、それより前に作り、その後に保存し直していないものが当てはまる

2026-12-24 に、`20157f1` の直前の版、v1.0.0、`main`（`dac8160`）の順に同じ DB で起動して再現した（[scripts/verify/theme-status-migration](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/theme-status-migration)）。

| テーマ | v1.0 の参加者の一覧 | `main` に移した後 |
|---|---|---|
| 古い版で作り、保存し直していない | 出る | **下書き。一覧から消え、開くと 404** |
| 古い版で作り、v1.0 で一度保存した | 出る | 公開中 |
| v1.0 で作った（有効） | 出る | 公開中 |
| v1.0 で作った（新規コメントを無効化） | 出る | 終了 |
| v1.0 で作った（無効） | 出ない | 下書き |

データは消えない。管理者が状態を「公開中」に変えると、参加者からまた見えるようになる（再現の中で確かめた）。

- **移す前に避ける**（直す前の `main` に移すとき。v2.0.0 に移すなら要らない）: v1.0 の管理画面で、公開しているテーマを一度保存する。当てはまるテーマは、DB で `db.themes.find({isActive: true, disableNewComment: {$exists: false}}, {title: 1})` とすると分かる
- **移した後に気づく**: backend のログに `fallback(draft)=1` のように 1 以上の数が出る（直す前の版の書き方）。テーマの状態を管理画面で確かめる
- **直し方**: `isActive: true` で `disableNewComment` が `true` でないテーマを、すべて「公開中」にする。[Issue 576](https://github.com/digitaldemocracy2030/idobata/issues/576) で知らせ、[PR 581](https://github.com/digitaldemocracy2030/idobata/pull/581) で直した（2026-12-24 に merge）。この PR のブランチでは、上の表の 1 行目も「公開中」のままになることを確かめた

詳しくは [[idobata-merge-report-2026-12-24]]。

## 利用者画面はチャットの送信も自動でやり直す

**`main` では 2026-12-29 に直した**（[PR 656](https://github.com/digitaldemocracy2030/idobata/pull/656)）。サーバーのエラーではやり直さず、ネットワークのエラーだけやり直す。送れなかった文は入力欄に戻る。時間切れのときは、サーバーに届いていることがあるので戻さない。読み出しのやり直しは残っている。下は v2.0.0 までの動き。

`vision/frontend/src/services/api/apiClient.ts` の `withRetry` は、サーバーのエラー（500・502・503・504）とネットワークのエラーを、1 秒おきに最大 3 回やり直す。チャットの送信（`POST .../chat/messages`）も同じ。30 秒のタイムアウトは `TIMEOUT_ERROR` になり、やり直さない。429 もやり直さない。

チャットの処理（`chatController.ts`、v1.0 では `.js` の `handleNewMessageByTheme`）は、スレッドを探して文脈を組み立て、LLM を呼び、返事を足してから初めて保存する。500 になるのはほぼ LLM の呼び出しの失敗（提供終了のモデル、キーの誤り、OpenRouter の障害）で、返事が生成されていないのでトークンは使われず、データベースにも残らない。500 のやり直しで費用が膨らむことはほぼ無い。例外は、LLM が成功した後の保存で失敗したとき（まれ）と、回線が途中で切れたとき（サーバーは最初のリクエストを最後まで処理しうるので、やり直しで LLM が二重に呼ばれ、履歴に同じ発言が残る）。回数制限（[PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534)）では、LLM の障害の間は 1 回の送信が最大 4 回と数えられる（2026-12-22 にコードを読んで確かめた）

## 回数制限の `skipFailedRequests` は、返事の前に接続が切れた送信も数えない

`express-rate-limit` の `skipFailedRequests: true` は、400 以上の応答だけでなく、応答を返し終える前に接続が閉じた送信の回数も戻す（8.7.3 のコードで確かめた）。チャットでは、接続が切れても backend は AI を呼び終え、発言も保存する。利用者画面は 30 秒で待つのをやめて接続を切るので、わざとでなくても、AI を使ったのに数えない送信ができる。

[PR 662](https://github.com/digitaldemocracy2030/idobata/pull/662) の 1 人 1 日の上限（`RATE_LIMIT_CHAT_PER_USER_PER_DAY`）は、これを承知で使い、手引きに書いた。userId を作り直せば数え直しになる制限なので、コードを複雑にして防ぐほどではないと判断した。費用を厳密に数えたいときは、この設定を使わず、400 以上の応答を返し終えたときだけ自分で戻す。費用の総額は、接続先のキーの上限で抑える。

## 2026-06-30 より前の PR は、パスが今の main と違う

[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)（2026-06-30）で、`frontend/`・`idea-discussion/`・`policy-edit/` などをトップレベルの `vision/` と `policy/` の下に移した。続く [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) で `policy-edit/mcp/` は無くなった。これより前に出た PR や fork の差分は、古いパスのまま書かれている。

古い PR が今の main にまだ当たるかは、GitHub の表示ではなく手元で確かめる。GitHub の mergeable は、長く放置された PR では UNKNOWN のままだったり、リネームを追わずに CONFLICTING と出たりする。2026-12-21 の PR の棚卸しでは、GitHub が CONFLICTING と出した [PR 465](https://github.com/digitaldemocracy2030/idobata/pull/465) が、手元ではリネームを追って衝突なしに当たった（[[maintenance-status-2026-12-21]]）。

```
git fetch origin pull/465/head:refs/remotes/pr/465
git merge-tree --write-tree --name-only origin/main pr/465   # 終了コード 1 なら衝突。衝突したファイルと理由が出る
```

2026-12-23 には、`policy/` が別の repo に分かれ、`vision/` が TypeScript 版に置き換わった。それより前の PR は、上の読み替えをしてもほぼ当たらない。

ただし、当たっても CI は古い main で走ったままなので、build とテストは別に流す。

## 既定の LLM モデルが提供終了していると、AI チャットが 500 になる

いどばたビジョンの既定のモデル（`google/gemini-2.5-flash`・`google/gemini-2.5-pro`・`anthropic/claude-sonnet-4`）は、2026-12-21 には 3 つとも OpenRouter で提供が終わっていた。画面には「メッセージの送信中にエラーが発生しました」としか出ず、原因はバックエンドのログの 404 で分かる。`.env` の `LLM_MODEL`・`LLM_PRO_MODEL`・`LLM_VISUAL_MODEL` で今あるモデルに差し替え、`docker compose up -d idea-backend` でコンテナを作り直す。いどばた政策はモデルを直書きしていて、環境変数では差し替えられなかった。2026-12-22 の [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で既定が `google/gemini-3.8-flash` に置き換わり、政策も `POLICY_LLM_MODEL` で替えられるようになった。それより前の版を動かしているか、既定のモデルがまた提供終了になったときは、同じ対処をする。v2.0 と今の `main` では、`.env` ではなく管理画面のシステム設定の「用途ごとのモデル」で替える（[PR 554](https://github.com/digitaldemocracy2030/idobata/pull/554)）（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)、[[local-trial-2026-12-21]]）。

## v1.0 までは、利用者画面のトップに出るのはテーマではなく重要論点

v2.0 からは、公開中のテーマと終了したテーマもトップに出る。プルダウンに出るのは、今も重要論点だけ。作った重要論点は下書きになり、公開するまでトップにも出ない。本家の `docs/production-setup.md` にも v1.0 の頃の説明が残っていたので、[PR 649](https://github.com/digitaldemocracy2030/idobata/pull/649)（`main`）と [PR 650](https://github.com/digitaldemocracy2030/idobata/pull/650)（`v2.0`）で直した。下は v1.0 までの話。

テーマを作ってアクティブにしても、利用者画面のトップのプルダウンと「お題リスト」には何も出ない。出るのは重要論点だけなので、管理画面で「重要論点生成」を押すまでは、テーマには `/themes` からしか辿れない（[[local-trial-2026-12-21]]）。

## 管理画面の「イラストまとめ」は、前に選んだ重要論点に対して動く

重要論点一覧の「イラストまとめ」列の「更新する」は、1 回目は何も起きず、別の行で押すと前に選んだ行のイラストまとめを作り直す。先に行そのものをクリックして選んでから押せば、その行に対して動く。v1.0.0 で直った（[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544)、[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)、[[local-trial-2026-12-21]]）。

## Safari の日本語入力は `isComposing` だけでは見分けられない

Enter で送信する入力欄は、変換を確定する Enter を無視する必要がある。Chrome では確定の Enter の `isComposing` が `true` になるが、Safari では `false` で届き、送信されてしまう。`keyCode === 229` も合わせて見る。ビジョンは `vision/frontend/src/lib/ime.ts` の `isImeKeyDown` にまとめた（[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544)、[Issue 524](https://github.com/digitaldemocracy2030/idobata/issues/524)・[Issue 431](https://github.com/digitaldemocracy2030/idobata/issues/431)）。Enter で送信する入力欄を増やすときは、これを使う。

## 安定した版を使うつもりで `main` を追いかけている

v1.0.0 より前に clone した環境は `main` を追いかけている。そのまま `git pull` すると、2026-12-23 に入った TypeScript 版（[[idobata-main-changes-2026-12-23]]）に変わる。安定した版は `v2.0` ブランチ（v1.0 への修正は終わった）。2026-12-23 より前の `main` からは、`git pull` や切り替えだけでは移れないので、本家の「v1.0 から移すとき」の[手順](https://github.com/digitaldemocracy2030/idobata/blob/v2.0/docs/production-setup.md#v10-から移すとき)で移す。それより後の `main` なら、バックアップを取ってから `git fetch origin && git switch v2.0` で切り替え、同じ文書の「更新」に従う。

## repo を分けるとき、commit メッセージの番号に注意する

履歴ごと別の repo に移すと、commit メッセージの `#123` は新しい repo の番号を指す。`owner/repo#123` に書き換えると、push したときに元の Issue に参照が付き、`fix` などの語が前にあれば閉じてしまうことがある。[idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) では、リンクにならない `idobata-123` にした（[[maintenance-status-2026-12-21]] の「いどばた政策の分割」）。

## Slack で報告されてきた落とし穴

ここから下は [[slack-idobata-2025-03-to-2026-10]] と [[idobata-dev-meeting-minutes]] で利用者や開発者が報告したもの（末尾の、抽出の AI と「書かない」指示の 2 つは、2026-12 の作業で分かったこと）。2026-12-20 の main（7035ffa）でコードに同じ形が残っていることは確かめたが、再現はしていない。

### いどばたビジョンだけ使いたいのに、いどばた政策の準備までしてしまう

人も AI も、ビジョンだけを使いたいのに、政策にしか要らない GitHub App の設定や PostgreSQL を準備しようとする（2025-10）。2 つが同居していた版（v1.0 まで）の話で、今の本家にはビジョンだけがある。`policy/backend/Dockerfile` はビルド時に GitHub App の秘密鍵のファイルをコピーするので、鍵が無いと全サービスまとめてのビルドが失敗する（[Issue 500](https://github.com/digitaldemocracy2030/idobata/issues/500)）。ビジョンだけなら、compose で動かすサービスをビジョンのものに絞る。

### バックエンドのポート 3000 が広聴AI とぶつかる

広聴AI を同じ機械で動かしているとポートが取れず、画面には「データ取得に失敗しました」としか出ない（2025-06、2025-08）。

### チャットのメッセージの種類を `instanceof` で見分けている

フロントは `UserMessage` などのクラスで発言の種類を表し、表示を `instanceof UserMessage` で分けている。API から取った値を `as Message[]` でキャストするだけの箇所（`vision/frontend/src/components/AppLayout.tsx`）では、クラスのインスタンスにならないので、利用者の発言が AI の側に表示される（v1.0 まで。今の `main` にこのキャストは無く、`instanceof` で分ける形は残っている）。立憲民主党向けのクラウドで起き、手元では起きなかった（2025-08）。nishio は「role の値で分けていれば起きなかった」とした。議事録では、本番ビルドで JS が minify されるとこの形で壊れうる、と見ている（[[idobata-dev-meeting-minutes]]、2025-08-20）。

### 管理画面で作ったテーマが一覧に出ない

2025-10 と 2025-12 に、複数の人が同じところで詰まった。議事録には、テーマのアクティブ／非アクティブの表示がおかしく、非アクティブにすると管理画面からも消える、という報告もある（2025-10-16、別の環境でも再現したらしい）。kasseika の fork が「非アクティブなテーマ」まわりを直している（[[idobata-forks-observation-2026-12-20]]）。

2026-12-21 に手元で試すと、利用者画面のトップは重要論点だけを出すので、テーマを作っただけではトップに何も出なかった（上の「v1.0 までは、利用者画面のトップに出るのはテーマではなく重要論点」）。報告された件の原因がこれだったかは確かめていない。

### compose はフロントを vite の開発サーバで動かす

`docker-compose.yml` のフロントと管理画面は `npm run dev`（vite の開発サーバ）で起動する。2025 年に dd2030 のデモをこの形で本番に出していたところ、定期的に落ちた（WebSocket の `RangeError: Invalid WebSocket frame: RSV1 must be clear` でプロセスが終わり、502 になる）。議事録では「フロントを静的にホストすれば直る見込み」とされた一方で、2025-10-16 には「静的ビルドしてホストすると動かない」という報告もあり、どちらも原因は確かめられていない（[[idobata-dev-meeting-minutes]]）。

2026-12-22 に、利用者画面と管理画面を静的にビルドして nginx で配信し、`/api`・`/uploads`・`/socket.io` を backend に渡す形を、まっさらな clone で試した。表示、管理画面のログイン、WebSocket の接続、チャットの送信が backend から OpenRouter に届くところまで動いた。ブラウザから見て API が同じオリジンになるので、`VITE_API_BASE_URL` は空でよい（空でなく未定義だと `undefined/api` を呼ぶ）。この形の手順と設定を [PR 526](https://github.com/digitaldemocracy2030/idobata/pull/526) に出した。root の `nginx.conf` は開発サーバを前提にしていて、`/api/idea/` を剥がして渡す書き方が backend の `/api/...` と合っていない。

本番の形で起動するときは、`.env.template` に無い `API_BASE_URL` も設定する。プロフィール画像の URL は `API_BASE_URL` を基に作られ、空だと `http://localhost:3000` を指す。

### いどばた政策は GitHub の応答をそのまま待つ

提案を GitHub に直接書き込むので、差分が大きいと 502、GitHub 側が 504 を返すと提案が消える（チームみらいでの運用、2025-06〜07）。API の rate limit にも当たる。直すなら、提案をいったん自前の DB に保存してから GitHub に送る形にする（[[idobata-dev-meeting-minutes]] の 7/23 の振り返り）。

### LLM の出力に日本語以外が混ざる

Gemini 2.5 Pro でキリル文字やハングル、英語が混ざった（2025-05、2025-08）。プロンプトで日本語を明示する PR は自動で閉じられた。キリル文字とハングルは正規表現で検知してやり直すのが簡単、という案がある。

### 一括置換で別の語まで変わる

「問い」を「重要論点」に置き換えたとき、プロンプトの「問い合わせる」まで変わった（[PR 428](https://github.com/digitaldemocracy2030/idobata/pull/428)）。用語を変えるときは、プロンプトの文面も差分で読む。

### 抽出の AI に渡すのは会話の全体、意見を探すのは最新の発言だけ

抽出（`workers/extractionWorker.ts`）は、会話の全体を AI に渡すが、新しい意見は `[LATEST USER MESSAGE]` の印の付いた発言だけから探すよう指示している。この指示は、2025 年 4 月に本家に入った最初の版からある。コードには「会話の全体を毎回読み直す」というコメントもあり、全体から探すと読み違えやすい。

- **抽出を間引くと、間の発言の意見が抜ける。** [PR 641](https://github.com/digitaldemocracy2030/idobata/pull/641) の最初の版がこれだった。今は、発言ごとに 1 回ずつ、順番に行う
- **テストの偽の AI は、本物への指示と同じ範囲だけを見るように作る。** 偽の AI も会話の全体を見ていたので、抜けに気づけなかった
- 本物の AI が指示をどこまで守るかは測っていない。どちらに転んでも困らない作りにしておく（[[opinion-order-quint-2026-12-28]]）

### 「書かない」指示を足したら、書くべきものを落としていないかも数える

テーマと関係のない発言を抽出しない指示（[PR 624](https://github.com/digitaldemocracy2030/idobata/pull/624)）は、最初の文面では、遠回しに語られた意見まで落としていた。遠回しな発言が 8 件のテストでは見えず、増やして測ると、意見が書かれた数が 125/134 から 110/134 に減っていた。減らしたいものと、残したいものの両方を数える（[[mock-sessions-2026-12-27]]）。

## AI の返事を待つ間に、データは変わる

抽出・結び付け・論点の生成は、AI の返事を数秒から数分待つ。その間に、参加者の次の発言、本人による意見の修正、管理者の操作が割り込む。2026-12-28 に調べて、3 件の不具合が見つかった（[[opinion-order-quint-2026-12-28]]）。裏で走る処理を足す・変えるときは、次を見る。

- **返事を受け取った後、保存する前に、読んだときと同じかを確かめる。** 前に確かめただけでは、待つ間の変更に気づかない（[PR 645](https://github.com/digitaldemocracy2030/idobata/pull/645)）
- **「何もしない」分岐も見る。** AI が「関連なし」と答えたら何も保存しない作りでは、前の判定の結果が残る。処理が重ならなくても起きる（同じ PR）
- **印を付けてから後で消す処理は、消すときに、自分の付けた印が残っているかを確かめる。** 論点の操作のロックは 15 分で期限が切れるので、遅れた処理と次の操作が重なることがある（[PR 648](https://github.com/digitaldemocracy2030/idobata/pull/648)）
- **順序をテストで決める。** 偽の AI の返事をテストから返すようにすると、割り込む順序を再現できる（`tests/integration/linkingAfterEdit.test.ts`）

待つ間にテーマそのものが削除されることもある。会話と意見は、[PR 688](https://github.com/digitaldemocracy2030/idobata/pull/688) から、保存した後にテーマが無いと確かめられたら消す。論点・その他の意見・レポート類を作っている間の削除では、結果が残ることがある（コードを読んだだけで、試していない）。

## 読んだ値で埋めて、全体を書き戻さない

AI を待たない普通の API でも、同時に届いた 2 つの要求は、読みと書きの間で入れ違う（[[races-quint-lean-2026-12-29]]、[Issue 663](https://github.com/digitaldemocracy2030/idobata/issues/663)）。どちらも成功を返すので、画面からは気づけない。

- **送られなかった項目を、読んだときの値で埋めて書かない。** 題名だけを直す要求が、同時に届いたアーカイブを取り消した。送られた項目だけを書く
- **状態を変える書き込みは、読んだときの状態のままのときだけ行う。** 条件に合わなければ 409 を返す。上の「送られた項目だけ」と、両方が要る（片方だけでは、モデルの上で反例が残った）
- **条件を確かめる更新を済ませた後に、読んだときの文書を `save()` で書き戻さない。** 降格して admin を数えた後の `save()` が、役割をもう一度書いていて、admin が 0 人になる順序があった（[PR 666](https://github.com/digitaldemocracy2030/idobata/pull/666)）

## 後から足した「確かめ」が失敗したときに、前より悪くならないかを見る

2026-12-31 に入れた直し 4 本（[PR 687](https://github.com/digitaldemocracy2030/idobata/pull/687)〜[690](https://github.com/digitaldemocracy2030/idobata/pull/690)）は、全テストと E2E が通った状態で出したのに、どれも CodeRabbit のレビューで正しい指摘が付いた。6 件のうち 5 件は、足した処理が途中で失敗したときや、要求が重なったときに、前には無かった壊れ方をするものだった。

| 足したもの | 前には無かった壊れ方 | 直し方 |
|---|---|---|
| 保存した後に、テーマが残っているかを読む（688） | その読み取りだけが失敗すると、残っているテーマでも、抽出済みの記録・通知・論点への結び付けが抜ける。チャットは 500 になる | 無いと確かめられたときだけ消す。読めなければ、今までどおり続ける（`services/themeExistence.ts`） |
| 通知を購読する前に、テーマの公開状態を読む（689） | 1 回読めないだけで、画面を開き直すまで通知が届かない。画面は、購読の失敗を知らされず、送り直さない | 間を空けて 3 回まで確かめ直す（`services/socketHandlers.ts`） |
| 同じ 689 で、待つ間の解除を覚えておく | 解除してすぐ購読し直すと、前の要求が断られたときに、後の要求まで取り消す | 要求ごとに印を付け、最後の要求だけを見る |
| DB を読めないときに、メモリの値で続けず例外にする（687） | 画像のアップロードが、一時ファイルを消す前に終わる | `finally` で消す |

- 確かめや例外を足したら、**その 1 か所だけが失敗する**テストを足す。通る場合と、断る場合だけでは見つからない
- 687 では、画像を保存先に置いた後で DB への保存だけが失敗すると、使われない画像が残ることも指摘された。画像のアップロードは無くす予定なので、直していない
- 残る 1 件は、入り口でそろえた値の影響だった（690）。本文の無い要求を空のオブジェクトにそろえたら、システム設定の更新が、何も保存しないのに 200 を返すようになった。入り口を変えたら、同じ要求をほかの API にも送り、前と後の状態コードを比べる

## UMAP は同時に動かさない

python-service はリクエストごとに別のスレッドで動く。UMAP を複数のスレッドで同時に動かすと、例外になるか、**エラーなしで違う結果を返す**。[PR 627](https://github.com/digitaldemocracy2030/idobata/pull/627) で `app/question_clustering.py` に鍵（`_umap_lock`）を付けた。UMAP を呼ぶ処理を足すときは、同じ鍵を通す。

乱数の種を固定しても、埋め込みを API から取り直すと分け方は変わる。API が同じ文に毎回わずかに違う値を返すため（[[mock-sessions-2026-12-27]]）。

## 管理画面の `SystemConfigEdit.test.tsx` は、負荷が高いと落ちることがある

2026-12-27 に、管理画面を変えていない PR 624 の CI が、このファイルのテスト 1 件で落ちた。手元でも負荷の高いときに 1 回落ち、単独では 45 件とも、全体のやり直しでも 398 件とも通った。[PR 634](https://github.com/digitaldemocracy2030/idobata/pull/634) で、`useEffect` が API を呼ぶ前に回数を確かめていたのを直した。直す前の失敗を手元で再現して確かめたわけではない（[[test-ci-plan-2026-12-22]]）。

## `gh pr edit` が projectCards のエラーで失敗することがある

`Projects (classic) is being deprecated` と出て、本文は変わらない。REST なら通る: `gh api -X PATCH repos/<owner>/<repo>/pulls/<番号> -F body=@<ファイル>`。変わったかは、読み直して確かめる。

## 利用者画面の `?mock=true` は、チャットだけ本物につながる

**`main` では、2027-01-01 に [PR 692](https://github.com/digitaldemocracy2030/idobata/pull/692) でこの仕組みごと消えた。** `?mock=true` を付けても、本物のページが出る。下は、それより前の版（v2.0.0 など）の話。

URL に `?mock=true` を付けると、利用者画面は見本のテーマ・論点・意見を出す。ところがテーマのページのチャットは、見本のときも URL のテーマ ID で作られるので、発言は実在のテーマ宛てに送られる（`pages/ThemeDetail.tsx`。2026-12-31 に `main` の `f7fed3a` のコードを読んで確かめた。動かしてはいない）。見た目を試すつもりで、動いている会の URL に付けて発言しない。

## 全テストを並べて走らせると、負荷で時間切れになることがある

backend・frontend・admin の全テストと lint・型検査を同時に走らせたら、backend の 9 件と admin の 6 件が落ちた（[PR 636](https://github.com/digitaldemocracy2030/idobata/pull/636)、2026-12-28）。15 件のうち 12 件は 5 秒の時間切れだった。落ちた 6 ファイルだけで走らせ直すと、すべて通った。

- 落ちたら、まず `Test timed out in 5000ms` かを見て、**落ちたファイルだけを走らせ直す**。それでも落ちるなら、本物の失敗として調べる
- 時間切れのほかに、入力した文字が混ざる、要素が見つからない、という落ち方も一緒に出た。見た目だけでは負荷のせいと決められない
- **並べるなら、backend の全テストを、ほかの重いものと重ねない。** 8 コアの機械で、lint・型検査・3 つの全テスト・`e2e`・`e2e:upgrade` の 7 つを同時に走らせたら、2 回のうち 1 回は backend の 1 件が 5 秒の時間切れで落ちた（2026-12-31）。backend だけにすると約 73 秒で全部通った。「lint と型検査 → backend → 2 つの画面 → `e2e` と更新テスト」の順に、組の中だけを並べると、落ちずに 5 分弱で終わった
- **`e2e` を更新テストと並べると、まれに `net::ERR_NETWORK_CHANGED` で落ちる。** 更新テストの片付けが Docker のネットワークを消すのと重なったためと見ている（2026-12-31 に 1 回。単独では 14 件とも通った）。`e2e` は `COMPOSE_PROJECT_NAME`・`E2E_FRONTEND_PORT`・`E2E_ADMIN_PORT` を変えれば、別の作業ツリーの分も同時に動かせる。更新テストは環境の名前が版ごとに固定なので、1 本ずつ走らせる

手元の lint だけが落ちるときは、ビルドの出力が残っていないかも見る。`vision/frontend/vite.config.js` は、`vite.config.ts` から作られて git の対象外だが、biome は検査する（2027-01-01 に 1 回。CI では起きない）。

## ドラフトの PR を merge するとき

`main` には merge queue があり（[[test-ci-plan-2026-12-22]]）、CodeRabbit はドラフトを見ない（[[idobata-repo-docs-2026-12-21]]）。この 2 つが重なる。

- **ドラフトを解除した後に、レビューが付く。** 必須のチェックはすでに通っているので、レビューを待たずに merge できてしまう。[PR 636](https://github.com/digitaldemocracy2030/idobata/pull/636) では、解除の約 5 分後に指摘が 2 件付き、軽微だったので merge の後に [PR 642](https://github.com/digitaldemocracy2030/idobata/pull/642) で直した。急がないなら、merge を頼む前にドラフトを解除し、レビューを読む
- **中身が固まっている PR は、最初から通常の PR で出す。** nishio の PR では、2026-12-29 からこうする。CLA のチェックを待つ間にレビューが付き、指摘も同じ PR で直せる。ドラフトにするのは、方針を相談したいものと、作りかけのもの。レビューの回数には上限があるので、続けて何本も出すと付かないことがある
- **CodeRabbit のチェックが終わっていても、レビューされたとは限らない。** 上限に当たると、チェックは失敗ではなく `neutral`（`Review rate limited`）で終わり、PR には `Review limit reached` というコメントが付く。2026-12-29 に 4 本のドラフトを続けて解除したら、レビューが付いたのは [PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630) だけだった。指摘が無いことを確かめるときは、このコメントが無いかも見る。付かなかった PR は、差分を自分で読む
- **レビューを受けたいときは、1 本ずつ、1 時間ほど空けて頼む。** 2026-12-31 は、1 本がレビューされると、次の枠まで約 1 時間と出た。枠が戻ってから 4 本に続けて `@coderabbitai review` と書いても、付いたのは 1 本だけだった。時間を空けて頼むと、毎回 3〜8 分で付いた。`main` 以外に向けた PR は、自動ではレビューされない（頼めば付くと案内が出る）
- **`gh pr merge` が `Auto merge is not allowed for this repository` で断られることがある。** 解除の直後だけでなく、約 8 分待って、必須のチェックがすべて通った状態で実行し直しても出た（gh 2.46.0、[PR 640](https://github.com/digitaldemocracy2030/idobata/pull/640)）。ドラフトにせずに出した [PR 644](https://github.com/digitaldemocracy2030/idobata/pull/644) でも同じだった。gh が、本家の設定で許していない自動 merge の API を呼ぶため。PR はキューに入らず、開いたまま残る。しばらく待っても merge されないときは、キューに入っているかを見る。次のコマンドで直接キューに入れられた

```sh
gh api graphql -f query='mutation($id:ID!,$h:GitObjectID!){enqueuePullRequest(input:{pullRequestId:$id,expectedHeadOid:$h}){mergeQueueEntry{position state}}}' \
  -f id="$(gh pr view <番号> --json id --jq .id)" -f h=<確かめた commit>
```

- **CLA の同意は、PR の本文のチェックを見て確かめる。** テンプレートの説明文にも `[x]` という文字があるので、`[x]` を探すだけでは、空のままの PR も「済み」と読み違える。行の頭が `- [x] CLA` かを見る（`grep '^- \[x\] CLA'`）。 AI のエージェントは代わりに付けない（本家の `AGENTS.md`）。前の PR の本文を写すと、付いたチェックも一緒に写る。AI に PR を作らせるときは、欄が空いていることを出す前に確かめ、本人が読んで付ける。本家の `AGENTS.md` は、別のフォルダで動かしているエージェントには自動では読み込まれないので、先に読ませる

## workflow の Action は、タグではなく SHA で書く

本家の `.github/workflows/` では、Action を commit の SHA で指定し、横に版をコメントで書く（[PR 644](https://github.com/digitaldemocracy2030/idobata/pull/644)、2026-12-29 から）。タグは配布元が後から別の commit に付け替えられるので、CI で動くものが知らないうちに変わらないようにするため。

```yaml
- uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

- **SHA は、版のタグから引く。** `git ls-remote --tags https://github.com/actions/checkout` で、`v7.0.1` のような細かい版のタグの SHA を見る。`^{}` の付いた行があれば、そちらが commit の SHA
- **`main` の更新は、Dependabot が月 1 回、1 つの PR にまとめて届ける**（`.github/dependabot.yml`）。公開から 7 日たっていない版は入らない。対象は Action だけで、npm・pip・Docker のイメージは入っていない
- **CI が緑でも、動いていない Action がある。** `upload-artifact` は e2e が失敗したときだけ、`assign-bot.yml` の `github-script` は `/assign` か `/unassign` で始まるコメントが付いたときだけ動く。この 2 つの版が上がる PR は、リリースノートの破壊的変更を workflow の書き方と突き合わせる。最初の更新の [PR 647](https://github.com/digitaldemocracy2030/idobata/pull/647)（5 種類とも大きな版の更新）では、当たるものは無かった
- **`v2.0` ブランチには Dependabot の設定が効かない。** Action を上げるときは、手で SHA を変える（[PR 646](https://github.com/digitaldemocracy2030/idobata/pull/646) で固定した）

## 独立した PR を何本も続けて出すとき

2026-12-29 に、`main` から切った 8 本（[PR 654](https://github.com/digitaldemocracy2030/idobata/pull/654)〜[661](https://github.com/digitaldemocracy2030/idobata/pull/661)）を同じ日に出して入れたときの手順と結果。

- **全部を合わせた状態でも確かめる。** 手元で 8 本を 1 つに merge し、全テストと e2e を走らせた。PR ごとの CI は、ほかの PR と合わせた結果を見ない。merge queue は合わせて検査するが、そこで落ちると、列に入れた後に直すことになる
- **入った後に、確かめたものと同じかを見る。** `git diff <手元で合わせた commit> origin/main` が空なら、確かめた中身がそのまま入っている
- **CodeRabbit のレビューは付かないと思っておく。** 8 本とも上限に当たった
- **ほかの開いている PR と衝突する。** [PR 657](https://github.com/digitaldemocracy2030/idobata/pull/657) が入った後、同じ `ChatSheet.tsx` を触る [PR 662](https://github.com/digitaldemocracy2030/idobata/pull/662) が衝突した。片方の側だけを採ると、もう一方の案内が入力欄に結び付かなくなるところだった。両方を残して解く

## 直しを寝かせておくと、衝突しないまま `main` と食い違う

2026-12-29 の朝に監査で作った直しを、同じ日の夜に PR にした。その間に `main` へ別の PR が入っていた。どの直しも衝突せずに載り、テストも型検査も通ったが、2 つは `main` の意図と食い違っていた。

- **消したはずのログが戻る。** [PR 658](https://github.com/digitaldemocracy2030/idobata/pull/658) は、LLM の本文を既定ではログに出さないようにした。寝かせていた直しは、その前に書かれた、本文を出す行を持っていた。載せると、参加者の発言がまたログに出る。[PR 667](https://github.com/digitaldemocracy2030/idobata/pull/667) では `contentForLog` を通した
- **約束の変わった関数が、値を返さなくなる。** [PR 656](https://github.com/digitaldemocracy2030/idobata/pull/656) は、チャットの送信を「送れたか」を返す関数に変えた。寝かせていた直しは `return;` で抜けていた。[PR 671](https://github.com/digitaldemocracy2030/idobata/pull/671) で直した。**利用者画面の `tsconfig.json` は `strict: false` なので、型検査はこれを見つけない**（管理画面と backend は `strict: true`）

載せ直すときは、衝突が無くても、間に入った PR の一覧を見て、同じファイルや同じ約束（ログ、戻り値、公開の条件）を変えたものと突き合わせる。

指摘を受けて直した後の版も、もう一度見てもらう。この回は、前の確認の後に手を入れた版から、直しそのものが生む問題が見つかった。

## `JWT_SECRET` が空や見本の値のままだと、backend は起動しない

2026-12-31 に [PR 683](https://github.com/digitaldemocracy2030/idobata/pull/683) が `main` に入ってから、backend は `JWT_SECRET` が次のどれかだと、理由を出して起動時に止まる。それまでは何も言わずに動いていたので、更新して初めて書き換え忘れに気づくことがある。

- 空
- `.env.template` に書かれていた見本の値（今の `.env.template` では空になっている）
- 1Password の参照（`op://…`）がそのまま入った値。`op run` の付け忘れで起きる

`openssl rand -hex 32` などで作った値に変えると起動する。値を変えると、全員がログインし直しになる。短い鍵では止まらないので、長く推測されにくい値を入れるのは、設定する人の側で気をつける。

同じ PR で、トークンの検証は署名の方式を HS256 だけにし、`id` が ObjectId の文字列でないものを無効にした。テストで自分でトークンを作るときは、この形に合わせる。

## `v2.0` ブランチと、リリースのタグには決まりがある

2026-12-28 に、本家のルール（ruleset）を足した。例外の権限を持つ人はいない。[ルールの一覧](https://github.com/digitaldemocracy2030/idobata/rules)で見られる。

- **`v2.0` には直接 push できない。** PR を出し、`check` が通ってから merge する。`main` と違って merge queue は無く、`python` と `e2e` のジョブも無い。[PR 646](https://github.com/digitaldemocracy2030/idobata/pull/646) では、`check` が終わるまで merge できず、通った後に `gh pr merge` で入った
- **文書の誤りは、`main` と `v2.0` の両方を直す。** 安定した版を使う人が読むのは `v2.0` ブランチの文書で、`main` を直しても届かない。`v2.0` のコードでも同じ動きかを確かめてから、`main` 向けの commit を cherry-pick して、別の PR を出す（[PR 649](https://github.com/digitaldemocracy2030/idobata/pull/649)・[PR 650](https://github.com/digitaldemocracy2030/idobata/pull/650)）
- **`main` と同じ必須のチェックを `v2.0` に付けない。** `v2.0` の workflow に無いジョブは、いつまでも待ったままになり、merge できなくなる
- **`v` で始まるタグは、打った後に動かすことも消すこともできない。** 間違えたら、次の番号で出し直す。打つ前に、指す commit を確かめる（断られるかを実際に試してはいない）

## 開発者 wiki を複数の AI のセッションで同時に編集すると、書きかけが混ざる

`wiki/log.md`・`log.txt`・`index.txt` は、どのセッションも書き換える。触ったファイルだけを commit しても、同じファイルの中の、ほかのセッションの行が一緒に入る。2026-12-28 に、まだ無いページを指す行をこれで公開してしまい、次の commit で外した。

- `git status` に自分のものでない変更があるときは、`git worktree add --detach <場所> origin/main` で別の作業ツリーを作り、そこで書いて `git push origin HEAD:main` する
- `index.txt` と `log.txt` も、その作業ツリーの中で作り直す
- push の前に、`git diff` で自分の行だけかを見る

## PR を積むとき

- **土台の PR がもう merge されていないかを、積む前に確かめる**。PR 533 が main に merge された後に、PR 536 の base を PR 533 のブランチにして出したので、PR 536 の merge は main ではなく PR 533 のブランチに入った。土台が merge 済みなら base は main にする。merge 済みのブランチに向けた PR は、GitHub が自動で main に向け直さない
- **土台が入ったら、向き先を手で `main` に変えてから、列に並べる。** [PR 692](https://github.com/digitaldemocracy2030/idobata/pull/692) は [PR 691](https://github.com/digitaldemocracy2030/idobata/pull/691) のブランチに向けて出し、691 が入った後に `gh api -X PATCH repos/<owner>/<repo>/pulls/<番号> -f base=main` で変えた。載せ直しは要らず、差分は自分の分だけになった（merge commit で入れているため）

## 結合テスト（tests/integration/）を書くとき

[[test-ci-plan-2026-12-22]] の PR 533 で踏んだもの。

- **`it.fails` で「今は落ちる」を書かない**。準備の段階で別の理由で落ちても「期待どおり落ちた」と通ってしまう。今の誤った振る舞いを期待値に書き、直したら期待を反転する
- **MongoDB 7.0 には Ubuntu 24.04 向けと Debian 12 の aarch64 向けの配布物が無い**。mongodb-memory-server には `MONGOMS_DISTRO=ubuntu-22.04` を渡す
- **mongod はテストの実行全体で 1 つだけ起動する**。ファイルごとに起動すると、並行して走るファイルの初回のダウンロードの lock がぶつかる（手元では、mongod がもう手元にあると出ない）
- **一意のインデックスの作成を待つ**。接続のあと非同期で作られるので、作られる前のテストでは重複が通ってしまう。`startDb` で `Model.init()` を待つ
- **テーマの `title` は一意**。同じ title のテーマを作る・変えると 500 になっていた（PR 537 で 400 に直した）
- **結合テストでは回数制限を外す**。[PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534) で入ったログインの失敗とチャットの回数制限に、テストが短い間に繰り返すログインの失敗が当たり、後のテストが 429 で落ちる。`TEST_ENV` で `RATE_LIMIT_*` を 0 にする（0 で無効）
- **`mongodb-memory-server`（無印）ではなく `-core` を使う**。無印は install のときに mongod をダウンロードし、dev の依存も入れる backend の Dockerfile のビルドで毎回走る

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: Slack で報告されてきた落とし穴を足した（[[slack-idobata-2025-03-to-2026-10]]）
- 2026-12-21: 議事録から、vite の開発サーバでの運用、いどばた政策の GitHub 待ち、minify、非アクティブなテーマが管理画面から消える件を足した（[[idobata-dev-meeting-minutes]]）
- 2026-12-21: 手元で起動して見つけた 3 つ（既定のモデルの提供終了、トップに出るのは重要論点、イラストまとめのボタン）を足した（[[local-trial-2026-12-21]]）
- 2026-12-21: 2026-06-30 より前の PR のパスと、古い PR が当たるかの確かめ方を足した（PR の棚卸しで分かったこと）
- 2026-12-21: backend の `NODE_ENV=production` の経路が動いたことがなかったこと（Issue 515、PR 523）を足した
- 2026-12-21: CI が実際は node 24 だったこと、node 20 が EOL なこと、[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) で node 24 に揃えることを、lockfile と最終確認の項に書いた
- 2026-12-22: 静的ビルドと nginx の形で動いたこと（PR 526）と、`VITE_API_BASE_URL`・`API_BASE_URL` の注意を足した
- 2026-12-22: 「書き込みのルートを足すときは認証を付ける」を足した
- 2026-12-22: 「結合テストを書くとき」の節を足した（PR 533）
- 2026-12-22: 「2026-06-30 より前の版から更新すると、プロフィール画像が表示されなくなる」を足した
- 2026-12-22: 「利用者画面はチャットの送信も自動でやり直す」を足した
- 2026-12-22: 一意のインデックスの作成を待つことと、テーマの title が一意なことを足した（PR 536）
- 2026-12-22: 「PR を積むとき」の節と、結合テストで回数制限を外すことを足した（PR 536 の merge が main に入らず、PR 537 で出し直した）
- 2026-12-23: PR 525 が merge 済みであることと、既定の LLM モデルが PR 541 で置き換わったことを書いた
- 2026-12-23: Safari の IME の見分け方と、`v1.0` ブランチへの切り替えを足した
- 2026-12-23: repo を分けるときの commit メッセージの番号のことを足した
- 2026-12-23: 2 つの lockfile がそれぞれどこで使われるかと、Dependabot の PR の見方を足した
- 2026-12-24: mongoose 9 の更新パイプラインと、200 でも画面が真っ白になる場合を足した。`main` が TypeScript 版になったことに合わせて 2 か所を直した（[[idobata-main-changes-2026-12-23]]）
- 2026-12-24: v1.0 から `main` に移すとテーマが「下書き」になる場合を足した
- 2026-12-24: テーマが「下書き」になる件を動かして再現し、表と避け方を書いた
- 2026-12-25: mongoose 9 の `returnDocument` と、fork の取り込みで前に直した書き方も戻ることを足した（PR 618）
- 2026-12-25: API の検査を厳しくしたときに、画面が送る値も見ることを足した（PR 616）
- 2026-12-25: 伏せた論点の扱い（PR 615・620）と、前後を比べる台本で両側が動いたことを確かめることを足した
- 2026-12-28: UMAP を同時に動かさないこと、「書かない」指示の副作用の測り方、時々落ちる管理画面のテスト、`gh pr edit` の失敗を足した
- 2026-12-29: 負荷でテストが時間切れになること、ドラフトの PR を merge するときの注意、wiki を同時に編集するときの注意を足した（PR 636・642 の作業から）
- 2026-12-29: `gh pr merge` が断られるのは、ドラフトの解除の直後だけではないことを足した（PR 640）
- 2026-12-29: 意見を読む処理を足すときに、非公開の意見を除くことを足した（PR 635）
- 2026-12-29: AI の返事を待つ間にデータが変わることと、抽出が意見を探す範囲を足した。「非公開の意見を除く」の項の、抽出の説明と関数の名前を直した（PR 641・645・648 の作業から）
- 2026-12-29: 中身が固まっている PR は、最初から通常の PR で出すことを足した
- 2026-12-29: CodeRabbit が上限でレビューしなかったときの見分け方を足した（PR 630〜633・648 の merge から）
- 2026-12-29: Action を SHA で書くことと、`v2.0` ブランチとリリースのタグの決まりを足した。`gh pr merge` が断られるのは、ドラフトでない PR でも起きることを足した（PR 644・646・647）
- 2026-12-29: 文書の誤りは `main` と `v2.0` の両方を直すことと、トップに出るものの説明を本家の文書でも直したことを足した（PR 649・650）
- 2026-12-29: CLA のチェックが、前の PR の本文を写すと一緒に付くことを足した（PR 644・646 で、AI のエージェントが代わりに付けていた。本人が後から同意を確かめた）
- 2026-12-29: mongoose が条件の配列を「どれかに合う」で探すことと、fork の取り込みで入力の確認も抜けることを足した（PR 652）
- 2026-12-29: 「非公開の意見を除く」に、材料にする意見の種類を増やすときの注意を足した（PR 651）
- 2026-12-29: チャットの送信のやり直しが `main` で直ったことを足した（PR 656）
- 2026-12-29: 回数制限の `skipFailedRequests` が、接続の切れた送信も数えないことを足した（PR 662）
- 2026-12-29: 独立した PR を何本も続けて出すときの手順を足した（PR 654〜661）
- 2026-12-29: 寝かせた直しが、衝突しないまま `main` と食い違うことを足した（PR 667・671）
- 2026-12-30: 本文の配列でも「どれかに合う」になることと、読んだ値で埋めて書き戻さないことを足した（PR 674、Issue 663、PR 666）
- 2026-12-31: CodeQL の指摘を誤検知で閉じる前に見ることと、版の指定が無い Python の依存の調べ方を足した
- 2026-12-31: `JWT_SECRET` が空や見本の値のままだと backend が起動しなくなったことを足した（PR 683）
- 2026-12-31: 後から足した「確かめ」が失敗したときの壊れ方を足した（PR 687〜690）
- 2027-01-01: `?mock=true` が `main` から消えたことを足した（PR 692）
- 2027-01-02: 検査の並べ方、CodeRabbit の頼み方、積んだ PR の向き先の変え方、CodeQL の指摘の出直しを足した（PR 687〜695 の作業から）
