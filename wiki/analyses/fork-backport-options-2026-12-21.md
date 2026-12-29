---
title: "fork の改良を本家に戻す方法の検討 2026-12-21"
type: analysis
summary: "fork の改良を本家のいどばたビジョンに戻す方法を比べた。kasseika は backend を TypeScript に移していて commit を cherry-pick できない。一方で、分かれた後に本家のビジョンに入った変更は実質 4 件しかなく、kasseika は本家の Issue 515・517・518 を先に解いていた。機能ごとに JavaScript で書き直すより、作者の同意を得て kasseika のビジョンを PR で本家に入れてもらう方がよい、という見立て。kasseika 以外の 8 つの fork も調べ、本家と同じ JavaScript で書かれた samboofficeota-hue の監査対応、トップをテーマ単位で出す変更（3 つの fork が別々に実装）などを候補に挙げた。2026-12-22 に合成ツリーで試し、実現できるが、slug の一意インデックス、mongoose 9、本家だけの変更の入れ直しが要ると分かった"
sources:
  - idobata-forks-observation-2026-12-20.md
  - maintenance-status-2026-12-21.md
  - local-trial-2026-12-21.md
  - slack-idobata-2025-03-to-2026-10.md
---

# fork の改良を本家に戻す方法の検討 2026-12-21

想定読者: 本家のいどばたビジョンの保守をする人と、fork の作者。

