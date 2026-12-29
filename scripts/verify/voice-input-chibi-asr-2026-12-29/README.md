# chibi-asr（ブラウザの中の音声認識）を測る・試す

2026-12-29 に、`chibi-runtime` 0.6.0（int8）で測った。いどばたのコードは使わない。結果と考察は `wiki/analyses/voice-input-chibi-asr-2026-12-29.md`。

どれも、このフォルダで動かす。`npm install --ignore-scripts chibi-runtime@0.6.0` を先に行う（node 22 以上）。`data/` と `node_modules/` は commit しない。

## 自分の声で試す

`node demo/serve.mjs` の後、`http://localhost:8797/` を開く（自分の機械の中だけに出す）。初回に約 30MB のモデルを Hugging Face から取る。声は外に送らない。マイクは localhost か HTTPS でしか使えない。

## 測り直す

1. `data/test.tsv` と `data/fleurs/` に、[FLEURS](https://huggingface.co/datasets/google/fleurs)（CC BY 4.0）の `data/ja_jp/test.tsv` と、`audio/test.tar.gz` の先頭 60MB を展開したものを置く
2. `bench/` で、`node gen.mjs`（合成音声を作る）、`uv run --with numpy python prep.py`（雑音と小さな音の版を作る。ffmpeg が要る）、`node asr.mjs chibi-asr clean babble10 babble5 quiet idobata_tts`、`node score.mjs` の順に動かす
3. 目安の Whisper は `uv run --with faster-whisper --with numpy python wh.py`

採点は、句読点と記号を除いた文字の編集距離。書き方の違い（八時と 8 時）も誤りに数える。「読みの誤り」は、正解と結果の両方を同じ読み付けのモデル（chibi-yomi）でカタカナにして比べたもの。
