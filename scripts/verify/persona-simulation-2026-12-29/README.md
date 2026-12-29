# 架空の人に、いどばたを知るところから使うところまでをやってもらう

結果は wiki の `persona-discovery-2026-12-29` と `persona-sessions-2026-12-29`。人・町・会社・学校は全部、作りもの。

| ファイル | 役割 |
|---|---|
| `personas-discover/` | 知る〜試すの 12 人。`_common.md` に各人物を足したものが指示になる |
| `personas-use/1〜4.json` | 会 4 つ（町内会、授業、管理職研修、マンション規約）の主催者と参加者 |
| `run-persona.sh` | 1 人を、この repo の知識を持たない別の `claude -p` として動かす |
| `ui.cjs` | 人物役が使うブラウザ。見えている範囲の文字と、押せるものを返す。外のサイトへの書き込みは止める |
| `up.sh`・`setup-llm.mjs`・`llm-bridge.cjs` | 本番用の compose で起動し、LLM の接続先を登録する。中継は `claude -p` に答えさせる |
| `session.py` | 会を 1 つ、準備 → 参加 → 論点づくり → 結果を見る、の順に通す |
| `count-dropped.sh` | どの論点にも結び付かず、まとめに出ない意見を数える |
| `try-other-opinions-prompt.sh` | 本家の PR 651 で変えたプロンプトで、賛成と反対が別の要約になるかを見る |
| `quickstart.sh` | 開発者向けクイックスタートを、まっさらな Docker の中で書いてあるとおりに実行する |

```sh
export WORK=$PWD/../../../work/persona-simulation OUT=<repo の外のフォルダ> PW_MODULES=<playwright の入った node_modules>
N=1 ./up.sh                                          # 20b7e155 で試した。管理画面は 18611、利用者画面は 18610
openssl rand -hex 16 > $WORK/data/bridge-key
WORK_ISO=<空のフォルダ> node llm-bridge.cjs 172.17.0.1 18622 &   # docker0 の IP
N=1 node setup-llm.mjs 172.17.0.1
python3 session.py 1                                 # 1 つ 15〜20 分
./count-dropped.sh 1; N=1 ./up.sh down
```

## はまった所

- 人物役を普通の subagent で動かすと、`AGENTS.md` とメモリが見えて「知らない人」にならない。`--setting-sources ""` を付け、repo の外で動かす
- `claude -p` は、動かした人のメールアドレスなどを文脈に足す。最初の中継では、AI が参加者に「メールアドレスが見える」と答えてしまった。今の中継は触れないように指示しているが、直接聞かれると答えることがある。**本物の人が使う場には使わない**
- `ui.cjs` に出ないものは、人物役には無いのと同じになる。「見つからない」という報告は、画面とコードで確かめる
- 動いている最中の `run-persona.sh` を書き換えると、終わりの処理が壊れる
