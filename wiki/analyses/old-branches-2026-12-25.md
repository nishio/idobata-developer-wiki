---
title: "本家に残っている古いブランチの中身 2026-12-25"
type: analysis
summary: "本家（digitaldemocracy2030/idobata）で main に取り込まれていない 2025 年のブランチ 9 本を読んだ記録。今の main に取り込むものは無い。多くは同じ目的の別の実装が入ったか、土台が無くなった。本家にも政策の repo にも入っていない機能は、PR のラベルの自動付与と、政策のページごとの OGP 画像の 2 つ"
sources:
  - idobata.md
---

# 本家に残っている古いブランチの中身 2026-12-25

[[idobata]] の GitHub に残っているブランチのうち、`main` に取り込まれていない 2025 年の 9 本を調べた記録。ブランチの名前を見て「続きをやったほうがよいのか」と迷った人が、読み直さずに済むようにする。

**今の `main` に取り込むものは無い。** 9 本のうち 6 本はいどばた政策の試作で、政策は 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれている。

比べた相手は、2026-12-25 の本家の `main` と idobata-policy の `main`。コードを読んで比べたもので、動かしてはいない。

## 一覧

| ブランチ（先頭の commit） | 中身 | 今の状況 |
|---|---|---|
| `devin/dynamic-color-palette_250531_0618`（`fc4fd1f`） | 政策の画面の配色を、基準の 1 色から作る | 同じ目的の [PR 384](https://github.com/digitaldemocracy2030/idobata/pull/384) が入った |
| `feature/disable-chat-option`（`3a62f8d`） | ビジョンで、テーマごとにコメントを無効にする機能の実装手順書。コードは無い | [PR 366](https://github.com/digitaldemocracy2030/idobata/pull/366) で実装された |
| `feature/refactoring-chat`（`08ed7a1`） | 政策のチャットのコードをフックとサービスに分け、エラー処理を neverthrow にする | 画面の分割は [PR 386](https://github.com/digitaldemocracy2030/idobata/pull/386) で入った。neverthrow も今の政策で使っている。どちらもこのブランチとは別の実装 |
| `feature/mcp-refactoring`（`c628759`） | 政策の MCP サーバーのエラー処理を neverthrow にする | MCP サーバーは [PR 502](https://github.com/digitaldemocracy2030/idobata/pull/502) で無くなった |
| `feature/hamburger`（`4afd141`） | 政策のメニューの重なり順を 2 行直す | 今の政策では、ヘッダーがメニューより上にある |
| `feat/docs-dir`（`07c4fa8`） | `docs/project_status.md` に Figma へのリンクを 1 行足す | 本体は [PR 86](https://github.com/digitaldemocracy2030/idobata/pull/86) で merge 済み。足す先の文書は、今の `main` には無い |
| `flyio-new-files`（`ae87775`） | Fly.io が自動で作った設定ファイル 3 つ | `main` には入っていない |
| `feature/auto-gh-label`（`275195e`） | 政策が作る PR に、LLM が選んだラベルを付ける | 本家にも idobata-policy にも入っていない（下の節） |
| `freature/ogp-setting`（`f05e25d`） | 政策のページごとに OGP の画像を作る | 本家にも idobata-policy にも入っていない（下の節） |

## 入っていない機能

### PR のラベルの自動付与（`feature/auto-gh-label`）

担当の PR が見つけにくいという [Issue 341](https://github.com/digitaldemocracy2030/idobata/issues/341) に当たる試作（2025-05-20）。PR を更新したときに、repo のラベルの一覧を取り、PR の題名と説明を LLM に渡して選ばせ、一覧にある名前だけを付ける。失敗しても PR の更新は止めない。

政策の MCP サーバーの中に書かれているので、今の政策にはそのまま当たらない。

同じ役目のものは、チームみらいの側の repo に入った。[team-mirai/random](https://github.com/team-mirai/random) の [PR 36](https://github.com/team-mirai/random/pull/36)（2025-05-28 に nishio が merge）で、GitHub Actions が毎日まとめてラベルを付ける。Issue 341 は、2025-05-31 に「西尾さんが作ってくださったのでDONEにする」というコメントで閉じられている。作り直すなら、アプリの中で付ける形（このブランチ）と、外から定期的に付ける形（team-mirai/random）の 2 つが参考になる。

### 政策のページごとの OGP 画像（`freature/ogp-setting`）

[PR 184](https://github.com/digitaldemocracy2030/idobata/pull/184)（itoma-aikon）のブランチ。バックエンドに OGP の画像を作るルートを足し、日本語のフォントを同梱する。PR は 2025-10-21 に merge されずに閉じた。

今の政策の OGP は、サイトの名前と画像を設定から入れる、全ページ共通のもの（idobata-policy の `frontend/index.html`）。ビジョンの側は [PR 614](https://github.com/digitaldemocracy2030/idobata/pull/614) で別に入れた（こちらもサイト共通）。

このブランチは今の `main` にそのままでは merge できない（衝突する）。使うなら、画像を作る部分を参考にして書き直すことになる。

## ブランチを消すときの注意

- 9 本のうち、対応する PR があるのは `feat/docs-dir`（PR 86）と `freature/ogp-setting`（PR 184）だけ。残りの 7 本は、消すと PR の画面の「Restore branch」では戻せない。消すなら、作った人に確かめ、先頭の commit を控えてからにする
- 2026-12-25 に、nishio と Dependabot の merge 済みのブランチ 54 本を消した。先頭の commit が merge 済みの PR と一致することと、開いている PR が使っていないことを、1 本ずつ機械的に確かめた。これらは各 PR の画面から戻せる
- `git branch -r` には、GitHub でもう消えたブランチも残る。数える前に `git fetch --prune` する

## Updates

- 2026-12-25: 初回作成
