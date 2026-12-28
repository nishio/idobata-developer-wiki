---
title: "いどばた政策（policy/）のコード構造を読んだ記録（2026-12-21）"
type: source
summary: "本家 main（b53e05b）の policy/ を全部読み、backend・frontend・project の役割、compose のサービスとポート、PostgreSQL のスキーマ、施策案を読んで AI と話し GitHub に Draft PR ができるまでの処理、GitHub App と LLM を呼ぶ箇所、環境変数、テストと npm run check の範囲を、ファイルのパス付きで書いた"
last_checked: 2026-12-21
coverage: "digitaldemocracy2030/idobata の main b53e05b（2026-12-21 の PR 520 の merge）。policy/backend/src の全ファイル、drizzle の設定とマイグレーション、policy/backend の Dockerfile と package.json、policy/frontend/src の lib・store・chat・App・config と package.json・vite.config.ts・tsconfig、policy/project/ のファイル名と冒頭、policy/.clinerules、リポジトリ直下の docker-compose.yml・nginx.conf・package.json・makefile・.env.template・.github/workflows/check.yml・docs/development-setup.md を読んだ。PR 502・PR 505 の本文と、PR 502 の前の policy/mcp を git show で見た。コードは動かしていない。テストと npm run check も実行していない（frontend の tsconfig が何を検査するかだけ、手元の tsc の --listFilesOnly で確かめた）"
sources:
  - https://github.com/digitaldemocracy2030/idobata
  - https://github.com/digitaldemocracy2030/idobata/pull/502
  - https://github.com/digitaldemocracy2030/idobata/pull/505
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - policy-editor-issues-lessons.md
---

# いどばた政策（policy/）のコード構造を読んだ記録（2026-12-21）

