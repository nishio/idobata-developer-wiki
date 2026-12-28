---
title: "Cartographer と倍速会議 OSS のコードを読んだ記録（2026-12-21）"
type: source
summary: "tkgshn/cartographer（2025-10 のスナップショット、約 7 千行）と plural-reality/baisoku-kaigi-oss（2026-11 公開、約 6 万 3 千行）を clone して読んだ記録。問いの生成、回答の形、深掘りの進め方、レポートと地図の作り方、規模の前提を、ファイルを示して書く"
last_checked: 2026-12-21
coverage: "2026-12-21 に work/ に clone して読んだ。cartographer は af41c10（2026-11-06 のアーカイブの告知。コードは 2025-10-24 の f3f3f81 まで）で、docs/design.md・docs/steps.md・prisma/schema.prisma・app/lib/llm.ts・API の route を読んだ。baisoku-kaigi-oss は 8673299（2026-11-10）で、README・GUIDE_ja.md を読み、コードはエージェントに読ませて、要の主張（Haskell backend の呼び出し、80% の条件、should_proceed の既定値、地図の入力、クラスタ数、既定のモデル）を手で確かめた。どちらも動かしてはいない。ホスト版の URL と運用の詳細は書かない"
sources:
  - https://github.com/tkgshn/cartographer
  - https://github.com/plural-reality/baisoku-kaigi-oss
  - slack-cartographer-2025-10-to-11.md
  - idobata-lineage-2026-12-20.md
---

# Cartographer と倍速会議 OSS のコード

製品としてのまとめは [[cartographer]] と [[baisoku-kaigi]]。ここは読んだ根拠を残す。

## 2 つの repo の関係

- `tkgshn/cartographer` の README は冒頭で「2025 年 10 月時点の古いスナップショットで、更新を終了した。現行の倍速会議（Cartographer）は plural-reality/baisoku-kaigi-oss」と書く（af41c10、2026-11-06）。コードの最後の commit は 2025-10-24
- baisoku-kaigi-oss の最初の commit（aa040e7、2026-11-06）の本文によれば、非公開の `baisoku-kaigi-app` の main を履歴なしで切り出したもの。内部文書・本番のデプロイ設定・デモ用の seed は除いた。6aa4030（2026-11-09）でホスト版に同期した
- つまり 2025-10-24 から 2026-11 までの開発は非公開の repo で続いていた。Slack に出た 11-15 の自動モードや 11-24 の「人ごとの選択肢と自由記述」（[[slack-cartographer-2025-10-to-11]]）は、cartographer の repo には入っておらず、baisoku-kaigi-oss に入っている
- 開発元は合同会社多元現実（Plural Reality LLC）。ライセンスはどちらも AGPL-3.0。baisoku-kaigi-oss の README は「倍速会議」の名前とロゴは多元現実の表示なので、改変版は別の名前で出すよう求めている

## Cartographer（2025-10 のスナップショット）

### 構成

Next.js（App Router）＋ Prisma ＋ PostgreSQL（Neon）。LLM は OpenRouter 経由の `google/gemini-2.5-pro`、タイムアウトは 30 秒（`app/lib/llm.ts`）。設計書 `docs/design.md` と 3 段階の実装手順 `docs/steps.md` を先に書き、2025-10-12（日本時間。commit の現地時間では 10-11〜12）に phase 1〜3 を実装した（commit の履歴）。後半の機能（PCA の地図、セッションの削除、印刷用ページ）は Claude と Devin の PR で入っている。

ユーザーの識別はブラウザの localStorage に置いた UUID を `Authorization: Bearer` で送るだけ。サイト全体の Basic 認証と IP の許可リストを `middleware.ts` で掛けられる。

### データ

`sessions`（title と context）、`statements`（問い）、`participants`（名前）、`responses`（-2〜2 の 5 段階）、`situation_analysis_reports`（全体レポート）、`individual_reports`（じぶんレポート）の 6 つ（`prisma/schema.prisma`）。自由記述を入れる場所は無い。

### 流れとプロンプト

- **セッション作成**: LLM が「ファシリテータ」として問いを 15 個作る。指示は「短い断定文」「単体で理解可能」「YES/NO で判断できる」「回答を通じて、参加者の立場やその背後にある価値観や利害や優先順位がわかる」もの
- **回答**: 未回答の問いからランダムに 1 つ出す（`statements/next`）。答えは Strong Yes / Yes / わからない / No / Strong No
- **問いを足す**: 管理者が「新しい Statement を 10 個生成」を押す。入力は既存の問い（回答者数つき）と最新の全体レポート。指示は「既存のステートメントではわからない情報を収集し、まだ明らかではない点の仮説を検証できる」問い。「段階」という概念はコードに無く、押すたびに 10 個ずつ増える
- **全体レポート**: 「組織コンサルタントまたは社会調査アナリスト」として、合意している点・対立している点・多くの人がまだ分かっていない点、次に調べるべき不明点と仮説を Markdown で書く。参加者が 10 人以下なら、名前付きの個別回答も渡し、似た考え方のグループと対立の軸を書かせる（`reports/situation-analysis/route.ts`）
- **じぶんレポート**: 「思慮深いコーチまたはカウンセラー」として、その人の回答から認識を分析し、他の人と意見が異なりそうな点を優しく指摘する
- **ユーザーマップ**: 参加者 × 問いの回答行列（未回答は 0）を標準化して PCA にかけ、2 次元に置く。第 1・第 2 主成分に効いている問いも出す。3 人以上の回答が要る（`user-map/route.ts`、ml-pca）

