# 取り下げた論点の文を伏せる画面の確認（Issue 596）

API の応答を差し替えて、参加者の画面（PC・スマホ）と管理画面を開く。backend は要らない。対象は PR のブランチ `feat/vision-redact-withdrawn`。人名は架空のもの。

```sh
node serve.mjs <clone>/vision/frontend 5596 <一時フォルダ1> &
node serve.mjs <clone>/vision/admin 5597 <一時フォルダ2> &
NODE_PATH=<playwright のある node_modules> node check.cjs
```

2026-12-25 の結果: 13 項目すべて OK。伏せた文が API の応答に出ないことは、本家の `tests/integration/questionRedaction.test.ts` が確かめる。
