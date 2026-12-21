---
title: "いどばたの開発でつまずきやすい点"
type: analysis
summary: "いどばた本家の開発・依存更新で踏んだ、非自明な落とし穴の一覧。mongoose 9 の pre フック、npm の override と lockfile、親ディレクトリの node_modules、npm の版、Dockerfile が前提にする依存の配置、vision/frontend の自前の lockfile。Slack で報告されてきたもの（ビジョンだけ使いたいのに政策の準備までしてしまう、ポート 3000 の衝突、instanceof によるメッセージの判定、テーマが一覧に出ない、出力への他言語の混入）"
sources:
  - idobata-dependabot-fix-2026-12-20.md
  - slack-idobata-2025-03-to-2026-10.md
---

# いどばたの開発でつまずきやすい点

前半は [[idobata-dependabot-fix-2026-12-20]] で踏んだもの（詳しい経緯はそちら）。後半の「Slack で報告されてきた落とし穴」は、2025〜2026 年に Slack で報告されたもの。

## mongoose 9 は pre フックに `next` を渡さない

`function (next) { ...; next(); }` のままだと保存のたびに TypeError で落ちる。async 関数にしてエラーは throw する形に直す（mongoose 8 でも動く）。本家の単体テストは DB に触れないので、依存を上げただけでは `npm run check` が通ってしまう。

## npm の override は lockfile の既存のエントリを消さないと効かない

`overrides` を足して `npm install` しても、lockfile にある版は残る。エントリを消して入れ直すと効くが、子の依存が lockfile から黙って欠けることがある（`npm install` も `npm audit` も成功する）。lockfile の各エントリの依存が解決できるかを確かめ、欠けたら親のエントリも消して入れ直す。

## 開発者 wiki の `work/` に clone すると、wiki の `node_modules` で依存の欠けが隠れる

この wiki の root には Quartz 用の `node_modules` がある。`work/idobata` で動かすと、lockfile から欠けた依存が wiki 側から読まれて動いてしまう。最終確認は `work/` の外のまっさらな clone と、CI と同じ node 20 のコンテナで行う。

## npm の版で結果が変わる

- npm 9.2・10.9 は workspace の依存更新の途中で `Cannot read properties of null (reading 'edgesOut')` で落ちた。npm 11 なら通る
- npm 11 が書く lockfile は npm 10 と形が違う。CI と Docker は node 20（npm 10）なので、最後に node 20 のコンテナで `npm install` し直して形式を揃え、2 回目の install で差分が出ないことを確かめる

## Dockerfile は依存の配置を前提にしている

idea-discussion の backend の Dockerfile は root の `node_modules` だけをコピーし、compose も同じ場所を匿名ボリュームで覆う。依存の入れ直しで express などが workspace の下の `node_modules` に置かれると、コンテナで起動しない。lockfile の検査では分からないので、イメージを実際に起動して確かめる。

## `vision/frontend` は workspace なのに自前の lockfile を持つ

docker compose がこのディレクトリだけをマウントして `npm install` するため。依存を更新するときは root と `vision/frontend` の 2 つの lockfile の両方が対象になる。

## 確かめ方: main とブランチで同じことを流して比べる

「動いた」だけでなく、更新前と同じ振る舞いかを見る。比べることで、見つけた不具合が今回の変更によるものか、前からあるものかも切り分けられる（[Issue 514](https://github.com/digitaldemocracy2030/idobata/issues/514)・[Issue 515](https://github.com/digitaldemocracy2030/idobata/issues/515) はどちらも main で同じ結果だった）。

## Slack で報告されてきた落とし穴

ここから下は [[slack-idobata-2025-03-to-2026-10]] で利用者や開発者が報告したもの。今の main（7035ffa）でコードに同じ形が残っていることは確かめたが、再現はしていない。

### いどばたビジョンだけ使いたいのに、いどばた政策の準備までしてしまう

人も AI も、ビジョンだけを使いたいのに、政策にしか要らない GitHub App の設定や PostgreSQL を準備しようとする（2025-10）。`policy/backend/Dockerfile` はビルド時に GitHub App の秘密鍵のファイルをコピーするので、鍵が無いと全サービスまとめてのビルドが失敗する（[Issue 500](https://github.com/digitaldemocracy2030/idobata/issues/500)）。ビジョンだけなら、compose で動かすサービスをビジョンのものに絞る。

### バックエンドのポート 3000 が広聴AI とぶつかる

広聴AI を同じ機械で動かしているとポートが取れず、画面には「データ取得に失敗しました」としか出ない（2025-06、2025-08）。

### チャットのメッセージの種類を `instanceof` で見分けている

フロントは `UserMessage` などのクラスで発言の種類を表し、表示を `instanceof UserMessage` で分けている。API から取った値を `as Message[]` でキャストするだけの箇所（`vision/frontend/src/components/AppLayout.tsx`）では、クラスのインスタンスにならないので、利用者の発言が AI の側に表示される。立憲民主党向けのクラウドで起き、手元では起きなかった（2025-08）。nishio は「role の値で分けていれば起きなかった」とした。

### 管理画面で作ったテーマが一覧に出ない

2025-10 と 2025-12 に、複数の人が同じところで詰まった。kasseika の fork が「非アクティブなテーマ」まわりを直している（[[idobata-forks-observation-2026-12-20]]）。

### LLM の出力に日本語以外が混ざる

Gemini 2.5 Pro でキリル文字やハングル、英語が混ざった（2025-05、2025-08）。プロンプトで日本語を明示する PR は自動で閉じられた。キリル文字とハングルは正規表現で検知してやり直すのが簡単、という案がある。

### 一括置換で別の語まで変わる

「問い」を「重要論点」に置き換えたとき、プロンプトの「問い合わせる」まで変わった（[PR 428](https://github.com/digitaldemocracy2030/idobata/pull/428)）。用語を変えるときは、プロンプトの文面も差分で読む。

## Updates

- 2026-12-21: 初回作成
- 2026-12-21: Slack で報告されてきた落とし穴を足した（[[slack-idobata-2025-03-to-2026-10]]）
