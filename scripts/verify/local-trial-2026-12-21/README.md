# いどばたビジョンと idobata-bot の手元での試用（2026-12-21）

`wiki/analyses/local-trial-2026-12-21.md` の画面操作に使ったもの。環境の起動の仕方は、そのページの「起動」にある。当時の記録で、動かし直してはいない。

| ファイル | 内容 |
|---|---|
| `admin.js` | 管理画面でログインし、テーマを作る |
| `front.js`・`chat2.js` | 利用者画面でテーマを開き、チャットで発言する |
| `gen.js` | 管理画面で重要論点を生成する |
| `rep.js`・`vis.js` | レポートの生成ボタンを押す。`vis.js` は「更新する」が前に選んだ論点に効く不具合（Issue 518）を見る |
| `q.js` | 重要論点のページを開き、画面の写しを撮る |
| `seed_bot.ts` | idobata-bot の手元の DB に文書を 1 つ入れる（Deno。引数は repo の場所） |
| `bot.js` | idobata-bot の文書のページと「AI と対話する」を操作する（引数は文書の ID） |

- 使うもの: Playwright（Node.js）。Chromium の場所は当時の機械のもの（`~/.cache/ms-playwright/chromium-1248/chrome-linux-arm64/`）
- テーマや論点の ID（`6b28…`）は当時の DB のもの。自分の DB の ID に替える
- パスワードは手元のコンテナだけで使った見本の値
