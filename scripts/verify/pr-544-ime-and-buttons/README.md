# 変換を確定する Enter と「イラストまとめ」のボタンの確認（2026-12-22）

[PR 544](https://github.com/digitaldemocracy2030/idobata/pull/544) の裏付け。当時の記録で、動かし直してはいない。API は Playwright の中で偽の応答に差し替えるので、backend も LLM も要らない。

Safari の確定の Enter は、`keyCode` が 229 で `isComposing` が `false` のイベントを送って代用している。Safari の実機での確認は、これとは別に人の手で行った。

| ファイル | 当時の結果 |
|---|---|
| `vision-admin-policy.cjs` | ビジョンのチャットは 229 で送信されず、普通の Enter（13）で送信された。「イラストまとめ」は押した行の ID で送信された。論点のページからダウンロードのボタンが消えた。政策の部分だけは、入力欄が無効のままで失敗した |
| `policy-ime.cjs` | 上の政策の部分のやり直し。接続の状態も偽の応答にした。229 で送信されず、13 で送信に進んだ（名前を聞くダイアログが出た） |
| `failed-legacy-and-policy.cjs` | 失敗。古い画面 `/legacy` の入力欄が見つからなかった |
| `failed-legacy-open.cjs` | 上の原因を見たもの。`/legacy` は画面を開いた時点でエラーになる。そのため `ChatInput.tsx` の修正は、ブラウザでは確かめられていない |

## 動かし方

- `PW` に `playwright` パッケージの場所、`EXE` に Chromium の実行ファイルを入れる
- PR 544 の commit `b603e45` で、`VITE_API_BASE_URL=http://api.test` を付けて Vite を起動する。ポートは利用者画面 5273、政策の画面 5274、管理画面 5275。政策の画面には `VITE_USE_MOCK_GITHUB_CLIENT=true` も付ける
