---
title: "いどばたビジョンと idobata-bot を手元で起動して試した記録 2026-12-21"
type: analysis
summary: "本家のいどばたビジョン（f6713e9）を docker compose で起動し、チャットからイラストまとめまで通した。既定の LLM モデルが 3 つとも OpenRouter で提供終了しており、差し替えが要った（Issue 517）。管理画面のイラストまとめのボタンが前に選んだ論点に対して動く不具合を見つけた（Issue 518）。idobata-bot（82a2dc2）は Deno で起動でき、文書の表示と段落の選択までは動くが、AI との対話は Cloudflare Workers AI が要るので手元では 503 になる。Workers AI は wrangler の手元のモードでも Cloudflare に remote で繋ぐのでログインが要るが、`env.AI` の代わりに OpenAI 互換の API を呼ぶ 15 行ほどの入口ファイルで、アカウントなしでも対話の窓に返事を出せた"
sources:
  - idobata-and-idobata-bot-repos-2026-12-11.md
  - https://developers.cloudflare.com/workers-ai/configuration/bindings/
  - https://developers.cloudflare.com/workers/local-development/
  - https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/
---

# いどばたビジョンと idobata-bot を手元で起動して試した記録 2026-12-21

想定読者: これからいどばたを手元で動かす人。とくに、いどばたビジョンを試したい人と、本家と [[idobata-bot]] の違いを手で確かめたい人。

## 要点

- いどばたビジョンは、手順書のクイックスタートどおりに 4 サービス（`frontend idea-backend mongo admin`）を起動すれば、OpenRouter のキーだけで最後まで動く。**ただし既定の LLM モデルは 3 つとも提供終了していて、`.env` で差し替えないとチャットが 500 になる**（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）
- テーマを作っただけでは、利用者画面のトップに何も出ない。トップのプルダウンと「お題リスト」に出るのは重要論点だけで、管理画面で重要論点を生成すると出る。→ v2.0 からは、公開中のテーマもトップに出る
- 管理画面の「イラストまとめ」の「更新する」は、押した行ではなく前に選んだ重要論点に対して動く（[Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518)）。→ [PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) で直した
- idobata-bot は Deno と SQLite で起動でき、API キーは要らない。ただし手元で動くのは文書の表示と段落の選択まで。AI との対話は Cloudflare Workers AI の binding が要るので 503 になり、文書の登録と意見の投稿は kuboon の IdP（id.kbn.one）でのログインが要る

## いどばたビジョン

