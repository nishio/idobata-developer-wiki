# 論点まとめが空になったことが、管理画面に出るか

[PR 633](https://github.com/digitaldemocracy2030/idobata/pull/633) の画面を、ブラウザで確かめる。API の返事は台本の中で差し替えるので、backend・DB・LLM は要らない。

「更新する」を押し、「論点まとめの結果を再読み込み」を押すと、その行が「まだありません」から「空（合意点・対立点なし）」に変わることを見る。変わらなければ失敗で終わる。

```sh
# 本家の clone で。ポートは空いているものを選ぶ
(cd vision/admin && VITE_API_BASE_URL=http://localhost:5290 npx vite --port 5290 --strictPort) &
BASE=http://localhost:5290 OUT=out.png node check.cjs
```

- `playwright` が要る。別の場所にあるときは `PLAYWRIGHT` に、ブラウザの実行ファイルは `CH` に渡す
- 差し替えていない API は 404 を返すので、モデルと散布図の所には読み込みの失敗が出る