> **このコードは 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ移った**（[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。フォルダが 1 段上がったので、下の `policy/backend/…` は新しい repo では `backend/…` と読み替える。モデルは、[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541)（2026-12-22）から環境変数 `POLICY_LLM_MODEL` で替えられ、既定は `google/gemini-3.8-flash` になった。下の 3 節と環境変数の表は、その前の版のもの。

## このページについて

**扱いは検討中**: いどばた政策を public archive にする案が出ていて、意見を募っている（2026-12-31 の終わりまで。決定ではない。[[maintenance-status-2026-12-21]]）。

いどばた本家の **いどばた政策**（`policy/`）のコードを、2026-12-21 に main の `b53e05b` で読んだ記録。いどばた政策が何をするもので、[[idobata-bot]] とどう違うかは [[idobata-and-idobata-bot-repos-2026-12-11]] に、使われかたと Issue から分かったことは [[policy-editor-issues-lessons]] にある。このページはその下のコードの話だけを書く。

想定読者は、いどばた政策に手を入れる開発者と、その後継（[[idobata-bot]] など）を作る人。特に断らない限り、パスはリポジトリのルートからで、commit は `b53e05b`。「コードを読んだ限り」と書いた点は動かして確かめていない。

`policy/` の最後の変更は 2026-12-20 の依存の更新（`e1bc046`、[[idobata-dependabot-fix-2026-12-20]]）。機能に関わる最近の変更は 2 つある。

- [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502)（2026-06-30 merge）: `policy/mcp`（MCP サーバー `github-contribution-mcp`）を消し、2 つのツールを backend の中に移した。変更前は「frontend → backend →（stdio の MCP）→ policy/mcp → GitHub」、変更後は「frontend → backend → GitHub」（PR の本文より）
- [PR 505](https://github.com/digitaldemocracy2030/idobata/pull/505)（2026-07-03 merge）: `GITHUB_TARGET_PATH` で、読む・書く範囲を対象 repo のサブフォルダに限れるようにした

## 1. 全体の構成

`policy/` の下は 3 つのディレクトリと、AI エージェント向けのルール `policy/.clinerules` だけ。

| ディレクトリ | 役割 | 言語・フレームワーク |
|---|---|---|
| `policy/backend/` | チャットの API。LLM を呼び、LLM が出したツール呼び出しで GitHub にブランチ・commit・Draft PR を作る。対話のログを PostgreSQL に書く | TypeScript（ESM、`tsc` でビルド）、Express 4、`openai` SDK（OpenRouter に向ける）、`@octokit/app`・`@octokit/rest`、Drizzle ORM + `postgres`（postgres.js）、`neverthrow` |
| `policy/frontend/` | 利用者の画面。施策案の Markdown を GitHub から読んで表示し、横のチャット欄から backend を呼ぶ | TypeScript、React 19、Vite 6、react-router-dom 7、zustand、Tailwind CSS 4 と shadcn/ui、react-markdown |
| `policy/project/` | 2025-05〜06 に書かれた設計書・実装手順書 21 本。実行されるコードではない（4 節） | Markdown |

パッケージ名は `idobata-policy-editor-backend` と `idobata-policy-editor-frontend`（各 `package.json`）。どちらもルートの `package.json` の npm workspaces に入っていて、lockfile はルートの `package-lock.json` 1 つ。

### backend のファイル

`policy/backend/src/` は 20 ファイルほどで小さい。

| ファイル | 中身 |
|---|---|
| `index.ts` | Express の起動。`/chat` に `routes/chat.ts` を、`/health` にヘルスチェックを付ける。CORS は `POLICY_CORS_ORIGIN` の 1 オリジンだけ |
| `config.ts` | 環境変数の読み込み。リポジトリのルートの `.env` を dotenv で読む |
| `routes/chat.ts` | `POST /chat`（本体）、`POST /chat/connect`（常に成功を返す）、`GET /chat/status`（ツールの一覧を返す）。後ろの 2 つは MCP の時代の frontend との互換のために残した（[PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) の本文） |
| `usecases/ProcessChatMessageUsecase.ts` | 入力の型の検査 → `PolicyChatService` の呼び出し → `interaction_logs` への記録 |
| `services/policyChatService.ts` | system prompt を組み、OpenRouter を呼び、ツールを実行する |
| `tools/index.ts`・`tools/upsertFile.ts`・`tools/updatePr.ts` | LLM に渡す 2 つのツールの定義と実装 |
| `github/client.ts`・`github/utils.ts`・`github/paths.ts` | GitHub App の installation token での認証、ブランチと Draft PR の find-or-create、`GITHUB_TARGET_PATH` を前に付けるパスの解決 |
| `db/schema.ts`・`db/index.ts`・`db/migrate.ts` | Drizzle のスキーマ、接続、マイグレーションの実行 |

backend は認証を持たない。`/chat` は誰からでも呼べ、利用者の区別は frontend が送ってくる名前（`userName`）だけ。

### frontend のファイル

| 場所 | 中身 |
|---|---|
| `src/App.tsx` | ルーティング。`/` は `/view/README.md` に転送し、`/view/*` で repo の中のパスを表示する |
| `src/components/layout/` | ヘッダー、ハンバーガーメニューの中のディレクトリツリー（`menu/DirectoryNavigator.tsx` など）、文書とチャット欄を並べる `Layout.tsx` |
| `src/components/page-specific/` | `ContentExplorer.tsx` がパスに応じて `DirectoryView`（一覧）か `FileView`（Markdown の表示）を出す |
| `src/components/chat/ChatPanel.tsx` | チャット欄。backend へ送る内容はここで組む（3 節） |
| `src/lib/github/` | GitHub の contents API を読むクライアント（4 節） |
| `src/lib/chatApiClient.ts`・`src/lib/httpClient.ts`・`src/lib/api.ts` | backend を呼ぶクライアント |
| `src/store/contentStore.ts` | 表示中のパスと内容、ファイルごとのチャットのスレッドとブランチ名を持つ zustand のストア |
| `src/config/siteConfig.ts`・`src/utils/` | サイト名・ロゴ・配色を環境変数から決める |

Markdown の表示（`src/components/ui/MarkdownViewer.tsx`）は `remark-gfm` と、`rehype-raw`・`rehype-sanitize`・`rehype-highlight` を使う。

### docker-compose.yml のサービスとポート

いどばた政策の compose 定義は `policy/` の下ではなく、リポジトリのルートの `docker-compose.yml` にビジョンと一緒に入っている。政策に関わるのは次の 3 つ。

| サービス名 | 中身 | ポート（ホスト:コンテナ） | 備考 |
|---|---|---|---|
| `policy-frontend` | `node:20-alpine` で `policy/frontend` をマウントし、`npm install && npm run dev` で Vite の開発サーバーを動かす | `5174:5173` | ビルドした静的ファイルを出すのではない |
| `policy-backend` | `policy/backend/Dockerfile` の `production` ステージ。`npm start`（`node build/index.js`） | `3001:3001` | ソースはマウントしない。コードを変えたらビルドし直す。`DATABASE_URL` は compose が `postgres-policy` 向けに組み立てる |
| `postgres-policy` | `postgres:17` | `5433:5432` | ホストの 5432 とぶつからないよう 5433。データは名前付きボリューム `postgres_policy_data` |

`policy-backend` は `postgres-policy` の healthcheck が通るのを待って起動する。`makefile` の `policy-edit-containers-start` は `docker compose up policy-frontend policy-backend`。

同じ compose の `nginx` は、`/policy/` を `policy-frontend` に、`/api/policy/` を前置きを外して `policy-backend` に渡す（`nginx.conf`）。

`policy/backend/Dockerfile` はビルドのときに `policy/backend/secrets/github-key.pem` を `/app/secrets/github-key.pem` にコピーする。鍵が無いとビルドが失敗する。GitHub App を用意せずに試すときはダミーの鍵を作る手順が `docs/development-setup.md` にある。ビジョンだけを使うときに困る話は [[gotchas]] にある。

## 2. PostgreSQL のスキーマ

- ORM は Drizzle（`drizzle-orm`、ドライバは `postgres`）。スキーマは `policy/backend/src/db/schema.ts`、drizzle-kit の設定は `policy/backend/drizzle.config.ts`
- マイグレーションは `policy/backend/drizzle/migrations/` に `0000_stiff_red_ghost.sql` の 1 本だけ。`npm run db:generate`（drizzle-kit generate）で作り、`npm run db:migrate`（`src/db/migrate.ts` を ts-node で実行）で当てる
- マイグレーションは起動時に自動では走らない。backend のイメージには `drizzle/` が入らない（`Dockerfile` が `build/` と `node_modules` と `package.json` しかコピーしない）。`docs/development-setup.md` は、ホストから `localhost:5433` に向けて `npm run db:migrate` を実行し、`policy-backend` を再起動する手順を書いている

テーブルは 5 つ。

| テーブル | 列 | 使われかた |
|---|---|---|
| `interaction_logs` | `id`（serial）、`session_id`、`user_message`、`ai_message`、`created_at` | **コードから書くのはこれだけ**。`ProcessChatMessageUsecase.logInteraction` が 1 往復ごとに 1 行足す。`session_id` には frontend が送った利用者の名前が入る（無ければ `unknown_user`）。ブランチ名やファイルのパスは残らない。読むコードは無い |
| `users`・`accounts`・`sessions`・`verification_tokens` | 利用者、OAuth のアカウント（`provider`・`providerAccountId`・`access_token` など）、セッション、検証用 token | どのコードからも参照されていない（`policy/backend/src` を grep して確かめた）。列の形は Auth.js（NextAuth）のアダプタのテーブルに似ている（推測） |

`policy/backend/src/db/index.ts` は、`DATABASE_URL` が無いと import した時点で例外を投げる。`routes/chat.ts` → `ProcessChatMessageUsecase.ts` → `db/index.ts` と静的に import しているので、`DATABASE_URL` が無いと backend はそもそも起動しない（コードを読んだ限り）。`config.ts` は警告を出すだけなので、ログの見た目より厳しい。一方、テーブルが無いだけなら、ログの書き込みの失敗はエラーログに出すだけで応答は返す（`ProcessChatMessageUsecase.execute`）。

## 3. 施策案を読んで改善提案を作り、PR ができるまで

### 流れ

1. **文書を開く**。`/view/<パス>` を開くと、frontend がブラウザから GitHub の contents API を直接読み、Markdown を表示する（`src/store/contentStore.ts` の `fetchContent`、4 節）。backend は通らない
2. **スレッドとブランチ名ができる**。`.md` のファイルを開くと、そのパスに 1 つのチャットのスレッドができ、ブランチ名 `idobata-` + ランダムな 6 文字が割り当てられる（`contentStore.ts` の `createChatThread`・`ensureBranchIdForThread`）。スレッドとブランチ名はメモリの zustand のストアにあるだけで、保存しない。再読み込みすると新しいスレッドと新しいブランチ名になる。「1 つの会話 = 1 つのブランチ = 1 つの PR」の作り（[[policy-editor-issues-lessons]] の 4 節）はここから来る
3. **名前を聞く**。最初の送信で、ブラウザの `prompt()` で名前を聞き、`localStorage` の `userName` に置く（空なら「匿名ユーザー」）（`ChatPanel.tsx`）
4. **backend に送る**。`POST /chat` に `message`、`history`（スレッドの全メッセージを OpenAI の形にしたもの）、`branchId`、`fileContent`（表示中のファイルの中身を base64 から戻したもの）、`userName`、`filePath`（表示中のパス）を送る（`ChatPanel.tsx` の送信処理、型は `policy/backend/src/types/requests.ts`）
5. **backend が LLM を呼ぶ**。`policyChatService.ts` が messages を `[system prompt, ...history, system（ブランチ名・パス・ファイルの中身）, user（今回の発言）]` の順に組み、ツール 2 つを付けて OpenRouter を 1 回呼ぶ。ファイルの中身は 50,000 文字で切る
6. **ツールを実行する**。応答に `tool_calls` があれば、`tools/index.ts` の `executeTool` で順に実行し、結果を `tool` のメッセージとして足し、**ツールを付けずに**もう 1 回 LLM を呼ぶ。1 回の発言で実行されるツールの呼び出しは、この 1 巡だけ（並んだ複数の呼び出しは全部実行する）。2 回の応答の本文をつないで返す
7. **ログを書く**。`interaction_logs` に 1 行足し、`{ response }` を返す
8. **表示を更新する**。frontend は応答を表示した後、表示中のファイルを、ブランチ名を `ref` にして読み直す（`reloadCurrentContent`）。ブランチがまだ無ければ 404 になり、既定のブランチの内容に戻す

### 2 つのツール

定義は `policy/backend/src/tools/index.ts`、入力の JSON Schema と実装はそれぞれのファイル。

| ツール名 | 入力 | すること |
|---|---|---|
| `upsert_file_and_commit` | `filePath`・`branchName`・`content`（**ファイル全体**）・`commitMessage` | パスが `.md` で終わり `..` を含まないことを確かめ、`GITHUB_TARGET_PATH` を前に付ける。ブランチが無ければ `GITHUB_BASE_BRANCH` から作り（`ensureBranchExists`）、contents API でファイルを作るか上書きして commit する（`tools/upsertFile.ts`） |
| `update_pr` | `branchName`・`title`（省略可）・`description` | そのブランチの open な PR を探し、無ければ **Draft PR を作り**（`findOrCreateDraftPr`）、タイトルと本文を更新する。返す文字列に PR の URL が入る（`tools/updatePr.ts`） |

コードを読んで分かった点。

- `upsert_file_and_commit` の説明文は「無ければブランチと Draft PR を自動で作る」と書いているが、実装はブランチしか作らない。Draft PR を作るのは `update_pr` だけ。MCP の時代の `policy/mcp/src/handlers/upsertFile.ts`（[PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) の前）も同じで、PR 502 で移したときにそのまま残った
- 書き込み先のブランチ名は、LLM がツールの引数で決める。frontend が作った `branchId` は system メッセージの文字列として LLM に見せるだけで、backend はツールの `branchName` が `branchId` と同じかを確かめていない。`filePath` も同じで、表示中のファイルと同じかは確かめず、`.md` と `..` と `GITHUB_TARGET_PATH` の制約だけがかかる
- ファイルの中身を丸ごと渡す形が差分の揺れを生むことは [[policy-editor-issues-lessons]] の 3 節に書いた
- 書き込んだ内容と PR の本文は、末尾の空白と `---` を削ってから送る（`utils/stringUtils.ts` の `trimTrailingContentSeparators`。[PR 340](https://github.com/digitaldemocracy2030/idobata/pull/340) の対策の名残）

### GitHub App の扱い

- backend は GitHub App の **installation token** で GitHub を呼ぶ（`policy/backend/src/github/client.ts`）。`@octokit/app` の `App` を `GITHUB_APP_ID` と秘密鍵のファイル（`GITHUB_PRIVATE_KEY_PATH`、既定は `/app/secrets/github-key.pem`）で作り、`getInstallationOctokit(GITHUB_INSTALLATION_ID)` の Octokit をプロセスの中で使い回す。token の更新は `@octokit/app` に任せている
- webhook は受けない（`App` には `webhooks: { secret: "dummy-secret" }` を渡すだけ）。backend が GitHub に書くのは、ブランチの作成、ファイルの commit、PR の作成と更新の 4 つ
- `GITHUB_API_BASE_URL` を入れると Octokit の向き先を変えられる（GitHub Enterprise やテスト向けと思われるが、使っている箇所はこの 1 か所だけ）
- 書き込む repo は `GITHUB_TARGET_OWNER`/`GITHUB_TARGET_REPO`、PR の base は `GITHUB_BASE_BRANCH`（既定 `main`）。`.env.template` は App の権限に Contents と Pull requests の Read & write、Metadata の Read-only を挙げている
- 利用者は GitHub にログインしない。commit も PR も App の名前で作られ、提案者の名前は LLM が commit メッセージと PR の本文に書くだけ（system prompt の指示）
- `policy/backend/src/index.ts` は起動時に、デバッグ用として `GITHUB_APP_ID`・`GITHUB_INSTALLATION_ID`・`GITHUB_TARGET_OWNER`・`GITHUB_TARGET_REPO` の値を標準出力に出す。ログを公開の場に貼るときは気をつける

### LLM を呼ぶ箇所、prompt、既定のモデル

- LLM を呼ぶのは `policy/backend/src/services/policyChatService.ts` の `processQuery` だけ。`openai` SDK の `baseURL` を `https://openrouter.ai/api/v1` にし、`OPENROUTER_API_KEY` で呼ぶ
- モデルは **`google/gemini-2.5-pro-preview-03-25` の直書き**（2 回の呼び出しとも）。`max_tokens` は 50000。環境変数では変えられない（PR 541 より前。今は `POLICY_LLM_MODEL` で替えられる）。`.env.template` の `LLM_MODEL`・`LLM_PRO_MODEL`・`LLM_VISUAL_MODEL` はビジョンの backend だけが読む。このモデルが 2026-12-21 の OpenRouter の一覧に無かったことは [[local-trial-2026-12-21]] にある（政策のチャットは試していない）
- system prompt も同じファイルに直書き（ファイルの外の prompt は無い）。内容は、批判的に議論する → 合意したら「下書きスペース（ブランチ）」に commit する → PR のタイトルと本文（1000 文字以上、利用者の名前入り）を設定する → PR のリンクを渡す、の 4 段階と、Git の用語を使わないこと、返答は最大 500 文字。[[policy-editor-issues-lessons]] の 2 節で推測として書いた「1000 文字以上」の指示は、今の main の prompt にもある
- ツールの説明文は `tools/index.ts`、引数の説明は `tools/upsertFile.ts`・`tools/updatePr.ts` の JSON Schema にある。英語

コードを読んで分かった点。

- frontend は `history` の末尾に今回の発言を足して送り（`ChatPanel.tsx`）、backend はその後ろにファイルの中身の system メッセージと、今回の発言をもう一度足す。LLM には今回の発言が 2 回届く（コードを読んだ限り）
- 名前を初めて聞いた送信では、`setUserName` が反映される前の値で request を組むので、`userName` が空のまま送られるように読める。その回は prompt の名前が「不明」になり、ログの `session_id` は `unknown_user` になる（React の state の更新の仕組みからの推測。動かしていない）
- frontend の GitHub のキャッシュ（4 節）は `ref` ごとに 1 時間持つ。同じブランチに 2 回目の commit をしても、`reloadCurrentContent` はキャッシュした 1 回目の内容を返し、次の発言で LLM に送る `fileContent` も古いままになるように読める（推測。動かしていない）

## 4. 施策案の Markdown をどこから読むか

- frontend が**ブラウザから GitHub の contents API**（`https://api.github.com/repos/<owner>/<repo>/contents/<path>`）を直接読む（`policy/frontend/src/lib/github/GitHubClient.ts`）。token は付けない（`src/lib/api.ts` が `createGitHubClient()` を引数なしで呼ぶ）ので、対象の repo は public である必要があり、認証なしの rate limit がかかる
- 読む repo は `VITE_GITHUB_REPO_OWNER`/`VITE_GITHUB_REPO_NAME`。compose が `GITHUB_TARGET_OWNER`/`GITHUB_TARGET_REPO` から渡すので、読む repo と backend が書く repo は同じ設定から来る。`ref` を指定しないときは repo の既定のブランチを読む（backend の `GITHUB_BASE_BRANCH` とは別の設定）
- `src/lib/github/factory.ts` がクライアントを組む。`VITE_USE_MOCK_GITHUB_CLIENT=true` なら固定のデータを返す `MockGitHubClient`（`mockData.ts`）。そうでなければ、成功した応答をメモリに 1 時間持つ `CachedGitHubClient` を使い、`VITE_GITHUB_TARGET_PATH` があれば、パスの前にそのフォルダを付け、返ってきたパスからは外す `ScopedGitHubClient` で包む（[PR 505](https://github.com/digitaldemocracy2030/idobata/pull/505)）。モックは frontend だけの話で、backend のツールは本物の GitHub を呼ぶ
- 書き込み側では backend の `github/paths.ts` の `resolveTargetPath` が同じフォルダを前に付ける。frontend と backend の間で受け渡すパスは、そのフォルダからの相対パス

### project/ は何か

`policy/project/` は、2025-05-21〜2025-06-14 に Jun Ito（jujunjun110）の commit で入った設計書・実装手順書（`git log --follow` で確かめた。今の場所には 2026-06-30 の `ec2efc9` で移った）。AI のコーディングエージェント（Cline）向けのルール `policy/.clinerules` が「指示書の設計を依頼されたら `project/` 以下に日本語の Markdown で書き、`YYMMDD_HHMM_内容.md` の名前にし、ユーザーの OK が出るまで実装しない」と決めている。

中身はチャットから PR までのフロー（`250522_0849_user-chat-to-pr-flow.md`）、shadcn/ui・ヘッダー・ハンバーガーメニュー・配色の動的生成・Tailwind v4・HTTP クライアント・neverthrow の usecase パターン・MCP クライアントの分離・GitHub クライアントのモック・チャットの挨拶・API のキャッシュなど。どれも書いた時点の設計で、MCP の部分は [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) で古くなった。

`250522_2103_intelligent-file-routing.md`（提案の内容から対象のファイルを選ぶ。対象 repo の `/.meta/target_file_rules.txt` を読む）は設計書だけで、実装は main に無い。`git log -S"target_file_rules"` で出るのは設計書の commit 2 本だけだった（経緯は [[policy-editor-issues-lessons]] の 5 節の表）。

## 5. 環境変数

値は書かない。どれもリポジトリのルートの `.env`（`.env.template` を写して作る）に置く。

### backend（`policy/backend/src/config.ts` が読む）

| 名前 | 意味 |
|---|---|
| `OPENROUTER_API_KEY` | OpenRouter の API キー。無いと警告を出し、チャットが動かない |
| `DATABASE_URL` | PostgreSQL の接続文字列。無いと起動しない（2 節）。compose では `POSTGRES_USER`・`POSTGRES_PASSWORD`・`POSTGRES_DB` から組み立てる |
| `GITHUB_APP_ID` | GitHub App の ID |
| `GITHUB_INSTALLATION_ID` | 対象 repo への App の installation の ID（数字） |
| `GITHUB_PRIVATE_KEY_PATH` | App の秘密鍵のファイルのパス。既定は `/app/secrets/github-key.pem` |
| `GITHUB_TARGET_OWNER`・`GITHUB_TARGET_REPO` | 書き込む repo |
| `GITHUB_BASE_BRANCH` | ブランチの作成元と PR の base。既定は `main` |
| `GITHUB_TARGET_PATH` | 読み書きを repo の中のこのフォルダに限る。空なら repo 全体 |
| `GITHUB_API_BASE_URL` | GitHub API の向き先を変える（省略可） |
| `POLICY_CORS_ORIGIN` | CORS で許すオリジン。既定は `http://localhost:5174` |
| `PORT` | 既定は 3001 |
| `NODE_ENV` | `development` のときだけ debug のログを出す（`utils/logger.ts`）。debug のログにはツールの引数（ファイルの中身全体）が入る。compose は `development` を渡す |

`config.ts` は `GITHUB_REPO_OWNER`・`GITHUB_REPO_NAME` も読むが、どこからも使われていない。

### frontend（Vite の `import.meta.env` と `vite.config.ts` が読む）

| 名前 | 意味 |
|---|---|
| `VITE_API_BASE_URL` | backend の URL。compose は `POLICY_FRONTEND_API_BASE_URL` から渡す |
| `VITE_GITHUB_REPO_OWNER`・`VITE_GITHUB_REPO_NAME` | 読む repo。compose は `GITHUB_TARGET_OWNER`・`GITHUB_TARGET_REPO` から渡す |
| `VITE_GITHUB_TARGET_PATH` | 読む範囲のフォルダ。compose は `GITHUB_TARGET_PATH` から渡す |
| `VITE_USE_MOCK_GITHUB_CLIENT` | `true` で GitHub を読まずモックを使う |
| `VITE_POLICY_FRONTEND_ALLOWED_HOSTS` | Vite の開発サーバーが受けるホスト名（カンマ区切り） |
| `VITE_POLICY_CHAT_WELCOME_MESSAGE` | チャットの最初のメッセージ（[PR 403](https://github.com/digitaldemocracy2030/idobata/pull/403)） |
| `VITE_SITE_NAME`・`VITE_SITE_DESCRIPTION`・`VITE_SITE_URL`・`VITE_SITE_OG_IMAGE_URL`・`VITE_SITE_LOGO_URL`・`VITE_FAVICON_URL` | サイト名、OGP、ロゴ、favicon |
| `VITE_COLOR_PRIMARY`・`VITE_COLOR_SECONDARY`・`VITE_COLOR_ACCENT`・`VITE_COLOR_ACCENT_LIGHT`・`VITE_COLOR_ACCENT_SUPER_LIGHT`・`VITE_COLOR_ACCENT_DARK` | 配色。`VITE_COLOR_PRIMARY` 以外は省略すると自動で作る |

compose は `VITE_PRIMARY_COLOR` と `VITE_COLOR_BG_SUB` も渡すが、読むコードは無い（`VITE_COLOR_BG_SUB` は `src/vite-env.d.ts` に型があるだけ）。

`VITE_API_BASE_URL` が空のときの既定は `http://localhost:3001/api`（`src/lib/api.ts`）だが、backend は `/api` を付けずに `/chat` に付けている。nginx を通すときは `/api/policy/` の前置きを nginx が外す。直接つなぐときは `docs/development-setup.md` のとおり `POLICY_FRONTEND_API_BASE_URL` に `/api` の付かない URL を入れる。

## 6. テストと npm run check

ルートの `package.json` の `check` は `npm run lint && npm run typecheck && npm run test`。CI（`.github/workflows/check.yml`）は push と PR ごとに `npm ci` と `npm run check` を走らせる。

- **lint**: ルートで `biome check .`。repo 全体が対象で、`policy/` も入る（`biome.json`）
- **typecheck**: `npm run typecheck -ws`。backend は `tsc --noEmit` で `src/` を検査する。frontend も `tsc --noEmit` だが、`policy/frontend/tsconfig.json` は `"files": []` と `references` だけなので、これでは**何も検査しない**。手元の tsc 7.0.2 の `--listFilesOnly` で、`tsconfig.json` は 0 件、`tsconfig.app.json` は `src/` の 50 件だった。frontend の型を検査するのは `npm run build` の `tsc -b` のほう
- **test**: `npm run test -ws`。どちらも `vitest run --passWithNoTests`。テストは 3 ファイルだけ
  - `policy/backend/src/github/paths.test.ts`: `resolveTargetPath`（前置き、先頭のスラッシュ、`..` の拒否）
  - `policy/backend/src/utils/logger.test.ts`: logger の出し分け
  - `policy/frontend/src/lib/github.test.ts`: `GitHubClient`（fetch をモックして、成功・404・rate limit・ネットワークエラー）、base64 のデコード、`normalizeTargetPath`、`ScopedGitHubClient`

チャットの処理、prompt の組み立て、2 つのツール、ブランチと PR の find-or-create、DB への記録にはテストが無い。ここに手を入れるときは、動かして確かめるしかない。

## Open Questions

- 3 節の「推測」と書いた 3 点（今回の発言が 2 回届く、最初の送信で名前が空になる、同じブランチの 2 回目の commit の後に古い内容が表示され LLM にも送られる）は、動かして確かめていない。モデルが OpenRouter から消えているので、この版で確かめるには `policyChatService.ts` のモデルを書き換える必要がある（PR 541 より後の版なら `POLICY_LLM_MODEL` で足りる）
- `users`・`accounts`・`sessions`・`verification_tokens` を何のために作ったか（ログインを入れる計画の名残か）。最初のマイグレーションを入れた commit と PR は調べていない
- チームみらいでの運用（2025-05〜07）のときのコードと今のコードの違い。MCP を経由していたこと以外（prompt やモデル）が当時と同じかは確かめていない
- `nginx` で `/policy/` の下に出すとき、Vite に `base` の設定が無いまま動くのか

## Updates

- 2026-12-21: 初回作成
- 2026-12-23: 冒頭に、扱いが検討中であることを書いた
- 2026-12-29: モデルを `POLICY_LLM_MODEL` で替えられるようになったこと（PR 541）を書いた
