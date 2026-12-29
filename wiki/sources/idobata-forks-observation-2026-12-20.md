---
title: "いどばたの公開 fork の観測 2026-12-20"
type: source
summary: "いどばた本体の直接の fork 52 件のうち、fork 後に push のあった 28 件の全ブランチを本家 main と比べた記録。本格的に枝分かれした kasseika（組織内研修向けにビジョンを深掘り。最小寄与人数・参考資料・クラスタリングで論点）と samboofficeota-hue（教育・地域向けに新製品を探る。広聴AI連携・AI メンバーとの会議室・ひとりいどばた）を中心に、fork どうしが別々に解いている共通の問題を整理"
last_checked: 2026-12-20
coverage: "GitHub API で digitaldemocracy2030/idobata の直接の fork 52 件と、push のあった 28 件の全 136 ブランチの本家 main との比較（2026-12-20）。kasseika/idobata（main 74e0440、2026-12-18）と samboofficeota-hue/idobata（main 6b9d588、2026-11-18）は clone してコード・docs・Issue を読んだ。他の fork はコミット一覧だけを見た。どの fork のコードも実行していない"
sources:
  - idobata.md
  - idobata-bot.md
  - idobata-and-idobata-bot-repos-2026-12-11.md
---

## Freshness

2026-12-20 に GitHub の状態を読んだ。