対象は本家の main の f6713e9（[PR 506](https://github.com/digitaldemocracy2030/idobata/pull/506) の merge 後）。`work/idobata` に clone し、`docs/development-setup.md` の「クイックスタート（お試し最小構成）」に沿って動かした。

### 起動

1. `cp .env.template .env` で `.env` を作り、`JWT_SECRET` と `OPENROUTER_API_KEY` を書く
2. `docker compose up --build -d frontend idea-backend mongo admin`。政策のサービスは起動しないので、GitHub App も PostgreSQL も要らない（[[gotchas]] の「ビジョンだけ使いたいのに、いどばた政策の準備までしてしまう」）
3. `POST /api/auth/initialize` で管理者を作る

**今の main（2026-12-22 以降）で変わったこと**: 手順 1 で `.env` に `ADMIN_BOOTSTRAP_TOKEN` も書き、手順 3 で同じ値を `x-admin-bootstrap-token` ヘッダーに付ける（[PR 530](https://github.com/digitaldemocracy2030/idobata/pull/530)）。作り終えたら空に戻す。v2.0 と今の `main` では、`.env` に `SYSTEM_CONFIG_ENCRYPTION_KEY`（`openssl rand -base64 32` の出力）も必須で、LLM の API キーは `.env` に書かず、起動した後に管理画面の「システム設定」で登録する。下の「既定の LLM モデルが提供終了していた」は [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で直ったので、差し替えは要らない。正しい手順は本家の [`docs/development-setup.md`](https://github.com/digitaldemocracy2030/idobata/blob/main/docs/development-setup.md)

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
- **動かない（AI）**: 会話の窓で送ると `The assistant is unavailable (503 Service Unavailable)` と出る。モデルは Workers AI の `env.AI` binding で呼ぶ作りで、手元（`deno serve`）には binding が無い。設計書（`docs/architecture.md`）にも「binding が無い（ローカル・テスト）と対話は 503」とある。OpenRouter などのキーを入れても、そのままでは動かない（試す方法は次の節）
- **動かない（ログイン）**: 文書の登録と意見の投稿は、id.kbn.one のトークンを DPoP で検証する（`web/server/middleware/auth.ts`）。外部の IdP のアカウントを使うことになるので試していない。テストは偽の IdP（`web/server/testing/auth.ts` の `fakeIdp`）で回している

文書のページを見るために、`web/server/lib/documents.ts` の `createDocument` を直接呼ぶ小さなスクリプトで、ローカルの DB に文書を 1 件入れた。先に `users` に owner の行を作らないと、外部キーの制約で失敗する。

### 対話を手元で試すには

結論: repo のままでは手元で対話できない。Workers として手元で動かしても、Workers AI は Cloudflare のアカウントへ remote に繋ぐので、Cloudflare のログイン（か API token）が要り、推論は課金の対象になる。アカウントなしで試すなら、`env.AI` の代わりに OpenAI 互換の API を呼ぶ小さな入口ファイルを足すのが早い。偽の OpenAI 互換サーバーで、会話の窓に返事が出るところまで確かめた。以下は 82a2dc2 で読んだ・試したこと。

**repo に Workers を手元で動かす手順は無い。** `wrangler.toml` も `wrangler.jsonc` も無く、Worker の設定は `cloudflare.config.ts`（Cloudflare の新しい CLI の `cf`、`npm:cf@1.0.0-beta.16` が読む）にある。`deno.json` の tasks は `dev`（`deno serve` で `web/server/router.tsx` を動かす）、`build:cf`、`deploy`、`deploy:preview`、`cf`（`cf` CLI をそのまま呼ぶ）などで、Worker を手元で起動する task は無い。手元の `deno task dev` は `router.tsx` を動かし、Workers の入口 `web/server/worker.ts` は通らない。`env.AI` を `useAi()` に渡すのは `worker.ts` だけなので、手元では binding が無く、`web/server/controllers/api/chat.ts` が 503（「チャットは準備中です。」）を返す。`cf` CLI には `cf dev` があるが、repo の文書（`CLAUDE.md`・`docs/architecture.md`）には出てこない。

**Workers AI は手元にシミュレーションが無い。** Cloudflare の公式の文書は次のように書いている（2026-12-21 に確かめた）。

- [Workers Bindings（Workers AI）](https://developers.cloudflare.com/workers-ai/configuration/bindings/): Workers AI には手元のシミュレーションが無く、`cf dev` や `wrangler dev` でも推論は Cloudflare のネットワークで走り、通常の利用料がかかる。`cloudflare.config.ts` では `bindings.ai({ dev: { remote: true } })` としないと、`cf dev` で `env.AI.run()` が remote binding のエラーで失敗する
- [Local development](https://developers.cloudflare.com/workers/local-development/): Workers AI のように手元のシミュレーションが無い binding は remote の接続が要る。`wrangler dev --local` は remote の接続を切るが、そうした binding はそのモードでは動かない。ログインしていないと、Wrangler は `Failed to start the remote proxy session` で止まることがある

idobata-bot の `cloudflare.config.ts` は `AI: bindings.ai()` で、`dev: { remote: true }` は付いていない。

これを、`env.AI` で qwen を呼ぶだけの小さな Worker と `wrangler.jsonc`（`"ai": { "binding": "AI" }`）を repo の外に作り、wrangler 4.176.0 で確かめた。ログインの情報が無い状態（空の HOME、`CLOUDFLARE_API_TOKEN` なし）にした。

- `wrangler dev`: binding の表に `env.AI  AI  remote` と出たあと、`Failed to start the remote proxy session` で止まった。理由は、非対話の環境では `CLOUDFLARE_API_TOKEN` が要る、だった（端末からなら `wrangler login` を促すはず。試していない）
- `wrangler dev --local`: サーバーは起動し、binding は `not supported` と出た。「AI binding は常に remote の資源を使うので、手元の開発でも課金されうる」という警告も出た。リクエストを送ると `env.AI.run()` が `Binding AI needs to be run remotely` で失敗した

つまり Workers AI のまま手元で対話を試すには、Cloudflare のアカウントとログインが要る。idobata-bot の `cloudflare.config.ts` の `accountId` は kuboon のアカウントなので、自分のアカウントで試すならそこも差し替えることになる。`cf dev` で repo の Worker（`deno task build:cf` の出力）がそもそも起動するかは試していない。

**AI を差し替える口は、コードの側にほぼある。** AI に触るのは次の 3 か所だけで、どれも小さい。

- `web/server/lib/chat/ai.ts`: binding を `AiBinding`（`run(model, input)` だけを持つ interface）として保持する。`useAi()` で入れ、`getAi()` で取る
- `web/server/lib/chat/model.ts`: `workersAiModel(ai)` が `ai.run("@cf/qwen/qwen3.8-27b", { messages, tools, tool_choice: "auto", stream: true, reasoning_effort: "low", max_completion_tokens: 4096 })` を呼ぶ。入力は OpenAI の chat completions の形で、返りが `ReadableStream` なら SSE の `data:` 行を chat completions の `choices[].delta` として読む（Workers AI の古い `{ response, tool_calls }` の形も読む）
- `web/server/lib/chat/filter.ts`: 前段フィルタの Clef（`@cf/cloudflare/clef`）を同じ binding で呼ぶ。binding が無いときや例外が出たときは素通しにする

なので、OpenAI 互換の `/chat/completions` に、受け取った入力へ `model` を足して POST し、`res.body`（SSE のストリーム）を返す `AiBinding` を作って `useAi()` に渡せば、`model.ts` には手を入れずに済む。Clef は例外を投げて素通しにすればよい。手元では repo のファイルを変えずに、`router.tsx` を import して `useAi()` を呼ぶ入口ファイルを repo の外に置いて試した（下）。本文は 15 行ほど。

```ts
import { useAi } from "<idobata-bot>/web/server/lib/chat/ai.ts";
import router from "<idobata-bot>/web/server/router.tsx";

const base = Deno.env.get("LLM_BASE_URL")!; // 例: http://localhost:11434/v1
const model = Deno.env.get("LLM_MODEL")!;
useAi({
  async run(name, input) {
    if (name === "@cf/cloudflare/clef") throw new Error("no Clef locally"); // フィルタは素通しになる
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${Deno.env.get("LLM_API_KEY") ?? ""}` },
      body: JSON.stringify({ ...(input as Record<string, unknown>), model }),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return res.body;
  },
});
export default router;
```

`web/server` で `LOCAL_DB=<DB のコピー> LLM_BASE_URL=... LLM_MODEL=... deno serve -A --config deno.json --port <空いているポート> <入口ファイル>` として起動した。OpenAI 互換の形で固定の文を SSE で返す偽のサーバー（Python で 20 行ほど）を手元に立てて、Playwright で文書のページの「AI と対話する」から送ると、会話の窓に偽のサーバーの返事が出た。偽のサーバーに届いたリクエストには `messages`（system と user の 2 件）、`tools` 5 件（`search_opinions`・`get_opinion`・`get_selection`・`select_segments`・`draft_opinion`）、`tool_choice`、`stream`、`reasoning_effort`、`max_completion_tokens` が入っていた。

差し替えるときの注意:

- 確かめたのは、返事の文が流れて画面に出るところまで。ツールの呼び出し（段落の選択、意見の下書き）が本物のモデルで回るかは、そのモデルが function calling に対応しているか、ストリームでの `tool_calls` の形が合うかによる。試していない
- `reasoning_effort` は Workers AI の qwen に向けた引数で、相手の API によっては拒まれるかもしれない（未確認）
- repo の `deno task dev` は `-P=dev` の権限で動き、ネットワークは `localhost`・`127.0.0.1`・`0.0.0.0`・`id.kbn.one` だけ、環境変数も決まったものだけを許す（`web/server/deno.json`）。手元の LLM（localhost）なら環境変数の許可を足すだけで済むが、OpenRouter などの外の API を呼ぶにはネットワークの許可も足す。上の試しでは `-A` で全部許した
- repo に入れるなら、`router.tsx` に上の 15 行ほど（環境変数があるときだけ `useAi()` する）と、`web/server/deno.json` の `dev` の権限に数行。Workers の本番（`worker.ts`）には触らない
- Workers AI 自体にも OpenAI 互換の endpoint（`https://api.cloudflare.com/client/v4/accounts/<account_id>/ai/v1/chat/completions`、[OpenAI compatible API endpoints](https://developers.cloudflare.com/workers-ai/configuration/open-ai-compatibility/)）がある。同じ入口ファイルの `LLM_BASE_URL` をそこに向け、`LLM_MODEL=@cf/qwen/qwen3.8-27b` にすれば、本番と同じモデルを手元から呼べるはず。ただし自分の Cloudflare のアカウントと API token が要る（試していない）

