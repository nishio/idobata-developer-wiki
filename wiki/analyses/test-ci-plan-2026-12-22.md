---
title: "大きな変更の前にテストと CI を固める計画 2026-12-22"
type: analysis
summary: "2026-12-21 の時点の本家のテストと CI の状態（CI は lint・型検査・vitest の 1 本。テストは 47 件ですべて通るが、ビジョンの本体の controllers・workers・画面には 1 件も無く、backend の型検査も JavaScript を見ていない。DB・Docker・API・画面は確かめていない）と、大きな変更（kasseika のビジョンを入れる、TypeScript に移す）の前に固める順番の案。中身を置き換えても使い続けられる、API と画面を外から叩くテストを先に書く。案の 1〜5 は 2026-12-28 までに main に入り、check・python・e2e の 3 つが必須のチェックになった。残りはモデルの提供終了の検知など"
sources:
  - maintenance-status-2026-12-21.md
  - fork-backport-options-2026-12-21.md
  - local-trial-2026-12-21.md
  - gotchas.md
---

# 大きな変更の前にテストと CI を固める計画 2026-12-22

nishio「大幅な変更をする前にテストや CI をしっかりさせたいね」（2026-12-22）。ここで言う大きな変更は、kasseika のビジョンを本家に入れる案と、本家の backend を TypeScript に移すこと（[[fork-backport-options-2026-12-21]]）。

## 2026-12-21 の時点の状態（本家 0a2758f）

- CI は `.github/workflows/check.yml` の 1 本。push と PR で `npm ci` と `npm run check`（Biome の lint、`tsc --noEmit`、vitest）を走らせる。Node の版は指定していない（`actions/setup-node` に `node-version` が無い）
- テストは少ない。ビジョンの backend に `services/llmService.test.js`（既定のモデル名）と `tests/socketService.test.js`、政策に 3 本。ビジョンの利用者画面と管理画面は 0 本で、`vitest run --passWithNoTests` で通っている。LLM を差し替える `tests/mockLlmService.js` はある
- CI が確かめていないこと:
  - DB に触れる動き。mongoose 9 の破壊的変更も `npm run check` では見つからなかった（[[gotchas]]、[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519)）
  - Docker のイメージが起動すること。production ステージが起動しない不具合は [PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直ったが、CI では見ていない。依存の置き場所の違いでコンテナから見えなくなる不具合も、イメージを起動しないと分からない（[[gotchas]]）
  - API の認可と、画面を通した一連の流れ（テーマ作成 → チャット → 抽出 → 重要論点 → レポート。[[local-trial-2026-12-21]] で人が通した）
  - 既定の LLM モデルが提供を終えていないか（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）

## テストの中身（2026-12-22 に読んで走らせた）

本家 0a2758f を `git archive` で `work/` の外に出し、node 20 のコンテナ（このときの本家の Docker の版。PR 525 の後は 24）で `npm ci` と `npm run test`・`typecheck`・Biome を走らせた。すべて通った（5 つの workspace で 47 件）。

| workspace | テスト | 何を確かめているか |
|---|---|---|
| `policy/frontend` | `src/lib/github.test.ts`（19 件） | GitHub API の読み取りの client（成功、404、rate limit、Base64 の decode）。fetch は mock |
| `policy/backend` | `src/github/paths.test.ts`（6 件）、`src/utils/logger.test.ts`（6 件） | 対象のフォルダの下に限るパスの組み立て（`..` で外に出られないこと）と、ログの接頭辞 |
| `vision/idea-discussion/backend` | `services/llmService.test.js`（12 件） | LLM を呼ぶ関数の包み（JSON の取り出し、空の応答、エラー）。OpenAI の SDK は mock。既定のモデル名 `google/gemini-2.5-flash` を期待値に書いている（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) で既定を変えるとここも変わる） |
| 同 | `tests/socketService.test.js`（4 件） | Socket.IO で抽出の結果を部屋に流す関数。`server.js` の `io` は mock |
| `vision/frontend` | 0 件 | `--passWithNoTests` で通る |
| `vision/admin` | 0 件 | 同上（vitest と jsdom の設定はある） |

分かったこと:

