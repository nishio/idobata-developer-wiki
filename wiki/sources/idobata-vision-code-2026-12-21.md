---
title: "いどばたビジョンのコード構造を読んだ記録（2026-12-21）"
type: source
summary: "本家 main（b53e05b）の vision/ を読み、サービスの構成と呼び合い方、MongoDB のモデル、チャットの意見が課題・解決策になり、重要論点や 3 種のまとめになるまでの処理、認証、環境変数、テストを、ファイルのパス付きで書いた。LLM はすべて OpenRouter 経由で呼び、意見と重要論点の結び付けは埋め込みではなく LLM の 1 対 1 の判定で行う。埋め込みとクラスタリングは別の Python サービスにあり、管理画面の 3 つのページからしか使わない"
last_checked: 2026-12-21
coverage: "digitaldemocracy2030/idobata の main b53e05b（2026-12-21、PR 520 の merge）。読んだのは docker-compose.yml、nginx.conf、.env.template、root の package.json と makefile、.github/workflows/check.yml、vision/idea-discussion/backend の全体（server.js・models・routes・controllers・services・workers・middleware・tests・Dockerfile・tsconfig.json）、vision/python-service/app/main.py と周辺、vision/frontend と vision/admin の App.tsx・API クライアント・ソケットのクライアント・認証まわり・利用者 ID の管理・イラスト要約の表示。frontend と admin の画面の部品は、呼んでいる API を確かめる範囲でだけ読んだ。コードは実行していない（手元で起動した記録は local-trial-2026-12-21）"
sources:
  - https://github.com/digitaldemocracy2030/idobata
  - local-trial-2026-12-21.md
  - gotchas.md
---

# いどばたビジョンのコード構造を読んだ記録（2026-12-21）

想定読者: いどばたビジョン（`vision/`）に初めて手を入れる開発者。どのファイルを開けばよいか、どの処理が LLM を呼び、どこが同期でどこが非同期かを先につかむためのページ。手元で起動する手順と、起動して踏んだ不具合は [[local-trial-2026-12-21]] と [[gotchas]] にある。ここでは重ねて書かない。

対象は [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) の main の b53e05b。以下、パスは repo の root からのもの。`backend/` は `vision/idea-discussion/backend/` の略として使う。

> **このページは v1.0 までの JavaScript の版の記録**。`main` は 2026-12-23 に TypeScript 版へ置き換わった（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)、[[idobata-main-changes-2026-12-23]]）。`v1.0` ブランチを読むときに使う。

