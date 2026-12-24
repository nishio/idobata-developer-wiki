const root = Deno.args[0];
const { openLocalDatabase } = await import(`file://${root}/web/server/db/local.ts`);
const { createDocument } = await import(`file://${root}/web/server/lib/documents.ts`);
await openLocalDatabase(`${root}/data/app.db`);
const { getDb } = await import(`file://${root}/web/server/db/mod.ts`);
const { users } = await import(`file://${root}/web/server/db/schema.ts`);
const at = new Date().toISOString();
if (!(await getDb().find(users, "local-owner"))) await getDb().create(users, { id: "local-owner", nickname: "ローカル確認", role: null, created_at: at, updated_at: at });
const md = `# 駅前広場の活用方針（案）

駅前広場を、平日は通勤者の待ち合わせ、休日は小さな催しに使える場所にします。

## 1. 日よけとベンチ

夏の日差しを避けられるよう、広場の北側に日よけを設け、ベンチを 10 基増やします。

## 2. 催しの受付

休日の催しは、市の窓口で 2 週間前までに申し込みを受け付けます。

## 3. 自転車の置き場

広場の東側にある自転車の置き場を、駅の地下に移します。
`;
const id = await createDocument("local-owner", {
  title: "駅前広場の活用方針（案）",
  description: "ローカルでの動作確認用の文書",
  closesAt: "2027-01-31T00:00:00+09:00",
  markdown: md,
});
console.log(id);
