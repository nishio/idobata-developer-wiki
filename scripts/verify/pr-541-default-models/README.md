# 既定の LLM モデルの置き換えの確認（2026-12-22）

[PR 541](https://github.com/digitaldemocracy2030/idobata/pull/541) のために使ったもの。当時の記録で、動かし直してはいない。

- `compare_json_output.py`: 政策ドラフトの指示を 3 つのモデルに送り、返った JSON が読めるかを比べる。引数は当時の `vision/idea-discussion/backend/workers/policyGenerator.js`（指示の文をここから取り出す。今の main は TypeScript 版に置き換わったので、当時の commit `f2d81e4` の親などから取る）。環境変数 `OPENROUTER_API_KEY` が要り、18 回分の料金がかかる
- `policy_chat_fake_github.mjs`: いどばた政策のチャットからファイル保存のツールが呼ばれるかを、GitHub の API を偽のサーバーで代用して確かめる。build 済みの `policy/backend` で動かす。`GITHUB_PRIVATE_KEY_PATH` の場所に使い捨ての鍵を**上書きで**書くので、本物の鍵の場所を指さないこと
