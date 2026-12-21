---
title: "いどばたビジョンと idobata-bot を手元で起動して試した記録 2026-12-21"
type: analysis
summary: "本家のいどばたビジョン（f6713e9）を docker compose で起動し、チャットからイラストまとめまで通した。既定の LLM モデルが 3 つとも OpenRouter で提供終了しており、差し替えが要った（Issue 517）。管理画面のイラストまとめのボタンが前に選んだ論点に対して動く不具合を見つけた（Issue 518）。idobata-bot（82a2dc2）は Deno で起動でき、文書の表示と段落の選択までは動くが、AI との対話は Cloudflare Workers AI が要るので手元では 503 になる"
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
---

# いどばたビジョンと idobata-bot を手元で起動して試した記録 2026-12-21

想定読者: これからいどばたを手元で動かす人。とくに、いどばたビジョンを試したい人と、本家と [[idobata-bot]] の違いを手で確かめたい人。

## 要点

- いどばたビジョンは、手順書のクイックスタートどおりに 4 サービス（`frontend idea-backend mongo admin`）を起動すれば、OpenRouter のキーだけで最後まで動く。**ただし既定の LLM モデルは 3 つとも提供終了していて、`.env` で差し替えないとチャットが 500 になる**（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）
- テーマを作っただけでは、利用者画面のトップに何も出ない。トップのプルダウンと「お題リスト」に出るのは重要論点だけで、管理画面で重要論点を生成すると出る
- 管理画面の「イラストまとめ」の「更新する」は、押した行ではなく前に選んだ重要論点に対して動く（[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)）
- idobata-bot は Deno と SQLite で起動でき、API キーは要らない。ただし手元で動くのは文書の表示と段落の選択まで。AI との対話は Cloudflare Workers AI の binding が要るので 503 になり、文書の登録と意見の投稿は kuboon の IdP（id.kbn.one）でのログインが要る

## いどばたビジョン

対象は本家の main の f6713e9（[PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506) の merge 後）。`work/idobata` に clone し、`docs/development-setup.md` の「クイックスタート（お試し最小構成）」に沿って動かした。

### 起動

1. `cp .env.template .env` で `.env` を作り、`JWT_SECRET` と `OPENROUTER_API_KEY` を書く
2. `docker compose up --build -d frontend idea-backend mongo admin`。政策のサービスは起動しないので、GitHub App も PostgreSQL も要らない（[[gotchas]] の「ビジョンだけ使いたいのに、いどばた政策の準備までしてしまう」）
3. `POST /api/auth/initialize` で管理者を作る

試した機械では、別のサーバーがポート 3000 を使っていた（[[gotchas]] の「バックエンドのポート 3000 が広聴AI とぶつかる」と同じ形）。本家の `docker-compose.yml` は触らずに、上書き用の compose ファイルで `idea-backend` のホスト側のポートを 3100 にした。`.env` の `IDEA_FRONTEND_API_BASE_URL` と `ADMIN_API_BASE_URL` も 3100 に合わせる。

```yaml
services:
  idea-backend:
    ports: !override
      - "3100:3000"
```

`docker compose -f docker-compose.yml -f <上のファイル> up ...` のように 2 つ目の `-f` で重ねる。

### 既定の LLM モデルが提供終了していた

キーを入れてもチャットは 500 のままで、バックエンドのログには OpenRouter の 404（`google/gemini-2.5-flash is no longer available on OpenRouter`）が出ていた。画面には「メッセージの送信中にエラーが発生しました」としか出ない。

既定のモデルは `vision/idea-discussion/backend/services/llmService.js` にあり、2026-12-21 の OpenRouter のモデル一覧には 3 つとも無かった。いどばた政策の `policy/backend/src/services/policyChatService.ts` が直書きしている `google/gemini-2.5-pro-preview-03-25` も一覧に無い（政策のチャットは試していない）。