Slack で出た「生成のタイムアウト」（11-15）は、この 30 秒の打ち切りか、ホスティングの関数の制限のどちらかと見られる。コードからはどちらか決められない。

## 倍速会議 OSS（2026-11）

### 構成

| 部分 | 役割 |
|---|---|
| Next.js 15 | 画面と API。Supabase を service_role で読み書きし、LLM も同期で呼ぶ |
| Supabase | Postgres と Realtime。全テーブルで RLS を有効にしてポリシーは置かず、読み書きはすべてサーバーから |
| Ptolemy エージェント | `npm run agent` の常駐プロセス。Realtime を購読し、plan → survey → analysis の状態機械を進める（`agents/PtolemyAgent.ts`） |
| Haskell backend | Servant + Polysemy + Project:M36。セッション作成をイベントとして保存し、Postgres に投影する（`backend/`） |

- README は Haskell backend を「任意」と書くが、`POST /api/sessions` は必ず `HASKELL_BACKEND_URL` の backend を呼ぶ（`app/api/sessions/route.ts`、`app/lib/api/client.ts`）。backend かテスト用の stub が無いとセッションを作れない
- LLM は OpenRouter。速さ優先と精度優先の 2 つを使い分け、既定は `google/gemini-3.5-flash` と `google/gemini-3.1-pro-preview`（`app/lib/llm-models.ts`、`LLM_FAST_MODEL` / `LLM_ACCURATE_MODEL` で差し替え）。プロンプトごとに版を持ち、生成物にモデルとプロンプトの版を残す
- 埋め込みは OpenRouter 経由の `openai/text-embedding-3-small`
- LLM 呼び出しの全体の制限: 同時 6 本、毎分 60 本、1 日の費用の上限で止まるブレーカー（`agents/llm-limiter.ts`）。状態はプロセスの中にあるので、本番は 1 プロセスが前提
- 参加者が書いた文は `<untrusted_data>` で包み、中の `<` を全角に替えてからプロンプトに入れる（`app/lib/untrusted-text.ts`、8673299）

### データ

旧版の 6 テーブルに、次が加わった（`supabase/migrations/`）。

- `sessions` に、参加者に見せる `goal` と別に、AI にだけ渡す `facilitator_goal` / `facilitator_context`。出力の言語（ja / en）。管理用のアクセストークン。Decidim から取り込んだときの出典 URL
- `responses` が 5 段階（`scale`）と自由記述（`free_text`）の 2 種類を持つ。自由記述には、候補から選んだか自分で書いたか（`answer_source`）
- `participant_reflections`（全問に答えた後に参加者が書き足す論点）
- `session_reports`（全体レポート。管理者の依頼文とプロンプトのスナップショット、token の使用量）
- `event_threads` / `agent_instances` / `events`（進行のログと状態機械）

旧版の `situation_analysis_reports` は型だけ残り、コードからは使われていない。

### 参加者の流れ

1. 名前を登録すると、未回答の問いが順番に 1 問ずつ出る（旧版はランダム）
2. 5 段階（強く同意〜強く反対、0 は「わからない・自信がない」）で答える
3. **Yes でも No でもないとき**は、その問いについて速いモデルが候補を 3 つ出す。プロンプトは「YES でも NO でもない場合に考えていることを推測（そもそも前提が間違っている、条件によって答えが変わる など）」「40〜50 文字以内」で、本人の直近 10 回答を踏まえる。候補を選ぶか、自分で書く（最大 2000 字）（`statements/[statementId]/suggestions/route.ts`）
4. 全問に答えると、自由に論点を書き足せる段階に移り、じぶんレポートが自動で作られる
5. じぶんレポートの後半に、まだ言葉にしていないが関心がありそうな話題を問いにしたもの（2〜3 個）が付く。答えると論点として保存される

### 深掘りの進め方（Ptolemy）