- **ビジョンの本体は何も検査されていない**。backend の controllers（13 本、約 2,900 行）、workers（8 本、約 1,700 行。抽出・重要論点・レポートの生成）、models（21 本）、routes には 1 件もテストが無い。利用者画面（TypeScript 99 本）と管理画面（30 本）も 0 件
- **backend の型検査は実質何もしていない**。`tsconfig.json` が `allowJs: true`・`checkJs: false` なので、`tsc --noEmit` は TypeScript の 6 本しか見ない。JavaScript の本体は型の検査も受けていない
- **使われていないテストの部品がある**。`tests/mockLlmService.js`（LLM を差し替える mock）はどこからも読まれていない。`tests/socketTest.js` は Jest で書かれ、名前も `*.test.js` の形でないので vitest に拾われない。`tests/runSocketTest.js` は手で走らせるスクリプト
- いどばた政策の方がテストは多いが、この先保守しない可能性が高い（未定。[[maintenance-status-2026-12-21]]）

## 今の状態をどう言うか

「まともなテストが無い」を層で言うと、ビジョンの単体テストの層には本体（controllers・workers・models・画面）への守りが無く、結合テスト・E2E の層はそもそも無い。そのうえで CI は緑になっている。`--passWithNoTests` でテストの無い workspace が通り、`checkJs: false` で型検査が JavaScript を見ていないためで、検査が何も言わずに通る「通った」が空の形になっている（[検証を始めるときの落とし穴](https://scrapbox.io/etude-verification/%E6%A4%9C%E8%A8%BC%E3%82%92%E5%A7%8B%E3%82%81%E3%82%8B%E3%81%A8%E3%81%8D%E3%81%AE%E8%90%BD%E3%81%A8%E3%81%97%E7%A9%B4)）。

## 枠組み: 「自分のプロジェクトで何から始めるか」

nishio に勧められて、etude-verification の [自分のプロジェクトで何から始めるか](https://scrapbox.io/etude-verification/%E8%87%AA%E5%88%86%E3%81%AE%E3%83%97%E3%83%AD%E3%82%B8%E3%82%A7%E3%82%AF%E3%83%88%E3%81%A7%E4%BD%95%E3%81%8B%E3%82%89%E5%A7%8B%E3%82%81%E3%82%8B%E3%81%8B) とリンク先を読んだ（2026-12-22）。いどばたのビジョンは、そこで分けている状況のうち「テストが核に届いていない」に当たる（[テストが核に届いていないなら先に土台を作る](https://scrapbox.io/etude-verification/%E3%83%86%E3%82%B9%E3%83%88%E3%81%8C%E6%A0%B8%E3%81%AB%E5%B1%8A%E3%81%84%E3%81%A6%E3%81%84%E3%81%AA%E3%81%84%E3%81%AA%E3%82%89%E5%85%88%E3%81%AB%E5%9C%9F%E5%8F%B0%E3%82%92%E4%BD%9C%E3%82%8B)）。そこから取った方針:

- **道具より先に、何が壊れたら困るかを書く**（[道具より先に何が壊れたら困るかを書く](https://scrapbox.io/etude-verification/%E9%81%93%E5%85%B7%E3%82%88%E3%82%8A%E5%85%88%E3%81%AB%E4%BD%95%E3%81%8C%E5%A3%8A%E3%82%8C%E3%81%9F%E3%82%89%E5%9B%B0%E3%82%8B%E3%81%8B%E3%82%92%E6%9B%B8%E3%81%8F)）
- **核に届く土台を作ってから、変異を当てる**。層ごとに mock で切ったテストだけでは本物の組み合わせを通らないので、本物を通す結合テストを数件入れる。土台ができたら、恐れる壊れ方（「常に許可」など）の変異を入れて、テストが落ちるかを見る（[どの状況でも最初はmutation testとPBT](https://scrapbox.io/etude-verification/%E3%81%A9%E3%81%AE%E7%8A%B6%E6%B3%81%E3%81%A7%E3%82%82%E6%9C%80%E5%88%9D%E3%81%AFmutation_test%E3%81%A8PBT)）
- **拒否の側を必ず書く**。正常系だけのテストは「OK であるべきものが OK」しか確かめず、「NG であるべきものが OK になっている」を捕まえない（同じページの nishio の注記）
- **PBT は後に回す**。今のいどばたに変異を当てても、ほぼ全部が生き残ることは分かっている。ランダムに叩くのは、新しく入れるコード（fork から取り込むものなど）に向く（同じページの nishio の注記）
- **LLM の部分は「仕様が決まっていない」の形**。抽出が何を出すべきかは決まっていない。AI に落ちる例を出させ、仕様か不具合かを作者が裁いて、性質のテストか修正にする（[仕様が決まっていないなら落ちる例を出させて作者が裁く](https://scrapbox.io/etude-verification/%E4%BB%95%E6%A7%98%E3%81%8C%E6%B1%BA%E3%81%BE%E3%81%A3%E3%81%A6%E3%81%84%E3%81%AA%E3%81%84%E3%81%AA%E3%82%89%E8%90%BD%E3%81%A1%E3%82%8B%E4%BE%8B%E3%82%92%E5%87%BA%E3%81%95%E3%81%9B%E3%81%A6%E4%BD%9C%E8%80%85%E3%81%8C%E8%A3%81%E3%81%8F)）。kasseika の「生成物に原文が 20 文字以上混ざったら保存しない」は、裁いた結果を性質の検査にした例と読める（[[idobata-forks-observation-2026-12-20]]）

なお、これらのページの「…という報告もあります」は、どれも非公開の製品のコードでの報告で、外からは確かめられない、と各ページ自身が書いている。

## 何が壊れたら困るか

いどばたビジョンで、壊れたら困るもの:

- 参加者のチャットを、他の参加者が読めたり書けたりする（「会話は他の参加者に見えない」という参加者への約束が破れる）
- 管理者だけの操作（テーマの作成・編集、生成、管理画面の API）を、管理者でない人が呼べる
- 抽出・重要論点・レポートの生成が黙って失敗する（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) のように、画面には一般的なエラーしか出ない）
- 保存したデータが壊れる、消える（mongoose の pre フックの不具合。[[gotchas]]）
- 起動しない（[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)。[PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直った）

過去の不具合（[[gotchas]] と本家の Issue）を形で分けると、ほとんどが「値の扱い」（`instanceof` の判定、`userId_questionId` の連結、一括置換）か「1 回の操作の検査漏れ」（非アクティブなテーマの絞り込み、スレッドの持ち主の確認）。順序が効くのは、イラストまとめのボタン（React の state を古い値で読む。[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)）くらいで、順序を調べる道具（Quint など）の出番は当面無い。→ 意見の非公開が入って変わった（[[opinion-order-quint-2026-12-28]]）。

## 考え方: 中身を置き換えても使えるテストを先に

kasseika のビジョンを入れても、TypeScript に移しても、backend の中身は置き換わる。backend の内部の関数への JavaScript の単体テストは、そのとき捨てることになる。HTTP の API や画面を外から叩くテストなら、中身が替わってもそのまま「振る舞いが変わっていないか」の検査として残る。だから、外から叩くテストを先に書く。上の「核に届く土台」も、このテストで作る。

## 順番の案

どれも本家の中だけで完結する（他の人の返事を待たない）。

1. **CI の土台と「通った」が空の解消**: Node の版を固定する。これは [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525)（2026-12-22 merge）で済んだ。Dockerfile・compose・CI がすべて Node 24（npm 11）に揃った。それまで CI は版を指定しておらず runner の Node 24 で、Docker は EOL の Node 20 だった。Node の公式のスケジュールでは、2026-12 の Active LTS は 26（2026-10-28 から、2029-04-30 まで）、24 は Maintenance LTS（2028-04-30 まで）。26 に上げるかは、kasseika のビジョンを入れる案（kasseika は Node 22）と合わせて決める。テストの無い workspace が黙って通らないよう `--passWithNoTests` を外す（外すとテストの無い workspace が落ちるので、2 と同時に入れるか、テストを置くまで対象から外すことを明示する）。backend の型検査を、JavaScript も見るようにするか、見ていないことを明示するかを決める。main への merge の前に check を必須にする（branch protection）
2. **核に届く土台（API のテスト）**: CI で MongoDB を立て、LLM は偽の実装（実際には `tests/integration/fakeLlm.js` を新しく書き、使われていなかった `mockLlmService` は消した）で差し替えて、主要な API を本物の Express と MongoDB を通して外から叩く。テーマの作成、チャット、抽出、重要論点の生成。上の「壊れたら困るもの」は拒否の側も書く（他の参加者のスレッドは読めない・書けない、管理者でなければ拒否される）。[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519) もこれで満たす
3. **変異を当てる**: 2 の土台に mutation test を当てる（JavaScript なら Stryker）。汎用の変異に加えて、恐れる壊れ方の変異を手で数個足す（認可の判定を「常に許可」にする、持ち主の確認を消す、テーマの状態の絞り込みを外す）。生き残った変異の集まる所に、テストを足す
4. **起動の確認**: CI で Docker のイメージをビルドし、ビジョンのサービス（`frontend idea-backend mongo admin`）を compose で起動して応答を見る
5. **画面を通した確認**: [[local-trial-2026-12-21]] の流れを、LLM を差し替えて Playwright で自動化する
6. **モデルの提供終了の検知**: OpenRouter のモデル一覧はキー無しで取れる。既定のモデルが一覧にあるかを、定期実行のワークフローで確かめる

1〜3 が先。4〜6 は 1〜3 の後ならどの順でもよい。PBT は、fork から取り込むコードなど新しいコードに当てる。

## 進み具合

- **2（核に届く土台）**: [PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533)（2026-12-22 merge）。`vision/idea-discussion/backend/tests/integration/` に結合テスト 20 件。本物の Express（`server.js` から切り出した `app.js`）と MongoDB（mongodb-memory-server-core の mongod 7.0.50）を通し、LLM と Socket.IO だけを差し替える。通しの流れ（テーマ → チャット → 抽出 → 重要論点 → 結び付け）、拒否の側（他の参加者のスレッド、トークンが無い・不正・editor、最初の管理者の作成）、Issue 519 のモデルの項目。[Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514) は、今の誤った振る舞いをそのまま期待値に書いた。あわせて、古い `models/*.ts`・`types/index.ts` と使われていないテストの部品 3 つを消した（案の 1 の縮めた形）
- **3（変異を当てる）の先取り**: 手で 3 つの変異を入れ、どれも結合テストが落ちることを確かめた（スレッドの持ち主の確認を常に真にする → 3 件、テーマ作成から `admin` を外す → 1 件、抽出した課題を保存しない → 通しの流れ）
- **3（変異を当てる）**: [PR 536](https://github.com/digitaldemocracy2030/idobata/pull/536)（2026-12-22）。PR 533 が先に main に merge されていたのに base を PR 533 のブランチにしたので、merge が main に入らなかった。同じ中身を [PR 537](https://github.com/digitaldemocracy2030/idobata/pull/537) で main 向けに出し直した（2026-12-22 merge）。Stryker を、壊れたら困るものに関わるファイル（`chatController`・`authController`・`themeController`・`authMiddleware`・`rejectMongoOperators`・`routes/*.js`・`extractionWorker`）に当てた。PR 533 の時点では、次を壊してもどのテストも落ちなかった: NoSQL インジェクション対策のミドルウェアをまるごと外す、テーマ一覧の `isActive` の絞り込みを外す、スレッドがそのテーマのものかの確認を外す、持ち主の確認を常に拒否にする（本人の 2 通目のテストが無い）、抽出結果をスレッドに付ける条件を空にする（スレッドが 1 本のテストでは気づけない）、テーマの入力の検証、管理者だけのルートの多く。これらにテストを足し、狙った 9 か所のうち 8 か所の生き残りが無くなった（残りの変異は等価）。テストが届く所でのスコアは 53.9% → 58.4%。`npm run test:mutation`（約 20 分、CI には入れない）を置いた
- **3 の続き（まだ叩いていなかった API の認可。足りない分を 2026-12-29 に PR 652 で出した）**: 重要論点ごとのチャット（`thread-by-question`）と、管理者のアカウント（`/api/auth/me`・`/api/auth/users`）に結合テストを 10 件書いた（2026-12-22）。他の参加者には自分用の空のスレッドが返り、別の重要論点やテーマ全体のチャットに会話は混ざらない。`/me` はパスワードのハッシュを返さず、`role` を省いて作ったアカウントは editor になる。認可の穴は見つからなかった。この範囲に絞った Stryker で生き残った変異は、主にエラーの文言と必須項目の検証で、他人の会話が読める・権限が上がるものは無かった
  - **今の `main` で要るかを調べ直した（2026-12-29）**: この 10 件は v1.0 のコードに向けたもので、その後 `main` は TypeScript 版に替わり、テストも増えた。10 件を今の API に合わせて書き直し、`main` を 1 か所ずつ壊して、既存のテストが落ちるかを見た。テーマ全体のチャットに混ざらないこと、`/me` にトークンが要ること、`role` を省くと editor になることは、既存のテストが捕まえた。次は壊しても落ちなかった: 論点のチャットの `userId` と `questionId` の照合、`userId` が無いときの 400、`/me` とアカウント作成の応答に入るパスワードのハッシュ、メールアドレスの重複の確認
  - 落ちなかったものにテストを足し、書き直した 1 件が見つけた動き（`userId` を 2 つ並べると 200 で会話が返る）を直して、[PR 652](https://github.com/digitaldemocracy2030/idobata/pull/652) で出した（2026-12-30 に `main` に入った）。仕組みは [[gotchas]] の「mongoose 9 は、条件に配列を渡すと」に書いた
- **PBT**: MongoDB の演算子を断る処理に、fast-check で 1 つ書いた（2026-12-22）。どれだけ深い入れ子でも見落とさない、という同じ直しと深い入れ子のテストが、TypeScript 版の `middleware/jsonParser.ts` にもうあるので、PR には入れなかった。本家に最初に入った PBT は、これとは別の、意見の非公開のもの（[PR 639](https://github.com/digitaldemocracy2030/idobata/pull/639)、2026-12-28。[[opinion-hiding-mutation-pbt-2026-12-28]]）
- **見つけて直した不具合**: 同じ title のテーマを作る・別のテーマと同じ title に変えると 500 になっていた（`title` に一意のインデックスがあるのに、作成の API は slug の重複しか確かめず、更新の API は title を確かめていない）。PR 536（main には PR 537 で入れ直し）で、作成と更新の MongoDB の重複エラー（code 11000）を 400 として返すように直した（nishio「簡単に直るなら直しといて」）
- 認可の修正そのものは、別のセッションの [PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529)〜[PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532) で先に入っていた。PR 533 の拒否の側のテストは、その修正が守られていることを外から確かめる

作業の中で踏んだこと:

- **`it.fails` は「通った」が空になる**。Issue 514 のテストを `it.fails`（落ちることを期待する）で書いたら、準備の段階（Problem の作成）で別の理由で落ちていたのに「期待どおり落ちた」と通っていた。どこで落ちたかを区別できないので、今の誤った振る舞いを期待値に書く形にした
- **MongoDB 7.0 には Ubuntu 24.04 向けの配布物が無い**（GitHub Actions の ubuntu-latest）。Debian 12 の aarch64 向けも無い。Ubuntu 22.04 向けの版（`MONGOMS_DISTRO=ubuntu-22.04`）は x86_64・aarch64 の両方にあり、Ubuntu 24.04 や node の Docker イメージでも動く
- **テストファイルごとに mongod を起動すると、初回のダウンロードの lock がぶつかる**。手元では mongod がもう手元にあったので出ず、PR の CI で初めて出た。vitest の `globalSetup` で 1 つだけ起動し、ファイルごとに別のデータベース名を使う形にした
- **一意のインデックスは接続のあと非同期で作られる**。作られる前のテストでは重複が通り、結果がタイミングで変わる（同じ title のテーマを 2 つ作るテストが、たまたま通っていた）。`startDb` で `Model.init()` を待つ
- **残った変異が等価なことがある**。`authMiddleware` の `if (!user)` を外しても次の行で例外になって同じ 401 が返る。生き残りの数だけを見ず、1 つずつ振る舞いが変わるかを確かめる
- `mongodb-memory-server`（無印）は install のときに mongod をダウンロードする。backend の Dockerfile は dev の依存も入れるので、イメージのビルドでダウンロードが走らないよう `-core` を使った
- **fast-check 5 の `fc.assert` は待たないと「通った」が空になる**。Promise を返すので、`return` も `await` もしないと、反例が見つかっても個々のテストは ✓ になる（vitest は最後に Unhandled Rejection として報告する）。default export も無いので `import * as fc` で読む

## 次にやること（2026-12-22 時点）

1〜3 は main に入った。残りは次のとおり。どれも本家の中だけで完結する。

- **案の 1 で後回しにしたもの**: テストが中身を持ったので、今なら意味がある
  - ~~branch protection（main への merge の前に `check` を必須にする）~~ → 2026-12-28 に済んだ（下の「案の 4 と 5」）
  - `--passWithNoTests` を、テストのある workspace から外す
  - （backend が TypeScript になったので、要らなくなった）backend の `checkJs`。古い `.ts` を消したので、有効にすると型エラーは 24 件まで減る見込み（2026-12-22 の手元の計測。PR 533 の前）。ただし過去の不具合の形は型で捕まらないものが多く、TypeScript に移す案と重なるので優先度は低い
- **Stryker で残ったもの**: 対象のファイルで、どのテストも届かない変異が 699 個（`getThreadByUserAndQuestion` など、まだ叩いていない API）。生き残った変異の多くは LLM へのプロンプトの組み立てで、偽の LLM はプロンプトを見ないので捕まらない。「仕様が決まっていない」領域なので、AI に落ちる例を出させて作者が裁く形が要る
  - 2026-12-22: 699 個のうち、重要論点ごとのチャットと管理者のアカウントの分は手元でテストを書いた。大きな変更の直後なので、PR は数日おいてから出す → 2026-12-29 に、足りない分だけ [PR 652](https://github.com/digitaldemocracy2030/idobata/pull/652) で出した
- **Stryker を動かすときの注意**（2026-12-25 の検査で踏んだ。`main` の `f7fed3a` の設定でも手当ては無い）
  - 実行中と、途中で止めた後は、backend に `.stryker-tmp` が残る。Biome と vitest がその中の写しまで拾い、lint のエラーが 240 件、テストの数が 2 倍に見えた。lint とテストは Stryker と並べて走らせず、残っていれば `.stryker-tmp` を消してからかけ直す
  - 静的な変異（読み込みのときに 1 度だけ動くコードの変異）は、数は少ないのに時間の大半を使う。Stryker の見積もりで、全体の 1% が時間の 46%、27% が 88% だった。急ぐときは `ignoreStatic: true` で外せる。その変異は調べなかったことになるので、結果に書く
- **案の 4〜6**（4 と 5 は [PR 634](https://github.com/digitaldemocracy2030/idobata/pull/634) で済んだ。残りは 6 の、モデルの提供終了の検知）: 起動の確認（CI で compose を起動）、画面を通した確認（Playwright）、既定のモデルの提供終了の検知。[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で既定は 3 つとも同じモデルになったので、既定のまま動かしている環境では、それが終わるとビジョンの LLM の処理が全部止まる。v1.0 を長く使う人がいるほど、検知の価値は上がる
  - 画面を通した確認には、手で動かしたスクリプトが出発点になる（[通しの流れ](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/v1.0-walkthrough-2026-12-22)、[API を偽の応答にする形](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/pr-544-ime-and-buttons)）。どちらも v1.0 の頃の画面に合わせたもので、今の `main` に合わせて直す必要がある。そのときに効いたこと:
    - **中身の少ない状態と、大きい画面を入れる**。フッターが入力欄を覆う不具合（[PR 542](https://github.com/digitaldemocracy2030/idobata/pull/542)）は、意見が 0 件のテーマを 1440×900 以上で開いたときだけ出た。中身のある論点のページや 1280×720 では出ない
    - **要素があるかではなく、実際にクリックできるかを見る**。覆われた入力欄も DOM にはある。Playwright の `click` は、別の要素が手前にあると失敗する
    - **画面だけの修正なら、backend を立てなくてよい**。`page.route` で API を偽の応答にすると、Vite だけで確かめられる。ただし、偽の応答が足りないと入力欄が無効のままになるなど、別の理由で落ちる
    - **Safari の IME は代用で近似できる**。`keyCode` 229 の Enter を送ると Chromium でも判定を確かめられる。実機の確認の代わりにはならない
- ~~**Issue 514 を直す**: 結合テストが今の誤った振る舞いを期待値にしているので、直すときは期待を反転する~~ → [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した（2026-12-23）

## 案の 4 と 5（2026-12-28、PR 634。`main` に入った）

nishio「雑に開発しても main が壊れてないことが保証されるようにして」。[PR 634](https://github.com/digitaldemocracy2030/idobata/pull/634) で、本番用の compose をそのまま起動し、LLM だけを偽物に替えて、[手引き](https://github.com/digitaldemocracy2030/idobata/blob/main/docs/hosting-a-session.md)の流れを画面から通す E2E（13 件）を CI に足した。CI で走っていなかった python-service の pytest（37 件）も足した。GitHub の CI で、3 つのジョブを並べて約 4 分。

- **壊して確かめた**: nginx の `/socket.io/` の中継を外す、フッターが入力欄を覆う、backend と python-service の鍵のヘッダー名を食い違わせる、の 3 つで赤になった。入力欄を覆う故障では、利用者画面の単体テスト 301 件は緑のままだった
- **壊したつもりで壊れていないことがある**: production のイメージから `package.json`（`"type": "module"`）を抜いても、Node 24 は ES モジュールと見分けて起動する。E2E が緑でも、まず変異が等価でないかを見る
- **偽の LLM は、見分けられない呼び出しに 400 を返す**。何にでも答える偽物だと、新しい処理を足しても「通った」が空になる
- **やり直し（retries）は使わない**。時々落ちていた `SystemConfigEdit.test.tsx`（2026-12-25 の main と PR 624）は、カードが出た直後、`useEffect` が API を呼ぶ前に回数を確かめていたのが原因と読んで直した。手元では、負荷をかけても直す前の失敗を再現できていない
- **必須のチェックにした**（2026-12-28）。PR 634 の merge の後、`main` のルールで `check`・`python`・`e2e` を必須にし、merge queue で最新の `main` と合わせた形で検査するようにした。例外の権限を持つ人はいないので、赤のままでは merge できない。同じ日に PR 636・637・639・640・642・643 が queue の検査に通って `main` に入った。赤い PR をわざと作って止まるかは試していない
- **確かめられないこと**: AI の答えの質、本物の接続先との通信、前の版のデータからの移行（次の節の PR 640 で足した）、Safari と Firefox。案の 6（モデルの提供終了の検知）は手を付けていない

## 前の版のデータからの更新テスト（2026-12-28、PR 640。`main` に入った）

E2E はいつも空のデータベースから始めるので、項目を必須にする、名前を変えるといった変更で、運用中の環境だけが壊れることに気づけない。[PR 640](https://github.com/digitaldemocracy2030/idobata/pull/640) で、v1.0.1 と v2.0.0 で作ったデータを今の版で開き、会を続けられることを画面から確かめるテストを足した。

- **データは、前の版を実際に動かして作り、ファイルで持つ**（2 版で約 35KB）。手で書くと、前の版が本当に残す形とずれる。CI のたびに古い版をビルドすると、遅いうえに、古い依存が取れなくなったときに関係なく落ちる
- **必須のチェック `e2e` のジョブの中で走らせる**。リポジトリの設定を変えずに必須になる。CI で増えた時間は約 30 秒
- **壊して確かめた**: テーマの状態・AI プロンプト・`slug` のインデックス・`.env` の LLM の設定の移行を 1 つずつ止める、課題のコレクションの名前を変える、会話に必須の項目を足す、の 6 つで赤になった。壊さない状態では、2 つの版とも製品の不具合は見つからなかった
- **落ちたら、データの方を直さない**。更新した環境で同じことが起きるので、起動のときの移行を足すか、前の形も読めるようにする
- **新しい版を出したら、その版のデータを足す**（`e2e/upgrade/make-data.sh <タグ>`）。足さないと、その版からの更新は確かめられない
- **確かめないこと**: 前の版へ戻すこと、大量のデータでの速さ、データに入っていない機能（ログイン必須、書き出しと取り込みなど）、v1.0.1 より古い版
- **python-service は、コンテナを作り直すと起動に 1 分ほどかかる**。`umap` を初めて読み込むときのコンパイルのため（手元で 64 秒、2 回目は 3 秒）。テストでは `NUMBA_CACHE_DIR` で結果を使い回す。本番の構成は変えていない

## Open Questions

- ~~API のテストで MongoDB をどう立てるか~~ → mongodb-memory-server-core にした（PR 533）
- LLM の出力（抽出・重要論点）について、どの性質を「裁いた仕様」としてテストにするか
- （政策は 2026-12-23 に idobata-policy へ分かれたので、本家の問いではなくなった）いどばた政策（`policy/`）にどこまでテストを足すか。政策は保守しない可能性が高い（未定）ので、ビルドが通ることの確認だけにするか

## Updates

- 2026-12-22: 初回作成
- 2026-12-22: 「テストの中身」の節を足した（テストのファイルを読み、node 20 のコンテナで走らせた）
- 2026-12-22: etude-verification の「自分のプロジェクトで何から始めるか」を読み、「今の状態をどう言うか」「枠組み」「何が壊れたら困るか」の節を足し、順番の案に「通った」が空の解消、拒否の側のテスト、変異を当てる段を入れた（nishio「go」）
- 2026-12-22: 「Node を 20 に固定する」を直した。Node 20 は 2026-04-30 に EOL で、本家は PR 525 で 24 に揃った。Active LTS は 26（nishio の指摘で Node の公式のスケジュールを確かめた）
- 2026-12-22: 「進み具合」の節を足した（案の 2 を PR 533 で出した）
- 2026-12-22: 「進み具合」に案の 3（Stryker、PR 536）と、見つけた不具合を書いた
- 2026-12-22: title の重複で 500 になる不具合を PR 536 で直したことを書いた
- 2026-12-22: 「次にやること」の節を足した（1〜3 が main に入った後の残り）
- 2026-12-22: 「進み具合」に、重要論点ごとのチャットと管理者のアカウントのテスト、PBT を手元で書いたことを足した。「PBT は後に回す」は土台ができる前の判断で、土台ができたので 1 つ始めた（nishio「go」）
- 2026-12-23: 政策の扱いを「未定」に揃え、MongoDB の立て方の問いを閉じ、モデルの提供終了の検知に PR 541 の影響を書いた
- 2026-12-24: 「次にやること」に、画面を通した確認の出発点になるスクリプトと、手で動かして分かったことを足した
- 2026-12-28: 案の 4 と 5 を PR 634 で出したことを書いた
- 2026-12-28: PR 634 が `main` に入り、3 つのジョブを必須のチェックにして merge queue を有効にしたことを書いた（それまでは CI が赤でも merge できた）
- 2026-12-28: 「順序を調べる道具（Quint など）の出番は当面無い」は、意見の非公開（PR 635）が入って変わった。Quint で調べ、順序の不具合を 3 件見つけた（[[opinion-order-quint-2026-12-28]]）
- 2026-12-28: 「前の版のデータからの更新テスト」の節を足した（PR 640）
- 2026-12-28: PR 640 が `main` に入ったので、更新テストの節を直した
- 2026-12-29: merge queue が実際に動いたことを足し、「次にやること」の branch protection を済みにした
- 2026-12-29: 「進み具合」の PBT に、意見の非公開の PBT が PR 639 で入ったことを足した
- 2026-12-29: summary と「次にやること」を、済んだものに合わせて直した。PR 525 の merge の日付を日本時間に直した
- 2026-12-29: 手元に置いていた認可のテスト 10 件が今の `main` で要るかを調べ、足りない分を PR 652 で出したことを足した。PBT を PR に入れなかった理由も書いた
- 2026-12-31: PR 652 が `main` に入ったことと、Stryker を動かすときの注意を足した
