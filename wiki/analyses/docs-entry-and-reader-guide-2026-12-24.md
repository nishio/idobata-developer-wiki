---
title: "いどばたの文書の入口と読者別の案内（2026-12-24 の考察と更新計画）"
type: analysis
summary: "いろいろな目的の人が自分の見るべき場所を選べるように、いどばた全体の案内を dd2030.org/idobata に置き、製品名ではなく目的で分ける案。本家の docs は開発者とサーバーを動かす人向けだけで、主催者・導入を検討する人・参加者に向けた文書が無い。更新計画は idobata の Issue 566・567 と website の Issue 236 にした"
sources:
  - audrey-tang-interview-2026-11-21.md
  - idobata-repo-docs-2026-12-21.md
  - slack-idobata-2026-10-to-12.md
  - use-cases.md
  - https://dd2030.org/idobata
  - https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository
  - kouchou-ai-developer-wiki/analyses/kouchou-ai-docs-policy-history.md
---

# いどばたの文書の入口と読者別の案内

想定読者: いどばたの文書を書く人と、repo の分け方や名前を決める人。2026-12-24 に、本家の `main` と `v1.0` の文書の一覧、dd2030.org のページを見て書いた。**案であり、決定ではない。**

## きっかけ

いどばた政策が 2026-12-23 に [idobata-policy](https://github.com/digitaldemocracy2030/idobata-policy) へ分かれた後、[[kuboon]] が、残った repo も `idobata-vision` に改名しないのかと尋ねた。nishio は外からのリンクが切れることを心配し、kuboon は GitHub がリダイレクトすると答えて「このままでもいい」とした（2026-12-23、公開 Slack の `#2_開発_いどばた`）。

nishio の考えは、名前がどうなるにしても、idobata-policy・idobata-vision・idobata-bot が並ぶだけでは、いどばたに興味を持った人が何を見ればよいか分からない、というもの。まとまったページが要り、それを repo に置くか website に置くかは選べる（2026-12-24、nishio）。

## 今あるもの

本家の `docs/` は 4 ファイルで、`v1.0` も同じ構成。docs サイトは無い。

| ファイル | 読者 | 状態 |
|---|---|---|
| `development-setup.md` | 開発者 | 使える |
| `production-setup.md` | サーバーを動かす人 | 充実している |
| `CONTRIBUTING.md` | 開発者 | メンテナーの一覧が 2025-04-29 時点 |
| `project_status.md` | 開発者 | マイルストーンが 2025 年 5〜6 月の計画 |

**会を開く人、導入を検討する人、参加する人に向けた文書は無い。** 材料の一部は `production-setup.md` の「外部への送り先」「研修や授業で使うとき」にあるが、サーバーを建てる人しか開かない場所にある。

[dd2030.org/idobata](https://dd2030.org/idobata) は前からあるが、「具体的な仕様を固めている段階」と書かれ、v1.0.0 も、ビジョンと政策の違いも出てこない。GitHub のリンク先は org のトップ。

## 全体の案内をどこに置くか

| 案 | 見立て |
|---|---|
| **dd2030.org/idobata を書き直す** | 推奨。repo を分けても改名しても URL が変わらず、GitHub に慣れない人も読める |
| idobata の README | ビジョンのコードの説明と、いどばた全体の案内が混ざる。今がこの状態 |
| `idobata` を `idobata-vision` に改名し、空いた名前で案内用の repo を作る | 避ける。下の注意を参照 |
| 専用の docs サイト | まだ早い。載せるページが少ない |

**改名するときの注意**: GitHub は改名した repo への Web のアクセスと git の操作をリダイレクトする。ただし、**元の名前で新しい repo を作ると、リダイレクトは働かなくなる**（[GitHub の文書](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository)）。Issue・PR・リリースへの今のリンクが切れるので、改名しても `idobata` の名前は空けておく。案内を website に置けば、改名は急いで決めなくてよい。

## 何で分けるか

広聴AI では、文書がセットアップから始まっていたために、「興味を持った人は自分で動かす開発者」という偏りが生まれ、それ以外の読者が振り落とされていた。2026-10 に、目的別の案内に組み替えた（[広聴AI の docs 方針の系譜](https://nishio.github.io/kouchou-ai-developer-wiki/analyses/kouchou-ai-docs-policy-history)）。

いどばたではもう 1 つ、**製品名で分けない**ことが要る。初めて来た人は、ビジョン・政策・bot の違いを知らない。

| 目的 | 案内先 | 今あるか |
|---|---|---|
| どんなものか見たい | 活用事例、実際の出力 | 事例はある。常設のデモは確かめていない |
| ある**問い**について意見を集めたい | いどばたビジョン | v1.0 |
| **文書の案**に意見をもらいたい | [[idobata-bot]]、いどばた政策 | bot は試作、政策は今後の扱いを検討中 |
| 会を開きたい、導入を検討している | 主催者向けの手引き | 無い（[[use-cases]] が材料になる） |
| 意見を書くよう頼まれた | 何が公開され、AI に何が渡るかの説明 | 無い |
| 自分で動かしたい | v1.0 の `production-setup.md` | ある |
| 開発に参加したい | 各 repo の README、この Wiki | ある |

- **参加者**は自分の発言を預けるので、説明が特に要る。答えは会を開いた人の設定で変わるため、主催者が書き換えて使えるひな形が合いそう
- **状態**（安定版・試作・検討中）と最終確認日を製品ごとに書く。無いと、試作を本番用に選ぶ人が出る

## 役割分担

- **dd2030.org/idobata**: 目的別の分岐と、製品の状態だけ
- **各 repo の README**: 冒頭で全体の案内にリンクし、あとはその repo の話だけ
- **各 repo の docs**: 手順の正本。版と一緒に管理する
- **この Wiki**: 経緯と設計判断。一般の人の入口にはしない

## 更新計画（2026-12-24 に Issue にした）

| Issue | 内容 | 状態（2026-12-29） |
|---|---|---|
| [idobata 566](https://github.com/digitaldemocracy2030/idobata/issues/566) | 主催者向けの手引きを `docs/` に書く。導入の検討と、参加者に伝えることのひな形も含む | 2026-12-24 に close |
| [website 236](https://github.com/digitaldemocracy2030/website/issues/236) | dd2030.org/idobata を目的別の案内に書き換え、各 repo の README からリンクする | 2026-12-28 に close |
| [idobata 567](https://github.com/digitaldemocracy2030/idobata/issues/567) | `project_status.md` を廃止し、メンテナーの一覧を更新する | 進行中 |

- 並行して進められる。手引きができるまで、案内のその行は「準備中」にする
- 画面の操作手順は、v1.0 と `main` で大きく違うので、次の版が出てから書く

## 日本語を読まない人の入口（2026-12-28）

オードリー・タンのインタビュー（[[audrey-tang-interview-2026-11-21]]）などでいどばたを知った、日本語を読まない人が、どこで止まるかを 2026-12-27 に見た。

| 段階 | 見つけたこと | 対応 |
|---|---|---|
| GitHub | description と topics が空で、README は日本語だけ | description と topics を入れ、英語の [README.en.md](https://github.com/digitaldemocracy2030/idobata/blob/main/README.en.md) を足した（[PR 628](https://github.com/digitaldemocracy2030/idobata/pull/628)、2026-12-28 に merge） |
| dd2030.org/en/idobata | 「仕様を固めている段階」とあり、使えるものがあると分からない（日本語版も同じ） | [website PR 252](https://github.com/digitaldemocracy2030/website/pull/252)で、v2.0.0 が公開済みと書いた（2026-12-28 に merge、公開ページで確認） |
| 動かす | 画面は日本語の直書き。抽出などのプロンプトは、出力を日本語にする指示がコードに書かれている | まだ。プロンプトを英語にすれば英語で動く見込みだが、試していない。ノウハウは [Issue 629](https://github.com/digitaldemocracy2030/idobata/issues/629) に集める |

- README.en.md は全訳にせず、短い紹介にした。日本語の README が変わるたびに訳し直さなくて済む
- 英語の Issue を歓迎すると書いた。どの言語で、どんな場に使いたいかを聞く
- 画面の多言語化は、使いたい人が現れてから考える
- 異なる言語の人が同じ議論に加われるようにすることは、将来の可能性で、予定ではない

## Open Questions

- プロンプトを英語にしたとき、抽出からまとめまで英語で通るか（[Issue 629](https://github.com/digitaldemocracy2030/idobata/issues/629)）
- `idobata` を改名するか
- idobata-bot を案内にどう載せるか → 2026-12-28 に kuboon に確かめ、「いどばた政策の後継として開発中、フィードバック歓迎」とした
- 常設のデモを用意するか（[website 66](https://github.com/digitaldemocracy2030/website/issues/66)）

## Updates

- 2026-12-24: 初回作成
- 2026-12-24: 主催者向けの手引き（Issue 566）の下書きを書いた。PR は `main` の作業が落ち着いてから。書きながら分かった挙動は [[vision-behavior-for-organizers-2026-12-24]]
- 2026-12-28: 「日本語を読まない人の入口」を足した
- 2026-12-28: website PR 252 の merge を反映した。目的別の案内にする [website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) は v2.0 に合わせて直し、ドラフトのまま
- 2026-12-28: 日本語以外の言語で使うときのノウハウを集める [Issue 629](https://github.com/digitaldemocracy2030/idobata/issues/629) を立てた
- 2026-12-28: [website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) の案で、「今後は idobata-bot を中心に」をやめ、「いどばたの経験をもとにした新しいプロジェクト」の一つとして案内することにした。試作版の段階で方針が決まったように見せないため。載せ方は kuboon に確かめる前
- 2026-12-28: idobata-bot の載せ方を kuboon に確かめ、[website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) の案を「いどばた政策の後継として開発中、フィードバック歓迎」に直した。ドラフトのまま。残りは「いどばた2027」の意見募集（2026-12-31 まで）の結果と食い違わないかの確認
- 2026-12-28: [website PR 239](https://github.com/digitaldemocracy2030/website/pull/239) を merge し、日英の公開ページで確かめた。残りは、idobata と idobata-policy の README から dd2030.org/idobata へのリンクと、「いどばた2027」の募集（2026-12-31 まで）が終わった後の書き方の確認
- 2026-12-28: [idobata PR 643](https://github.com/digitaldemocracy2030/idobata/pull/643) と [idobata-policy PR 1](https://github.com/digitaldemocracy2030/idobata-policy/pull/1) が merge され、2 つの repo の README から dd2030.org/idobata へリンクした。残りは「いどばた2027」の募集が終わった後の書き方の確認
- 2026-12-29: [website 236](https://github.com/digitaldemocracy2030/website/issues/236) の作業がすべて終わり、2026-12-28 に閉じたことを書き、更新計画の表に状態の列を足した。「いどばた2027」の募集が終わった後の書き方の確認は、この Issue の外に残っている
