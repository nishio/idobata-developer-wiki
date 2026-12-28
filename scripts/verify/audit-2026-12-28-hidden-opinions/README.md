# 意見を非公開にした後に、同じ内容が残る 3 つの場合

本家の `main`（`8ae5aa7`）で起きることを再現した。直したのは [PR 636](https://github.com/digitaldemocracy2030/idobata/pull/636)。

## 再現（直す前）

本家の `8ae5aa7` と `v2.0.0` を、別々の作業ツリーに出して `npm ci` する。

1. `v2.0.0` の `workers/otherOpinionsGenerator.ts` を、`8ae5aa7` の backend に `workers/otherOpinionsGeneratorV200.ts` として置く
2. `main.audit.test.ts` を `8ae5aa7` の、`v2.0.0.audit.test.ts` を `v2.0.0` の `vision/idea-discussion/backend/tests/integration/audit.test.ts` に置く
3. それぞれの backend で、`8ae5aa7`、`v2.0.0` の順に走らせ、`RESULT` の行を読む（合否ではなく、出た値を見る）

```sh
AUDIT_EXPORT=/path/to/export.json npx vitest run tests/integration/audit.test.ts --silent=false
```

LLM は偽物。同意した人の会話から同じ内容が抽出される割合は、測っていない。

## 直した後の画面

`screen.cjs` は、管理画面の「内容を確かめてほしい意見」を見る。API の返事は台本の中で差し替えるので、backend は要らない。PR 636 のブランチで動かす。

```sh
(cd vision/admin && VITE_API_BASE_URL=http://localhost:5297 npx vite --port 5297 --strictPort) &
BASE=http://localhost:5297 OUT=out.png node screen.cjs
```

`playwright` が別の場所にあるときは `PLAYWRIGHT` に渡す。
