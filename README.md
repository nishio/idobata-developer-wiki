# idobata-developer-wiki

[いどばた](https://github.com/digitaldemocracy2030/idobata)（AI と対話して意見を集める OSS）と、その fork・派生を開発する人のためのナレッジベース。本家の現状、fork と派生の系譜、依存更新で踏んだ落とし穴などをまとめる。AI コーディングエージェント（Claude Code / Codex など）を主な読み手にしつつ、人間も読める形で維持する。

運用ルールは [AGENTS.md](AGENTS.md) が正本（`CLAUDE.md` は `@AGENTS.md` の 1 行）。設計思想の出発点は [llm-wiki.md](llm-wiki.md)。

## 公開サイト

**<https://nishio.github.io/idobata-developer-wiki/>**

Quartz でビルドした静的サイトで、wiki link・グラフ・全文検索が使える。読むだけならここを開けばよい。

## 手元で使うとき

```bash
git clone https://github.com/nishio/idobata-developer-wiki.git
cd idobata-developer-wiki
pip install pyyaml                       # lint / index 再生成用
git config core.hooksPath scripts/hooks  # push 前の公開境界チェック
```

`raw/` と `work/` は gitignored。揃えるものは [raw/init.txt](raw/init.txt) にある。

サイトを手元でビルドするには Node.js 22 と pnpm を入れて:

```bash
pnpm install
pnpm build
pnpm check:pages-links
```

## 由来

2026-12-21 に、[広聴AI 開発者Wiki](https://github.com/nishio/kouchou-ai-developer-wiki) に間借りしていたいどばたの記述を移して作った。Quartz の設定とスクリプトもそちらから写している。
