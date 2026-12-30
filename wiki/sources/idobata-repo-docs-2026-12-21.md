---
title: "本家 repo の開発者向けの文書と、repo 全体の仕組み 2026-12-21"
type: source
summary: "いどばた本家（main b53e05b）の README・docs/・AGENTS.md・CLA.md・SECURITY.md・.github/・root の設定ファイル・docker-compose.yml・.clinerules を読み、初めて PR を出す人のために、文書が今の実態とどこでずれているか、PR を出すまでの流れ（CLA・CI・Issue の自動化）、workspace と compose の構成、ライセンスと CLA の要点をまとめた"
last_checked: 2026-12-21
coverage: "digitaldemocracy2030/idobata の main b53e05b（PR 520 の merge）。読んだファイル: README.md、docs/development-setup.md、docs/CONTRIBUTING.md、docs/project_status.md、AGENTS.md、CLAUDE.md、CLA.md、SECURITY.md、LICENSE（GitHub の判定のみ）、.github/workflows/（check.yml・assign-bot.yml・auto-add-issue-to-project.yml）、.github/PULL_REQUEST_TEMPLATE.md、.github/ISSUE_TEMPLATE/（bug_report.md・enhancement.md）、package.json（root と 5 つの workspace の scripts）、biome.json、vision/admin/biome.json、knip.json、makefile、docker-compose.yml、nginx.conf、.gitignore、.gitattributes、.env.template（変数名のみ）、.env.example、.vscode/、2 つの Dockerfile（vision/idea-discussion/backend・policy/backend）、.clinerules 3 本、xxxx/project/ のファイル一覧、vision/admin/README.md と policy/frontend/README.md と vision/idea-discussion/README.md の冒頭。GitHub の Actions の実行履歴（check の b53e05b の実行ログ、Issue の Project 追加の実行結果）と PR 506・513・520・521・522 の本文。広聴AIの CLA.md（kouchou-ai main）と突き合わせた。コードは実行していない（knip も手元では走らせていない）"
sources:
  - https://github.com/digitaldemocracy2030/idobata
  - https://github.com/digitaldemocracy2030/kouchou-ai/blob/main/CLA.md
  - maintenance-status-2026-12-21.md
  - gotchas.md
  - local-trial-2026-12-21.md
  - kouchou-ai-developer-wiki/sources/github-dev-docs.md
---

# 本家 repo の開発者向けの文書と、repo 全体の仕組み 2026-12-21

想定読者: 初めて本家 [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) に PR を出す開発者。どの文書を信じてよいか、PR を出すまでに何が要り、CI が何を見ているかを先に知りたい人。

## Freshness

