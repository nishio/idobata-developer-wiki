---
title: "いどばた本体の Dependabot alert をまとめて解消した記録 2026-12-20"
type: analysis
summary: "いどばた本体（npm workspaces）の open alert を PR 513 でまとめて解消した記録（2026-12-20 merge、open 0 件）。mongoose 9 は pre フックの next() が無くなり、DB を使わないテストでは検出できない。npm の override は lockfile のエントリを消さないと効かず、消すと子の依存が lockfile から黙って消える。依存の配置が変わると Dockerfile が壊れる。main とブランチで同じ確認を流して比べた"
sources:
  - idobata.md
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - kouchou-ai-developer-wiki/concepts/security-maintenance.md
---

# いどばた本体の Dependabot alert をまとめて解消した記録 2026-12-20

[[idobata]] 本体（`digitaldemocracy2030/idobata`）で溜まっていた Dependabot alert を、1 本の PR でまとめて解消した記録。依存を更新するときの確かめ方と落とし穴は [[gotchas]] にもまとめた。

## Freshness

- 2026-12-20 に nishio の依頼で着手した。対象は main `390ea722`（最終 push 2026-07-03）
- [PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513) は 2026-12-20 06:55（JST）に nishio が merge した（main `7035ffa`）。merge 後の main の CI（`check`）は成功し、open alert は 0 件になった
- 見つけた既存の不具合 2 つは Issue [514](https://github.com/digitaldemocracy2030/idobata/issues/514)・[515](https://github.com/digitaldemocracy2030/idobata/issues/515) にした（どちらもその後に直って close した。[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544)・[PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523)）
- 脆弱性の中身（advisory・重大度の内訳）は公開境界により書かない（[security-maintenance](https://nishio.github.io/kouchou-ai-developer-wiki/concepts/security-maintenance)）

## 何をしたか

open alert は 246 件で、root の `package-lock.json` と `vision/frontend/package-lock.json` の 2 つに分かれていた。後者は workspace の一員なのに自前の lockfile を持っている。docker compose がこのディレクトリだけをマウントして `npm install` するためで、こちらも更新対象になる。

- **直接依存を上げる**: mongoose 8→9、multer 1→2、vitest 3→4、drizzle-orm 0.43→0.45、shadcn（CLI）2→4、knip 5→6。vite と react-router-dom はメジャーを変えずに最新へ
- **上げても直らない推移依存は root の `overrides` で寄せる**: 依存元が最新版でも古い版に固定しているもの 4 つ（`@tailwindcss/typography` の `postcss-selector-parser`、drizzle-kit 経由の `esbuild`、vite-plugin-html 経由の `css-select`、nodemon の `minimatch`）
- **使っていない非推奨パッケージを外す**: `vision/frontend` の `@shadcn/ui`
- **mongoose 9 に合わせてコードを直す**: `pre("save")` 3 か所と、`findOneAndUpdate` の `new: true`

## 分かったこと

### 1. mongoose 9 は pre フックに `next` を渡さない。DB を使わないテストでは見つからない

mongoose 9 では `pre` フックの第 1 引数が `next` ではなく options になった。`function (next) { ...; next(); }` のままだと、保存のたびに TypeError で落ちる。いどばたの単体テストは DB に触れないので、依存を上げただけの状態でも `npm run check` は全部通っていた。型定義（`types/middlewares.d.ts`）を読んで気づいた。

直し方は「async 関数にする」「エラーは throw する」で、この形は mongoose 8 でも動く。`findOneAndUpdate` の `new: true` は 9 でも動くが、実行時に非推奨の警告が出るので `returnDocument: "after"` に置き換えた。移行ガイドの破壊的変更 22 項目は、ほかに該当する使い方が無いことを grep で確かめた。

### 2. npm の override は、lockfile のエントリを消さないと効かない。消すと子の依存が黙って消える

- `overrides` を足して `npm install` しても、lockfile に既にある版はそのまま残る（`npm ls` に `invalid ... overridden` と出る）
- 該当するエントリを lockfile から消して入れ直すと override は効く。ただし、消したパッケージを必要としていた側のエントリが残っていると、npm はその子を入れ直さないことがある。lockfile から依存が欠けたまま、`npm install` は成功し、`npm audit` も 0 件と出る
- 実際に `css-select` と nodemon の `minimatch` が欠けた。前者は vitest が `vite.config.ts` を読む時に落ちて気づいた。後者は気づきにくかった（3. を参照）
- 対策として、lockfile の各エントリの依存が Node の解決規則（`node_modules` を上にたどる）でどこかのエントリに当たるかを確かめるスクリプトを書いた。欠けが出たら、欠けた依存の親のエントリも消して入れ直す。これを欠けが 0 になるまで繰り返した（3 回で 0 になった）

### 3. `work/` の clone は、親ディレクトリの `node_modules` で依存の欠けが隠れる

`work/idobata` は開発者 wiki の clone の中にあり、wiki の root には Quartz 用の `node_modules` がある（このときは広聴AI 開発者Wiki の `work/` で作業した。この wiki でも同じ形になる）。Node は依存を親ディレクトリへたどって探すので、lockfile から欠けた nodemon の `minimatch` が wiki 側の `node_modules` から読まれ、手元では動いてしまった。最終確認は、`work/` の外にまっさらな clone を作り、node 20 のコンテナで行った。

### 4. npm 9.2・10.9 は workspace の依存更新の途中で落ちた。lockfile は npm 10 の形式に揃える

- npm 9.2（手元）と 10.9 は `Cannot read properties of null (reading 'edgesOut')` で落ちた（peer 依存の集合を組む処理の中）。npm 11 なら通った
- npm 11 が書く lockfile には `libc` 欄が付き、npm 10 は `"peer": true` を足す。いどばたの Docker は node 20（npm 10）なので（CI は、後で確かめると版の指定が無く node 24 だった。[[gotchas]]）、そのままだと install のたびに差分が出る。最後に node 20 のコンテナで `npm install` し直して npm 10 の形式に揃え、2 回目の install で差分が出ないことを確かめた

### 5. 依存の配置が変わると、root の `node_modules` しかコピーしない Dockerfile が壊れる

入れ直した結果、idea-discussion backend の express 5・mongoose・multer などが `vision/idea-discussion/backend/node_modules` の下に置かれた。この backend の Dockerfile は root の `node_modules` だけをコピーする。compose も同じ場所を匿名ボリュームで覆う。そのため、コンテナでは `express` が見つからずに起動しない。

main の lockfile は、express 5 を root に、policy/backend の express 4 を `policy/backend/node_modules` の下に置いていた（policy 側の Dockerfile はこの形を前提に、両方をコピーしている）。npm に同じ配置を選ばせるため、次の手順を踏んだ。

1. 一時的に policy/backend も express 5 にそろえて install する（express 5 が root に置かれる）
2. express 4 に戻して install し直す（既にある root の配置は保たれ、express 4 が policy 側の下に置かれる）

lockfile の検査だけでは、この配置は分からない。Dockerfile が何をコピーするかを読み、イメージを実際に起動して見つけた。

### 6. 確かめ方：main とブランチで同じことを流し、結果が一致するかを見る

「動いた」だけでなく、更新前と同じ振る舞いかを見るため、どの確認も main とブランチの両方で流した。

- policy/frontend の `dist/index.html`（vite-plugin-html の EJS 埋め込み。`css-select` を上げた影響を見る）は一致した
- MongoDB 7 のコンテナに対するスモークテスト（パスワードのハッシュ化と照合、変更なしの保存で再ハッシュしないこと、`updatedAt`、QuestionLink の型検証、upsert の戻り値）は mongoose 8 と 9 で一致した
- 画像アップロードの middleware（PNG は受け付け、テキストは形式エラー、6MB はサイズ超過）は multer 1 と 2 で一致した
- backend の development イメージを compose と同じマウントで起動し、管理者の初期化からログインまで通した。最初のログインの 401 は、`JWT_EXPIRES_IN` を渡していなかったのが原因だった。main でも同じ 401 になることを確かめてから、環境変数を足して流し直した

比べたことで、既存の不具合 2 つが今回の変更とは無関係だと切り分けられた。QuestionLink の pre フックが実質働いていないこと（[Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514)）と、Dockerfile の `production` ステージが起動しないこと（[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)）は、どちらも main で同じ結果だった。514 は、実際の作成経路（upsert）で `linkedItemTypeModel` が保存されないことも MongoDB で確かめて書いた。

## 確かめていないこと

- policy/backend の Docker イメージの build（GitHub App の秘密鍵ファイルが必要）。依存の配置は main と同じ形
- LLM・GitHub App・Python サービスにつながる機能の実際の動作

## 広聴AIへの示唆

広聴AIの依存更新に当てはまる点は、広聴AI 開発者Wiki の [移転元のページ](https://nishio.github.io/kouchou-ai-developer-wiki/analyses/idobata-dependabot-fix-2026-12-20) に残した。

## Open Questions

- ~~いどばたでは Dependabot の security updates（alert から自動で PR を作る設定）が無効で、`.github/dependabot.yml` も無く、Dependabot の PR は過去に 1 本も無い（2026-12-20 に API で確認）。alert が溜まらないよう有効にするかは、いどばたの保守者が決めること~~ → 2026-12-21 に security updates を有効にした。`dependabot.yml` による定期の更新は入れていない（[[maintenance-status-2026-12-21]]）
- `vision/frontend` が workspace でありながら自前の lockfile を持つ形は、2 つの lockfile が別々にずれていく。compose の frontend を root から install する形に寄せるかは未検討

## Updates

- 2026-12-20: 初回作成
- 2026-12-21: 広聴AI 開発者Wiki から idobata-developer-wiki に移した
- 2026-12-23: security updates の問いを閉じた
- 2026-12-25: `returnDocument` への置き換えは [PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) の取り込みで元に戻っていたので、[PR 618](https://github.com/digitaldemocracy2030/idobata/pull/618) で入れ直した（[[gotchas]]）
- 2026-12-29: Issue 514・515 が直ったことと、CI の Node の版を書いた