- 本家 [digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata) の直接の fork は 52 件。そのうち fork 後に push のあった 28 件について、全ブランチ（136 本）を本家 main と compare した。`ahead` は本家 main に無いコミットの数
- 2 件は clone して読んだ: [kasseika/idobata](https://github.com/kasseika/idobata)（main `74e0440`、2026-12-18）と [samboofficeota-hue/idobata](https://github.com/samboofficeota-hue/idobata)（main `6b9d588`、2026-11-18）。他の fork はコミット一覧とメッセージだけを見た
- squash merge で本家に入った PR のブランチも `ahead` に数えられる。2025-05 頃の `devin/*` ブランチ（ttizze・tahashika0712・itoz など）は、本家への PR 用だったと見られるので外した
- fork の孫（fork の fork）は数えていない

## Observations

### 1. 本格的に枝分かれした fork

| fork | ahead | 期間 | 方向性 |
|---|---|---|---|
| **kasseika/idobata** | 203 | 2026-03〜12-18（活発） | 組織内の少人数研修で使い続けるための、いどばたビジョンの深掘り版。いどばた政策は削除。バックエンドを全面 TypeScript 化。最小寄与人数、参考資料、クラスタリングで論点を作る方式、「その他の意見」、透明性ページ、承認制の本番反映（§2） |
| **samboofficeota-hue/idobata** | 231 | 2025-09〜2026-11 | 教育と地域での実践（高校の授業、市のアンケートの取り込み）。いどばたを土台に新しい製品を探る。広聴AI連携、AI メンバー 3 体との「いどばた会議室」、一人用の「ひとりいどばた」（§3） |
| **KKA-KBS/idobata** | 13 | 2026-11〜12-17 | AWS での企業・団体向け。mongoose plugin でマルチテナント、ALB の OIDC で利用者を識別、S3、LiteLLM 経由の LLM、個人情報・誹謗中傷への対応。別のプラットフォームに組み込む前提 |
| **tahashika0712/idobata** | 11 | 2026-11〜12 | VRChat ワールドとの連携（ワールドの状態を受ける API、レポートを PNG で配信）、プロンプトインジェクション対策、音声入力 |
| **kosuke-miyagi/idobata** | 9 | 2026-06〜07 | いどばた政策だけを動かし（他は compose の profiles で止める）、生徒会選挙の背景知識を AI に与える |
| yama36/idobata | 3 | 2026-03〜08 | 中学校の授業向けに政治色を抜く。常設クラウド運用の設計 |
| orca-k46/idobata | 21 | 2025-09〜10 | 文書管理とナレッジグラフ（別アプリに近い） |
| MORI-cloud-ux / shinya-chigita / 101ta28 / ota-dd2030 / yukihoz | 2〜28 | 2025-09〜2026-09 | 主に Railway / Vercel / Cloud Run へのデプロイ調整と小さな UI 変更 |
| blu3mo/idobata | 1 | 2025-08 | LLM の接続先を Azure OpenAI にする 1 コミット |

どの fork も、本家への PR・Issue はほぼ出していない（kasseika・samboofficeota-hue は 0 件）。→ 2026-12-29 の訂正: yama36 は [Issue 484〜492](https://github.com/digitaldemocracy2030/idobata/issues/484) を、101ta28 は [PR 497](https://github.com/digitaldemocracy2030/idobata/pull/497) を出していた。

### 2. kasseika/idobata — 組織内研修向けにビジョンを深掘り

実質は mtane0412 の 1 人開発（203 コミット中 170。残りは Dependabot）。本家の 2026-02-18 の commit から分かれ、その後の本家の 17 コミット（vision / policy の再編を含む）は取り込んでいない。用途は 6〜20 人の企業研修で、Issue に「依頼企業の担当者」「人事評価に使わない」と書かれている。PR ごとに根拠と完了条件を書いた Issue を立て、コード冒頭に目的・仕様・注意のコメントを書く決まりがある。

**最小寄与人数（k）**（Issue [137](https://github.com/kasseika/idobata/issues/137) ほか）

- 根拠の実験: 擬似社員 20 人のデータで、文体から書き手を推定した（文字 n-gram の TF-IDF + ロジスティック回帰）。1 位で当たった割合は、原文 44.2%、現行の課題抽出（二文構成への書き換え）後 13.3%、抽出時に匿名化を指示しても 10.0%。偶然なら 5%、事前に決めた合格基準は 7.5% 以下で、どれも満たさなかった。残る手がかりは主に部署に固有の話題と見ている
- 比べた既存製品の閾値: Qualtrics EX は既定 5、Wevox は 3 名以上、Culture Amp は設定可能
- 対策の第 1 層: k が有効なテーマでは、個々の課題文・解決策文を参加者に返さない（リアルタイム配信やチャットの参考意見からも除く）
- 第 2 層: 寄与した人数（異なる userId）が k 以上の重要論点だけを出す。関連度 0.8 未満のリンク、インポート由来、userId の無いものは数えない。判定は常に「隠す」側に誤るようにする
- 管理者も脅威モデルに含め、原文やチャットを返す管理 API を k 有効時は拒否する。k は下書きの間しか変えられない
- 生成物の検査: 引用しないよう指示しても 13 件中 9 件で原文が混ざった、という実験を根拠に、20 文字以上の原文一致を検査し、最大 3 回まで再生成、それでも混ざれば保存しない
- 自覚している限界: 同じ人が複数の端末で参加すると別人として数える

**参考資料**

- PDF・docx・txt・md からテキストだけを抽出して保存する（原本は残さない）。合計 10 万字以下なら全文を system に入れ、超える場合は LLM が作った「ソースガイド」（概要）と目次を渡し、AI が検索・読み取りのツールで調べる（上限 100 万字）
- ソースガイドは管理者が確認・確定してから公開する。回答中の引用から資料の該当段落を示し、資料の変更履歴を透明性ページで公開する

**重要論点の作り方と扱い**

- 生成した論点はまず下書きにし、管理者がまとめて公開・破棄する。公開後は理由を書いて取り下げ、参加者には読むだけの形で残す
- **クラスタリング方式**（Issue [277](https://github.com/kasseika/idobata/issues/277)）: 課題の最初の 1 文を埋め込み、「広聴AIの階層クラスタリングの手順を参考に独自に実装」（コードは流用していない、とファイル冒頭にある）。正規化 → UMAP（2 次元）→ KMeans → 重心を Ward 法で統合し、個数は広聴AIの推奨式 `max(2, min(10, round(n^(1/3))))`。書き手が k 人以上（k が無ければ 3 件以上）のクラスタごとに論点を 1 つ作り、根拠の課題を記録して散布図で確かめられる。Issue には「広聴AIは AGPL-3.0、いどばたは GPL-3.0。手法を参考に独自に実装し、コードを流用する場合は事前に互換性を確認する」とある。比較実験（広聴AI方式・埋め込みに直接 Ward 法・HDBSCAN）も repo に置いている
- **その他の意見**: どの論点にも関連度 0.8 以上で結び付かなかった課題を要約して残す（少数意見が落ちないように）

**運用の作り**

- テーマは draft → active → closed → archived。active 以外では書き込みを拒否。プロンプトと k は draft の間だけ変更でき、実施中の変更は理由を必須にした別の API で行い、変更前後を公開記録に残す
- ステージごとの既定モデルとプロンプトをテーマ単位で上書きでき、使ったプロンプト・モデル・変更履歴を透明性ページで見せる
- LLM は OpenRouter に統一し、キーは管理画面から設定して暗号化して DB に保存。利用量と上限到達を管理画面に出す。候補モデルを自動採点するスクリプトで、既定モデルを安いものに見直した
- 認可の修正（Issue [135](https://github.com/kasseika/idobata/issues/135)・[143](https://github.com/kasseika/idobata/issues/143)）、入力の型検証、レート制限（研修では参加者が同じグローバル IP から来るので「IP × userId」で数える）、閲覧専用ロール
- VPS で docker compose。CI がイメージを push し、本番 environment の承認後にタグを付け替えて反映する。Dependabot のパッチ・マイナー更新は自動 merge（本番反映が承認制なので止められる）

### 3. samboofficeota-hue/idobata — いどばたを土台に新しい製品を探る

本人のコミット 185 件と Claude Code のコミット 45 件。本家の 2025-09-06 の commit から分かれた。いどばた政策は残している。デプロイ先は何度か移り、その試行錯誤の md / sh が repo のルートに多数残っている。LLM も OpenAI → Anthropic → OpenAI と移った。

**本体への変更**: チャットのプロンプトの全面的な見直し（返答を短く、最後にまとめる、論点ごとに立場を分ける）、「みんなのアイディア」の生成、意見まとめのダウンロード、高校の授業中に参加状況を見るスクリプト、市のアンケート 150 件の取り込み。2026-10 に外部の監査で指摘された 9 件に対応し、対応内容を `docs/セキュリティ対策_2026-10.md` にまとめている。

**広聴AI連携**（2026-10-04）: いどばたのバックエンドが広聴AIの管理 API（`/admin/reports` の作成・状態・設定・公開範囲・削除）を中継する。管理キーはバックエンドだけが持ち、ブラウザに渡さない。管理画面でレポートの一覧・詳細・分布図を見られ、利用者向けサイトからの新規分析はパスワードで保護する。

**いどばた会議室**

- 出発点は、マンションの理事会・PTA・町内会のような「60 分・10〜20 人・宿題はやってこない」会議の設計。v2 で「1 人で 20 分・10 工程を、AI メンバー 3 体と」に変わった
- 芯は「力関係のないところで自分の意見を作り切ってから、人どうしで話す」。AI は結論を出さず、決めるのは本人
- AI メンバーは肯定派・否定派・未定派の 3 体。性格の芯（固定）、経験と感情（いどばたで集まった実際の声から作る）、論点の軸ごとの判断（新しい情報を聞いたときだけ変わる）の 3 層で作る
- **足す層**: いどばた本体のデータは読むだけで、「声のプロフィール」（立場・根拠・理由）と「テーマの 3 軸」（合意と対立の軸）を別のコレクションとして重ねる。元の文のハッシュで差分だけ作り直す。既定では動かない
- プロンプトは「変わらない先頭 → その会で固定するもの → 履歴 → 毎回変わる末尾」の順に並べ、キャッシュを効かせる
- Google カレンダーと Meet の文字起こしの取り込み、音声入力もある。実装状況の文書（2026-10-19）には「本物の AI ではまだ一度も動かしていない」とある

**ひとりいどばた**（2026-11）: 話すだけで考えが付箋になり整理されていく一人用のボード。AI は聞き役と書記で、決めるのは本人。先行事例の調査、3 人のレビュー役によるプロンプトレビュー、試作の HTML まで。

### 4. fork どうしが別々に解いている問題

- **LLM の接続先の差し替え**: Azure OpenAI（blu3mo）、LiteLLM（KKA-KBS）、OpenAI / Anthropic（samboofficeota-hue）、OpenRouter に統一してキーを管理画面から設定（kasseika）、モデルを環境変数で指定（kosuke-miyagi）。本家は [PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504)（[Issue 500](https://github.com/digitaldemocracy2030/idobata/issues/500) への対応）でモデル名を環境変数にしただけ
- **提供終了したモデルの置き換え**: kasseika、tahashika0712、本家 PR 504 がそれぞれ別に対応
- **管理画面に非アクティブなテーマが出ない**: kasseika が直した。本家 PR 504 は応答に `isActive` を足したが、一覧の絞り込みは残っている
- **利用者の識別と認可**: kasseika はログイン必須モードと閲覧専用ロール、KKA-KBS は ALB の OIDC、samboofficeota-hue は署名付きの利用者トークン。どれも本家に戻っていない
- **教育での利用**: 高校の授業（samboofficeota-hue）、中学校の授業（yama36）、生徒会選挙（kosuke-miyagi）
- **意見の黙殺を防ぐ**: kasseika の「その他の意見」。[[idobata-bot]] の「投稿前に重複を防ぎ、投稿後にまとめない」も同じ動機（[[idobata-and-idobata-bot-repos-2026-12-11]]）
- **AI は決めない**: samboofficeota-hue の会議室とひとりいどばた、idobata-bot の「AI は投稿しない」

## Open Questions

- fork の成果（kasseika の認可修正・レート制限・最小寄与人数・参考資料、KKA-KBS のマルチテナント）を本家に戻す経路が無い。本家の機能の変更は 2026-07-03 の PR 505 が最後で（その後は 12-20 の依存更新だけ）、fork 側も本家に PR を出していない。→ kasseika 版は 2026-12-23 に [PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) で本家に入った（最小寄与人数は除く。[[idobata-main-changes-2026-12-23]]）。KKA-KBS のマルチテナントは入っていない
- kasseika は本家の vision / policy 再編を取り込んでいない。差分は 716 ファイルで、本家に戻すなら機能ごとに切り出す必要がある。→ 切り出さず、`vision/` をまとめて置き換えた

## Updates

- 2026-12-20: 初回作成
- 2026-12-20: 広聴AI本体の fork も同じ日に観測した（[kouchou-ai-forks-observation-2026-12-20](https://nishio.github.io/kouchou-ai-developer-wiki/sources/kouchou-ai-forks-observation-2026-12-20)）。KKA-KBS は広聴AIでも AWS でのマルチテナント化を進めていて、101ta28 は広聴AIのほうで複数ユーザー化と監査記録を作っている
- 2026-12-20: fork の分岐点を、初代から作り直した派生までまとめて樹形図にした（[[idobata-lineage-2026-12-20]]）
- 2026-12-21: 広聴AI 開発者Wiki から idobata-developer-wiki に移した
- 2026-12-21: 「PR 500」を PR 504 に直した（500 は Issue。PR 504 がそれに対応した）
- 2026-12-24: 比較に使ったスクリプトと fork の一覧を [scripts/verify/forks-2026-12-20](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/forks-2026-12-20) に置いた
- 2026-12-29: kasseika 版が本家に取り込まれたことを Open Questions に書いた
- 2026-12-29: 本家への PR・Issue の記述を訂正した。v2.0.0 の後の見直しは [[fork-ideas-2026-12-29]]
