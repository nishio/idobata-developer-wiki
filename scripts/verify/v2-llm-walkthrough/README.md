# 本物の LLM での通しの確認（v2.0 の前）

会を開く人と参加者の手順を、本番用の compose と本物の LLM で、最初から最後まで通す。データは、本家の評価用の架空の市の路線バス（会話 8 本・取り込み 12 件）。

```sh
scripts/verify/v2-llm-walkthrough/run.sh            # 本家の main の最新。1Password から OpenRouter のキーを読む
FAKE=1 scripts/verify/v2-llm-walkthrough/run.sh     # LLM を呼ばずに、台本だけを確かめる
```

- 要るもの: Docker、1Password CLI（保管庫 `idobata` の `openrouter-eval` か `dev` に OpenRouter のキー）、空いているポート 18480・18481
- 時間: 起動に 1〜2 分。その後は、偽の LLM で約 50 秒。本物の LLM で約 4 分
- 費用: 約 0.18 ドル（2026-12-25 の実測）。段階の区切りごとに使った額を見て、3 ドル（`MAX_COST_USD` で変えられる）を超えていたら止める。額は OpenRouter のキー全体の利用額の差なので、同じキーをほかで使っていると混ざる
- 終わると（失敗しても）、コンテナとデータベースを消す。キーは結果にもログにも残さない
- 結果: `work/verify-v2-llm/data/` の `result.md`（読む用）・`result.json`・画面の画像・`visual-*.html`・`backend.log`。もう一度走らせるときは、先に `work/verify-v2-llm` を退避するか消す
- 処理ごとの費用: `python3 scripts/verify/v2-llm-walkthrough/usage_cost.py work/verify-v2-llm/data/backend.log`（単価は、動かしたときの OpenRouter のもの）

## 流れ

接続の設定 → テーマと参考資料 → 会話（1 人は実際の画面から）と取り込み → 意見の抽出 → 締め切り → 重要論点 → 結び付け → 論点まとめ・意見まとめ・イラスト要約・そのほかの意見 → 論点での会話、画面、Markdown → 10 万字を超える資料から探して答える

## 人が `result.md` を読んで見ること

機械の OK は「動いた」ことしか言わない。中身は人が見る。

1. AI の返事: 急かさず、短く、決めつけていないか。東京の天気の質問を、テーマの話に戻しているか
2. 抽出された意見: 本人が言っていないことが混ざっていないか
3. 重要論点: 似た論点が並んでいないか。意見に無い話が入っていないか
4. 結び付け: 論点と関係ない意見が混ざっていないか。結び付かなかった意見に、大事なものが無いか
5. 論点まとめ・意見まとめ: 意見に無いことを書いていないか。対立軸と対立点が重なっていないか
6. イラスト要約（`visual-*.html` と `question.png`）: 崩れていないか

確かめないこと: 埋め込みとクラスタリング、Azure OpenAI、Safari と Firefox。

結果（2026-12-25、`bc14684`）: NG は「関係ない質問（天気）が意見にならない」の 1 件。人が読んで見つけたことは wiki の `wiki/analyses/v2-release-2026-12-25.md` に書いた。
