#!/usr/bin/env bash
# 本家の docs/production-setup.md「バックアップ」の手順を、使い捨ての compose で通す。
# usage: restore.sh <本家の clone>   （先に `npm run e2e` を 1 度走らせ、idobata-e2e-idea-backend のイメージを作っておく）
set -euo pipefail
cd "$1"
P=idobata-restore-test
[ -e .env ] && { echo ".env があります。上書きしないように、別の clone で走らせてください"; exit 1; }
R=$(mktemp -d "${TMPDIR:-$HOME/.cache}/restore.XXXXXX")
C="docker compose -p $P -f deploy/vision/compose.yml"
U=/app/vision/idea-discussion/backend/uploads
cleanup() { $C down -v >/dev/null 2>&1 || true; docker rmi $P-idea-backend:latest >/dev/null 2>&1 || true; rm -f .env; rm -rf "$R"; }
trap cleanup EXIT
printf 'JWT_SECRET=restore-test-only\nJWT_EXPIRES_IN=1d\nSYSTEM_CONFIG_ENCRYPTION_KEY=%s\n' "$(openssl rand -base64 32)" > .env
docker tag idobata-e2e-idea-backend:latest $P-idea-backend:latest
$C up -d --no-build mongo idea-backend >/dev/null 2>&1
for _ in $(seq 30); do $C logs idea-backend 2>/dev/null | grep -q 'listening on port 3000' && break; sleep 1; done
m() { $C exec -T mongo mongosh --quiet "$1" --eval "$2"; }
state() { m idea_discussion_db 'print(db.themes.find().sort({title:1}).toArray().map(t=>t.title).join(), db.problems.countDocuments())'; }

m idea_discussion_db 'db.themes.insertMany([{title:"A"},{title:"B"}]);db.problems.insertOne({statement:"x"})' >/dev/null
$C exec -T idea-backend sh -c "mkdir -p $U/profile-images; echo img > $U/profile-images/a.png"
before=$(state)

$C exec -T mongo mongodump --quiet --archive --gzip > "$R/b.archive.gz"
$C cp idea-backend:$U "$R/uploads" >/dev/null 2>&1

$C exec -T mongo mongorestore --quiet --archive --gzip --nsInclude 'idea_discussion_db.*' \
  --nsFrom 'idea_discussion_db.*' --nsTo 'restore_check.*' < "$R/b.archive.gz"
other=$(m restore_check 'print(db.themes.countDocuments(), db.problems.countDocuments())')
[ "$other" = "2 1" ] && [ "$(state)" = "$before" ] && echo "OK 別名で復元し、元のデータは変わらない"
m restore_check 'db.dropDatabase()' >/dev/null

m idea_discussion_db 'db.themes.deleteMany({title:"A"});db.problems.drop();db.themes.insertOne({title:"after"})' >/dev/null
$C exec -T idea-backend rm -r $U/profile-images
lost=$(state)
$C stop idea-backend >/dev/null 2>&1
$C exec -T mongo mongorestore --quiet --archive --gzip --drop --nsInclude 'idea_discussion_db.*' < "$R/b.archive.gz"
$C up -d --no-build mongo idea-backend >/dev/null 2>&1
$C cp "$R/uploads/." idea-backend:$U >/dev/null 2>&1
echo "書き出し時: $before / 壊した後: $lost / 復元後: $(state)"
[ "$(state)" = "$before" ] && [ "$lost" != "$before" ] && echo "OK データが戻った"
[ "$($C exec -T idea-backend cat $U/profile-images/a.png)" = img ] && echo "OK 画像が戻った"