[[maintenance-status-2026-12-21]] の「fork から本家に戻す候補」を、どう戻すかまで詰めた。主な対象はいどばたビジョンの fork のうち、最も進んでいる kasseika（[kasseika/idobata](https://github.com/kasseika/idobata)、74e0440）。他の fork は後の節で比べた。

## 調べて分かったこと

2026-12-21 に kasseika と本家（f6713e9 以降）を `work/` に clone して比べた。

**commit をそのまま持ってくることはできない**

- kasseika は 2026-03-21 に backend を TypeScript に移した（kasseika の Issue 46）。backend のソースは kasseika が `.ts` 245 本と `.js` 2 本、本家は `.js` 74 本と `.ts` 6 本
- ディレクトリも違う。kasseika は分かれた時点の `idea-discussion/`・`frontend/`・`admin/` のままで、本家は 2026-06-30 に `vision/` の下へ移した（[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）
- だから kasseika の backend の修正は、本家では JavaScript に書き直すしかない。kasseika の 167 本のテスト（本家は 5 本）も TypeScript で、そのままでは使えない

**本家のビジョンは、分かれた後ほとんど動いていない**

分かれた点（本家の 46412f1、2026-02-18）から後に、本家のビジョンに入った変更は次の 5 件だけ。

- ディレクトリの再編（[PR 501](https://github.com/digitaldemocracy2030/idobata/pull/501)）
- 使っていない crypto の削除（[PR 503](https://github.com/digitaldemocracy2030/idobata/pull/503)）
- モデル名の環境変数化と、テーマ一覧の表示の修正（[PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504)）
- docs の整備（同じ PR）
- 依存の更新（[PR 513](https://github.com/digitaldemocracy2030/idobata/pull/513)）

kasseika はこのどれも取り込んでいない。とはいえ、ビジョンの機能としては kasseika がほぼ本家を含んでいる。

**本家で開いている Issue のいくつかを、kasseika はすでに解いている**

| 本家の Issue | kasseika |
|---|---|
| [Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515) Dockerfile の `production` ステージが起動しない | TypeScript をビルドして `node build/server.js` で起動する production ステージがあり、本番用の compose で使っている |
| [Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517) 既定の LLM モデルが提供終了 | 処理の段階ごとに既定のモデルを持ち、性能を比べたうえで今あるモデルに更新済み（kasseika の 270） |
| [Issue 518](https://github.com/digitaldemocracy2030/idobata/issues/518) イラストまとめのボタンが前の論点に対して動く | 論点の ID を引数で渡していて、起きない |
| [Issue 511](https://github.com/digitaldemocracy2030/idobata/issues/511) 他の人の意見を起点に意見を伝えたい | 他の人の意見・重要論点・自分の意見を起点に対話を始められる（kasseika の 182・189・190） |
| [Issue 275](https://github.com/digitaldemocracy2030/idobata/issues/275) 「気になる」ボタン | 重要論点の「気になる」を戻し、集計を管理画面に出す（kasseika の 180） |

ほかに、認可の修正（kasseika の 135・143）、入力の型検証、レート制限、Node 22 への移行がある。認可の修正は本家にとって優先度が高い、と判断していた。→ 2026-12-22: 管理用の書き込み API の認証は、本家で [PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) として自前で直し、Advisory [GHSA-fq6v-xg72-c3gr](https://github.com/digitaldemocracy2030/idobata/security/advisories/GHSA-fq6v-xg72-c3gr) を公表した（[[maintenance-status-2026-12-21]]）。kasseika の 143 とほぼ同じルートの一覧になった

**ライセンスと CLA**

kasseika は GPL-3.0 のままで、本家と同じ CLA の文書も持っている。ただし CLA は、本家に貢献するときに同意するもの。kasseika の commit を本家の保守者が勝手に持ち込むのではなく、作者自身に本家へ PR を出してもらうのが筋になる。作者の種延は dd2030 の Slack にいて、2026-03 に「いどばたはうちの会社で fork して色々追加してます」と書いている。大木は同じ月に、fork の修正のうちいどばたビジョンに関するものは「取り込んじゃって良さそう」と書いた（[[slack-idobata-2025-03-to-2026-10]]）。

## kasseika 以外の fork

kasseika の他に、本家より先に進んだブランチを持つ fork を GitHub の compare で調べ、commit の一覧と、主なものは変更されたファイルを見た（2026-12-21。中身のコードまでは読んでいない）。fork の全体像は [[idobata-forks-observation-2026-12-20]]。

**2026-07-03 の後に分かれた fork は、本家と同じ構成で JavaScript のまま**なので、kasseika と違って commit を持ってきやすい。

| fork（ブランチ） | 分かれた点 | 本家に戻す候補 | 戻さないもの |
|---|---|---|---|
| samboofficeota-hue（main、231 commit） | 2025-09-06 | 外部の監査で見つかった 9 件への対応（認可、レート制限、入力の検証、利用者のトークンなど）。**JavaScript なので、本家の認可の修正の元としては kasseika より向いている** | 会議室、ひとりいどばた、広聴AI連携など、新しい製品の探索 |
| KKA-KBS（feature/admin、13 commit） | 2026-07-03 | 画面・API・Python を別々のコンテナで配信する構成（[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515) と同じ問題）、トップの一覧をテーマ単位にする、重要論点を非表示にする、レポート 3 種の一括生成、チャットにテーマ設定を渡し個人情報・誹謗中傷に対応する、`lang` を日本語にしピンチでの拡大を許す | マルチテナント、ALB の OIDC、S3（AWS の運用に固有）。LiteLLM への切り替えは設定で選べる形なら候補 |
| tahashika0712（feature/vrc-world-transcendent、11 commit） | 2026-07-03 | 残高の少ないキーで OpenRouter が 402 を返さないよう `max_tokens` に上限を付ける、提供終了した既定のモデルの置き換え（[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)）、チャットの音声入力のボタン（本家の [Issue 222](https://github.com/digitaldemocracy2030/idobata/issues/222)・[Issue 406](https://github.com/digitaldemocracy2030/idobata/issues/406) の要望） | VRChat との連携 |
| yama36（develop、3 commit） | 2026-02-18 | compose の公開ポートを 127.0.0.1 に限る（DB や開発用のポートを LAN に出さない）。小さく、そのまま当てられる | 中学校の授業向けの既定値 |
| kosuke-miyagi（main、9 commit） | 2026-02-18 | いどばた政策の GitHub の鍵をビルド時の COPY から実行時のマウントに変える（[Issue 500](https://github.com/digitaldemocracy2030/idobata/issues/500) の「鍵が無いとビルドが失敗する」を解く）、政策のモデルを環境変数で選べるようにする | 生徒会選挙の背景知識。いどばた政策は、この先保守しない可能性が高い（未定）ので、鍵のマウント以外は優先度が低い |
| 101ta28（contrib/platform-independent-improvements、1 commit） | 2026-02-18 | ブランチ名のとおり本家に戻すつもりで作られた 1 commit（2026-06-16）。トップのテーマと論点の表示、HTTP のキャッシュ、課題・解決策のスキーマ。再編前のパスなので書き換えが要る | Railway / Vercel へのデプロイの調整（別のブランチ） |
| MORI-cloud-ux（main、23 commit） | 2026-07-03 | トップをテーマ単位にする、Railway 用の Dockerfile | commit の説明がほぼ「Update ファイル名」で、中身を読まないと判断できない |
| yukihoz（main、28 commit） | 2025-10-29 | 無し（版の番号の更新と Vercel 向けの調整） | |

**複数の fork が同じことをしている**:

- **トップをテーマ単位で出す**: KKA-KBS、MORI-cloud-ux、101ta28 が別々に直した。本家では、テーマを作っても重要論点を生成するまでトップに何も出ない（[[local-trial-2026-12-21]]）。2025-10 にも「テーマの機能が欲しい」という声があった（[[idobata-dev-meeting-minutes]]）。本家で直す価値が高い
- **提供終了したモデルの置き換え**: kasseika、tahashika0712、kosuke-miyagi（政策）。[Issue 517](https://github.com/digitaldemocracy2030/idobata/issues/517)
- **本番の配信の構成**: kasseika、KKA-KBS、MORI-cloud-ux、101ta28 がそれぞれ作った。[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515)
- **認可とレート制限**: kasseika（TypeScript）と samboofficeota-hue（JavaScript）

## 選択肢

| 案 | やること | よいところ | 難しいところ |
|---|---|---|---|
| A. 機能ごとに書き直す | 認可・レート制限・入力の検証などを選び、本家の JavaScript で書き直す | 本家の形を保てる。小さく始められる | 手間が大きい（kasseika では認可の修正 2 件で約 1,200 行、レート制限で約 1,000 行。テストを含む）。テストも書き直し。kasseika とは離れたままで、次の改良も同じ手間がかかる |
| B. kasseika のビジョンをまるごと入れる | 作者に、kasseika の中身を本家の `vision/` に置く PR を出してもらう。いどばた政策（`policy/`）は触らない | 515・517・518・511・275 と、認可などの修正が一度に入る。TypeScript とテストも付いてくる。以後の改良も本家に入りやすい | 差分が大きく、レビューが重い。kasseika に固有の決めごとを本家の既定にしてよいかを、1 つずつ決める必要がある（下の節） |
| C. 本家は最小限の保守にとどめ、kasseika を案内する | 本家の README で「活発な fork」として kasseika を紹介する | 手間が最も少ない | fork が分かれたままになる。本家を使う人と、他の fork には改良が届かない |

## 見立て

**B を目指し、その前に作者と話す**のがよい。

**本家の backend を将来は TypeScript にしたい**（nishio、2026-12-22）。[[idobata-bot]] も kasseika も TypeScript なので、揃えば 3 つの間でコードや知見を行き来させやすい。これも B を後押しする。

- B が通れば、本家のビジョンは一度で TypeScript になる。kasseika は 2026-03-21 に backend を 5 つの PR に分けて移した（モデルと型 → constants・utils・services → middleware・workers → controllers・routes・server・テスト → strict 化。kasseika の Issue 46）
- 本家が独自に TypeScript に移すと、kasseika とは別の TypeScript のコードがもう 1 つでき、B がかえって難しくなる。B の返事を待つ間に本家で一人で進めるなら、TypeScript 化そのものより、どちらの道でも無駄にならないもの（テストを増やす、本家に固有の修正）を先にする
- B が成り立たなかったときは、kasseika の 5 段階の分け方を手本に、本家で自前に移す

- 本家のビジョンは分かれた後ほとんど動いていないので、B で失うものが少ない。A は、本家にとって kasseika に追いつく作業を延々と続けることになる
- B は作者の同意と協力が前提になる。PR を出すのは作者で、できれば本家のビジョンの共同保守者になってもらう。これは「fork が本家に戻らないのは、本家が塩漬けだから」（大木、2026-12-20。[[slack-idobata-2026-10-to-12]]）への直接の答えにもなる
- B が決まるまでの間も、認可の修正だけは先に本家に入れる価値がある。元にするのは、本家と同じ JavaScript で書かれた samboofficeota-hue の監査対応がよい。この作者にも意向を聞く
- 2026-07-03 の後に分かれた fork の小さな改良（yama36 のポートの制限、tahashika0712 の `max_tokens` の上限、KKA-KBS の `lang` の修正など）は、B とは関係なく、作者に PR を出してもらうか、作者の了承を得て持ってこられる

### B で決めることになる、kasseika に固有の決めごと

kasseika は 6〜20 人の企業研修のために作られている。そのため、次の点は本家の既定にするか、設定で選べるようにするかを決める必要がある。

- **OpenRouter のキーの置き場所**: kasseika は環境変数をやめ、管理画面で設定して暗号化して DB に置く。本家とその手順書は `.env` の `OPENROUTER_API_KEY` を前提にしている
- **最小寄与人数 k と、ログイン必須のモード**: テーマごとの設定で、既定では効かない。本家に入れても、使わない人は困らないはず
- **本番の構成**: Caddy と Cloudflare の DNS による証明書、VPS への CD、承認制の本番反映。これは kasseika の運用の作りなので、本家では「構成の例」として置くか、外すか
- **python-service**: 埋め込みの扱いが変わっている（モデルごとにコレクションを分ける）
- **Node の版**: kasseika は Node 22（Maintenance LTS、2027-04-30 まで）。本家は [PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525) で Node 24 に揃った。2026-12 の Active LTS は 26

### 進め方の案

1. nishio が、作者（種延）に B の意向を聞く。本家の `vision/` に入れる気があるか、共同保守者になる気があるか
2. 受けてもらえたら、上の「固有の決めごと」を、作者と本家の保守者で決める
3. 作者が、kasseika の main を本家の `vision/` の形に合わせたブランチを作り、本家に PR を出す。本家の [PR 504](https://github.com/digitaldemocracy2030/idobata/pull/504) の環境変数まわりのような、kasseika に無い変更を落とさないよう、本家の分かれた後の 5 件を確かめる
4. 本家の保守者は、本家の手順書どおりに起動して最後まで通るかを確かめる（[[local-trial-2026-12-21]] と同じ流れ）

### 決まった進め方（2026-12-22）

B で進める。上の案と違うのは、PR で中身を照らしてから入れるのではなく、**先に kasseika のコードを push してもらい、テストと本家だけの機能は後から積み直す**こと。その間に使う人のために、先に v1.0 を出す。手順は [[maintenance-status-2026-12-21]] の「v1.0 から v2.0 までの予定」。

**2026-12-23 に実行された**（[PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549)・[PR 553](https://github.com/digitaldemocracy2030/idobata/pull/553)）。下の「見つかった困難」のうち、`slug_1` のインデックス、mongoose 9 のフック、消えた変更の積み直しは、この 2 本で対処された。結果は [[idobata-main-changes-2026-12-23]]。

下の「見つかった困難」のうち、既存の DB の移行と、置き換えで消える本家だけの変更は、v2.0 を「v1.0 の上位互換」と呼ぶ前に確かめる項目になる。

## B を実際に試した結果（2026-12-22）

本家 `0b662ee` と kasseika `b35950e` で合成ツリーを作り、動かして確かめた。**実現できる**。ただし普通の `git merge` ではなく、「`vision/` の中身を kasseika 版に置き換え、本家だけの変更を TypeScript で入れ直す」形になる。難所はコードの衝突より、既存のデータの移行、本家の変更の入れ直し、仕様の選択。

### 普通の merge が向かない理由

- 分かれた点（46412f1、2026-02-18）から、本家は 60 commit、kasseika は 205 commit 進んだ
- `git merge` の衝突は 664 件。大半は、本家の `vision/` への移動、kasseika の `.js` から `.ts` への移行、kasseika が policy を消したことによる
- backend は、テスト込みで本家が約 9,400 行、kasseika が約 54,700 行

### 置き換えたツリーでの検査

node 22 で走らせた。

| 確かめたこと | 結果 |
|---|---|
| backend の型検査・ビルド・テスト | 通る（1,341 件） |
| frontend の型検査・テスト | 通る（207 件） |
| admin の型検査 | 317 件のエラー。policy の vitest を 4 から 5 に上げて揃えると 0 件 |
| admin のテスト | 292 件。最初の 2 回は別々のテストが 1 件ずつ落ちた。vitest を揃えた後は 2 回とも全件通った |
| policy のテスト（vitest 5） | 通る（31 件） |
| 管理者専用の API 18 本（本家の結合テストの一覧） | トークン無し・不正なトークンは 401、editor は 403 で、すべて拒否する |

### 見つかった困難

1. **既存の DB で、新しいテーマが 2 件目から作れない**。kasseika は `slug` を廃止したが、本家で作った DB には一意のインデックス `slug_1` が残り、`slug` の無いテーマどうしが重複とみなされる。画面には「同じタイトルのテーマがあります」という 409 が出る。`slug_1` を消すと作れた。本家で作った管理者のログイン、テーマの公開状態（`isActive`・`disableNewComment` から `status` への移行は kasseika の起動時に走る）、過去のチャットは引き継げた
2. **mongoose 9 で壊れるが、単体テストは全部通る**。本家は 9、kasseika は 8。9 では pre フックに `next` が渡らず、`AdminUser`・`User`・`QuestionLink` の 3 か所が失敗する。管理者がログインできず、表示名の変更は成功と返るのに保存されない。`next()` を外すとどちらも動いた。別に型エラーが 33 件出る（直していない）。本物の MongoDB を通すテストが要る例（[[test-ci-plan-2026-12-22]]）
3. **本家だけの変更が置き換えで消える**。分かれた後の変更（[PR 525](https://github.com/digitaldemocracy2030/idobata/pull/525)〜[PR 537](https://github.com/digitaldemocracy2030/idobata/pull/537) と、v1.0.0 の直前の PR 541〜544 を含む。後者の一覧は [[maintenance-status-2026-12-21]] の「v1.0.0 に入れたもの」）を 1 件ずつ照らし、要るものを TypeScript で入れ直す
4. **運用が変わる**。OpenRouter のキーは `.env` ではなく管理画面で登録し、DB に暗号化して置く。更新の後、登録するまで AI は動かない。回数制限の環境変数の名前も一部違う
5. **チャットのスレッドの重複**。kasseika は参加者・テーマ・論点の組に一意のインデックスを張るが、重複があると作られず、起動もそのまま進む。先に kasseika の `scripts/findDuplicateChatThreads.js` などで調べて整理する
6. **レビューの量**。全行を読むのは現実的でないので、外から API を叩く本家の結合テストを合格の基準にする。`slug`・`isActive` を使う部分は書き換えが要る

### 段取りの案

1. 作者（tanenobu）に意向を聞き、kasseika に固有の決めごとを決める
2. policy を先に分ける（2026-12-23 に済み、[PR 546](https://github.com/digitaldemocracy2030/idobata/pull/546)）。policy の衝突と vitest の版のずれが消える（nishio の「いどばた2027」の案。[[maintenance-status-2026-12-21]]）
3. kasseika の側でフォルダを `vision/` に移してもらい、両方の履歴を残して merge する
4. 本家だけの変更を入れ直し、結合テストを通す
5. DB の移行のスクリプトを付け、既存の環境のコピーで試す
6. 以後の開発を本家に一本化する。2026-12-11 時点の kasseika を取り込んだ後に最新へ追従する試行では、中身の衝突は 0 件だったが、ファイルの置き場所の確認などが 64 件出た

### まだ試していないこと

本物の LLM での対話から抽出まで、python-service、Docker、Node 24、画面の操作、本家の結合テストの移植。

## Open Questions

- ~~作者に、本家に戻す意向があるか~~ → 反応は前向き。メンテナの権限を付けて本人に push してもらう予定（2026-12-22、[[slack-idobata-2026-10-to-12]] の 7 節）→ 2026-12-23 に [PR 549](https://github.com/digitaldemocracy2030/idobata/pull/549) で入った
- 他の fork（samboofficeota-hue、KKA-KBS など）の改良も、B の後の本家に載せられるか。samboofficeota-hue は本家の 2025-09 から分かれていて、kasseika とも離れている
- （政策は 2026-12-23 に別の repo へ分かれたので、本家の問いではなくなった）B の後、いどばた政策（`policy/`）とビジョンの Node の版や lint の設定を揃えるか

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: 「kasseika 以外の fork」の節を足した（nishio「kasseika 以外の fork は検討した？」）
- 2026-12-22: 本家の backend を将来は TypeScript にしたいという方向（nishio）と、それが B とどう関わるかを「見立て」に書いた
- 2026-12-22: 認可の修正のうち管理用の書き込み API の分は、本家で [PR 527](https://github.com/digitaldemocracy2030/idobata/pull/527) として直した
- 2026-12-22: Node の版の記述を直した（本家は PR 525 で 24、Active LTS は 26）
- 2026-12-22: 「B を実際に試した結果」の節を足した。「分かれた後に本家のビジョンに入った変更は 5 件だけ」は 12-21 時点のもので、その後 PR 525〜537 が入った
- 2026-12-23: 作者の反応と、決まった進め方を書いた
- 2026-12-23: 入れ直す変更に、v1.0.0 の直前の PR 541〜544 を足した
- 2026-12-24: B が実行されたことを書いた（[[idobata-main-changes-2026-12-23]]）
- 2026-12-29: Open Questions に、取り込みと政策の分割が済んだことを書いた
- 2026-12-29: 今の本家を基準に見直した考察を [[fork-ideas-2026-12-29]] に書いた
