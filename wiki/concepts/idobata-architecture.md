---
title: "いどばた本家の全体構成（ビジョンと政策の 2 モジュール）"
type: concept
summary: "本家 main（b53e05b）のいどばたは、コードもデータも共有しない 2 つのアプリ（いどばたビジョン = Express と MongoDB、いどばた政策 = Express と PostgreSQL と GitHub）を 1 つの repo と 1 つの compose に同居させたもので、共通なのは npm workspaces・.env・CI・LLM の呼び先（OpenRouter）だけ。サービスとデータの流れを 1 枚で示し、詳細はコード構造のページへ渡す"
sources:
  - idobata-vision-code-2026-12-21.md
  - idobata-policy-code-2026-12-21.md
  - idobata-repo-docs-2026-12-21.md
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - idobata-dev-meeting-minutes.md
  - slack-idobata-2025-03-to-2026-10.md
  - local-trial-2026-12-21.md
  - https://github.com/digitaldemocracy2030/idobata
---

# いどばた本家の全体構成

> **2026-12-23 に、いどばた政策は [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれた**（[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。このページは、2 つが同居していた版（v1.0 も同じ形）の説明。今の `main` にはビジョンだけがある。同じ日にビジョンも TypeScript 版に置き換わった（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)、[[idobata-main-changes-2026-12-23]]）ので、ビジョンのファイル名と LLM の設定の仕方も、このページとは違う。`main` では [PR 641](https://github.com/digitaldemocracy2030/idobata/pull/641) から、同じ会話の抽出を発言の順に 1 つずつ行う。v1.0 では、政策のモデルを `POLICY_LLM_MODEL` で替えられ、画面を静的に配信する本番用の compose（`deploy/vision/`）もある。

想定読者: [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) を初めて開く開発者。どのディレクトリが何で、どのサービスがどこを呼び、データがどこに溜まるかを先に 1 枚でつかみたい人。ファイル単位の話はコード構造のページ（[[idobata-vision-code-2026-12-21]]、[[idobata-policy-code-2026-12-21]]）に、repo 全体の仕組み（CI・CLA・workspace）は [[idobata-repo-docs-2026-12-21]] にある。ここでは重ねて書かない。

対象は main の `b53e05b`（2026-12-21）。その後に merge された [PR 522](https://github.com/digitaldemocracy2030/idobata/pull/522)（ブランチの commit `c364627`）は root の `.clinerules` を消すだけで、`vision/` と `policy/` には触らない（`git diff --stat b53e05b c364627` で確かめた）。

## 要点

- 本家は **2 つの独立したアプリを 1 つの repo に同居させたもの**。いどばたビジョン（`vision/`）といどばた政策（`policy/`）は、コードを import し合わず（`vision/` と `policy/` の間の相対 import を grep して 0 件）、データベースも別で、間にデータの連携も無い（[[idobata-vision-code-2026-12-21]]、[[idobata-policy-code-2026-12-21]]）
- 共通なのは、root の npm workspaces（5 つ）と lockfile、root の `.env` 1 つ、root の `docker-compose.yml` と `nginx.conf`、CI の `npm run check`、Biome の設定だけ（[[idobata-repo-docs-2026-12-21]]）
- どちらも LLM は OpenRouter の OpenAI 互換の API で呼ぶ。ビジョンはモデルを環境変数で 3 段に差し替えられ、政策は 1 つのモデルを直書きしている（[[idobata-vision-code-2026-12-21]] の 5 節、[[idobata-policy-code-2026-12-21]] の 3 節）
- ビジョンは「チャットで集めた意見を、課題と解決策に分けて重要論点で束ねる」アプリで、データは自前の MongoDB に溜まる（[[important-points]]）。政策は「Markdown の施策案への改善提案を GitHub の Draft PR にする」アプリで、データの本体は GitHub にあり、自前の PostgreSQL には対話のログしか残らない（[[idobata-policy-code-2026-12-21]] の 2 節）
- 2 つに分かれているのは、2025-04 に別々に作られた 2 つの試作を 1 つの repo にまとめ、バックエンドを統合しないと決めたから（[[idobata-dev-meeting-minutes]]、[[early-design-decisions]]）

## 構成図

実線は HTTP（か socket.io）で呼ぶ向き。破線はブラウザから直接外部を呼ぶもの。`nginx` は compose に入っているが、手順書のお試しの構成では起動しない（[[local-trial-2026-12-21]]）。

```mermaid
flowchart LR
    subgraph V["いどばたビジョン（vision/）"]
        VF["利用者画面<br/>vision/frontend :5173"]
        VA["管理画面<br/>vision/admin :5175"]
        VB["API サーバー idea-backend :3000<br/>Express + mongoose + socket.io"]
        VP["python-service :8000<br/>FastAPI（埋め込み・クラスタリング）"]
        VM[("MongoDB<br/>mongo :27017")]
        VC[("ChromaDB<br/>volume chroma_data")]
    end
    subgraph P["いどばた政策（policy/）"]
        PF["利用者画面<br/>policy-frontend :5174"]
        PB["policy-backend :3001<br/>Express + Drizzle"]
        PG[("PostgreSQL<br/>postgres-policy :5433")]
    end
    OR["OpenRouter（LLM）"]
    OA["OpenAI 埋め込み API"]
    GH["GitHub<br/>（施策案の repo）"]

    VF -->|"/api と socket.io"| VB
    VA -->|"/api（JWT）"| VB
    VB --> VM
    VB -->|"管理画面の 3 ページからだけ"| VP
    VP --> VC
    VP --> OA
    VB --> OR

    PF -->|"POST /chat"| PB
    PB -->|"interaction_logs だけ"| PG
    PB -->|"GitHub App の token で<br/>ブランチ・commit・Draft PR"| GH
    PB --> OR
    PF -.->|"contents API を token なしで読む"| GH
```

ポートはホスト側のもの（compose の定義。[[idobata-vision-code-2026-12-21]] の 1 節、[[idobata-policy-code-2026-12-21]] の 1 節）。`nginx` を通すときは、`/` が利用者画面、`/admin/` が管理画面、`/api/idea/` がビジョンの API、`/api/python/` が Python サービス、`/policy/` が政策の画面、`/api/policy/` が政策の API に振り分けられる（`nginx.conf`）。

## 2 つのモジュールの比べ

| | いどばたビジョン | いどばた政策 |
|---|---|---|
| 何をするか | テーマについてチャットで意見を聞き、課題と解決策を抜き出し、重要論点で束ね、論点ごとのまとめを作る | GitHub にある Markdown の施策案を表示し、横のチャットで AI と話して、改善の提案を Draft PR にする |
| 置き場所 | `vision/frontend`・`vision/admin`・`vision/idea-discussion/backend`・`vision/python-service` | `policy/frontend`・`policy/backend`（`policy/project/` は設計書だけ） |
| 言語 | backend は JavaScript（TypeScript への移行の途中で止まっている）、画面は TypeScript と React | backend も画面も TypeScript |
| データの本体 | 自前の MongoDB（テーマ・チャット・課題・解決策・重要論点・結び付き・まとめ） | GitHub の repo（文書・ブランチ・PR）。PostgreSQL には 1 往復ごとの対話のログだけ |
| LLM を呼ぶ箇所 | チャットの返答、課題と解決策の抽出、重要論点の生成、重要論点と意見の結び付け、3 種のまとめ（`backend/services/llmService.js` の `callLLM` に集まる） | チャットの 1 か所（`policy/backend/src/services/policyChatService.ts`）。ツール 2 つで GitHub に書く |
| 非同期の処理 | 抽出・結び付け・まとめは同じプロセスの `setTimeout`。ジョブキューは無い | 無い。1 回の発言で LLM を最大 2 回呼び、その間にツールを実行して返す |
| 利用者の識別 | ログインなし。ブラウザが作った UUID を `localStorage` に置いて送る | ログインなし。ブラウザの `prompt()` で聞いた名前を送るだけ |
| 管理者 | `AdminUser` にメールとパスワードでログインし、JWT を受け取る | 管理画面は無い。PR のレビューと merge は GitHub の上で人がする |
| 外部への依存 | OpenRouter（と、埋め込みを使うなら OpenAI） | OpenRouter、GitHub App（秘密鍵がビルドに要る）、対象の repo が public であること |
| テスト | API サーバーの 2 ファイル（LLM の呼び出しとソケットの送信） | 3 ファイル（パスの解決、logger、GitHub のクライアント） |

出典は表の行ごとに [[idobata-vision-code-2026-12-21]] と [[idobata-policy-code-2026-12-21]]。README の説明（どちらも単体で使え、組み合わせると「ビジョンで論点を整理 → 政策で施策を具体化」とつながる）は [[idobata-and-idobata-bot-repos-2026-12-11]] にあるが、コードの上ではその「つながり」を担う部分は無い。ビジョンの重要論点を政策の文書に渡す処理も、その逆も無い。

## データの流れ

### いどばたビジョン

1. 利用者がテーマのページ（か重要論点のページ）のチャットで書く。API サーバーが LLM で返答を作り、その場で返す（同期）
2. 返答の直後に、最新の発言から課題と解決策を抜き出す（非同期）。結果を socket.io で画面に知らせる
3. 管理者が管理画面で「重要論点生成」を押すと、テーマの課題を全部並べて LLM に 6 件の重要論点を作らせる
4. 意見か重要論点が増えるか、意見の文が直るたびに、重要論点 × 意見の組ごとに LLM が関連を判定し、`QuestionLink` に保存する（非同期）
5. 管理者が重要論点ごとに「論点まとめ」「意見まとめ」「イラストまとめ」を作らせる（非同期、完了の通知なし）。利用者画面の重要論点のページに出る

それぞれの段のファイルとモデルは [[idobata-vision-code-2026-12-21]] の 3 節。この流れの考え方（なぜ課題と解決策に分け、問いで束ねるか）は [[important-points]]。埋め込みとクラスタリングの Python サービスは、この 1〜5 のどこにも入っていない。管理画面の「埋め込み」「ベクトル検索」「クラスタリング」の 3 ページから呼ぶだけ（同 3 節）。

### いどばた政策

1. 利用者が `/view/<パス>` を開くと、画面がブラウザから GitHub の contents API を直接読み、Markdown を表示する。backend は通らない
2. `.md` を開くとチャットのスレッドができ、ブランチ名 `idobata-` + ランダムな 6 文字が割り当てられる（ブラウザのメモリの中だけ）
3. チャットで送ると、backend が施策案の全文と履歴を付けて LLM を呼ぶ。LLM がツールを呼べば、backend が GitHub App の token でブランチを作り、ファイル全体を commit し、Draft PR を作って本文を書く
4. backend は 1 往復を PostgreSQL の `interaction_logs` に 1 行足して、応答を返す
5. 提案の行方（レビュー、merge、却下）は GitHub の上で決まり、いどばた政策の側には戻ってこない

詳細は [[idobata-policy-code-2026-12-21]] の 3 節と 4 節。この形が大量の提案で詰まったことは [[policy-editor-issues-lessons]] と [[prevent-duplicates-before-posting]]。

## repo の上で共通の部分

- **workspace**: root の `package.json` の npm workspaces に、`policy/backend`・`policy/frontend`・`vision/idea-discussion/backend`・`vision/frontend`・`vision/admin` の 5 つが入る。`vision/python-service` は外（[[idobata-repo-docs-2026-12-21]] の workspace の節）
- **設定**: 両方の環境変数を root の `.env` 1 つに書く（ひな形は `.env.template`）。compose がアプリの 5 サービス（`idea-backend`・`frontend`・`admin`・`policy-frontend`・`policy-backend`）に `env_file` で丸ごと渡し、`idea-backend` には政策の `GITHUB_*` を名指しでも渡すが、ビジョンの API サーバーはそれを読まない（`python-service` には `OPENAI_API_KEY` だけを渡す）（[[idobata-vision-code-2026-12-21]] の 1 節）
- **compose**: 1 つの `docker-compose.yml` に両方のサービスが入っている。手順書のお試しの構成（`frontend idea-backend mongo admin`）はビジョンだけを起動し、政策の 3 つは別に起動する（`makefile` の `policy-edit-containers-start` は `policy-frontend policy-backend` を起動し、`postgres-policy` は `depends_on` で一緒に上がる。[[idobata-repo-docs-2026-12-21]]）
- **CI**: `npm run check`（Biome の lint → 5 つの `tsc --noEmit` → 5 つの `vitest run`）。Docker のビルドと起動は見ない
- **フロントは開発サーバーのまま**: compose の画面のサービスはどれも Vite の開発サーバーで動く。ビルドした静的ファイルを出す経路は compose に無い（[[gotchas]]）

## なぜ 2 つのアプリが 1 つの repo にあるか

2025-04 に、ぶるーもの「課題と解決策」の試作（[blu3mo/idobata-prototype-20250409](https://github.com/blu3mo/idobata-prototype-20250409)）と、AI と話して文書に PR を作る試作（policy-editor）を、Devin が 1 つの repo の `idea-discussion/` と `policy-edit/` に移した（[PR 10](https://github.com/digitaldemocracy2030/idobata/pull/10)、[PR 11](https://github.com/digitaldemocracy2030/idobata/pull/11)）。4-19 の設計メモには「1 つの express で全部をまかなう」とあったが、締め切りの近い 2 つの運用を並行して進めるのを優先し、バックエンドは統合しないことにした。フロントの統合も「数週間は統合しない」とされ、その後も行われていない（[[idobata-dev-meeting-minutes]]、[[slack-idobata-2025-03-to-2026-10]]）。2026-06-30 に今の `vision/` と `policy/` のトップレベルに整理し直した（[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）。判断の詳細は [[early-design-decisions]]。

この同居のせいで、ビジョンだけを使いたい人が政策にしか要らない GitHub の秘密鍵や PostgreSQL を準備してしまう、という詰まりが繰り返し起きている（[[slack-idobata-2025-03-to-2026-10]] の 2025-10-11、[[gotchas]]）。

## 読む順番

1. このページで全体をつかむ
2. 手元で動かす: [[local-trial-2026-12-21]]（ビジョン）。詰まったら [[gotchas]]
3. 手を入れるモジュールのコード構造: [[idobata-vision-code-2026-12-21]] か [[idobata-policy-code-2026-12-21]]
4. PR を出す前に: [[idobata-repo-docs-2026-12-21]]（CI・CLA・Issue の運用）、[[maintenance-status-2026-12-21]]（いま誰が何を見ているか）
5. 設計の考え方: [[important-points]]、[[deepening-dialogue]]、[[prevent-duplicates-before-posting]]、[[early-design-decisions]]

## Open Questions

- README が書く「ビジョンで論点を整理 → 政策で施策を具体化」のつながりを、運用でどう実現していたか（人が重要論点のまとめを読んで施策案を書いたのか）。コードにはつなぐ部分が無い。2025-04 の設計では、2 つのフェーズは「きっぱり分かれる」想定だった（[[idobata-dev-meeting-minutes]]）
- 本番で `nginx` の振り分けのまま運用した例があるか。fork の多くは Cloud Run・Railway・AWS など別の形にしている（[[idobata-forks-observation-2026-12-20]]）が、本家の compose の `nginx` で動かした記録は見ていない

## Updates

- 2026-12-21: 初回作成。コード構造のページ 2 本と repo の文書のページから、全体の図と比べの表を作った
- 2026-12-21: `c364627` は main ではなく open の PR 522 のブランチの commit なので書き方を直した。makefile の政策のターゲットと、`env_file` を渡す範囲の書き方を直した（検証）
- 2026-12-23: PR 522 が merge 済みであることを反映した
- 2026-12-24: 冒頭に、ビジョンが TypeScript 版に置き換わったことを書いた（[[idobata-main-changes-2026-12-23]]）
- 2026-12-29: `main` では抽出を発言の順に行うこと（[PR 641](https://github.com/digitaldemocracy2030/idobata/pull/641)）と、意見の文が直ったときにも結び付けをやり直すことを足した（[[opinion-order-quint-2026-12-28]]）
