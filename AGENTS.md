# idobata-developer-wiki

> AI エージェント向けの運用ルールの正本。Claude Code は `CLAUDE.md`（`@AGENTS.md` の 1 行）経由で、Codex などは直接このファイルを読む。

## テーマ

いどばた（[digitaldemocracy2030/idobata](https://github.com/digitaldemocracy2030/idobata)）と、その fork・派生（idobata-bot など）を開発する人のための、設計判断・コード構造・運用ノウハウ・既知の落とし穴を整理するナレッジベース。コントリビュータが素早く文脈をつかめるようにする。

2026-12-21 に作った。それまでいどばたの記述は [広聴AI 開発者Wiki](https://github.com/nishio/kouchou-ai-developer-wiki) に間借りしていた。運用の仕組み（Quartz・スクリプト・公開境界）はそちらから写したので、迷ったらそちらの AGENTS.md も参考になる。

## ディレクトリ構造

```
idobata-developer-wiki/
├── AGENTS.md          # このファイル（スキーマ。Codex などが読む正本）
├── CLAUDE.md          # `@AGENTS.md` の 1 行だけ
├── raw/               # 生のソース（gitignored、init.txt のみ例外）
├── work/              # 実装確認用の local clone（gitignored）。例: work/idobata/
├── wiki/
│   ├── index.md       # 人間向けの入口
│   ├── index.txt      # AI 向けフルカタログ（scripts/build_index_txt.py が生成）
│   ├── log.md         # 直近 7 日の作業履歴（newest first）
│   ├── log.txt        # 全件の compact 履歴（scripts/refresh_logs.py が生成）
│   ├── concepts/
│   ├── entities/      # プロダクト・人・組織
│   ├── sources/       # ソースの要約（repo・Slack・公開ページを読んだ記録）
│   └── analyses/      # 問いから生まれた考察・作業記録
└── scripts/
    ├── lint_wiki.py
    ├── build_index_txt.py
    ├── refresh_logs.py
    ├── check_pages_links.py      # 公開サイトの内部リンク検査（CI）
    ├── check_public_boundary.py  # 公開境界の検査（push 前）
    ├── verify/                   # 本家の動きを確かめたスクリプト（1 件 1 フォルダ、README に対象の commit と動かし方）
    └── hooks/pre-push            # `git config core.hooksPath scripts/hooks` で有効化
```

## ページルール

- 冒頭に YAML フロントマター: `title`（日本語の 1 行）、`type`（concept / entity / source / analysis）、`summary`（1 文）。source と concept は `sources` 必須
- 主張には出典を書く: `[[source名]]より`、commit、PR・Issue のリンク
- 矛盾・未解決は `## Open Questions`、更新は上書きせず `## Updates` に追記
- 書く前に想定読者を決める。公開サイトの読者は背景を知らないので、内輪の前提に寄りかからない
- 名前の出る組織や人の事例には、出典で確かめられたことだけを書く。「その後は不明」のような欠けは、責めているように読めるので書かない。聞きたいことは、組織名を付けずに一般の問いとして書く
- いどばたの PR / Issue は `[PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513)` のようにリンクで書く。素の `#NNN` は Quartz がタグとして描画する
- 地の文の山括弧の語はバッククォートで囲む（Quartz が HTML タグとして出し、CI のリンク検査が落ちる）
- 広聴AI 開発者Wiki のページを指すときは `https://nishio.github.io/kouchou-ai-developer-wiki/<folder>/<stem>` のリンクにする（wikilink は別の wiki には効かない）。frontmatter の `sources` では `kouchou-ai-developer-wiki/<folder>/<stem>.md` と書く

## 公開境界

この repo は public で、GitHub Pages で公開している。

- Dependabot alert の具体的な脆弱性の中身（advisory・重大度の内訳）は書かない。対応した PR・Issue・優先度の判断だけを残す
- デプロイの詳細（実環境の URL、resource 名、ログ、secret / access の周辺）は書かない
- 非公開の場（社内のスレッド、非公開の repo、DM）で知ったことは書かない。Slack は dd2030 の公開ログ（[digitaldemocracy2030/slack-logs](https://github.com/digitaldemocracy2030/slack-logs)）にあるものだけを使い、私的な発言・雑談は持ち込まない。公開の Slack に貼られたリンクから辿れる Google Docs・Slides（定例の議事録など）は公開の出典として使ってよい。ただし中身にもこの節の他のルール（実環境や会議の URL、secret の周辺、私的な発言）を当てる
- 公開前の記事・資料の中身は、公開されるまで書かない
- 検査: `scripts/check_public_boundary.py`。push 前の hook で走らせる（`git config core.hooksPath scripts/hooks`）。語そのものが秘密のものは gitignored の `raw/boundary/denylist.tsv` に書く（形式はスクリプトの冒頭）

## 操作

- **File back**: ページを更新 → `wiki/index.md` に必要なら 1 行 → `wiki/log.md` の先頭に `## [YYYY-MM-DD HH:MM] <type> | <概要>` → `python3 scripts/build_index_txt.py` と `python3 scripts/refresh_logs.py` → 触ったファイルだけ commit → push
  - `git status` に自分のものでない変更があるときは、別の作業ツリーで書く（手順は [[gotchas]] の、wiki を複数のセッションで編集するときの節）
- **Lint**: `python3 scripts/lint_wiki.py`
- **公開サイトの確認**: push すると `.github/workflows/deploy-pages.yml` が Quartz で build し、内部リンクを検査してから Pages に出す。手元では `pnpm install && pnpm build && pnpm check:pages-links`

## 作業の注意

- 本家のコードを読む・試すときは `work/idobata/` に clone する。ただし wiki の root の `node_modules`（Quartz 用）で依存の欠けが隠れるので、依存を変えたときの最終確認は `work/` の外のまっさらな clone と、本家の CI と同じ版の node のコンテナ（PR 525 の merge 後は node 24）で行う（[[gotchas]]）
- fork の改良を本家に取り込むときは、fork のライセンス（本家は GPL-3.0）と作者の意向を確かめる
