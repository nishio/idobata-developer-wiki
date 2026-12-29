# 参加者 1 人が使う AI の量の上限（Issue 653）

チャットの入力欄で、2,000 字を超えたときの知らせと、1 日の回数の上限に当たったときの文を、PC とスマートフォンの幅で撮る。backend は動かさず、API の応答は台本が偽物を返す。上限そのものの動きは、本家のテストが確かめている。

```sh
# 本家の clone で npm ci した後、vision/frontend で
VITE_API_BASE_URL=http://localhost:18653 npx vite --port 18653 --strictPort
# 別の端末で
node scripts/verify/issue-653/shots.mjs <本家の clone の絶対パス> http://localhost:18653 <画像を置くフォルダ>
```

結果（2026-12-29）: `pc-too-long.png`、`mobile.png`（左が文字数、右が 1 日の上限）。どちらの幅でも、長すぎるときは送信ボタンが押せない。
