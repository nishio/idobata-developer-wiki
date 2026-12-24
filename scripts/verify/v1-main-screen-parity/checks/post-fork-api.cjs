// v1.0.0 と main に同じ API の確認をして並べる（PR 527・529〜537、消えた・変わったルート）。
// usage: node post-fork-api.cjs   自分用のテーマ「post-fork …」を作り、最後に隠す。
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const WORK = process.env.WORK || path.join(__dirname, "../../../../work/v1-main-screen-parity");
const stamp = Date.now();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const VERS = [
  { v: "v1", api: "http://localhost:18180/api", tok: "token-181" },
  { v: "main", api: "http://localhost:18280/api", tok: "token-182" },
];
const SHARED = "6b2ce6b912a1d4d8e6b6955b";
const rows = {};
const put = (v, name, val) => { (rows[name] ??= {})[v] = val; };

async function run({ v, api, tok }) {
  const token = fs.readFileSync(path.join(WORK, "data", tok), "utf8").trim();
  const call = async (method, url, { body, auth, headers, raw } = {}) => {
    const r = await fetch(url.startsWith("http") ? url : api + url, {
      method, signal: AbortSignal.timeout(20000),
      headers: { ...(body !== undefined && !raw ? { "content-type": "application/json" } : {}), ...(auth ? { authorization: `Bearer ${auth === true ? token : auth}` } : {}), ...headers },
      body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await r.text();
    let json; try { json = JSON.parse(text); } catch {}
    return { s: r.status, text, json, h: r.headers };
  };
  const short = (r) => `${r.s} ${(r.json?.message ?? r.json?.error ?? r.text).toString().slice(0, 90).replace(/\s+/g, " ")}`;

  // --- 自分用のテーマ
  const payload = { title: `post-fork ${stamp}`, slug: `post-fork-${stamp}`, description: "API の確認用", isActive: true, disableNewComment: false };
  let c = await call("POST", "/themes", { auth: true, body: payload });
  put(v, "v1 の形で POST /themes", `${c.s} status=${c.json?.status} isActive=${c.json?.isActive} slug=${c.json?.slug}`);
  const T = c.json._id;
  put(v, "slug なしで POST /themes", short(await call("POST", "/themes", { auth: true, body: { title: `post-fork ${stamp}` } })));
  const dup = await call("POST", "/themes", { auth: true, body: { title: `post-fork ${stamp}`, slug: `post-fork-x-${stamp}` } });
  put(v, "PR537 同じ title", short(dup));
  if (v === "main") {
    const before = await call("GET", `/themes/${T}`);
    put(v, "下書きのテーマを未ログインで GET", short(before));
    const a = await call("PUT", `/themes/${T}`, { auth: true, body: { status: "active" } });
    if (a.s !== 200) throw new Error(short(a));
  }
  const p = await call("PUT", `/themes/${T}`, { auth: true, body: { customPrompt: "変えた指示" } });
  put(v, "公開中のテーマの customPrompt を PUT", `${p.s} customPrompt=${p.json?.customPrompt ?? "(変わらない)"}`);

  // --- PR 527 / 全ルートの認証
  const qid = (await call("GET", `/themes/${SHARED}/questions`)).json[0]._id;
  const guarded = [
    ["POST", "/themes"], ["PUT", `/themes/${T}`], ["DELETE", `/themes/${T}`],
    ["POST", `/themes/${T}/generate-questions`], ["POST", `/themes/${T}/import/generic`],
    ["POST", `/themes/${T}/embeddings/generate`], ["GET", `/themes/${T}/search?queryText=a&itemType=problem`], ["POST", `/themes/${T}/cluster`],
    ["POST", `/questions/${qid}/embeddings/generate`], ["GET", `/questions/${qid}/search?queryText=a&itemType=problem`], ["POST", `/questions/${qid}/cluster`],
    ...["policy", "digest", "visual-report", "report", "debate-analysis"].map((k) => ["POST", `/themes/${SHARED}/questions/${qid}/generate-${k}`]),
    ["PUT", "/site-config"], ["POST", "/auth/users"], ["GET", "/auth/me"],
  ];
  if (v === "main") guarded.push(["GET", "/auth/users"], ["PUT", `/auth/users/${T}`], ["DELETE", `/auth/users/${T}`], ["GET", "/system-config"], ["PUT", "/system-config"], ["DELETE", "/system-config"], ["POST", "/system-config/models"], ["GET", "/system-config/usage"], ["GET", "/system-config/theme-models"], ["GET", "/system-config/credit-status"], ["GET", `/themes/${T}/export`], ["POST", "/themes/import"], ["GET", `/themes/${T}/documents`], ["POST", `/themes/${T}/draft`], ["POST", `/themes/${T}/generate-other-opinions`], ["GET", `/themes/${T}/questions/cluster-map`], ["GET", `/themes/${T}/questions/like-counts`], ["POST", `/themes/${T}/questions/drafts/publish`], ["DELETE", `/themes/${T}/questions/drafts`], ["GET", `/themes/${T}/chat/admin/threads`], ["GET", `/themes/${T}/chat/admin/threads/${T}/messages`], ["POST", `/themes/${T}/pipeline-config/emergency-update`], ["GET", "/themes/default-prompt"], ["GET", "/themes/pipeline-defaults"], ["GET", `/themes/${T}/model-settings`]);
  const bad = [];
  for (const [m, u] of guarded) for (const auth of [undefined, "invalid.token.value"]) {
    const r = await call(m, u, { auth, body: m === "GET" ? undefined : {} });
    if (r.s !== 401) bad.push(`${m} ${u} → ${r.s}`);
  }
  put(v, "PR527 認証なし・不正なトークンで 401 でないもの", `${guarded.length} 本中 ${bad.length ? bad.join(" / ") : "0"}`);

  // --- 参加者がログインなしで使うルート
  for (const u of [`/themes`, `/themes/${SHARED}`, `/themes/${SHARED}/detail`, `/themes/${SHARED}/questions`, `/themes/${SHARED}/questions/${qid}/details`, `/themes/${SHARED}/questions/${qid}/visual-report`, `/themes/${SHARED}/problems`, `/themes/${SHARED}/solutions`, `/themes/${SHARED}/policy-drafts`, `/themes/${SHARED}/digest-drafts`, `/site-config`, `/top-page-data`, `/likes/question/${qid}?userId=user-a-1`, `/themes/${SHARED}/chat/thread?userId=user-a-1`, `/themes/any/chat/thread-by-question?userId=user-a-1&questionId=${qid}`, `/users/user-a-1`]) {
    const r = await call("GET", u);
    const j = r.json;
    const keys = Array.isArray(j) ? `[${j.length}] ${Object.keys(j[0] ?? {}).sort()}` : Object.entries(j ?? {}).map(([k, x]) => k + (Array.isArray(x) ? `[${x.length}]` : "")).sort().join(",");
    put(v, `GET ${u.replaceAll(SHARED, ":t").replaceAll(qid, ":q")}`, `${r.s} ${r.text.includes("sourceOriginId") ? "★sourceOriginId あり " : ""}${keys}`);
  }

  // --- PR 529: 会話の持ち主だけが読み書きできる
  const A = `post-fork-a-${stamp}`, B = `post-fork-b-${stamp}`;
  const m1 = await call("POST", `/themes/${T}/chat/messages`, { body: { userId: A, message: "ベンチが足りないと思います" } });
  put(v, "チャットの送信", `${m1.s} ${Object.keys(m1.json ?? {})}`);
  const th = m1.json.threadId;
  let ext; for (let i = 0; i < 15; i++) { await sleep(700); ext = await call("GET", `/themes/${T}/chat/threads/${th}/extractions?userId=${A}`); if (ext.json?.problems?.length) break; }
  put(v, "PR529 本人が抽出結果を読む", `${ext.s} problems=${ext.json?.problems?.length} solutions=${ext.json?.solutions?.length} sourceOriginId=${ext.text.includes("sourceOriginId")}`);
  put(v, "PR529 本人が会話を読む", `${(await call("GET", `/themes/${T}/chat/threads/${th}/messages?userId=${A}`)).s}`);
  for (const k of ["messages", "extractions"]) {
    put(v, `PR529 他人・userId なしで ${k}`, `${(await call("GET", `/themes/${T}/chat/threads/${th}/${k}?userId=${B}`)).s} / ${(await call("GET", `/themes/${T}/chat/threads/${th}/${k}`)).s}`);
  }
  put(v, "PR529 他人のスレッドに書く", short(await call("POST", `/themes/${T}/chat/messages`, { body: { userId: B, threadId: th, message: "x" } })));
  put(v, "PR529 userId に演算子（チャット）", short(await call("POST", `/themes/${T}/chat/messages`, { body: { userId: { $ne: null }, threadId: th, message: "x" } })));
  put(v, "PR529 userId に演算子（クエリ thread）", short(await call("GET", `/themes/${T}/chat/thread?userId[$ne]=zzz`)));
  const pid = ext.json?.problems?.[0]?._id;
  if (pid) {
    const l1 = await call("POST", `/likes/problem/${pid}`, { body: { userId: B } });
    put(v, "いいねの付け外し", `${l1.s} ${l1.text.slice(0, 40)}`);
  }

  // --- PR 531: プロフィール画像
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  const up = async (buf, name, type) => { const f = new FormData(); f.append("profileImage", new Blob([buf], { type }), name); return call("POST", `/users/${A}/profile-image`, { raw: true, body: f }); };
  put(v, "PR531 HTML を画像と偽って上げる", short(await up(Buffer.from("<html><script>1</script></html>"), "a.html", "image/png")));
  const ok = await up(png, "evil.html", "text/html");
  put(v, "PR531 中身が PNG で名前が .html", `${ok.s} ${ok.json?.profileImageUrl?.replace(/profileImage-?[\d-]+|[0-9a-f-]{20,}/, "…")}`);
  put(v, "PR531 6MB の画像", short(await up(Buffer.concat([png, Buffer.alloc(6 * 1024 * 1024)]), "big.png", "image/png")));
  const url = ok.json?.profileImageUrl;
  if (url) {
    const img = await call("GET", url.replace(/^https?:\/\/[^/]+/, api.replace("/api", "")));
    put(v, "PR531 画像の配信", `${img.s} ${img.h.get("content-type")} nosniff=${img.h.get("x-content-type-options")} csp=${img.h.get("content-security-policy")}`);
  }
  put(v, "PR531 /uploads の画像以外", String((await call("GET", api.replace("/api", "/uploads/profile-images/x.html"))).s));

  // --- PR 530
  put(v, "PR530 初期管理者をトークンなしで作る", short(await call("POST", "/auth/initialize", { body: { name: "x", email: "post-fork@example.org", password: "x" } })));
  const envText = fs.readFileSync(path.join(WORK, "env"), "utf8");
  const boot = envText.match(/^ADMIN_BOOTSTRAP_TOKEN=(.*)$/m)[1];
  put(v, "PR530 正しいトークン（管理者が既にいる）", short(await call("POST", "/auth/initialize", { headers: { "x-admin-bootstrap-token": boot }, body: { name: "x", email: "post-fork@example.org", password: "x" } })));

  // --- PR 534: 参加者ごとの上限（自分の userId だけで数える）
  const C = `post-fork-c-${stamp}`; let n429 = 0, first = 0, last;
  for (let i = 1; i <= 12; i++) { const r = await call("POST", `/themes/${T}/chat/messages`, { body: { userId: C, message: "" } }); if (r.s === 429) { n429++; first ||= i; last = r; } }
  put(v, "PR534 同じ人が 12 回送る", `${first} 回目から 429、本文 ${last?.text} 見出し ${last?.h.get("ratelimit")}`);

  // --- 消えた・変わったもの
  put(v, "Socket.IO の polling", String((await call("GET", api.replace("/api", "/socket.io/?EIO=4&transport=polling"))).s));
  put(v, "フォーム形式（urlencoded）の POST", short(await call("POST", `/themes/${T}/chat/messages`, { raw: true, body: `userId=${A}&message=`, headers: { "content-type": "application/x-www-form-urlencoded" } })));
  put(v, "壊れた JSON", String((await call("POST", `/themes/${T}/chat/messages`, { raw: true, body: "{", headers: { "content-type": "application/json" } })).s));
  const imp = await call("POST", `/themes/${T}/import/generic`, { auth: true, body: { sourceType: "tweet", content: "取り込みの確認", metadata: {} } });
  put(v, "POST import/generic", short(imp));
  const big = await call("POST", `/themes/${T}/import/generic`, { auth: true, body: { sourceType: "tweet", content: "", metadata: { x: "a".repeat(300 * 1024) } } });
  put(v, "300KB の import", short(big));
  put(v, "DELETE テーマ（ALLOW_DELETE_THEME なし）", short(await call("DELETE", `/themes/${T}`, { auth: true })));
  put(v, "空のテーマで論点の生成", short(await call("POST", `/themes/${T}/generate-questions`, { auth: true, body: {} })));

  // --- コンテナの中から（回数制限の IP を分けるため X-Forwarded-For を付けて直に呼ぶ）
  const inner = `
    const go=async()=>{const out={};
     const lg=async(ip,b)=>{const r=await fetch('http://localhost:3000/api/auth/login',{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':ip},body:JSON.stringify(b)});return r.status+' '+(await r.text()).slice(0,120)};
     let codes=[];for(let i=0;i<11;i++)codes.push(await lg('10.77.0.1',{email:'post-fork@example.org',password:'x'}));
     out['PR534 ログインを 11 回失敗']=codes.map(c=>c.slice(0,3)).join(',')+' '+codes.at(-1);
     out['PR534 ほかの IP のログイン']=await lg('10.77.0.2',{email:'post-fork@example.org',password:'x'});
     let c429=0,f=0;const send=async i=>{const r=await fetch('http://localhost:3000/api/themes/${T}/chat/messages',{method:'POST',headers:{'content-type':'application/json','x-forwarded-for':'10.77.0.3'},body:JSON.stringify({userId:'u'+i,message:''})});await r.text();return r.status};
     for(let i=1;i<=605;i++){if(await send(i)===429){c429++;f=f||i}}
     out['PR534 同じ IP から 605 人が送る']=f+' 回目から 429';
     for(const [k,h] of [['鍵なし',{}],['違う鍵',{'x-api-key':'zzz',authorization:'Bearer zzz','x-service-key':'zzz'}]]){const r=await fetch('http://python-service:8000/api/embeddings/generate',{method:'POST',headers:{'content-type':'application/json',...h},body:JSON.stringify({items:[]})}).catch(e=>({status:String(e)}));out['PR532 python-service を'+k+'で呼ぶ']=String(r.status)}
     out['PR525 node']=process.version;
     console.log(JSON.stringify(out))};go()`;
  Object.entries(JSON.parse(execFileSync("docker", ["exec", `parity-${v}-idea-backend-1`, "node", "-e", inner], { encoding: "utf8", timeout: 60000 }).trim())).forEach(([k, x]) => put(v, k, x));

  // --- 片付け
  await sleep(500);
  if (v === "main") { await call("PUT", `/themes/${T}`, { auth: true, body: { status: "closed" } }); put(v, "終了したテーマに送る", short(await call("POST", `/themes/${T}/chat/messages`, { body: { userId: A, message: "x" } }))); await call("PUT", `/themes/${T}`, { auth: true, body: { status: "archived" } }); }
  else { await call("PUT", `/themes/${T}`, { auth: true, body: { disableNewComment: true } }); put(v, "終了したテーマに送る", short(await call("POST", `/themes/${T}/chat/messages`, { body: { userId: A, message: "x" } }))); await call("PUT", `/themes/${T}`, { auth: true, body: { isActive: false } }); }
}
(async () => {
  for (const x of VERS) try { await run(x); } catch (e) { put(x.v, "★途中で失敗", e.stack.slice(0, 400)); }
  for (const [k, r] of Object.entries(rows)) console.log(`${r.v1 === r.main ? "=" : "≠"} ${k}\n    v1  : ${r.v1}\n    main: ${r.main}`);
})();