## 本家と idobata-bot の比べ

| | いどばたビジョン | idobata-bot |
|---|---|---|
| 手元での起動 | docker compose で 4 サービス | `deno task dev` だけ |
| 要るもの | OpenRouter のキー（と使えるモデル名） | 無し（表示まで） |
| AI との対話 | 手元で動く | Cloudflare Workers AI が要り、手元では 503。OpenAI 互換の API に差し替える入口ファイルを足せば試せる |
| ログイン | 管理者だけ（自前の JWT） | 文書のオーナーと投稿者は id.kbn.one |
| 最後まで試せるか | 試せる | 手元では試せない。デプロイ済みのものを使う（kuboon が使った意見を求めている段階。[[idobata-bot]]） |

本家は外部の LLM の API に依存するので、モデルの提供終了でそのまま止まる（今回がそれ）。idobata-bot は Cloudflare に依存するので手元で通しては試せないが、モデルは Workers AI 側で選ぶ。

## 再開するとき

試した環境は消さずに止めてある（`docker compose stop`）。Issue 517・518 はどちらも直った。当時の版で確かめ直すときは、ここから再開できる。

- いどばたビジョン: `work/idobata` で `docker compose -f docker-compose.yml -f ../idobata-compose.port.yml start`。上書き用の compose ファイル（ポート 3100）は `work/idobata-compose.port.yml` に置いた。`.env` には差し替えたモデルが入っている。MongoDB の volume（`idobata_mongo_data`）に、試したテーマ・重要論点 6 件・3 種のまとめが残っている。管理者は手順書の例のまま（`admin@example.com`）
- idobata-bot: `work/idobata-bot` で `deno task dev`。試した文書は `data/app.db` に残っている
- idobata-bot の開発サーバーを止めるときは、起動した `deno task dev` ごと止める（端末なら Ctrl-C）。`deno serve --watch` のプロセスだけに `pkill -f` で SIGTERM を送ると、ポート 8000 は閉じるのに、`deno serve --watch` と親の `deno task` は残っていた。止まったかはポートではなく `pgrep -af deno` で確かめる
- まっさらにするなら、`work/idobata` で `docker compose down -v`（volume ごと消える）、`work/idobata-bot` で `data/app.db` を消す

