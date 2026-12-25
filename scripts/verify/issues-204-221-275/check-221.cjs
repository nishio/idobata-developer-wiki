// 論点まとめの節の順番を、新しい形・古い形・中身なしのデータで、PC・スマホ・印刷の見た目で確かめる（issue #221）
const { chromium } = require("playwright");
const PORT = process.env.PORT || "5221";
const OUT = process.env.OUT || ".";
const T = "650000000000000000000001";
const Q = "650000000000000000000002";
const axes = [
  { title: "便を増やすか、予約制にするか", options: [
    { label: "便を増やす", description: "決まった時刻に来るので、予約が苦手な人も使える。" },
    { label: "予約制にする", description: "利用のある時だけ走るので、費用を抑えられる。" } ] },
  { title: "費用をだれが負担するか", options: [
    { label: "市が負担する", description: "通院は生活に欠かせないので、税で支える。" },
    { label: "利用者も負担する", description: "続けるために、使う人も一部を払う。" } ] },
];
const agreementPoints = ["通院の足は、運転できない人にとって欠かせない。", "病院の受付時間に合う便が必要である。"];
const cases = {
  new: { data: { axes, agreementPoints, disagreementPoints: [] }, want: ["合意点", "主要な論点と対立軸"] },
  old: { data: { axes, agreementPoints, disagreementPoints: ["便を増やすべきか、予約制にすべきか。", "費用を市が負担するか、利用者も負担するか。", "付き添いの人の運賃を無料にするか。"] }, want: ["合意点", "主要な論点と対立軸", "そのほかの対立点"] },
  empty: { data: { axes: [], agreementPoints: [], disagreementPoints: [] }, want: ["まだ生成されていません"] },
};
const theme = { _id: T, title: "地域の交通を考える", description: "", status: "active", tags: [] };
const question = { _id: Q, questionText: "どうすれば通院の足を保てるか？", tagLine: "通院の足", tags: [], voteCount: 0 };
const respond = (path, debateData) => {
  if (path.endsWith("/site-config")) return { _id: "c", title: "確認用サイト", aboutMessage: "", requireLogin: false };
  if (path.includes("/users/")) return { displayName: "確認", profileImagePath: null };
  if (path.includes("/chat/thread")) return { threadId: "t", messages: [] };
  if (path.endsWith("/reference-documents")) return { documents: [] };
  if (path.endsWith("/transparency")) return { enabled: false, stages: [], changeLogs: [] };
  if (path.endsWith("/details")) return { question, relatedProblems: [], relatedSolutions: [], debateData, reportExample: null, visualReport: null };
  if (path.endsWith("/detail")) return { theme, keyQuestions: [question], issues: [], solutions: [], withdrawnQuestions: [], otherOpinions: null };
  return [];
};

(async () => {
  const browser = await chromium.launch();
  let ng = 0;
  const check = (name, ok, got) => {
    if (!ok) ng++;
    console.log(ok ? "OK" : "NG", name, ok ? "" : JSON.stringify(got));
  };
  for (const [name, { data, want }] of Object.entries(cases)) {
    for (const [device, viewport] of [["pc", { width: 1400, height: 1000 }], ["sp", { width: 390, height: 844 }]]) {
      const page = await browser.newPage({ viewport });
      page.setDefaultTimeout(8000);
      page.setDefaultNavigationTimeout(25000);
      page.on("pageerror", (e) => check(`${name}/${device}: 例外`, false, e.message));
      await page.addInitScript(() => { window.print = () => {}; });
      await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.port !== PORT) return route.abort();
        if (!url.pathname.startsWith("/api")) return route.continue();
        return route.fulfill({ json: respond(url.pathname, data) });
      });
      await page.goto(`http://localhost:${PORT}/themes/${T}/questions/${Q}`);
      const card = page.locator('[data-print-section="debate"]');
      await card.waitFor();
      const expand = card.getByRole("button", { name: "すべて読む" });
      if (name !== "empty") {
        await card.screenshot({ path: `${OUT}/${name}-${device}-collapsed.png` });
        await expand.click();
      }
      const got = await card.locator("h4").allInnerTexts();
      check(`${name}/${device}: 節の順番`, JSON.stringify(got) === JSON.stringify(want), got);
      const text = await card.innerText();
      for (const p of [...data.agreementPoints, ...data.disagreementPoints]) check(`${name}/${device}: ${p}`, text.includes(p), text);
      const download = card.getByRole("button", { name: "PDFダウンロード" });
      check(`${name}/${device}: ダウンロードの可否`, (await download.isDisabled()) === (name === "empty"));
      await card.screenshot({ path: `${OUT}/${name}-${device}.png` });
      if (name === "old" && device === "pc") {
        await download.click();
        await page.emulateMedia({ media: "print" });
        await page.setViewportSize({ width: 718, height: 1000 });
        check("old/印刷: 節の順番", JSON.stringify(await card.locator("h4:visible").allInnerTexts()) === JSON.stringify(want));
        await page.screenshot({ path: `${OUT}/old-print.png`, fullPage: true });
      }
      await page.close();
    }
  }
  await browser.close();
  console.log(`${ng} NG`);
  process.exitCode = ng ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
