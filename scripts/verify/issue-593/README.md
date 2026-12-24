# Issue 593 の動きを確かめるスクリプト

いどばたビジョンを本番用の compose で手元に立て、偽の LLM をつないで、[Issue 593](https://github.com/digitaldemocracy2030/idobata/issues/593)（重要論点を 1 件ずつ公開・追加・取り下げ）をブラウザで操作して確かめる。管理者の操作のたびに、参加者に見える論点を API で突き合わせ、取り下げた論点と理由は参加者の画面でも見る。

```sh
scripts/verify/issue-593/run.sh          # 確かめた commit（8b9742a、2026-12-25）で
scripts/verify/issue-593/run.sh main     # 今の main で（PR 595 は 2026-12-25 に merge 済み）
```

要るもの・ポート・作業場所・後片付けは [issue-511-275](../issue-511-275/README.md) と同じ（作業場所は `work/verify-593/run`）。NG が 1 つでもあれば終了コードは 1。`8b9742a` では 12 項目すべて OK だった。

`admin.png` と `participant.png` は、論点を 1 件取り下げた直後の管理画面と参加者の画面。

確かめていないこと: 本物の LLM での生成と、クラスタリング方式での散布図の表示。