`work/` は gitignored なので、別の機械や clone し直した環境には無い。

## Open Questions

- 抽出が 3 件中 1 件しか取れなかったのは、モデルを替えたからか、元からか。元のモデルはもう使えないので、同じ条件では比べられない
- ~~既定のモデルを何にするか（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）~~ → [PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) で `google/gemini-3.8-flash` にした。提供終了は今後も起きるので、気づきやすくする仕組みは残る課題（[[test-ci-plan-2026-12-22]] の案の 6）
- idobata-bot の対話を手元で試す方法: 「対話を手元で試すには」に書いた。残るのは、`cf dev` で repo の Worker が手元で起動するか（`deno task build:cf` の出力と D1 のローカルのシミュレーションを含めて）
  - 2026-12-22: 本物のモデルでも試した。「対話を手元で試すには」と同じ差し替え（`AiBinding` から OpenAI 互換の `/chat/completions` を呼ぶ）で、Ollama 0.40.25 の `qwen3:4b-instruct` に CPU で繋いだ。ブラウザから文書のページで話すと、モデルが `get_selection`・`select_segments`・`search_opinions` を呼び、段落が選ばれ、返事が流れた。`reasoning_effort: "low"` は Ollama が受け付けた（思考は応答の `reasoning` に分かれて返り、`model.ts` は読まない）。ただしこの 4B のモデルは `draft_opinion` を呼ばず、下書きを本文に書いたり聞き返したりしたので、投稿のダイアログまでは届かなかった。思考する `qwen3:4b` は、system prompt（約 1,900 token）の読み込みと思考に時間がかかり、CPU では返事の前に打ち切った。`reasoning_effort: "none"` を送ると、思考が `content` に混ざって返った

## Updates

- 2026-12-21: 「再開するとき」の節を足した（環境を止めて残したこと、再開と片付けのしかた）
- 2026-12-21: idobata-bot の開発サーバーの止め方を足した（`deno serve` だけを止めると親が残る）
- 2026-12-21: Open Questions の「idobata-bot の対話を手元で試す方法」を確かめ、「対話を手元で試すには」の節を足した（repo に Workers を手元で動かす task は無い、Workers AI は wrangler の手元のモードでもログインが要る、OpenAI 互換の API に差し替える入口ファイルで偽のサーバーの返事が出た）。summary・比べの表・Open Questions もそれに合わせた
- 2026-12-22: Open Questions に、OpenAI 互換の API（Ollama）の本物のモデルでツールの呼び出しが回るかを試した結果を足した
- 2026-12-22: 比べの表の「最後まで試せるか」を、kuboon の答え（デプロイ済みのものを使って意見が欲しい段階）に合わせた
- 2026-12-23: 起動の手順に、今の main で変わったこと（`ADMIN_BOOTSTRAP_TOKEN`、既定のモデル）を足した
- 2026-12-24: 画面操作に使ったスクリプトを [scripts/verify/local-trial-2026-12-21](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/local-trial-2026-12-21) に置いた
- 2026-12-29: v2.0 からの起動の手順の違い（`SYSTEM_CONFIG_ENCRYPTION_KEY` と、管理画面での API キーの登録）を足した