| 環境変数 | 用途 | 既定 | 試したときに使ったもの |
|---|---|---|---|
| `LLM_MODEL` | チャット・課題と解決策の抽出 | `google/gemini-2.5-flash` | `google/gemini-3.8-flash` |
| `LLM_PRO_MODEL` | 重要論点・レポート | `google/gemini-2.5-pro` | `google/gemini-3.1-pro-preview` |
| `LLM_VISUAL_MODEL` | イラストまとめ | `anthropic/claude-sonnet-4` | `anthropic/claude-sonnet-5.5` |

右の列は、その日の一覧にあった同じ系統のモデルを選んだだけで、比べてはいない。`.env` に書いたら、`docker compose up -d idea-backend` でコンテナを作り直す（`env_file` は作り直さないと読み直されない）。報告は [Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)。

### 通した流れ

1. 管理画面でテーマ「駅前の広場をどう使うか」を作る。アクティブで一覧に出た
2. 利用者画面のトップには何も出ない。トップのプルダウン（`vision/frontend/src/components/home/HeroSection.tsx`）と「お題リスト」は重要論点（SharpQuestion）だけを出すので、テーマには `/themes` から辿る
3. テーマのページのチャットで 3 つの意見を送る（ベンチと日よけ、自転車の無断駐輪、休日のマルシェ）。AI はどれにも、具体的な場所や困っている人を 2 つ聞き返した
4. 裏の ExtractionWorker が、課題 1 件と解決策 1 件を抽出した。取れたのは自転車の件だけで、残りの 2 件は「新しい項目 0 件」と判断された
5. 管理画面のテーマ編集で、「重要論点生成」の「生成する」を押す。課題 1 件から重要論点が 6 件できた。このあと利用者画面のトップのプルダウンに 6 件が出た
6. 重要論点 1 件で、論点まとめ・市民意見レポート・イラストまとめを生成する。どれも保存され、利用者画面の重要論点のページに「論点まとめ」「意見まとめ」「イラスト要約」として出た

### 見つけた不具合と、気になったこと

- **イラストまとめのボタン**（[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)）: 管理画面の重要論点一覧の「イラストまとめ」列の「更新する」は、`setSelectedQuestionId(question._id)` の直後に `handleGenerateVisualReport()` を呼ぶ。後者は state の `selectedQuestionId` を読むので、前の値で動く。1 回目は何も送られず、別の行のボタンを押すと前に選んだ行のイラストまとめが作り直される。Playwright でリクエストを記録して確かめた。先に行そのものをクリックして選んでからボタンを押せば、その行に対して動く。論点まとめと市民意見レポートの列は ID を引数で渡すので正しく動く
- **抽出の取りこぼし**: 3 件の意見のうち 2 件から何も抽出されなかった。モデルを替えた影響か、元からの振る舞いかは調べていない
- **重要論点の文面**: 課題 1 件だけからでも重要論点は 6 件できた。3 件は「現状は〜だが、これを〜にするにはどうすればよいだろうか」、残りの 3 件は提案の行き過ぎを問う形で、その 3 件はどれも「それが〜になるの望ましいだろうか？」と助詞が抜けていた。問いの型を埋める生成で崩れたように見えるが、プロンプトは読んでいない

## idobata-bot

