---
title: "いどばたの開発でつまずきやすい点"
type: analysis
summary: "いどばた本家の開発・依存更新で踏んだ、非自明な落とし穴の一覧。mongoose 9 の pre フック、npm の override と lockfile、親ディレクトリの node_modules、npm の版、Dockerfile が前提にする依存の配置、vision/frontend の自前の lockfile"
sources:
  - idobata-dependabot-fix-2026-12-20.md
---

# いどばたの開発でつまずきやすい点

どれも [[idobata-dependabot-fix-2026-12-20]] で踏んだもの。詳しい経緯はそちら。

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

## Updates

- 2026-12-21: 初回作成
