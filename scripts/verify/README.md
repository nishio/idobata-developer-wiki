# 本家の動きを確かめたスクリプト

wiki や PR に書いた結果の裏付け。1 件 1 フォルダ。

| フォルダ | 何を確かめたか | そのまま動くか |
|---|---|---|
| [issue-653](issue-653/) | チャットの入力欄の文字数の知らせと、1 日の回数の上限の文 | README のとおり動く（playwright が要る。backend は要らない） |
| [persona-simulation-2026-12-29](persona-simulation-2026-12-29/) | 架空の人 12 人がいどばたを知って試すまでと、架空の会 4 つ（主催者 4 人・参加者 28 人） | 動く（Docker・playwright・Claude Code が要る） |
| [llm-check-2026-12-25](llm-check-2026-12-25/) | 本物の LLM で、論点まとめの重複・名前の呼びかけ・ボタンからの誤抽出・変えたプロンプト | 動く（OpenRouter のキーと 1Password が要る） |
| [issue-512-hide-opinion](issue-512-hide-opinion/) | 非公開にした意見が、参加者の画面・公開の API・AI への入力に残らないこと（PR 635） | 動く（`up.sh` と `check.cjs`。playwright が要る） |
| [audit-2026-12-28-hidden-opinions](audit-2026-12-28-hidden-opinions/) | 意見を非公開にしても同じ内容が残る 3 つの場合の再現と、直した後の画面（PR 636） | README のとおり動く（再現には `8ae5aa7` と `v2.0.0` の 2 つの作業ツリーが要る） |
| [opinion-hiding-mutation](opinion-hiding-mutation/) | 意見の非公開（PR 635）のコードを 1 か所ずつ壊して、テストが落ちるか | mutation test は README のとおり動く。PBT は PR 639 より後の `main` で動く |
| [quint-order](quint-order/) | 裏で走る抽出・結び付け・論点の作り直しの順序を Quint で調べ、見つけた 3 件を実コードで再現 | 動く（`check.sh`。Java が要る）。再現は README のとおり |
| [pr-633-empty-debate-summary](pr-633-empty-debate-summary/) | 論点まとめが空になったことが、管理画面に出るか（PR 633） | README のとおり動く（playwright が要る。backend は要らない） |
| [v2-llm-walkthrough](v2-llm-walkthrough/) | v2.0 の前に、会話からレポートまでを本物の LLM で通す | 動く（1Password が要る。`FAKE=1` なら要らない） |
| [docs-clone](docs-clone/) | 本番の手順どおりに clone して起動し、管理者を作れるか | 動く（`run.sh`） |
| [footer-illustration](footer-illustration/) | イラスト要約の上側が切れないことと、フッターの文字（PR 621） | README のとおり動く |
| [v2-combined-prs](v2-combined-prs/) | PR 611・613〜616 を合わせた状態で、本番用の構成が動くか | 動く（`check.cjs`） |
| [pr-612-1password](pr-612-1password/) | 1Password から渡した秘密の値で起動できるか | 動く（1Password が要る） |
| [issues-204-221-275](issues-204-221-275/) | 会話の始め方の案内、論点まとめの節の順番、意見への反応の件数 | 動く（`run.sh`） |
| [report-markdown](report-markdown/) | 論点まとめ・意見まとめの Markdown のコピーと保存（PR 613） | 動く（`run.sh`） |
| [issues-215-217-339](issues-215-217-339/) | 意見一覧の Markdown、レポートの作成日時、読み上げ用の名前（PR 630〜632） | 動く（`run.sh`） |
| [transparency-toggle](transparency-toggle/) | プロンプトとモデルを参加者に見せるかの切り替え（PR 611） | 動く（`up.sh` と `check.js`） |
| [issue-203-339](issue-203-339/) | チャットの Markdown の表示と、利用者画面のアクセシビリティ。Issue 336・477・217 が main で直っていること | 動く（`run.sh`） |
| [issue-511-275](issue-511-275/) | Issue 511・275 の画面の動き | 動く（`run.sh`） |
| [theme-status-migration](theme-status-migration/) | v1.0 から `main` に移すと、古いテーマが下書きになること | 動く（`run.sh`） |
| [local-trial-2026-12-21](local-trial-2026-12-21/) | いどばたビジョンと idobata-bot の手元での試用 | 当時の記録。環境と ID を合わせる必要がある |
| [grounded-summaries](grounded-summaries/) | 本物の LLM で、まとめ 3 種に意見に無いことが混ざる量を、変更の前後で比べる（PR 623） | 動く（1Password が要る。`LLM_CHECK_FAKE=1` なら要らない）。費用は 1 回 $0.9 ほど |
| [llm-question-count](llm-question-count/) | 本物の LLM で、重要論点の個数と形、意見との結び付けを、変更の前後で比べる（PR 617） | LLM のキーが要る。費用は 1 回 $0.3 ほど |
| [withdrawn-comments-reactions](withdrawn-comments-reactions/) | 取り下げた論点のコメント一覧で、反応のボタンが出ないこと | README のとおり動く |
| [issue-596-redact](issue-596-redact/) | 取り下げた論点の文を伏せたときの、参加者の画面と管理画面 | README のとおり動く |
| [issue-19-ogp](issue-19-ogp/) | SNS で共有したときの画像の作り方と、nginx の設定の確認 | 同上 |
| [pr-525-node24](pr-525-node24/) | node 24 で参加者 3 人の流れが通ること | 当時の記録。同上 |
| [pr-541-default-models](pr-541-default-models/) | 既定の LLM モデルの置き換え | 当時の記録。同上 |
| [v1.0-walkthrough-2026-12-22](v1.0-walkthrough-2026-12-22/) | v1.0 を出す前の、画面を通した確認 | 当時の記録。同上 |
| [pr-542-footer](pr-542-footer/) | フッターがチャットの入力欄に重なる不具合 | 当時の記録。同上 |
| [pr-544-ime-and-buttons](pr-544-ime-and-buttons/) | 変換を確定する Enter と「イラストまとめ」のボタン | 当時の記録。backend は要らない |
| [quint-lean-2026-12-29](quint-lean-2026-12-29/) | 生成物の版・ロックの期限切れの Quint のモデルと、抽出の直列化の Lean の証明 | 途中で終えたものが多い。結果の出たものは README の表のとおり |
| [races-2026-12-29](races-2026-12-29/) | 管理者の操作が同時に重なったときの競合（テーマの更新、緊急修正、降格）の Quint のモデルと再現テスト | 動く（`check.sh`）。再現テストは、直した後は落ちる |
| [forks-2026-12-29](forks-2026-12-29/) | 本家の fork の全ブランチを手元に集め、独自の commit を持つものを探す | 動く（`scan.sh`）。結果は動かした日で変わる |
| [forks-2026-12-20](forks-2026-12-20/) | 本家の fork の調査 | `gh` にログインしていれば動く作り。結果は動かした日で変わる |

「当時の記録」のものは、2026-12-24 に一時フォルダから移した。ID やパスは当時のままで、動かし直してはいない。
