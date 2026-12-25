# SNS で共有したときの画像（Issue 19）

`ogp.html` を撮ったものが、本家の `vision/frontend/public/images/ogp.png`。ロゴは本家の `public/images/idobata-logo.svg` を同じフォルダに置く。

```sh
NODE_PATH=<playwright のある node_modules> node shot.cjs ogp.png
```

画像の URL を絶対にする設定は、本番と同じ `nginx:1.30-alpine` に `deploy/vision/nginx.conf` と `vite build` の結果をマウントして確かめた（2026-12-25）。`Host: idobata.example.org` と `X-Forwarded-Proto: https` で `https://idobata.example.org/images/ogp.png`、おかしな `Host` では `/images/ogp.png` のまま。
