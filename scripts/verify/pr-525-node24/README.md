# node 24 で参加者 3 人の流れが通ることの確認（2026-12-22）

[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) の動作確認に使ったもの。当時の記録で、動かし直してはいない。

順番: `participants.py`（テーマを作り、3 人が 2 回ずつ発言）→ `admin_gen.py`（重要論点の生成）→ `view.py`・`view2.py`（利用者画面の写し）

- 前提: 利用者画面が 18080、管理画面が 18081 で動き、管理者が作られていること。本物の LLM につなぐ
- Playwright（Python）で動かす。`/out` に書けることが要る。`view.py`・`view2.py` は、見る論点の ID を `/out/qid` に書いてから使う
- パスワードは手元のコンテナだけで使った見本の値
