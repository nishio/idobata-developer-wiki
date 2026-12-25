# 本物の LLM での確認（Issue 221・262、PR 606・610）

本番と同じコードで、直す前と後の LLM の出力を比べる。OpenRouter を約 200 回呼び、費用は $0.22 だった。$1 を超えると残りを止める。

```sh
# <clone> は、root で npm ci を済ませた idobata（main の 95baeaa 以降）。Docker と 1Password CLI が要る
scripts/verify/llm-check-2026-12-25/run.sh <clone>
LLM_CHECK_FAKE=1 scripts/verify/llm-check-2026-12-25/run.sh <clone>   # LLM を呼ばずに台本だけを確かめる
```

- キーは、1Password の保管庫 `idobata` の、項目 `openrouter-eval` か `dev` の `OPENROUTER_API_KEY` から読む。結果には残らない
- 入力は、本家の評価用データ（架空の市の路線バス）と、`llmCheck.ts` に書いた会話だけ
- 「直す前」は、名前の指示を送る直前に取り除く方法と、`97cefbb` の論点まとめのプロンプト（`old-debate-prompt.txt`）で再現した
- 結果の全文: `result.json`（`main` の `95baeaa`、2026-12-25）。まとめは wiki の `kasseika-merge-followup-2026-12-25`
