---
title: "いどばたの 2 つのモジュールと idobata-bot の repo 観測 2026-12-11"
type: source
summary: "いどばた本体の 2 つのモジュール（ビジョン＝テーマへの意見収集と論点抽出、政策＝施策案への改善提案を GitHub の PR に）と、kuboon の idobata-bot（GitHub を使わず、文書の版・段落・意見を自前で持つ。オーナー向けの remote MCP を OAuth で出す）を repo から読んだ記録"
last_checked: 2026-12-11
coverage: "digitaldemocracy2030/idobata の README（main 390ea722、2026-07-03）と、kuboon/idobata-bot の README・docs/design.md・docs/architecture.md・CLAUDE.md・web/server/mcp/（main 82a2dc2、2026-11-23）。open PR は idobata-bot の 1 本（PR 37）を一覧で見ただけ。コードは実行していない"
sources:
  - idobata.md
  - idobata-bot.md
  - kuboon.md
  - kouchou-ai-developer-wiki/analyses/server-admin-api-and-mcp-2026-11-25.md
---

## Freshness

2026-12-11 に GitHub の main を読んだ。

- [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata): main `390ea722`（最終 push 2026-07-03）。README を読んだ。コードは読んでいない
- [kuboon/idobata-bot](https://github.com/kuboon/idobata-bot): main `82a2dc2`（[PR 36](https://github.com/kuboon/idobata-bot/pull/36) の merge、2026-11-23）。README・設計文書 2 本・CLAUDE.md・MCP の実装とテストを読んだ。テストは実行していない。open の [PR 37](https://github.com/kuboon/idobata-bot/pull/37)（デジタル庁デザインシステムでの見た目の変更）は中身を読んでいない

## Observations

### 1. いどばた本体は 2 つの独立したモジュール

いどばた本体の repo はモノレポで、**いどばたビジョン**（`vision/`）と**いどばた政策**（`policy/`）の 2 つのモジュールが入っている。どちらも単体で使え、組み合わせると「ビジョンで論点を整理 → 政策で具体的な施策を改善」と、課題の発見から施策の具体化までつながる。2 つの名前は内部の呼び名で、リリース時に変わりうると README にある。

| | いどばたビジョン | いどばた政策 |
|---|---|---|
| 何に使う | 個別テーマの「未来像」「方向性」を広く集め、論点を整理する | 公開された施策案（Markdown）を、市民の改善提案でブラッシュアップする |
| 利用者の操作 | テーマに対してチャットで自由に意見や質問を書く | 施策案を読み、AI と対話しながら考えを深め、改善提案の文案を整える |
| 出てくるもの | システムが意見を整理・グルーピングし、「重要論点」を抽出する | 改善提案が GitHub の Pull Request になり、議論・評価・merge を経て施策に反映される |
| 構成 | 利用者画面・管理画面・Node.js/Express + MongoDB・埋め込み用の Python サービス | フロントエンド・Node.js + PostgreSQL。GitHub 連携はバックエンドから直接行う |

既存の [[idobata]] は「AI による 1-on-1 の深掘り interview」として整理していた。これは主にビジョン側（チャットで聞き、論点を抽出する）にあたる。政策側は「文書への改善提案を PR にする」使われかたで、性質が違う。広聴AIの側から見ると次のように分かれる。

- ビジョンが出すのは、チャットで集めた意見と、そこから抽出した論点。広聴AIの地図と同じく「多数の声を整理する」層に近い
- 政策が出すのは、文書のどこをどう変えるかが付いた提案（PR）。広聴AIが前提とする短い自由記述とは形が違い、AI が整えた長文になりやすい（[meeting-cartographer-idobata-boundary-2026-06-30](https://nishio.github.io/kouchou-ai-developer-wiki/sources/meeting-cartographer-idobata-boundary-2026-06-30) と同じ注意）

### 2. idobata-bot は「いどばた政策」の系譜で、GitHub を使わない

[[idobata-bot]] は [[kuboon]] の個人 repo で、文書への意見募集サービスの proof of concept。設計文書は自分を「いどばた政策」と比べて説明している。

- **GitHub（PR・diff・履歴）を裏側に使わない**。文書の版と差分を自前の DB（Cloudflare D1）で持つ。将来 Markdown 以外（PDF・スライド）でも意見を募れるようにするため。版は募集中に随時変えるものではなく、オーナーが区切りでリリースするものとする
- 読者は文書を読み込んだ AI と対話し、意見を定型（対象の段落・立場・タイトル・本文）にして投稿する。立場は懸念・提案・支持・質問・反対の 5 つ。対象は段落、文書全体、他の意見のいずれか
- **似た意見は投稿前に AI が示し、賛同や応答を勧める**。「重複は投稿前に防ぎ、投稿後にまとめない」。理由は、集めた後に AI で集約すると一部の意見が「黙殺」される懸念があるから

最後の点は、広聴AIが行う「集めた後の LLM による整理」への懸念をそのまま設計の理由にしている。広聴AIの側から見れば、どの意見も地図から消さないことを確かめる理由になる（[design-principles](https://nishio.github.io/kouchou-ai-developer-wiki/concepts/design-principles)）。

### 3. idobata-bot の構成

- Remix v3 + Deno。Cloudflare Workers 1 つに、静的ページと API（Worker）をまとめて出す。データは D1、AI は Workers AI（前段フィルタ Clef と、対話用の Qwen 系モデル）
- 認証は kuboon の IdP（id.kbn.one）。RP 側はセッションを持たず、ブラウザの DPoP 鍵に束縛した ID token を毎回検証する
- 文書は Markdown を remark のトップレベルのノードで段落に分ける（LLM は使わない）。段落 ID はオーナーが編集する Markdown に `<!-- #ID -->` の行で見え、版をまたいで同じ段落を指す。意見は段落 ID に付くので、新しい版にも引き継がれる
- 対話の履歴はブラウザにだけ置き、サーバーは保存しない。system prompt（指示文と番号付きの文書全体）を毎回同じバイト列で作り、同じ版を読む全員で prefix キャッシュが当たるようにしている
- 意見の機能は「文書の表示」「意見の投稿 UI」（JSR パッケージ `@kuboon/idobata-bot`）「意見の管理 API」の 3 つに分け、将来は他サイトのページに投稿 UI を組み込めるようにする計画

### 4. 文書オーナー向けの remote MCP

[PR 36](https://github.com/kuboon/idobata-bot/pull/36) で `/mcp` に、文書オーナーが自分の AI から管理操作をするための remote MCP サーバーが入った。読者向けの操作（投稿・賛同）は出さない。

- **認証は OAuth 2.1 で、このサーバーはリソースサーバー**。token が無ければ `401` と `WWW-Authenticate` で RFC 9728 のメタデータを指し、メタデータが認可サーバー（IdP）を示す。MCP クライアントは IdP でサインインし、access token を Bearer で送る
- token は IdP の JWKS で署名を確かめ、`typ: at+jwt`（Web のセッション用 token を流用させない）と、`aud` がこのサーバーの `/mcp` であること（RFC 8707）を確かめる。`sub` を Web と同じ userId として使う
- 公式 SDK の `createMcpHandler` で、リクエストごとにサーバーを作る stateless な形。Workers でそのまま動く
- ツールは 11 個（自分の文書の一覧・取得・登録・設定変更、次の版の下書きの取得・保存・破棄・リリース、非表示も含む意見の一覧、非表示・再表示（理由は必須で公開）、前段フィルタが弾いた件数）。どれも Web API と同じ関数を呼び、オーナーかどうかも同じ関数で確かめる。開発ルールに「Web で管理操作を足したら、MCP にも足す」とある
- テストは公式の MCP クライアントで、ローカルの鍵で作った token を使って通しで書いている（別人の token ではオーナー専用のツールが全部拒否されることも確かめている）

広聴AIでは [server-admin-api-and-mcp-2026-11-25](https://nishio.github.io/kouchou-ai-developer-wiki/analyses/server-admin-api-and-mcp-2026-11-25) が、MCP を「まず stdio で参照だけ」とし、remote にする段階で利用者・クライアントごとの認証と権限を設計するとしている。idobata-bot は、その remote の段階を外部 IdP の OAuth で実装した具体例として読める。

## Open Questions

- いどばた政策（PR）と idobata-bot（自前 DB）で集めた提案を、広聴AIで分析する入力にする場合、段落 ID・立場・賛同数のような構造をどこまで使えるか。短い自由記述と同じ扱いでよいか
- 「投稿前に重複を防ぐ」設計と、「集めた後に地図にする」広聴AIを組み合わせるとき、賛同の数を地図にどう反映するか

## Updates

- 2026-12-21: 広聴AI 開発者Wiki から idobata-developer-wiki に移した
