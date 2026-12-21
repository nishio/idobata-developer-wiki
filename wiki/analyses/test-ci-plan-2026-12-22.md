---
title: "大きな変更の前にテストと CI を固める計画 2026-12-22"
type: analysis
summary: "本家のテストと CI の今の状態（CI は lint・型検査・vitest の 1 本。テストは 47 件ですべて通るが、ビジョンの本体の controllers・workers・画面には 1 件も無く、backend の型検査も JavaScript を見ていない。DB・Docker・API・画面は確かめていない）と、大きな変更（kasseika のビジョンを入れる、TypeScript に移す）の前に固める順番の案。中身を置き換えても使い続けられる、API と画面を外から叩くテストを先に書く"
sources:
  - maintenance-status-2026-12-21.md
  - fork-backport-options-2026-12-21.md
  - local-trial-2026-12-21.md
  - gotchas.md
---

# 大きな変更の前にテストと CI を固める計画 2026-12-22

nishio「大幅な変更をする前にテストや CI をしっかりさせたいね」（2026-12-22）。ここで言う大きな変更は、kasseika のビジョンを本家に入れる案と、本家の backend を TypeScript に移すこと（[[fork-backport-options-2026-12-21]]）。

## 今の状態（本家 0a2758f、2026-12-21）

- CI は `.github/workflows/check.yml` の 1 本。push と PR で `npm ci` と `npm run check`（Biome の lint、`tsc --noEmit`、vitest）を走らせる。Node の版は指定していない（`actions/setup-node` に `node-version` が無い）
- テストは少ない。ビジョンの backend に `services/llmService.test.js`（既定のモデル名）と `tests/socketService.test.js`、政策に 3 本。ビジョンの利用者画面と管理画面は 0 本で、`vitest run --passWithNoTests` で通っている。LLM を差し替える `tests/mockLlmService.js` はある
- CI が確かめていないこと:
  - DB に触れる動き。mongoose 9 の破壊的変更も `npm run check` では見つからなかった（[[gotchas]]、[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519)）
  - Docker のイメージが起動すること。production ステージが起動しない不具合は [PR 523](https://github.com/digitaldemocracy2030/idobata/pull/523) で直ったが、CI では見ていない。依存の置き場所の違いでコンテナから見えなくなる不具合も、イメージを起動しないと分からない（[[gotchas]]）
  - API の認可と、画面を通した一連の流れ（テーマ作成 → チャット → 抽出 → 重要論点 → レポート。[[local-trial-2026-12-21]] で人が通した）
  - 既定の LLM モデルが提供を終えていないか（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）

## テストの中身（2026-12-22 に読んで走らせた）

本家 0a2758f を `git archive` で `work/` の外に出し、node 20 のコンテナで `npm ci` と `npm run test`・`typecheck`・Biome を走らせた。すべて通った（5 つの workspace で 47 件）。

| workspace | テスト | 何を確かめているか |
|---|---|---|
| `policy/frontend` | `src/lib/github.test.ts`（19 件） | GitHub API の読み取りの client（成功、404、rate limit、Base64 の decode）。fetch は mock |
| `policy/backend` | `src/github/paths.test.ts`（6 件）、`src/utils/logger.test.ts`（6 件） | 対象のフォルダの下に限るパスの組み立て（`..` で外に出られないこと）と、ログの接頭辞 |
| `vision/idea-discussion/backend` | `services/llmService.test.js`（12 件） | LLM を呼ぶ関数の包み（JSON の取り出し、空の応答、エラー）。OpenAI の SDK は mock。既定のモデル名 `google/gemini-2.5-flash` を期待値に書いている（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) で既定を変えるとここも変わる） |
| 同 | `tests/socketService.test.js`（4 件） | Socket.IO で抽出の結果を部屋に流す関数。`server.js` の `io` は mock |
| `vision/frontend` | 0 件 | `--passWithNoTests` で通る |
| `vision/admin` | 0 件 | 同上（vitest と jsdom の設定はある） |

分かったこと:

- **ビジョンの本体は何も検査されていない**。backend の controllers（13 本、約 2,900 行）、workers（8 本、約 1,700 行。抽出・重要論点・レポートの生成）、models（21 本）、routes には 1 件もテストが無い。利用者画面（TypeScript 99 本）と管理画面（30 本）も 0 件
- **backend の型検査は実質何もしていない**。`tsconfig.json` が `allowJs: true`・`checkJs: false` なので、`tsc --noEmit` は TypeScript の 6 本しか見ない。JavaScript の本体は型の検査も受けていない
- **使われていないテストの部品がある**。`tests/mockLlmService.js`（LLM を差し替える mock）はどこからも読まれていない。`tests/socketTest.js` は Jest で書かれ、名前も `*.test.js` の形でないので vitest に拾われない。`tests/runSocketTest.js` は手で走らせるスクリプト
- いどばた政策の方がテストは多いが、保守しない方針（[[maintenance-status-2026-12-21]]）

## 考え方: 中身を置き換えても使えるテストを先に

kasseika のビジョンを入れても、TypeScript に移しても、backend の中身は置き換わる。backend の内部の関数への JavaScript の単体テストは、そのとき捨てることになる。HTTP の API や画面を外から叩くテストなら、中身が替わってもそのまま「振る舞いが変わっていないか」の検査として残る。だから、外から叩くテストを先に書く。

## 順番の案

どれも本家の中だけで完結する（他の人の返事を待たない）。

1. **CI の土台**: Node を 20 に固定する（Docker と lockfile の形式に合わせる。[[gotchas]]）。main への merge の前に check を必須にする（branch protection）
2. **API のテスト**: CI で MongoDB を立て、LLM は `mockLlmService` で差し替えて、主要な API を外から叩く。テーマの作成、チャット、抽出、重要論点の生成、管理者の認可。[Issue 519](https://github.com/digitaldemocracy2030/idobata/issues/519) もこれで満たす
3. **起動の確認**: CI で Docker のイメージをビルドし、ビジョンのサービス（`frontend idea-backend mongo admin`）を compose で起動して応答を見る
4. **画面を通した確認**: [[local-trial-2026-12-21]] の流れを、LLM を差し替えて Playwright で自動化する
5. **モデルの提供終了の検知**: OpenRouter のモデル一覧はキー無しで取れる。既定のモデルが一覧にあるかを、定期実行のワークフローで確かめる

1 と 2 が先。3〜5 は 1・2 の後ならどの順でもよい。

## Open Questions

- API のテストで MongoDB をどう立てるか（CI の service container か、mongodb-memory-server か）
- いどばた政策（`policy/`）にどこまでテストを足すか。政策は保守しない方針なので、ビルドが通ることの確認だけにするか

## Updates

- 2026-12-22: 初回作成
- 2026-12-22: 「テストの中身」の節を足した（テストのファイルを読み、node 20 のコンテナで走らせた）
