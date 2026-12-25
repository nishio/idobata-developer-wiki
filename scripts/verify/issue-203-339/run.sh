#!/bin/bash
# 使い方: NODE_PATH=<playwright のある node_modules> run.sh <依存を入れた idobata の clone> <スクリーンショットの出力先>
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
repo=$(cd "$1" && pwd); mkdir -p "$2"; out=$(cd "$2" && pwd)
export PORT=${PORT:-5199}
if curl -s -o /dev/null "localhost:$PORT"; then echo "ポート $PORT は使用中"; exit 1; fi
cd "$repo/vision/frontend"
VITE_API_BASE_URL="http://localhost:$PORT" node "$repo/node_modules/vite/bin/vite.js" --host 127.0.0.1 --port "$PORT" --strictPort > "$out/vite.log" 2>&1 &
vite=$!
trap 'kill $vite' EXIT
until curl -sf -o /dev/null "localhost:$PORT"; do kill -0 $vite; sleep 0.3; done
OUT=$out timeout 90 node "$here/${CHECK:-check.cjs}"