- 状態: 計画を作る → 問いを作る → 回答を集める → 分析を作る → また計画を作る、の繰り返し
- 最初の計画だけは待たずに進み、作成時の 15 問をそのまま使う
- 次に進む条件は「全ての問いで、回答者が参加者の 80% 以上」（`PtolemyAgent.ts` の 470 行付近）。画面の文言は「全員が回答したら」で、実際とずれている
- 待っている状態から進むには、管理画面の「自動生成」が on である必要がある。スレッドを作った時点では off（`app/lib/server/event-threads.ts`）。つまり既定では、最初の 15 問の後は管理者が進める
- **計画**（精度優先のモデル）のプロンプト: 前提の情報が足りないなら深掘りを急がず探索的に集める、問いの最大 4 割ほどは前提を確かめるメタな問いにしてよい、個人の利害と共同体としてのべき論を混同しない、表層の主張ではなく背後の価値観・利害・時間軸を見る（`agents/llm.ts`）。参加者が書き足した論点も入力に入る
- **問い**（速さ優先のモデル）: 新たに 15 個、YES/NO の二択で答えられる 1 文の断定文、立ち位置が鮮明に分かれて背後の動機が推測できるもの、既存と同じ趣旨は禁止。JSON schema で出力させ、空や重複のある束は丸ごと捨てる（`agents/survey-validation.ts`）
- **分析**（精度優先）: 合意点、二極化・多極化、わからない点、名前を挙げたクラスタの分析、仮説。自由記述は 1 問あたり 3 件までに絞って渡す

管理画面からは、自動生成と別に「追加質問を生成」（15 問）、AI へのメモ（次の生成のプロンプトに入る）、手動の分析を呼べる。

### レポートと地図

- **じぶんレポート**: 旧版と同じく「思慮深いコーチ」として、他の人と意見が異なりそうな点を優しく指摘する。トーンを 4 種類から選べる。書き足した論点を優先して扱う（`app/lib/llm.ts`）
- **全体レポート**: 管理者が依頼する。「組織開発に長けたファシリテーター」として、全参加者の全回答・問いごとの分布・進行ログを、間引かずに渡す。前半で合意・相違・誰も確信が無い点・意外な発見・似た傾向の人たちのクラスタ、後半でゴールに向けた考察を書く。図は mermaid を使い、数値のグラフは描かせない。管理者が依頼文を足せて、テンプレートが 3 つある。10 分で打ち切る（`app/lib/server/session-reports.ts`）
- **数字はコードで出す**: 合意度の分布図（賛成 / (賛成+反対)）、割れている・合意している・わからない論点の上位（`app/components/opinion/statement-highlights.ts`）
- **じぶんレポートの地図**: 旧版と違い、回答のベクトルではなく、じぶんレポートの本文を埋め込んで置く。L2 正規化 → PCA で 2 次元 → k-means。クラスタ数は「人数 / 45 を丸めて 2〜6」。じぶんレポートが 3 人分以上要る。頼めば、軸の両端とクラスタに LLM が名前を付ける（「全体の中でそのグループだけが際立って言っていること」、単独の抽象名詞は禁止）（`app/lib/server/report-map-compute.ts`）

### 管理と連携

- ホストは WorkOS AuthKit でログインする（未設定ならログインなし）。参加者は匿名の署名付きトークンで識別する。管理画面は推測できないトークンを含む URL
- セッション作成の補助: フォームの不足を AI が指摘する、PDF・docx・xlsx から本文を抜く、用途別のテンプレート
- **Decidim からの取り込み**: 参加型プロセスや提案の URL から、公開の GraphQL API で提案とコメントを読み、セッションの下書きと問いを作る。読むだけで Decidim には書き込まない。投稿者の名前は読まない。接続先の検査（公開 IP だけ、リダイレクトを追わない、応答の上限）がある（`app/lib/server/decidim/`）
- 日本語と英語（next-intl）。AI が出す文の言語は、画面の言語と別にセッションごとに決める

### 評価（eval/）

問いの生成だけを評価する。合成の 20 ケースを 2 つのモデルで回し、機械では「15 問そろったか」などを、意味は人手で判定する（YES/NO で答えられるか、単体で分かるか、根拠があるか、中立か、新しいか、多様か）。A/B を伏せた一対比較の画面があり、判定者の一致を Cohen の κ で測る。LLM に判定させてはいない（`eval/survey/README.md`）。

### 規模の前提

- 同期の API は CDN の約 100 秒以内に返す必要があるので、推論の量と出力の長さを絞っている（`app/lib/llm.ts`）
- 大きなワークショップで、エージェントの LLM 呼び出しは最大で毎分 20 回ほどだった、とコメントにある（`agents/llm-limiter.ts`）
- 参加者数の上限は書かれていない。クラスタ数の式が上限の 6 に届くのは 250 人以上で、数百人を想定していると見られる。一方、全体レポートは全員の全回答をそのままプロンプトに入れるので、人数が増えるとここが先に詰まりうる
- README は OSS 版について「動作の保証はありません」「ホスト版と同じ版とは限らない」と書く

## Open Questions

- ~~「Cartographer」と「倍速会議」の名前の関係~~ → 公開 Slack で「倍速会議」が初めて出るのは 2025-12-13 で、改名は 2025-11-24〜12-13 の間と見られる（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）。baisoku-kaigi-oss は今も「倍速会議 (Baisoku Kaigi / Cartographer)」と並べて書き、flake のパッケージ名も `cartographer-*` のまま
- ホスト版と OSS 版の差がどれくらい開いているか。同期は 2026-11-09 の 1 回だけ

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: 改名の時期を Open Questions に足した（[[slack-plural-reality-baisoku-2025-12-to-2026-03]]）
