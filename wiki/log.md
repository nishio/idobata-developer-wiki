# Log

> 直近 7 日分のみ。全件 compact 履歴は [log.txt](log.txt)、それより古い entry の詳細は `git log -- wiki/log.md` で参照。
> 更新は `python3 scripts/refresh_logs.py` で log.txt と log.md を再生成する。

## [2026-12-21 15:31] ingest | Slack のいどばたのチャンネルを 2025-03〜2026-10 まで読んだ

- nishio「idobata の slack log を読んで把握して」。slack-logs の raw 層から #2_開発_いどばた（約 2,900 件）、#2_いどばたボット、小布施のコラボのチャンネルを書き出し、2025-03〜09 は 6 つに分けてエージェントに全行を読ませ、2025-10 以降は直接読んだ
- 新しく書いたページ: [[slack-idobata-2025-03-to-2026-10]]（時期ごとの経緯と、時期をまたぐ設計判断の理由）
- 更新: [[idobata]] に「経緯」の節、[[kuboon]] に 2025-07〜11 の参加と PM の引き継ぎ、[[gotchas]] に Slack で報告されてきた落とし穴（今の main にコードの形が残っていることを work/idobata の clone で確かめた）、[[slack-idobata-2026-10-to-12]] から前の期間へのリンク
- 書かなかったもの: 会議と議事録の URL、動いているインスタンスの URL、secret まわりの出来事、私的な事情。#8_devinと人間たちの部屋 の Devin の出力は読んでいない

## [2026-12-21 15:30] setup | Wiki を作り、広聴AI 開発者Wiki からいどばたの記述を移した

- nishio「今後ガンガン開発していくなら、広聴AI 開発者Wiki に間借りするより idobata-developer-wiki を作るべき」。Quartz と GitHub Pages の仕組み、lint・index・log・公開境界の検査のスクリプトを広聴AI 開発者Wiki から写した
- 移したページ: [[idobata-and-idobata-bot-repos-2026-12-11]]、[[idobata-forks-observation-2026-12-20]]、[[idobata-lineage-2026-12-20]]、[[idobata-dependabot-fix-2026-12-20]]。[[idobata]]・[[idobata-bot]]・[[kuboon]] は、いどばたの側から書き直した
- 新しく書いたページ: [[slack-idobata-2026-10-to-12]]（Slack の公開ログ）、[[maintenance-status-2026-12-21]]、[[gotchas]]、[[dd2030]]、[[idobata-public-practices-2026-06-30]]
- 広聴AI 開発者Wiki 側には、移したページに行き先のリンクを残し、広聴AIに関わる考察はそちらに残した