> **v1.0 までに変わったこと**（2026-12-23 に main `d46fb0d` で確かめた。本文は b53e05b のまま）
>
> - 最初の管理者を作る `POST /api/auth/initialize` に、`ADMIN_BOOTSTRAP_TOKEN` と `x-admin-bootstrap-token` ヘッダーが要る（[PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530)）
> - 参加者のスレッドは持ち主の userId でだけ読み書きできる（[PR 529](https://github.com/digitaldemocracy2030/idobata/pull/529)）。python-service は共有の鍵で守る（[PR 532](https://github.com/digitaldemocracy2030/idobata/pull/532)）。チャットとログインに回数制限が付いた（[PR 534](https://github.com/digitaldemocracy2030/idobata/pull/534)）
> - LLM の送り先を `LLM_BASE_URL`・`LLM_API_KEY` で替えられる（[PR 535](https://github.com/digitaldemocracy2030/idobata/pull/535)）。既定のモデルは 3 つとも `google/gemini-3.8-flash`（[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541)）
> - 古い `models/*.ts` は消え、MongoDB と Express を通す結合テストが入った（[PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533)・[PR 537](https://github.com/digitaldemocracy2030/idobata/pull/537)。[[test-ci-plan-2026-12-22]]）

## 要点

- いどばたビジョンは、利用者画面（`vision/frontend`）・管理画面（`vision/admin`）・API サーバー（`backend/`、Express と MongoDB）・埋め込み用の Python サービス（`vision/python-service`）でできている。利用者画面と管理画面は、どちらも同じ API サーバーだけを呼ぶ。Python サービスを呼ぶのは API サーバーだけ
- LLM はすべて `backend/services/llmService.js` の `callLLM` から、OpenRouter の OpenAI 互換の API で呼ぶ。モデルは 3 段（標準・Pro・ビジュアル）で、環境変数で差し替える
- チャットへの AI の返答だけが HTTP リクエストの中で同期に LLM を呼ぶ。課題と解決策の抽出、重要論点との結び付け、各種のまとめは、`setTimeout` でプロセス内で走らせる。ジョブキューは無い
- 意見（課題・解決策）と重要論点の結び付けは、埋め込みの近さではなく、**重要論点 1 件 × 意見 1 件ごとに LLM に関連を判定させる**（`backend/workers/linkingWorker.js`）
- 埋め込みとクラスタリング（OpenAI の埋め込みと ChromaDB、scikit-learn）は Python サービスにあるが、使うのは管理画面の「埋め込み」「ベクトル検索」「クラスタリング」のページだけで、チャットから重要論点・まとめまでの流れには入っていない
- テストは API サーバーの 2 ファイル（LLM の呼び出しとソケットの送信を mock で確かめる）だけ。利用者画面と管理画面、Python サービスにはテストが無い

## 1. サービスと呼び合い方

### docker-compose.yml のサービス

`docker-compose.yml` にはいどばた政策のサービスも入っている。いどばたビジョンに関わるのは次の 5 つと nginx。

| compose のサービス名 | コンテナ名 | ホスト:コンテナのポート | 中身 | 起動のしかた |
|---|---|---|---|---|
| `idea-backend` | `idea-backend-dev` | 3000:3000 | `backend/`。Express 5 + mongoose 9 + socket.io | `backend/Dockerfile` の `development` ステージで `npm run dev`（`nodemon --exec npx ts-node server.js`） |
| `frontend` | `frontend-dev` | 5173:5173 | `vision/frontend`。利用者画面（React + Vite） | `node:20-slim` にディレクトリをマウントし、`npm install && npm run dev` |
| `admin` | `admin-dev` | 5175:5175 | `vision/admin`。管理画面（React + Vite） | `node:20-alpine` にマウントし、`npm install && npm run dev` |
| `mongo` | `mongo-dev` | 27017:27017 | `mongo:latest`。volume `mongo_data` | — |
| `python-service` | `idobata-python-service` | 8000:8000 | `vision/python-service`。FastAPI | `vision/python-service/Dockerfile`（python 3.10、`uvicorn app.main:app`）。volume `chroma_data` を `/data/chroma` に |
| `nginx` | `nginx-prod` | 80, 443 | `nginx.conf` | 上の全サービスと政策のサービスに `depends_on` |

手順書のクイックスタートが起動するのは `frontend idea-backend mongo admin` の 4 つで（[[local-trial-2026-12-21]]、`makefile` の `idea-discussion-containers-start` も同じ 4 つ）、`python-service` は入らない。下の 3 節のとおり、チャットから重要論点・まとめまでは Python サービスなしで動く。

`idea-backend` の compose の設定は `MONGODB_URI=mongodb://mongo:27017/idea_discussion_db` を上書きで渡す。政策用の `GITHUB_*` の変数も `idea-backend` に渡しているが、`backend/` のコードはそれを読まない（`process.env` を grep して確かめた。5 節）。

### 誰が何を呼ぶか

```
利用者画面 (frontend, :5173) ──HTTP /api/... と socket.io──┐
                                                          ├─> idea-backend (:3000) ──> MongoDB
管理画面   (admin,    :5175) ──HTTP /api/... ──────────────┘          │
                                                                      ├─HTTP──> python-service (:8000) ──> OpenAI 埋め込み API・ChromaDB
                                                                      └─HTTPS─> OpenRouter（LLM）
```

- 利用者画面と管理画面は、どちらも `VITE_API_BASE_URL` に `/api` を付けたものを API の base にする（`vision/frontend/src/services/api/apiClient.ts`、`vision/admin/src/services/api/apiClient.ts`）。compose は利用者画面に `IDEA_FRONTEND_API_BASE_URL`、管理画面に `ADMIN_API_BASE_URL` を `VITE_API_BASE_URL` として渡す
- 利用者画面は socket.io でも同じ API サーバーにつなぐ（`vision/frontend/src/services/socket/socketClient.ts`）。管理画面はソケットを使わない
- API サーバーは Python サービスを `PYTHON_SERVICE_URL`（既定 `http://python-service:8000`）で呼ぶ（`backend/services/embedding/embeddingService.js`）
- `nginx.conf` は、`/` を利用者画面、`/admin/` を管理画面、`/api/idea/` を API サーバー、`/api/python/` を Python サービスへ流す。`/api/idea/` と `/api/python/` は前置きを `rewrite` で外してから渡す。どのサービスも vite の開発サーバのまま裏に置く形で、これは [[gotchas]] の「compose はフロントを vite の開発サーバで動かす」の話

### API サーバーの中の置き場所

| ディレクトリ | 中身 |
|---|---|
| `backend/server.js` | MongoDB への接続、Express と socket.io の設定、ルートのマウント。ソケットの部屋の購読（`subscribe-theme` など）もここ |
| `backend/routes/` | ルートの定義。URL とコントローラの対応だけ |
| `backend/controllers/` | リクエストの処理。チャットは `chatController.js`、重要論点ごとの生成の起動は `questionController.js`、重要論点の生成の起動は `adminController.js`、埋め込みとクラスタリングは `embeddingController.js` |
| `backend/workers/` | 裏で走らせる処理（抽出・結び付け・重要論点の生成・各種のまとめ）。名前は worker だが、別のプロセスではなく同じプロセスの関数 |
| `backend/services/` | `llmService.js`（LLM）、`socketService.js`（ソケットへの送信）、`debateAnalysisGenerator.js`・`questionVisualReportGenerator.js`（論点まとめとイラストまとめの本体）、`auth/`、`embedding/`、`storage/`（プロフィール画像をローカルのディスクに置く） |
| `backend/models/` | mongoose のモデル（2 節） |
| `backend/tests/` | テスト（6 節） |

`backend/` は TypeScript への移行の途中で止まっている（`backend/typescript-migration-plan.md`）。`models/` には `Theme.ts`・`Problem.ts`・`Solution.ts`・`SharpQuestion.ts`・`ChatThread.ts` が `.js` と並んでいるが、`.ts` のほうはフィールドが少ない古い形で（例えば `Theme.ts` には `customPrompt`・`disableNewComment`・`clusteringResults` が無い）、コードの import はどれも `../models/Theme.js` のように `.js` を指す。ほかに `backend/endpoints_todo.txt`・`backend/old_api_files_todo.txt` と、`backend/` の 1 つ上の `vision/idea-discussion/project/system.md`・`project/todo.md` のような初期の設計メモも残っている。

## 2. データモデル（MongoDB）

モデルは `backend/models/*.js` にある。画面の用語とモデル名の対応は次のとおり。

| 画面の用語 | モデル | 主なフィールド |
|---|---|---|
| テーマ | `Theme` | `title`（unique）、`description`、`slug`（unique）、`isActive`、`customPrompt`（チャットの system prompt を差し替える）、`disableNewComment`、`clusteringResults`（Map） |
| チャット（対話） | `ChatThread` | `userId`（文字列）、`messages`（`role` は `user` か `assistant`、`content`、`timestamp`）、`extractedProblemIds`・`extractedSolutionIds`、`themeId`、`questionId`（重要論点のページのチャットのとき） |
| 課題 | `Problem` | `statement`、`sourceOriginId`（抽出元の `ChatThread` か `ImportedItem` の ID。ref は付けず、`sourceType` で見分ける）、`sourceType`（`chat` など）、`originalSnippets`、`sourceMetadata`、`version`、`themeId`、`embeddingGenerated` |
| 解決策 | `Solution` | `Problem` と同じ形 |
| 重要論点 | `SharpQuestion` | `questionText`、`tagLine`、`tags`、`sourceProblemIds`、`themeId`、`clusteringResults` |
| 重要論点と意見の結び付き | `QuestionLink` | `questionId`、`linkedItemId`（`refPath` で `Problem` か `Solution`）、`linkedItemType`（`problem`・`solution`）、`linkType`（`prompts_question`・`answers_question`）、`relevanceScore`（0〜1）、`rationale` |
| 論点まとめ | `DebateAnalysis` | `questionId`、`questionText`、`axes`（対立軸。`title` と `options[{label, description}]`）、`agreementPoints`、`disagreementPoints`、`sourceProblemIds`・`sourceSolutionIds`、`version`（`questionId` と組で unique） |
| 意見まとめ（管理画面では「市民意見レポート」） | `ReportExample` | `questionId`、`introduction`、`issues[{title, description}]`、`version` |
| イラスト要約（管理画面では「イラストまとめ」） | `QuestionVisualReport` | `questionId`、`questionText`、`overallAnalysis`（LLM が書いた HTML そのもの）、`sourceProblemIds`・`sourceSolutionIds`、`version`（`questionId` と組で unique） |
| 政策ドラフト・ダイジェスト | `PolicyDraft`・`DigestDraft` | `questionId`、`title`、`content`、出典の ID、`version`（どちらも 1 で保存する）。`DigestDraft` は `policyDraftId` も持つ |
| 取り込んだ意見 | `ImportedItem` | `sourceType`、`content`、`metadata`、`status`（`pending`・`processing`・`completed`・`failed`）、抽出した ID、`themeId`、`errorMessage` |
| いいね | `Like` | `userId`、`targetId`、`targetType`（`question`・`problem`・`solution`）。3 つの組で unique |
| 利用者 | `User` | `userId`（利用者画面が作る UUID）、`displayName`、`profileImagePath` |
| 管理者 | `AdminUser` | `name`、`email`（unique）、`password`（bcrypt、`select: false`）、`role`（`admin`・`editor`）、`googleId`、`lastLogin` |
| サイトの設定 | `SiteConfig` | `title`、`aboutMessage` |

関係をまとめると次のようになる。

- テーマの下に、チャット・課題・解決策・重要論点・取り込んだ意見がぶら下がる（どれも `themeId` を持つ）
- 課題と解決策は、抽出元のチャット（か取り込んだ意見）を `sourceOriginId` で指す。チャットの側も、抽出した課題と解決策の ID を持つ
- 重要論点と課題・解決策は多対多で、`QuestionLink` が間に入る。課題は `prompts_question`（論点を生んだ）、解決策は `answers_question`（論点に答える）として結ぶ
- 論点まとめ・意見まとめ・イラスト要約は重要論点ごとに作り、作り直すたびに `version` を 1 つ上げた新しい文書を足す。読むときは最大の `version` を取る（`backend/services/debateAnalysisGenerator.js` の `getDebateAnalysis` など）
- `SharpQuestion.sourceProblemIds` は宣言されているが、重要論点を作る `backend/workers/questionGenerator.js` は値を入れない。重要論点と課題のつながりは `QuestionLink` だけが持つ

## 3. 意見が重要論点とまとめになるまで

全体の流れは次の 4 段。どの段も LLM は `callLLM` で呼ぶ。

| 段 | 起点 | 処理のファイル | LLM のモデル | 同期か非同期か |
|---|---|---|---|---|
| 1. チャットの返答 | 利用者がチャットで送る | `backend/controllers/chatController.js` の `handleNewMessageByTheme` | 標準（`LLM_MODEL`） | 同期（HTTP の中で返答を待つ） |
| 2. 課題・解決策の抽出 | 1 の直後 | `backend/workers/extractionWorker.js` の `processExtraction` | 標準 | 非同期（`setTimeout`）。結果をソケットで送る |
| 3. 重要論点の生成 | 管理画面の「重要論点生成」 | `backend/workers/questionGenerator.js` | Pro（`LLM_PRO_MODEL`） | HTTP の中で LLM を待ってから 202 を返す |
| 2・3 の後. 結び付け | 2 で意見が増えたとき、3 で論点が増えたとき | `backend/workers/linkingWorker.js` | 標準 | 非同期（`setTimeout`）。2 からのときだけソケットで送る |
| 4. まとめの生成 | 管理画面のボタン | `backend/controllers/questionController.js` から各 worker | 論点まとめ・意見まとめは Pro、イラストまとめはビジュアル（`LLM_VISUAL_MODEL`） | 非同期（`setTimeout`）。すぐ 202 を返し、完了の通知は無い |

prompt はどれもコードの中に文字列で直書きしてある。prompt だけを集めたファイルは無い。

### 1. チャットの返答（同期）

利用者画面は `POST /api/themes/:themeId/chat/messages` に `userId`・`message`・`threadId` を送る。重要論点のページのチャットでは、さらに `questionId` と `context: "question"` を送る（`vision/frontend/src/services/api/apiClient.ts` の `sendMessage`・`sendQuestionMessage`）。

`handleNewMessageByTheme` は次の順に進む。

1. `threadId` があればそのチャットを読み、無ければ新しく作る。`userId` が無ければ `temp_` で始まる ID を作って返す
2. 参考情報を組み立てる。重要論点のページからなら、その論点に `relevanceScore` 0.8 以上で結ばれた課題と解決策を、関連度の高い順に 15 件ずつ。テーマのページからなら、テーマの全部の重要論点について、0.8 以上のものを `$sample` で無作為に 10 件ずつ
3. system prompt を決める。テーマに `customPrompt` があればそれを、無ければ関数の中に直書きした既定の文（5W1H で深掘りする、4 文以内で返す、心理的安全性、重要論点への誘導など）を使う
4. system prompt・参考情報（2 つ目の system メッセージ）・これまでの全部のメッセージを `callLLM` に渡し、返答を待つ
5. 返答をチャットに足して保存し、`setTimeout(…, 0)` で抽出（2）を起動してから、返答と `threadId` を返す

チャットの履歴は毎回全部を LLM に渡す。長さを切り詰める処理は無い。

### 2. 課題・解決策の抽出（非同期、ソケットで通知）

`processExtraction`（`backend/workers/extractionWorker.js`）は、チャットの全履歴と、そのチャットからすでに抽出した課題・解決策を prompt に入れ、**最新の利用者の発言だけ**から、新しい課題・解決策（`additions`）と既存のものの書き換え（`updates`）を JSON で出させる。prompt は同じファイルの `buildExtractionPrompt` にあり、課題も解決策も「1 文目が本体、2 文目がチャットの文脈」の 2 文で書かせる。情報が足りなければ空の配列を返すよう指示している。

- 新しい課題・解決策は `Problem`・`Solution` として保存し、`emitNewExtraction` でソケットの `theme:<themeId>` と `thread:<threadId>` の部屋に `new-extraction` を送る（`backend/services/socketService.js`）。続けて結び付けを `setTimeout` で起動する
- 書き換えは `version` を条件に `findOneAndUpdate` し、`version` を 1 上げる。書き換えた意見も結び付けをやり直す
- 最後に、新しい ID をチャットの `extractedProblemIds`・`extractedSolutionIds` に足す

利用者画面はテーマと重要論点のページで部屋を購読し、届いた抽出を通知として出す（`vision/frontend/src/services/chatManagers/ThemeDetailChatManager.ts`・`QuestionChatManager.ts`）。

管理用の取り込み（`POST /api/themes/:themeId/import/generic`、`backend/controllers/importController.js`）も同じ `processExtraction` を使う。`ImportedItem` を `pending` で作り、取り込み用の prompt（チャットの代わりに 1 件の文章から抽出する）で処理し、`status` を進める。CSV から流し込むスクリプトが `vision/idea-discussion/tmp/import_comments.py` にある。

### 結び付け（非同期、LLM の 1 対 1 の判定）

`backend/workers/linkingWorker.js` は、重要論点と意見の組ごとに LLM を 1 回呼び、`is_relevant`・`link_type`・`rationale`・`relevanceScore` を JSON で出させる。関連ありなら `QuestionLink` を upsert する（`relevanceScore` が無ければ 0.8 を入れる）。埋め込みは使わない。

- 意見が増えたとき（`linkItemToQuestions`）: その意見と、同じテーマの全部の重要論点を、1 件ずつ順に判定する。終わると `extraction-update` をテーマの部屋に送る
- 重要論点が増えたとき（`linkQuestionToAllItems`）: その論点と、同じテーマの全部の課題・解決策を判定する。`p-limit` で同時に 10 件まで

LLM を呼ぶ回数は「重要論点の数 × 意見の数」に比例する。チャットの参考情報（1）と、まとめの入力（4）はどちらも `QuestionLink` から引くので、結び付けが終わるまでは新しい意見がそこに出てこない。

### 3. 重要論点の生成（管理画面から）

管理画面のテーマ編集の「重要論点生成」は `POST /api/themes/:themeId/generate-questions` を呼ぶ（`vision/admin/src/components/theme/ThemeForm.tsx`）。`triggerQuestionGenerationByTheme`（`backend/controllers/adminController.js`）は `generateSharpQuestions` を `await` してから 202 を返すので、LLM の応答を待つ間リクエストは返らない。

`generateSharpQuestions`（`backend/workers/questionGenerator.js`）は、テーマの**課題だけ**（解決策は入れない）の文を全部 prompt に並べ、Pro のモデルで 6 件の重要論点を JSON で作らせる。prompt は、1〜3 件目を「現状」と「こうしたい」を書く How Might We の形に、4〜6 件目を「現状は○○だが、それが○○になるの望ましいだろうか？」の形にするよう指示している。[[local-trial-2026-12-21]] で見た「4〜6 件目の助詞が抜ける」は、この指示の文面の「なるの望ましい」をそのまま写したものに見える。

保存は `questionText` と `themeId` で upsert するので、同じ文面の論点は重ならない。保存した論点ごとに、新しいものでも既存のものでも `linkQuestionToAllItems` を起動する。

### 4. まとめの生成（非同期）

管理画面の重要論点一覧のボタンは、`POST /api/themes/:themeId/questions/:questionId/` の下の `generate-debate-analysis`・`generate-report`・`generate-visual-report` を呼ぶ（`vision/admin/src/services/api/apiClient.ts`）。コントローラ（`backend/controllers/questionController.js`）は論点があることだけ確かめ、`setTimeout` で生成を起動して、すぐ 202 を返す。完了をソケットなどで知らせる仕組みは無い（`emit` しているのは抽出と結び付けだけ）。

どれも入力は同じで、その論点に `QuestionLink` で結ばれた課題と解決策を `relevanceScore` の高い順に全部並べる（件数の上限は無い）。

| まとめ | 本体のファイル | 出力 |
|---|---|---|
| 論点まとめ | `backend/services/debateAnalysisGenerator.js`（`backend/workers/debateAnalysisGenerator.js` から呼ぶ） | 対立軸 3 つ以内、合意点・対立点を 3〜5 件ずつ、の JSON |
| 意見まとめ | `backend/workers/reportGenerator.js` | 200 字ほどの導入と、課題のリスト（タイトルと 100〜400 字の説明）の JSON |
| イラストまとめ | `backend/services/questionVisualReportGenerator.js`（`backend/workers/visualReportGenerator.js` から呼ぶ） | 「グラフィックレコーディング風インフォグラフィック」の HTML と CSS。配色・フォント（Google Fonts の Zen Maru Gothic）・幅 375px などを prompt で指定する |

イラストまとめは LLM が返した HTML から前後の ```` ```html ```` を外して、そのまま `overallAnalysis` に保存する。利用者画面は、文字列に `<html` などが含まれれば `iframe` の `srcDoc` に入れ、`sandbox="allow-same-origin"` で表示する（`vision/frontend/src/components/question/IllustrationSummaryContent.tsx`）。`allow-scripts` は付けていないので、HTML の中のスクリプトは動かない。

利用者画面は 3 つを `GET /api/themes/:themeId/questions/:questionId/details` でまとめて受け取る（`getQuestionDetails`）。このレスポンスには、結ばれた課題・解決策、いいねの数、参加人数（結ばれた意見の抽出元のチャットの `userId` の数）も入る。画面の見出しは「論点まとめ」「意見まとめ」「イラスト要約」（`vision/frontend/src/pages/QuestionDetail.tsx`）。

ほかに政策ドラフト（`backend/workers/policyGenerator.js`）とダイジェスト（`backend/workers/digestGenerator.js`。最新の政策ドラフトが無いと何もしない）の生成もある。どちらも Pro のモデルを使う。呼ぶボタンは利用者画面の `/legacy` の下の古い画面（`vision/frontend/src/components/VisualizationArea.tsx`）にだけあり、管理画面からは呼ばない。

ただし `/legacy` は、b53e05b でも v1.0.0 でも開いた時点でエラーになる（`Cannot destructure property 'userId' of 'useOutletContext(...)'`）。`AppLayout.tsx` は親の `Outlet` から `userId` を受け取るつもりで書かれているが、`App.tsx` は `<Outlet />` に何も渡していない。v1.0.0 の直前の版をブラウザで開いて見つけ（[scripts/verify/pr-544-ime-and-buttons](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/pr-544-ime-and-buttons)）、2 つの版のコードで原因を確かめた。つまり v1.0 では、政策ドラフトとダイジェストは API を直接呼ばないと作れない。`main`（`dac8160`）では `/legacy` は `/top` に転送され、利用者画面と管理画面のどちらにも、これらを生成する API の呼び出しは無い。

### 埋め込みとクラスタリング（Python サービス）

`vision/python-service/app/main.py` は FastAPI で 4 つの API を出す。

- `POST /api/embeddings/generate`: 文を OpenAI の `text-embedding-3-small` で埋め込み（100 件ずつ）、ChromaDB のコレクション `problems_solutions`（cosine）に `topicId`・`questionId`・`itemType` を付けて upsert する
- `POST /api/embeddings/transient`: 検索語を 1 つ埋め込んで返す（保存しない）
- `POST /api/vectors/search`: ChromaDB で近いものを返す。`similarity` という名前で返すのは ChromaDB の距離そのもので、小さいほど近い
- `POST /api/vectors/cluster`: `kmeans`（既定 5 クラスタ）か `hierarchical`（`AgglomerativeClustering` で木を全部作り、入れ子の構造で返す）

API サーバーの側は `backend/controllers/embeddingController.js` で、テーマ単位（`/api/themes/:themeId/embeddings/generate`・`/search`・`/cluster`）と重要論点単位（`/api/questions/:questionId/...`）のルートがある。埋め込みを作った意見には `embeddingGenerated` を立て、クラスタリングの結果はテーマか重要論点の `clusteringResults` に `<itemType>_<method>_<params>` のキーで保存する。呼んでいるのは管理画面の `ThemeEmbedding.tsx`・`ThemeVectorSearch.tsx`・`ThemeClustering.tsx` だけで、利用者画面からも、上の 1〜4 の流れからも呼ばない。

`vision/python-service/.env.example` には `GEMINI_API_KEY` と `CHROMA_DB_PATH` が書いてあるが、`main.py` は OpenAI のクライアントを使い（`OPENAI_API_KEY` を読む）、ChromaDB のパスは `/data/chroma` に直書きしている。compose が渡すのも `OPENAI_API_KEY` だけ。

## 4. 認証と主な API

### 管理者

- 管理者は `AdminUser` に入り、メールアドレスとパスワードでログインする。`POST /api/auth/login` が JWT を返す（`backend/controllers/authController.js`、`backend/services/auth/authService.js`）。JWT には `id` と `role` が入り、`JWT_SECRET` で署名し、期限は `JWT_EXPIRES_IN`
- 最初の管理者は `POST /api/auth/initialize` で作る。`AdminUser` が 1 件でもあれば 403 になる
- パスワードは `PASSWORD_PEPPER` を後ろに足してから bcrypt にかける（`backend/models/AdminUser.js`）
- 認証プロバイダは差し替えられる形（`backend/services/auth/authProviderInterface.js`）だが、実装は `local` だけ。`AdminUser` に `googleId` の欄はあるが、Google でのログインの実装は無い
- サーバー側の検査は `backend/middleware/authMiddleware.js` の `protect`（Bearer の JWT を確かめ、`AdminUser` を引く）と `admin`（`role` が `admin` か）。b53e05b の時点では、管理画面から使う書き込み系のルートの多くにどちらも付いていなかった。[PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527)（2026-12-21 merge、Advisory [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr)）で付け、全ルートの検査の有無を確かめるテスト `backend/routes/routeAuth.test.js` を足した。新しく書き込みのルートを足すときは、参加者用なら同じテストの `publicWrites` に足し、それ以外は `protect, admin` を付ける（[[maintenance-status-2026-12-21]]）
- 管理画面はログインで受け取った token を `localStorage` の `auth_token` に置き、API を呼ぶたびに `Authorization: Bearer` で送る（`vision/admin/src/contexts/AuthContext.tsx`、`vision/admin/src/services/api/apiClient.ts`）。ログイン前のページの出し分けは `vision/admin/src/components/ProtectedRoute.tsx`

### 利用者

利用者画面にはログインが無い。初めて開いたときに UUID を作り、`localStorage` の `idobataUserId` に置いて、チャット・いいね・表示名の変更でこの ID を送る（`vision/frontend/src/utils/userIdManager.ts`）。ブラウザを変えると別人になる。参加者の識別とログインの方式は [Issue 20](https://github.com/digitaldemocracy2030/idobata/issues/20) で議論している。

### 主なルート

マウントは `backend/server.js`、中身は `backend/routes/`。

| ルート | 何をするか | 呼ぶ画面 |
|---|---|---|
| `GET /api/health` | 死活確認 | — |
| `POST /api/auth/login`・`/initialize`・`/users`、`GET /api/auth/me` | 管理者のログイン・初期化・追加・自分の情報 | 管理画面 |
| `GET/POST /api/themes`、`GET/PUT/DELETE /api/themes/:themeId` | テーマの一覧（`isActive` が true のものだけ）・作成・取得・更新・削除（`ALLOW_DELETE_THEME=true` のときだけ） | 両方 |
| `GET /api/themes/:themeId/detail` | テーマのページ用に、重要論点・課題・解決策と件数をまとめて返す | 利用者画面 |
| `POST /api/themes/:themeId/chat/messages` | チャット（3 節の 1） | 利用者画面 |
| `GET /api/themes/:themeId/chat/thread`・`/thread-by-question`・`/threads/:threadId/messages`・`/threads/:threadId/extractions` | 自分のチャットと、そこから抽出したものを読む | 利用者画面 |
| `GET /api/themes/:themeId/problems`・`/solutions`・`/questions` | 課題・解決策・重要論点の一覧 | 両方 |
| `POST /api/themes/:themeId/generate-questions` | 重要論点の生成（3 節の 3） | 管理画面 |
| `GET /api/themes/:themeId/questions/:questionId/details` | 重要論点のページ用のまとめた情報 | 利用者画面 |
| `POST /api/themes/:themeId/questions/:questionId/generate-debate-analysis`・`generate-report`・`generate-visual-report` | まとめの生成（3 節の 4） | 管理画面 |
| `POST …/generate-policy`・`generate-digest`、`GET /api/themes/:themeId/policy-drafts`・`/digest-drafts` | 政策ドラフトとダイジェスト | 利用者画面の `/legacy` |
| `GET /api/themes/:themeId/questions/:questionId/visual-report` | イラストまとめだけを取る | — |
| `POST /api/themes/:themeId/import/generic` | 意見の取り込み | スクリプト |
| `/api/themes/:themeId/embeddings/generate`・`/search`・`/cluster`、`/api/questions/:questionId/…` | 埋め込み・検索・クラスタリング | 管理画面 |
| `GET /api/top-page-data` | トップページ用 | 利用者画面 |
| `GET/PUT /api/site-config` | サイトの題名と説明 | 両方 |
| `GET/PUT /api/users/:userId`、`POST /api/users/:userId/profile-image` | 表示名とプロフィール画像。画像は `backend/uploads/` に置き、`/uploads` で配る | 利用者画面 |
| `GET/POST /api/likes/:targetType/:targetId` | いいねの状態と切り替え | 利用者画面 |

テーマの一覧（`getAllThemes`、`backend/controllers/themeController.js`）は `isActive: true` のテーマだけを返し、管理画面の一覧も同じ API を使う。[[gotchas]] の「非アクティブにすると管理画面からも消える」という報告は、このコードの形と合う（再現はしていない）。

利用者画面のページは `vision/frontend/src/App.tsx` にある。`/top`・`/themes`・`/themes/:themeId`・`/themes/:themeId/questions/:qId`・`/about`・`/howto` と、古い画面の `/legacy`・`/legacy/data`。管理画面のページは `vision/admin/src/App.tsx` にあり、`/login`・`/themes`・`/themes/new`・`/themes/:themeId`、その下の `embeddings`・`vector-search`・`clustering`、`/siteConfig/edit`。

## 5. 環境変数と既定のモデル

値は root の `.env` に書き、compose が `env_file` でアプリの各サービスに渡す（`python-service` には `OPENAI_API_KEY` だけを `environment` で渡す）。ひな形は root の `.env.template`。

| 変数 | 読む場所 | 意味 |
|---|---|---|
| `OPENROUTER_API_KEY` | `backend/services/llmService.js` | OpenRouter のキー。無いと `mock-api-key` で client を作るので、起動はするが LLM の呼び出しで失敗する |
| `LLM_MODEL`・`LLM_PRO_MODEL`・`LLM_VISUAL_MODEL` | 同上 | 標準・Pro・ビジュアルのモデル（3 節の表） |
| `MONGODB_URI` | `backend/server.js` | MongoDB の接続先。compose が上書きする。未設定なら `mongodb://localhost:27017/idobata` につなぎにいき、つながらなくても警告だけで起動を続ける |
| `PORT` | 同上 | API サーバーのポート（既定 3000） |
| `IDEA_CORS_ORIGIN` | 同上 | CORS と socket.io で許す origin（カンマ区切り。既定は 5173 と 5175 の localhost） |
| `JWT_SECRET`・`JWT_EXPIRES_IN` | `backend/services/auth/authService.js` | 管理者の JWT の署名鍵と期限 |
| `PASSWORD_PEPPER` | `backend/models/AdminUser.js` | パスワードに足す文字列。`.env.template` にも compose にも無い。未設定だと文字列 `undefined` が足される（ハッシュと照合で同じものが足されるので、ログインはできる）。あとから設定すると、それまでの管理者のパスワードと合わなくなる |
| `ALLOW_DELETE_THEME` | `backend/controllers/themeController.js`、管理画面には `VITE_ALLOW_DELETE_THEME` として | `true` のときだけテーマを削除できる |
| `PYTHON_SERVICE_URL` | `backend/services/embedding/embeddingService.js` | Python サービスの URL（既定 `http://python-service:8000`）。`.env.template` には無い |
| `API_BASE_URL` | `backend/controllers/userController.js` | プロフィール画像の URL を作るときの base（既定 `http://localhost:3000`）。`.env.template` には無い |
| `NODE_ENV` | `backend/server.js` | `production` なら静的ファイルも配る（下の注） |
| `IDEA_FRONTEND_API_BASE_URL`・`ADMIN_API_BASE_URL` | compose が `VITE_API_BASE_URL` にして渡す | 利用者画面・管理画面から見た API サーバーの URL |
| `VITE_FRONTEND_ALLOWED_HOSTS`・`VITE_ADMIN_FRONTEND_ALLOWED_HOSTS` | `vision/frontend/vite.config.ts`・`vision/admin/vite.config.ts` | vite の開発サーバが受け付けるホスト名 |
| `OPENAI_API_KEY` | `vision/python-service/app/main.py` | 埋め込み用の OpenAI のキー |

既定のモデルは `backend/services/llmService.js` の冒頭にある（`google/gemini-2.5-flash`・`google/gemini-2.5-pro`・`anthropic/claude-sonnet-4`）。環境変数で差し替えられるようにしたのは [PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504)（cf253d5、2026-06-30）。2026-12-21 には 3 つとも OpenRouter で提供が終わっていた（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)、[[gotchas]]）。同じファイルの `RECOMMENDED_MODELS` にも古いモデル名が並んでいるが、コードの中で使っている箇所は無い。

`llmService.js` は `dotenv.config({ override: true })` を呼ぶ。プロセスの作業ディレクトリ（コンテナでは `vision/idea-discussion/backend`）に `.env` があると、compose が渡した値をそちらで上書きする。また `callLLM` は、送るメッセージ全部と LLM の応答全部を `console.log` に出す。利用者のチャットの本文もサーバーのログに残る。

読んだ範囲で、本番向けの経路には動かなそうなところが 2 つある。どちらも動かしては確かめていない。

- `backend/Dockerfile` の `production` ステージは `npm start`（`node build/server.js`）で起動するが、`build/` を作る `RUN npm run build` はコメントアウトされている。compose が使うのは `development` ステージ
- `backend/server.js` は `NODE_ENV=production` のとき `../frontend/dist` を配るが、`backend/` から見たこのパス（`vision/idea-discussion/frontend/dist`）は repo に無い。利用者画面は `vision/frontend` にある

## 6. テストと `npm run check`

root の `package.json` の `check` は `npm run lint && npm run typecheck && npm run test`。

- `lint`: root で `biome check .`（設定は `biome.json`）。repo 全体の JS・TS が対象
- `typecheck`・`test`: `npm run … -ws` で、workspace の 5 つ（`policy/backend`・`policy/frontend`・`vision/idea-discussion/backend`・`vision/frontend`・`vision/admin`）で順に走る。各 workspace の `test` は `vitest run --passWithNoTests`
- CI は `.github/workflows/check.yml` で、push と pull request のたびに `npm ci` と `npm run check` を走らせる

いどばたビジョンでテストされているのは次の 2 ファイルだけ。

- `backend/services/llmService.test.js`（12 件）: `openai` を mock にして、`callLLM` が渡すパラメータ、JSON の取り出し（```` ```json ```` の囲みも）、空の応答やパースの失敗で例外になること、モデルの指定、`testLLM` を確かめる
- `backend/tests/socketService.test.js`（4 件）: `server.js` の `io` を mock にして、`emitNewExtraction`・`emitExtractionUpdate` が正しい部屋に送ることを確かめる

テストされていないもの:

- コントローラ・worker・ルート・モデルは 1 つもテストが無い。抽出・結び付け・重要論点の生成・まとめの prompt と、LLM の応答の扱いも
- DB に触るテストが無い。mongoose を上げても `npm run check` が通ってしまうのはこのため（[[gotchas]] の mongoose 9 の項）
- `vision/frontend` と `vision/admin` にはテストのファイルが無い。`vision/admin` には vitest の設定（jsdom）と `vitest.setup.ts` だけがある
- `vision/python-service` は npm の workspace の外で、テストも lint も CI で走らない
- `backend/tests/socketTest.js` は jest を import しているが、jest は依存に無く、ファイル名も vitest の既定の対象（`*.test.js`）に合わないので走らない。`backend/tests/runSocketTest.js` は手で動かす確認用のスクリプト

`backend/` の `typecheck`（`tsc --noEmit`）は、`tsconfig.json` が `allowJs: true`・`checkJs: false` なので、`.js` のファイルの型の誤りは報告しない。実際に型を確かめているのは、使われていない `models/*.ts` と `types/index.ts` だけになる。

## Open Questions

- ~~`npx ts-node server.js` で起動したとき、`models/Theme.js` と `models/Theme.ts` のどちらが読まれるのか。手元の起動（[[local-trial-2026-12-21]]）では動いたが、どちらを読んだかは確かめていない。`.ts` のほうが読まれているなら、`customPrompt` などが保存されないはず~~ → `models/*.ts` は [PR 533](https://github.com/digitaldemocracy2030/idobata/pull/533) で消えた（2026-12-22）。それより前にどちらが読まれていたかは確かめていない
- 抽出と結び付けはプロセス内の `setTimeout` で走るので、途中で API サーバーが再起動すると失われるはず。やり直す仕組みは見当たらなかったが、運用でどう扱ってきたかは分からない
- 結び付けの LLM の呼び出しは「重要論点の数 × 意見の数」に比例する。意見が多い運用で、費用と時間がどれくらいだったか
- 埋め込みとクラスタリングの管理画面のページを、実際の運用で使ったことがあるか。チャットから重要論点までの流れに入れる計画があったか（`project/system.md` などの初期の設計メモは読み込んでいない）
- `SharpQuestion.sourceProblemIds` と `Problem.originalSnippets` は、書き込むコードが見当たらない。使う予定だったのか、使われなくなったのか

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: 初期の設計メモ `project/` の場所（`backend/` ではなく `vision/idea-discussion/project/`）と、`env_file` を渡す範囲（`python-service` は除く）を直した（検証）
- 2026-12-22: 管理用のルートの認証について、[PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) で直したことを書いた（公表前は公開境界により書いていなかった）
- 2026-12-23: 冒頭に「この版の後に変わったこと」を足し、`Theme.ts` の問いを閉じた
- 2026-12-24: v1.0 までの版の記録であることを冒頭に書いた（[[idobata-main-changes-2026-12-23]]）
- 2026-12-24: `/legacy` が開いた時点でエラーになることと、その原因を足した