2026-12-21 に、本家の main の `b53e05b`（[PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520) の merge）を読んだ。同じ日に [PR 521](https://github.com/digitaldemocracy2030/idobata/pull/521)（SECURITY.md）も merge されていて、この commit に含まれる。読んでいる途中で、root の `.clinerules` を消す [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522) が出た（同じ日に merge）。

**この版の後に変わったこと**（2026-12-23）: いどばた政策は [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれ、本家の文書から政策の部分が消えた（[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。`SECURITY.md` は `main` と最新のリリースの v1.0 を対象にし、本番の手順は `v1.0` ブランチを使う形になった（[PR 543](https://github.com/digitaldemocracy2030/idobata/pull/543)）。root の `.clinerules` は消えた（PR 522）。本番の手順 `docs/production-setup.md` ができた（[PR 526](https://github.com/digitaldemocracy2030/idobata/pull/526)）。Docker と CI は node 24 に揃った（[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525)）。既定の LLM モデルは今あるものに置き換わった（[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541)）。PR では CodeRabbit が CLA への同意を確かめる（[PR 540](https://github.com/digitaldemocracy2030/idobata/pull/540)）。

## 要点

- 人間向けの文書は README と `docs/` の 3 本。2026-06-30 の commit `ccef8b0`（[Issue 500](https://github.com/digitaldemocracy2030/idobata/issues/500) への対応。[PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504) で merge）で今の構成（`vision/` と `policy/`）に合わせて直された。ただし `docs/CONTRIBUTING.md` は 2025-05-03 から変わっておらず、メンテナーの一覧（2025-04-29 時点）と例のパスが古い。`docs/project_status.md` のマイルストーンは 2025-05〜06 の計画のまま
- AI のエージェント向けの文書は、2026-12-21 に入った `AGENTS.md`（と `@AGENTS.md` の 1 行の `CLAUDE.md`）。2025 年の Cline 向けの `.clinerules` が 3 本と、それに沿って書かれた指示書の置き場 `xxxx/project/` が 5 か所残っている
- CI は `.github/workflows/check.yml` の 1 本で、`npm ci` の後に `npm run check`（Biome の lint → 5 つの workspace の `tsc --noEmit` → 5 つの workspace の `vitest run`）を走らせる。knip は CI に入っていない。テストがあるのは 3 つの workspace だけで、どれも DB に触れない
- **CI の node は 20 ではない。** `check.yml` は `actions/setup-node@v4` に版を指定しておらず、b53e05b の実行では node v24.24.0・npm 11.21.3 だった。`AGENTS.md` と [[gotchas]] の「CI と Docker は node 20」は、Docker については正しいが CI については違う
- CLA への同意は PR テンプレートのチェックボックスだけで、検査する bot や workflow は無い。CLA の本文は広聴AIの `CLA.md` と一字一句同じ。ライセンスは GPL-3.0
- 新しい Issue を org の Project 6 に足す workflow は、Actions に残っている 10 回（2026-06-22〜12-21）がすべて失敗している

## 文書の一覧と、今の実態とのずれ

最終更新は、そのファイルを最後に変えた commit（`git log -1`）。

| ファイル | 何が書いてあるか | 最終更新 | 今の実態とのずれ |
|---|---|---|---|
| `README.md` | プロジェクトの目的、2 つのモジュール（ビジョン・政策）、ディレクトリ構成、クイックスタート、ライセンス | 2026-06-30（`ccef8b0`、[PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504)） | 構成とクイックスタートは今のまま使える。クイックスタートは既定の LLM モデルが提供終了しているので、そのままではチャットが 500 になる（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)、下の development-setup の項） |
| `docs/development-setup.md` | docker compose での起動。お試しの最小構成、ビジョンと政策のそれぞれの `.env`、政策のモック構成と DB の migration、トラブルシューティング | 2026-07-02 | 下に挙げる |
| `docs/CONTRIBUTING.md` | Slack での相談、CLA、Issue と `/assign`、実装前に Issue で相談する決まり、Biome、PR のプロセス、メンテナー | 2025-05-03 | メンテナーの一覧が 2025-04-29 時点のまま。今の本家の保守は nishio（[[maintenance-status-2026-12-21]]）。`cd frontend && npm run lint` の例は 2026-06-30 の再編の前のパス（今は `vision/frontend`）。CI が `npm run check` を走らせることは書いていない |
| `docs/project_status.md` | 3 段階のマイルストーン、今と将来のシステム構成、マイルストーンごとの予定の機能 | 2026-06-30（`ccef8b0`） | 冒頭の注記のとおり、マイルストーンは 2025-04-29 時点の計画（5/10・5/15・6/1 を目標）。「マイルストーン ②」が 2 つある（3 つ目は ③ の誤記）。「将来のシステム構成」（政策の画面をビジョンの `frontend`・`admin` に統合）は行われていない。「管理者はいどばたビジョンのフロントエンドを通じてシステムを管理します」とあるが、管理画面は別の `vision/admin` |
| `AGENTS.md` / `CLAUDE.md` | エージェント向けの構成、よく使うコマンド、作業の約束、つまずきやすい点 | 2026-12-21（[PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520)） | 「CI と Docker は node 20（npm 10）」は CI については違う（下の CI の節） |
| `SECURITY.md` | 脆弱性は GitHub の非公開の脆弱性報告で知らせる。対象は main の最新だけ | 2026-12-21（[PR 521](https://github.com/digitaldemocracy2030/idobata/pull/521)） | 無し |
| `CLA.md` | コントリビューターライセンス契約 | 2025-04-26 | 無し（下のライセンスの節） |
| `.github/PULL_REQUEST_TEMPLATE.md` | 概要・スクリーンショット・背景・関連 Issue・CLA への同意 | 2025-04-26 | 無し |
| `.github/ISSUE_TEMPLATE/` | バグレポート（`bug` ラベル）と改善提案（`enhancement` ラベル）の 2 つ | — | どちらのモジュールの話かを書く欄は無い。2026-12-21 に付けたプロダクトのラベル（`vision`・`policy-editor`・`repo-wide`）はテンプレートでは付かない（[[maintenance-status-2026-12-21]]） |
| `.clinerules`（root・`policy/`・`vision/frontend/`） | Cline 向けの指示。日本語で返答する、`xxxx/project/` に指示書を書いて承認を得てから実装する、など | root 2025-06-14、他の 2 本は 2026-06-30 の移動のみ | 指示書を書く運用は使われていない。root の 1 本は [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522) で消した（2026-12-21 merge）。下の「運用の名残」 |
| 各ディレクトリの README | `vision/admin`（管理画面の単独起動と初期管理者）、`policy/frontend`（政策のフロントの起動と環境変数）、`vision/idea-discussion`（使い方ガイド） | — | 冒頭だけ読んだ。`vision/idea-discussion/README.md` は「いどばた新分析システム 使い方ガイド」という題で、シードデータの投入（`tmp/import_comments.py`）などを説明している。今の画面と合っているかは確かめていない |

### `docs/development-setup.md` のずれ

`docker-compose.yml` と Dockerfile に照らして、次がずれていた。

- **既定の LLM モデル**: `LLM_MODEL` などの既定として書かれている 3 つ（`google/gemini-2.5-flash`・`google/gemini-2.5-pro`・`anthropic/claude-sonnet-4`）は、2026-12-21 の OpenRouter には無い（[[local-trial-2026-12-21]]、[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）。文書には「500 になったら差し替える」とトラブルシューティングがあるが、差し替えないと最初から動かない。`.env.template` ではこの 3 つの変数はコメントアウトされている
- **`policy-backend` の変更の反映**: 「`docker compose restart policy-backend` で反映する」とあるが、compose の `policy-backend` は Dockerfile の `production` ステージで、ソースをマウントせず、ビルドした `build/` をイメージにコピーして `npm start` する。restart では反映されず、`docker compose up --build -d policy-backend` のようにビルドし直す必要がある
- **アクセス先の表**: `http://localhost:5175/` を「Policy Edit 管理者ページ」と書いているが、5175 は compose の `admin`（ビジョンの管理画面 `vision/admin`）
- **ボリューム**: 「`docker compose down` で名前付きボリューム `mongo_data` は保持」とあるが、compose の名前付きボリュームは `mongo_data`・`chroma_data`・`postgres_policy_data` の 3 つ
- **全サービスの起動**: `docker compose up --build -d` は `python-service`（`OPENAI_API_KEY` を使う）と `nginx`（ホストの 80・443 を使う）も起動する。文書はそのことに触れていない
- **言葉づかい**: 「Idea Discussion」「Policy Edit」「ルートレベルのフロントエンド」は再編の前の呼び方。トラブルシューティングが「下記の migration」と書いているが、migration の節はその上にある
- `docs/` の 2 本（development-setup・project_status）の冒頭の「プロジェクト概要」のリンクは `./README.md` で、`docs/README.md` を指してしまう（README は root にある）

## PR を出すまでの流れ

### 1. Issue で相談する

`docs/CONTRIBUTING.md` によると、数行を超えるコードを出すときは、先に Issue を立てて実装の計画を書き、メンテナーや他の開発者の賛同（リアクション）を得てから着手する。新機能や大きな設計の変更は、とくにメンテナーのリアクションを待つ。事前の承認なしに新機能を足す PR は merge されにくい、とある。`AGENTS.md` も同じ約束を書いている。

- やりとりは原則として dd2030 の Slack の開発用チャンネル（CONTRIBUTING では「開発\_idobata」）
- Issue にコメントで `/assign` と書くと自分が担当者になり、`/unassign` で外れる（`.github/workflows/assign-bot.yml`。コメントの本文が `/assign` か `/unassign` とちょうど一致したときだけ動く）
- 初めての人向けの Issue には `good first issue` ラベルが付く、と CONTRIBUTING にある
- 開いている Issue には、どのプロダクトの話かを示す `vision`・`policy-editor`・`repo-wide` のラベルが付いている。いま開発の中心はビジョン（`AGENTS.md`、[[maintenance-status-2026-12-21]]）

### 2. ブランチを切る

CONTRIBUTING は「最新の `main` からフィーチャーブランチを作る」とだけ書いていて、名前の決まりは無い。2026-12 の PR は `docs/agents-md`・`docs/security-md`・`deps/dependabot-2026-12`・`chore/remove-clinerules` のような `種類/内容` の形だった（決まりではなく観察）。外部の人は fork から出す（[PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506) がその例）。

### 3. 手元で検査する

root の `package.json` の scripts を辿ると、`npm run check` は次の順に走る。

1. `npm run lint` → `biome check .`（root の `biome.json` で repo 全体）
2. `npm run typecheck` → `npm run typecheck -ws`（5 つの workspace それぞれの `tsc --noEmit`）
3. `npm run test` → `npm run test -ws`（5 つの workspace それぞれの `vitest run --passWithNoTests`）

b53e05b の CI の実行では、テストがあったのは `policy/backend`（2 ファイル・12 件）、`policy/frontend`（1 ファイル・19 件）、`vision/idea-discussion/backend`（2 ファイル・16 件）の 3 つで、`vision/frontend` と `vision/admin` は「No test files found」で通っていた（`--passWithNoTests`）。どのテストも DB に触れないので、mongoose の破壊的変更のようなものは `npm run check` では見つからない（[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519)、[[gotchas]]）。

ほかの道具:

- `npm run format` → `biome check --write .`。Biome は 1.9.4（root の devDependencies は `^1.9.4`、CI でも 1.9.4 が入っていた）。設定は 2 スペース、LF、ダブルクォート、セミコロンあり、末尾カンマは es5。lint は recommended から `useExhaustiveDependencies` と `useImportType` を外している。`vision/admin/biome.json` にも同じ内容の設定がある（schema は 1.5.3）
- `npm run knip`（`knip --fix` もある）。`knip.json` は 5 つの workspace の入口（フロントは `src/main.tsx`、ビジョンのバックエンドは `server.js`、政策のバックエンドは `src/index.ts`）を指定している。**CI では走らない**ので、通っている状態かは分からない（手元でも走らせていない）
- `make lint` / `make format` / `make test` は、5 つのディレクトリに `cd` して `npm run lint` などを順に呼ぶ（下の makefile の節）。root の `npm run check` と違い、型検査は含まない
- `.vscode/settings.json` は保存時に Biome で整形・import の整理をする設定で、推奨の拡張は Biome と Docker

### 4. CI（`check.yml`）

`.github/workflows/check.yml` は push と pull_request のたびに、`actions/checkout@v4` → `actions/setup-node@v4` → `npm ci` → `npm run check` を走らせる。`npm install` から `npm ci` に変えたのは [PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506)（2026-12-21 merge）。

`setup-node` に `node-version` が無いので、runner に入っている node がそのまま使われる。b53e05b の実行（Actions の check、2026-12-21）のログでは node v24.24.0・npm 11.21.3 だった。一方、Dockerfile（`node:20-alpine`）と compose のフロント（`node:20-slim`・`node:20-alpine`）は node 20 で、repo に `.nvmrc` などの版の指定は無い。lockfile の形式を node 20（npm 10）に揃えるという [[gotchas]] と `AGENTS.md` の注意は Docker のためには意味があるが、「CI が node 20 だから」という理由づけは今の CI には当たらない。

CI が見るのは lint・型・単体テストだけで、Docker のイメージのビルドや起動は見ない。依存を変えたときにイメージを起動して確かめる必要があるのはこのため（[[gotchas]] の「Dockerfile は依存の配置を前提にしている」）。

### 5. PR を書く: テンプレートと CLA

PR テンプレート（`.github/PULL_REQUEST_TEMPLATE.md`）の見出しは、変更の概要・スクリーンショット（UI の変更なら前後の画像か gif）・変更の背景・関連 Issue・CLA への同意の 5 つ。最後のチェックボックス「CLAの内容を読み、同意しました」を `- [x]` にすると、CLA に同意したものとみなす。

- 同意を確かめる bot や workflow は無い（workflow は上の 3 本だけ）。チェックはレビューする人が目で見る
- `AGENTS.md` は、このチェックはコントリビュータ本人が読んで付けるもので、**エージェントが代わりに付けない**と約束している。実際、Claude Code で書かれた [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522) は、チェックを空のまま出していた。[PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520)・[PR 521](https://github.com/digitaldemocracy2030/idobata/pull/521)・[PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506) は merge の時点でチェックが付いている
- 文書・コメント・コミットメッセージ・PR は日本語で書く（`AGENTS.md`）

### 6. レビューと merge

CONTRIBUTING によると、メンテナーの approve を得たら、原則としてレビューしたメンテナーがそのまま merge する。approve されたのに merge されていない PR は、出した側が merge してもよい。repo では merge commit・squash・rebase のどれも許可されている（GitHub の repo の設定、2026-12-21）。

#### CodeRabbit の自動レビュー（2026-12-22 から）

本家の PR には、AI のレビュー bot の CodeRabbit がコメントを付ける。広聴AI では前から使っていたが、いどばたは対象の repo に入っていなかった。2026-12-22 に nishio が対象に加え、[PR 539](https://github.com/digitaldemocracy2030/idobata/pull/539) で設定ファイル `.coderabbit.yaml` を置いた。

- 設定はレビューを日本語にすること（`language: ja-JP`）と、draft の PR を自動レビューしないこと（`drafts: false`、既定と同じ）の 2 つで、他は CodeRabbit の既定のまま
- 最初に動いたのは [PR 540](https://github.com/digitaldemocracy2030/idobata/pull/540) で、PR を出してから約 3 分で日本語のレビューが付いた。CodeRabbit は PR の本文の末尾にも変更の要約を書き足す
- **無料枠（公開の OSS 向け）には回数の上限がある。** ほぼ同時に `@coderabbitai review` とコメントした [PR 538](https://github.com/digitaldemocracy2030/idobata/pull/538) は「Review limit reached」になり、次に使えるのは 59 分後と表示された。続けて PR を出すとレビューが付かないことがある。枠が戻ってから `@coderabbitai review` とコメントして頼み直す
- CLA のチェックが空のときに作成者へ案内を出す設定を [PR 540](https://github.com/digitaldemocracy2030/idobata/pull/540) で入れた（2026-12-22 merge）。警告だけで merge は止めない。PR 540 自身のチェックが空だったので、警告が出ることは確かめられた

### 7. Issue と Project の自動化

- `assign-bot.yml`: 上の `/assign`・`/unassign`
- `auto-add-issue-to-project.yml`: Issue が開かれたら、GraphQL の `addProjectV2ItemById` で org の [Project 6](https://github.com/orgs/digitaldemocracy2030/projects/6) に足す。トークンは secret で渡している。**Actions に残っている 10 回（2026-06-22〜2026-12-21）はすべて失敗していた。** 2026-12 に立てた Issue 515〜519 でも失敗しているので、新しい Issue は Project に自動では入っていない。`docs/project_status.md` は「最新の状況は Slack や Project を確認」と案内していた。→ Project が使われていないので、2026-12-23 に workflow を消し、案内を Issue へのリンクに替えた（nishio の判断、[PR 548](https://github.com/digitaldemocracy2030/idobata/pull/548)）。Project そのものは残っているが、Project は最新の Issue を含んでいない可能性が高い

## workspace の構成

root の `package.json` は npm workspaces で、次の 5 つが workspace（`package.json` の `name` も並べる）。

| ディレクトリ | workspace の name | 中身 | テスト（b53e05b） |
|---|---|---|---|
| `policy/backend` | `idobata-policy-editor-backend` | 政策のバックエンド。TypeScript、PostgreSQL（drizzle。`db:generate`・`db:migrate`） | 12 件 |
| `policy/frontend` | `idobata-policy-editor-frontend` | 政策のフロント。React + Vite | 19 件 |
| `vision/idea-discussion/backend` | `idobata-idea-discussion-backend` | ビジョンのバックエンド。Express + MongoDB。`dev` は `nodemon --exec npx ts-node server.js` | 16 件 |
| `vision/frontend` | `idobata-frontend` | ビジョンの利用者画面。React + Vite | 無し |
| `vision/admin` | `admin` | ビジョンの管理画面。React + Vite | 無し |

workspace ではないもの:

- `vision/python-service`: 埋め込みを作る Python のサービス（FastAPI・chromadb・openai。`requirements.txt`）。ビジョンのバックエンドは `services/embedding/embeddingService.js` から `PYTHON_SERVICE_URL`（既定 `http://python-service:8000`）を呼ぶ。この service を呼ぶのは `controllers/embeddingController.js` で、お試しの最小構成（4 サービス）には入っていない
- root の devDependencies は `@biomejs/biome` と `knip` だけ。`overrides` で 4 つの間接依存の版を上げている（Dependabot の alert の解消、[[idobata-dependabot-fix-2026-12-20]]）

### lockfile

git で管理している lockfile は root の `package-lock.json` と `vision/frontend/package-lock.json` の 2 つ。`.gitignore` の `*/**/package-lock.json` は下の階層の lockfile を無視するが、`vision/frontend` の lockfile はこの行が入る前（2025-04-16、当時は `frontend/`）に追加されたので管理されたまま残っている。compose の `frontend`・`admin`・`policy-frontend` はどれもディレクトリだけをマウントして `npm install` するので、手元には `vision/admin/package-lock.json` などもできるが、こちらは無視される。依存を変えるときに 2 つの lockfile の両方を直す必要があることは [[gotchas]] の「`vision/frontend` は workspace なのに自前の lockfile を持つ」。

2 つの Dockerfile は、どちらも root の `package.json` と `package-lock.json` と、その workspace の `package.json` だけをコピーして `npm install --workspace=<name>` する。政策のバックエンドの Dockerfile は、hoist されなかった依存のために `policy/backend/node_modules` もコピーするが、ビジョンのバックエンドの Dockerfile は root の `node_modules` だけをコピーする（[[gotchas]]）。

## makefile

冒頭に「makefile は薄いラッパーとして使う。複雑な処理を書かずシンプルに保つこと」とある。

- `default`（`make` だけ）→ `docker compose up`（全サービス、フォアグラウンド）。`containers-stop` → `docker compose down`
- `idea-discussion-containers-start` / `-build` → `frontend idea-backend mongo admin` を起動（`--build` 付き）
- `policy-edit-containers-start` / `-build` → `policy-frontend policy-backend` を起動。`postgres-policy` は書いていないが、`policy-backend` の `depends_on` で一緒に起動する
- `admin-containers-start` → `admin` だけ。`admin-build` → `cd vision/admin && npm run build`
- `lint` / `format` / `test` → 5 つのディレクトリの `npm run lint` などを順に呼ぶ。ターゲット名は再編の前の名前（`policy-edit-*`・`frontend-*`・`idea-discussion-backend-*`・`admin-*`）のまま

## docker-compose.yml の全サービス

9 つのサービスがある。

| サービス | コンテナ名 | 中身 | ホストのポート | 備考 |
|---|---|---|---|---|
| `idea-backend` | `idea-backend-dev` | ビジョンのバックエンド。Dockerfile の `development` ステージ | 3000 | ソースをマウントし、nodemon で再起動。`MONGODB_URI` を `mongo` に向け、`GITHUB_*`・`OPENROUTER_API_KEY`・`JWT_*`・`ALLOW_DELETE_THEME` などを渡す（`GITHUB_*` はビジョンでは使わない、と development-setup にある） |
| `frontend` | `frontend-dev` | ビジョンの利用者画面。`node:20-slim` で `npm install && npm run dev` | 5173 | `VITE_API_BASE_URL` は `.env` の `IDEA_FRONTEND_API_BASE_URL` |
| `admin` | `admin-dev` | ビジョンの管理画面。`node:20-alpine` で同上 | 5175 | `VITE_API_BASE_URL` は `ADMIN_API_BASE_URL`、`VITE_ALLOW_DELETE_THEME` は `ALLOW_DELETE_THEME` |
| `mongo` | `mongo-dev` | `mongo:latest` | 27017 | ボリューム `mongo_data` |
| `python-service` | `idobata-python-service` | `vision/python-service` をビルド | 8000 | `OPENAI_API_KEY` を渡す。ボリューム `chroma_data` |
| `policy-frontend` | `policy-frontend-dev` | 政策のフロント。`node:20-alpine` で `npm install && npm run dev` | 5174（中は 5173） | `GITHUB_TARGET_*` を `VITE_GITHUB_*` に写す。サイト名・色などの `VITE_*` を渡す |
| `policy-backend` | `policy-backend-dev` | 政策のバックエンド。Dockerfile の `production` ステージで `npm start` | 3001 | ソースはマウントしない。`DATABASE_URL` を `postgres-policy` に向ける。`postgres-policy` が healthy になってから起動 |
| `postgres-policy` | `postgres-policy-dev` | `postgres:17` | 5433（中は 5432） | ボリューム `postgres_policy_data`。`pg_isready` で healthcheck |
| `nginx` | `nginx-prod` | `nginx:latest` に root の `nginx.conf` をマウント | 80・443 | 上の 6 つのアプリのサービスに `depends_on`。`restart: always` |

アプリの 5 サービス（`idea-backend`・`frontend`・`admin`・`policy-frontend`・`policy-backend`）は `.env` を `env_file` で読む。`.env.template` は 119 行で、ビジョン・政策・サイトの見た目の変数が並ぶ。`.env.example` は `VITE_USE_MOCK_GITHUB_CLIENT=false` の 1 つだけで、使うのは `.env.template` の方。

`nginx.conf` は、port 80 の 1 つの server で、`/` を `frontend`、`/api/idea/` を `idea-backend`、`/policy/` を `policy-frontend`、`/api/policy/` を `policy-backend`、`/admin/` を `admin`、`/api/python/` を `python-service` に振り分け、`/api/*/` の接頭辞は rewrite で外す。`/health` は 200 を返す。443 の server はコメントアウトされていて、`server_name` は仮の値のまま。コンテナ名は `nginx-prod` だが、振り分ける先は Vite の開発サーバと開発用のバックエンドで、本番用の構成にはなっていない。本番で動かす手順が無いことは [Issue 83](https://github.com/digitaldemocracy2030/idobata/issues/83)、`production` ステージが起動しないことは [Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)。3 つの Vite の設定（`vite.config.ts`）には `base` の指定が無い。

## 運用の名残: `.clinerules` と `xxxx/project/`

2025 年の開発では、Cline に「指示書」を書かせ、人が承認してから実装する運用があった。root の `.clinerules`（2025-06-14）はこう書いている。

- 返答は日本語
- 指示書の設計を頼まれたら `xxxx/project/` 以下に日本語の Markdown で書く。名前は `YYMMDD_HHMM_指示書の内容.md`（日本時間）
- まず大まかな設計を保存して承認を得てから、同じ Markdown に実装のコードを足す。OK が出るまで実装しない

`policy/.clinerules` はこれに加えて、React は `FC` ではなく `function()` で書く、コメントを書かない、tailwindcss・shadcn/ui・lucide-react を使う、と決めている。`vision/frontend/.clinerules` は shadcn/ui と lucide-react を使うことと、「UI 全体を大幅に改修中で、既存の実装は仮実装」という当時の状況を書いている。

指示書の置き場は 5 か所に残っている（b53e05b の git の管理下のファイル数）。

| ディレクトリ | ファイル | 書かれた時期（再編の前のパスでの git log） |
|---|---|---|
| `policy/project/` | 21 | 2025-05-22〜06-14（ファイル名の日付と一致） |
| `vision/frontend/project/` | 19（うち画像 2） | 2025-04-27〜07-17 |
| `vision/admin/project/` | 5 | 2025-04-29〜05-03 |
| `vision/admin/projects/` | 1 | 2025-04-29 |
| `vision/idea-discussion/project/` | 2（`system.md`・`todo.md`） | 2025-04-23〜07-17 |

どれも 2026-06-30 の再編（`ec2efc9`）で場所が動いただけで、中身は 2025 年のまま。設計の経緯を知る手がかりにはなるが、今のコードの説明としては使えない。`AGENTS.md` を入れたとき（[PR 520](https://github.com/digitaldemocracy2030/idobata/pull/520)）は `.clinerules` を残し、残すか消すかを別に決めることにした。その続きが [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522)（root の `.clinerules` を消す。`policy/project/` などの指示書には触らない）。このほかに `vision/idea-discussion/backend/typescript-migration-plan.md` と `vision/idea-discussion/docs/` の 2 本（チャットの流れ、socket での抽出の計画）がある。

## ライセンスと CLA

- ライセンスは GPL-3.0（`LICENSE`、README、GitHub の判定も `GPL-3.0`）。README は「利用、改変、再配布は GPL-3.0 に基づき許諾される」と書く。root の `package.json` の `"license": "ISC"` は npm の雛形のままで、repo のライセンスではない
- CLA（`CLA.md`、2025-04-26）は、広聴AIの [`CLA.md`](https://github.com/digitaldemocracy2030/kouchou-ai/blob/main/CLA.md) と一字一句同じだった（2026-12-21 に diff で確かめた）。どちらも「デジタル民主主義2030プロジェクト」との契約として書かれている。広聴AIの側の文書の整理は [広聴AI 開発者Wiki の github-dev-docs](https://nishio.github.io/kouchou-ai-developer-wiki/sources/github-dev-docs)

CLA の要点:

- コントリビュータは自分のコントリビューションの権利を保持する。許諾するのは次の 2 つのライセンスだけ
- **著作権**: デジタル民主主義2030プロジェクトと、そのプロジェクトが配布するソフトウェアの受領者に、コントリビューションとその派生作品を複製・派生作品の作成・公表・実行・配布するための、永続的・全世界的・非独占的・無償・取り消し不能なライセンスを与える
- **特許**: 同じ相手に、コントリビューションに基づく成果物を製作・使用・販売・輸入などするための、同じ条件の特許ライセンスを与える。対象は、そのコントリビューション単体か、成果物との組み合わせで不可避的に侵害される特許請求だけ
- コントリビュータは、ライセンスを与える法的な権利があることと、コントリビューションが自分のオリジナルであることを保証する
- 「提出」は電子・口頭・書面のどの形のやりとりも含む、と広く定義している

CLA は GPL-3.0 とは別に、プロジェクトに許諾を与える。CLA は本家に貢献するときに同意するものなので、fork の改良は、保守者が勝手に持ち込むのではなく、作者自身に本家へ PR を出してもらうのが筋になる（[[fork-backport-options-2026-12-21]]）。

## Open Questions

- Issue を Project 6 に足す workflow がいつから失敗しているか。Actions に残っている実行は 2026-06-22 以降の 10 回だけで、それより前の記録は見えなかった。→ 2026-12-23 に workflow を消した（PR 548）
- CI の node がいつから 24 か（それ以前が 20 だったか）。2026-06-30 の実行のログは取れなかった。node 20 は 2026-04-30 に EOL になっている（[Node.js Releases](https://nodejs.org/en/about/previous-releases)。2026-12 時点で 24 が Active LTS、22 が Maintenance LTS で 2027-04 まで）。CI を 20 に揃えるのではなく、Dockerfile と compose を 24 に上げて CI に `node-version: 24` を書く [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) が入った（2026-12-22 merge）
- ~~knip を今の main で走らせると何が出るか（CI に入っていないので、通っているか分からない）~~ → 2026-12-29 に走らせた。下の Updates
- `vision/admin/biome.json` は root の `biome check .` のときに読まれるのか、どちらの設定が効くのか（中身はほぼ同じなので、実害は無いはず）
- `nginx.conf` の `/admin/`・`/policy/` の振り分けは、Vite の `base` の指定が無いまま動くのか（試していない）
- `vision/idea-discussion/README.md` の使い方ガイドが、今の画面と合っているか
- `docs/CONTRIBUTING.md` のメンテナーの一覧を今の体制に合わせて直すか → 直す計画を [Issue 567](https://github.com/digitaldemocracy2030/idobata/issues/567) にした（2026-12-24）

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: 「PR 500」と書いていた箇所を直した。500 は Issue で、README と docs の整備は commit `ccef8b0`（[PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504) で merge）（検証）
- 2026-12-21: node 20 が 2026-04-30 に EOL であることを Open Questions に書いた
- 2026-12-22: node 24 に揃える [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) を出したことを書いた
- 2026-12-22: 「6. レビューと merge」に CodeRabbit の自動レビューを足した。「5.」の「同意を確かめる bot は無い」は、[PR 540](https://github.com/digitaldemocracy2030/idobata/pull/540) が merge されて変わった（2026-12-22）
- 2026-12-23: 冒頭に「この版の後に変わったこと」を足し、PR 522・525・540 の状態を直した
- 2026-12-23: SECURITY.md と本番の手順の v1.0 への対応を書いた
- 2026-12-23: Project への自動追加をやめたことを書いた（PR 548）
- 2026-12-24: `project_status.md` の廃止とメンテナーの一覧の更新を Issue 567 にしたことを書いた。文書全体の計画は [[docs-entry-and-reader-guide-2026-12-24]]
- 2026-12-29: `main`（`20b7e155`）で `npm run knip` を走らせると、使われていないファイル 15 件などを挙げて終了コード 1 で終わる。`e2e/fake-llm.mjs` のように、compose から使われているのに挙がるものもある。変更の前後で比べるなら、終了コードではなく、挙がったものの差を見る
- 2026-12-31: CI（`check.yml`）の 3 つのジョブの checkout に `persist-credentials: false` が付いた（[PR 685](https://github.com/digitaldemocracy2030/idobata/pull/685)）。今のジョブは checkout の後に認証付きの Git 操作をしないので影響は無いが、`git push` や非公開の repo の取得をするステップを足すときは、認証を別に渡す必要がある。`.vscode/settings.json` の Biome の設定名は、非推奨の `biome.lspBin` から `biome.lsp.bin` に変わった（[PR 684](https://github.com/digitaldemocracy2030/idobata/pull/684)）