対象は [kuboon/idobata-bot](https://github.com/kuboon/idobata-bot) の 82a2dc2（[PR 36](https://github.com/kuboon/idobata-bot/pull/36) の merge 後）。`work/idobata-bot` に clone した。構成は [[idobata-and-idobata-bot-repos-2026-12-11]] を参照。

### 起動

- Deno 2 が要る（repo の `mise.toml` も `deno = "2"`）。試した機械には無かったので、公式のバイナリ（2.9.9）を入れた
- `deno install` で依存を入れ、`deno task db migrate` でローカルの SQLite（`data/app.db`）を作り、`deno task dev` で `http://localhost:8000` に起動する。docker も API キーも要らない
- `deno task test` は 95 件すべて通った

### 手元で動くところと動かないところ

- **動く**: トップの文書一覧。文書のページの段落・目次・共有ボタン。段落をクリックすると選択され、URL に `#p=<段落の key>` が付き、その段落への意見パネルが浮かんで出る。右下の「AI と対話」で会話の窓が開く
- **動かない（AI）**: 会話の窓で送ると `The assistant is unavailable (503 Service Unavailable)` と出る。モデルは Workers AI の `env.AI` binding で呼ぶ作りで、手元（`deno serve`）には binding が無い。設計書（`docs/architecture.md`）にも「binding が無い（ローカル・テスト）と対話は 503」とある。OpenRouter などのキーを入れても動かない
- **動かない（ログイン）**: 文書の登録と意見の投稿は、id.kbn.one のトークンを DPoP で検証する（`web/server/middleware/auth.ts`）。外部の IdP のアカウントを使うことになるので試していない。テストは偽の IdP（`web/server/testing/auth.ts` の `fakeIdp`）で回している

文書のページを見るために、`web/server/lib/documents.ts` の `createDocument` を直接呼ぶ小さなスクリプトで、ローカルの DB に文書を 1 件入れた。先に `users` に owner の行を作らないと、外部キーの制約で失敗する。

## 本家と idobata-bot の比べ

| | いどばたビジョン | idobata-bot |
|---|---|---|
| 手元での起動 | docker compose で 4 サービス | `deno task dev` だけ |
| 要るもの | OpenRouter のキー（と使えるモデル名） | 無し（表示まで） |
| AI との対話 | 手元で動く | Cloudflare Workers AI が要り、手元では 503 |
| ログイン | 管理者だけ（自前の JWT） | 文書のオーナーと投稿者は id.kbn.one |
| 最後まで試せるか | 試せる | 手元では試せない。本番を触るか、開発用の手順を kuboon に聞く |

本家は外部の LLM の API に依存するので、モデルの提供終了でそのまま止まる（今回がそれ）。idobata-bot は Cloudflare に依存するので手元で通しては試せないが、モデルは Workers AI 側で選ぶ。

## 再開するとき

試した環境は消さずに止めてある（`docker compose stop`）。Issue 517・518 を直して確かめるときは、ここから再開できる。

- いどばたビジョン: `work/idobata` で `docker compose -f docker-compose.yml -f ../idobata-compose.port.yml start`。上書き用の compose ファイル（ポート 3100）は `work/idobata-compose.port.yml` に置いた。`.env` には差し替えたモデルが入っている。MongoDB の volume（`idobata_mongo_data`）に、試したテーマ・重要論点 6 件・3 種のまとめが残っている。管理者は手順書の例のまま（`admin@example.com`）
- idobata-bot: `work/idobata-bot` で `deno task dev`。試した文書は `data/app.db` に残っている
- idobata-bot の開発サーバーを止めるときは、起動した `deno task dev` ごと止める（端末なら Ctrl-C）。`deno serve --watch` のプロセスだけに `pkill -f` で SIGTERM を送ると、ポート 8000 は閉じるのに、`deno serve --watch` と親の `deno task` は残っていた。止まったかはポートではなく `pgrep -af deno` で確かめる
- まっさらにするなら、`work/idobata` で `docker compose down -v`（volume ごと消える）、`work/idobata-bot` で `data/app.db` を消す

`work/` は gitignored なので、別の機械や clone し直した環境には無い。

## Open Questions

- 抽出が 3 件中 1 件しか取れなかったのは、モデルを替えたからか、元からか。元のモデルはもう使えないので、同じ条件では比べられない
- 既定のモデルを何にするか（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）。提供終了は今後も起きるので、気づきやすくする仕組みも要る
- idobata-bot の対話を手元で試す方法（Workers AI を手元から呼ぶ、`wrangler dev` 相当で動かす、など）があるか

## Updates

- 2026-12-21: 「再開するとき」の節を足した（環境を止めて残したこと、再開と片付けのしかた）
- 2026-12-21: idobata-bot の開発サーバーの止め方を足した（`deno serve` だけを止めると親が残る）
