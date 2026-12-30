---
title: "開いている Issue 77 件を、v2.0 の後の main と照らした記録（2026-12-28）"
type: analysis
summary: "v2.0.0 の後に、開いている Issue 77 件を今のコードと照らした。20 件に済んだことと残りをコメントし、3 件から PR を出した（2026-12-29 に main に入った）。すぐ閉じられるものは無かった。先に決めることがある Issue の一覧を残す"
sources:
  - maintenance-status-2026-12-21.md
  - kasseika-merge-followup-2026-12-25.md
  - mock-sessions-2026-12-27.md
  - https://github.com/digitaldemocracy2030/idobata/issues
---

# 開いている Issue 77 件を、v2.0 の後の main と照らした記録

想定読者: いどばたビジョンの Issue から、次に取り組むものを選ぶ開発者。

2026-12-22 の棚卸し（[[maintenance-status-2026-12-21]]）は v1.0 のコードが相手だった。その後に TypeScript 版への置き換えと v2.0.0 があったので、照らし直した。コードを読んで確かめたもので、下の PR の分のほかは動かしていない。

## 結果

- **閉じたもの**: 無い。要望の全部が入っている Issue は無かった
- **済んだことと残りをコメントしたもの（ビジョン 16 件）**: [20](https://github.com/digitaldemocracy2030/idobata/issues/20)・[50](https://github.com/digitaldemocracy2030/idobata/issues/50)・[185](https://github.com/digitaldemocracy2030/idobata/issues/185)・[206](https://github.com/digitaldemocracy2030/idobata/issues/206)・[210](https://github.com/digitaldemocracy2030/idobata/issues/210)・[216](https://github.com/digitaldemocracy2030/idobata/issues/216)・[218](https://github.com/digitaldemocracy2030/idobata/issues/218)・[219](https://github.com/digitaldemocracy2030/idobata/issues/219)・[220](https://github.com/digitaldemocracy2030/idobata/issues/220)・[263](https://github.com/digitaldemocracy2030/idobata/issues/263)・[268](https://github.com/digitaldemocracy2030/idobata/issues/268)・[270](https://github.com/digitaldemocracy2030/idobata/issues/270)・[332](https://github.com/digitaldemocracy2030/idobata/issues/332)・[397](https://github.com/digitaldemocracy2030/idobata/issues/397)・[512](https://github.com/digitaldemocracy2030/idobata/issues/512)・[516](https://github.com/digitaldemocracy2030/idobata/issues/516)
- **同じく政策（4 件）**: [283](https://github.com/digitaldemocracy2030/idobata/issues/283)・[284](https://github.com/digitaldemocracy2030/idobata/issues/284)・[316](https://github.com/digitaldemocracy2030/idobata/issues/316)・[352](https://github.com/digitaldemocracy2030/idobata/issues/352)。283 と 352 には、コードから見つけた不具合の見込みを書いた。政策の扱いが決まっていないので、直してはいない
- **本文を直したもの**: [567](https://github.com/digitaldemocracy2030/idobata/issues/567)。残りは、メンテナーの一覧を本人に確かめて直すことだけ
- **PR を出したもの（2026-12-29 に `main` に入った）**: 下の 3 件

| PR | 内容 | Issue |
|---|---|---|
| [PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630) | 論点のページの意見一覧を、Markdown でコピー・保存する | [217](https://github.com/digitaldemocracy2030/idobata/issues/217)（merge で閉じる） |
| [PR 631](https://github.com/digitaldemocracy2030/idobata/pull/631) | 3 つのレポートに、最後に作った日時を出す | [215](https://github.com/digitaldemocracy2030/idobata/issues/215) の一部 |
| [PR 632](https://github.com/digitaldemocracy2030/idobata/pull/632) | ボタンと開く画面に、読み上げソフト向けの名前を付ける | [339](https://github.com/digitaldemocracy2030/idobata/issues/339) の一部 |

3 つを `main` の `98b2cc0` に合わせ、テストと Chromium で確かめた（[scripts/verify/issues-215-217-339](https://github.com/nishio/idobata-developer-wiki/tree/main/scripts/verify/issues-215-217-339)）。631 では、ウィンドウの幅が 1366px と 1400px のときに、レポートの PDF のボタンが 2 段目に折り返すようになる。

## 先に決めることがある Issue

コードを書く前に、製品としての判断が要るもの。

| Issue | 決めること |
|---|---|
| [512](https://github.com/digitaldemocracy2030/idobata/issues/512)（優先度 高） | 第 1 段階（1 件ずつ非公開にする）は決まり、[PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635) が入った（v2.0.0 には無い）。確認してから公開する設定は、テーマごとに選べる形（既定は今のまま自動で公開）で作ることに決まり（nishio、2026-12-29）、[PR 682](https://github.com/digitaldemocracy2030/idobata/pull/682) が出ている（2026-12-31 の時点で merge はまだ）。残りは、疑わしい意見を AI が知らせること。本物の LLM が、非公開にした意見を重ねて抽出しないかも確かめていない。確認する人を管理者ではなく書いた本人にする案も、[Issue 512 のコメント](https://github.com/digitaldemocracy2030/idobata/issues/512#issuecomment-8176388193)に書いた |
| [20](https://github.com/digitaldemocracy2030/idobata/issues/20)（優先度 高） | 署名付きの匿名トークンと組織の SSO のどちらから作るか（[[participant-identification]]） |
| [516](https://github.com/digitaldemocracy2030/idobata/issues/516) | アバターを他の利用者にも見せるか。今の画面では、プロフィール画像は本人のマイページにしか出ない |
| [263](https://github.com/digitaldemocracy2030/idobata/issues/263) | 表示名を外部の LLM に送ってよいか |
| [268](https://github.com/digitaldemocracy2030/idobata/issues/268) | 重要論点のタグを、押せない見た目にするか、絞り込みに使うか、出さないか |
| [206](https://github.com/digitaldemocracy2030/idobata/issues/206)・[210](https://github.com/digitaldemocracy2030/idobata/issues/210) | 会話の AI から、食い違う意見を紹介するか、解決策の具体化を求めるか。誘導や負担にならないかを比べてから |
| [397](https://github.com/digitaldemocracy2030/idobata/issues/397) | 1 人の長文や多数の投稿が件数で有利になる点を、どう抑えるか。論点の作り方の既定をどちらにするか（[[mock-sessions-2026-12-27]]） |

## 終わりの条件を募集している Issue

何ができたら解決かが決まっていない要望は、期限を決めて条件を募り、進展が無ければいったん閉じることにした（nishio、2026-12-28）。必要とする人が現れたら、いつでも開き直せる。

- 期限は 2027-01-31。対象は [185](https://github.com/digitaldemocracy2030/idobata/issues/185)・[206](https://github.com/digitaldemocracy2030/idobata/issues/206)・[208](https://github.com/digitaldemocracy2030/idobata/issues/208)・[210](https://github.com/digitaldemocracy2030/idobata/issues/210)・[332](https://github.com/digitaldemocracy2030/idobata/issues/332)・[339](https://github.com/digitaldemocracy2030/idobata/issues/339)・[397](https://github.com/digitaldemocracy2030/idobata/issues/397)
- 条件の案でなくても、「今も困っている」「取り組みたい」という一言があれば、進展とみなす
- 要望が複数並んでいても、一つひとつの終わりが分かるもの（216・218・219 など）は対象にしていない。いどばた政策の Issue も、扱いが決まっていないので外した

## Open Questions

- 幅 1400px のウィンドウから直接作った PDF で、本文が用紙の左側に縮むことがあった。`main` でも同じ。自動操作で PDF を作ったときの結果で、本物の印刷画面で起きるかは確かめていない

## Updates

- 2026-12-28: 初回作成
- 2026-12-28: 終わりの条件が無い 7 件に、期限を決めて条件を募集した
- 2026-12-28: 512 に、公開済みの意見を 1 件ずつ非公開にすることから始める[設計案](https://github.com/digitaldemocracy2030/idobata/issues/512#issuecomment-8127059467)を書いた。抽出済みの一覧から非公開の意見を外すと、同じ内容がまた抜き出されて公開されうる点に注意が要る
- 2026-12-28: 512 の第 1 段階を [PR 635](https://github.com/digitaldemocracy2030/idobata/pull/635)（ドラフト）にした。設計案の 3 つは推奨のとおりに決まった（nishio）。参加者には件数と理由の区分だけを見せる。その意見から作ったまとめは、作り直すまで見せない。文は DB に残し、元に戻せる。確かめた台本は `scripts/verify/issue-512-hide-opinion/`
- 2026-12-28: PR 635 を merge した。衝突した PR 630・631・633 は、main に合わせ直した
- 2026-12-28: 512 の第 1 段階に、同じ内容が別の形で残る場合が 3 つあり、[PR 636](https://github.com/digitaldemocracy2030/idobata/pull/636) で直した（[[post-merge-audit-2026-12-28]]）
- 2026-12-29: [PR 630](https://github.com/digitaldemocracy2030/idobata/pull/630)・[631](https://github.com/digitaldemocracy2030/idobata/pull/631)・[632](https://github.com/digitaldemocracy2030/idobata/pull/632) が `main` に入った。512 の第 1 段階には、その後 [PR 641](https://github.com/digitaldemocracy2030/idobata/pull/641)・[642](https://github.com/digitaldemocracy2030/idobata/pull/642) の直しも入った。終わりの条件を募集した 7 件には、まだ返事が無い
- 2026-12-29: 参加者 1 人が使う AI の量の上限を提案する [Issue 653](https://github.com/digitaldemocracy2030/idobata/issues/653) を立てた。1 日の発言の回数（既定は上限なし）と、1 回の文字数の 2 つ。金額ではなく回数で数えるのは、OpenRouter 以外の接続先では単価が分からないことがあり、参加者にも説明しやすいため。userId はブラウザが作るので、作り直せば数え直しになる。総額は、今までどおり接続先の側の上限で抑える。1 発言あたりの費用は [[v2-release-2026-12-25]]
- 2026-12-29: 512 に、書いた本人が載せる前に確かめる案と、先にできる小さな直し 2 つを書いた。きっかけは [[persona-sessions-2026-12-29]]
- 2026-12-29: 653 を実装し、[PR 662](https://github.com/digitaldemocracy2030/idobata/pull/662) を出した。文字数の上限は案の 2,000 字のままで、環境変数では変えられない。1 日の回数は、AI の返事が返らなかった送信を数えない。返事の前に接続が切れた送信も数えないが、この場合は AI が使われる（[[gotchas]]）。画面を確かめた台本は `scripts/verify/issue-653/`
- 2026-12-29: [PR 662](https://github.com/digitaldemocracy2030/idobata/pull/662) が `main` に入り、653 は close した。1 回 2,000 字の上限は nishio が了解したので、「決めること」の表から外した。安定版の `v2.0` ブランチには入れていない
- 2026-12-29: 512 の第 2 段階の方針が決まった（nishio）。テーマごとに「管理者が確かめてから公開する」を選べるようにし、既定は今のまま自動で公開する。要望そのもので、中傷にも効き、既存のデータの移行も要らない。弱点は 2 つ。架空の会で多かった「自分の話が、確かめる前に載った」には答えない（本人が確かめる形は、同じ土台に後から足せる）。管理者が確認を忘れると、会が空に見える
- 2026-12-29: [638](https://github.com/digitaldemocracy2030/idobata/issues/638) も方針が決まった（nishio）。テーマに自由記述の欄を 2 つ（結果の使い道、主催者からの返事）足す。どちらも任意で、更新日だけを見せ、AI には渡さない。今の「説明」の欄で代わりにすると、文が対話と抽出の AI に渡り、返事がまだ無いことも示せない。Issue にある「作る前に確かめること」は待たずに、並行で確かめる。主催者が書くかどうかは、まだ分からない
- 2026-12-31: 638 は [PR 681](https://github.com/digitaldemocracy2030/idobata/pull/681) で `main` に入り、close した（2026-12-30）。v2.0.0 には無い。Issue の案から変えた点は、返事がまだ無いときの文。「返事はまだありません」ではなく「主催者からの返事が書かれると、このページに表示されます。」と出す。「まだありません」は、使い道を正直に書いた会にだけ出て、書いた会ほど約束を守っていないように見えるため。「何も決めない会」にも合わない。会を開いた人への聞き取り（[545](https://github.com/digitaldemocracy2030/idobata/issues/545)）で、この欄を書くかを確かめることは残っている
- 2026-12-31: 512 の第 2 段階は [PR 682](https://github.com/digitaldemocracy2030/idobata/pull/682) が出ている。CI は通っていて、本物の LLM での通しと、前の版からの更新の実機での確認はしていない（PR の説明による）
