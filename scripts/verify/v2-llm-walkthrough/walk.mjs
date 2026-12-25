// 会を開く人と参加者の手順を、本番用の構成と本物の LLM で最初から最後まで通す。使い方は README.md
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { setTimeout as sleep } from 'node:timers/promises';
const { chromium } = createRequire(import.meta.url)('playwright');
const { WORK } = process.env, FAKE = process.env.FAKE === '1', DATA = WORK + '/data';
const F = 'http://localhost:18480', A = 'http://localhost:18481', MAX_COST = Number(process.env.MAX_COST_USD || 3);
const KEY = FAKE ? 'fake' : process.env.OPENROUTER_EVAL_API_KEY;
if (!KEY || KEY.startsWith('op://')) throw new Error('OPENROUTER_EVAL_API_KEY が届いていません');
// 本家の評価用データ（架空の市の路線バス）。TypeScript を読めない node もあるので、型の部分だけを取り除いて読む
const dataset = fs.readFileSync(`${WORK}/src/vision/idea-discussion/backend/scripts/modelEval/dataset/transitDataset.ts`, 'utf8').replace(/^import type .*$/m, '').replace('transitDataset: EvalDataset', 'transitDataset');
fs.writeFileSync(DATA + '/dataset.mjs', dataset);
const { transitDataset: data } = await import(DATA + '/dataset.mjs');
const PW = fs.readFileSync(DATA + '/admin-password', 'utf8').trim();

const out = { fake: FAKE, commit: execFileSync('git', ['-C', WORK + '/src', 'log', '-1', '--format=%H']).toString().trim(), checks: [], seconds: {} };
let ng = 0;
// pass が null なら、偽の LLM では判定できない項目
const ok = (name, pass, got = '') => { if (pass === null) { out.checks.push({ name, pass: null, got: '' }); console.log(`--  ${name}（偽の LLM なので未判定）`); return true; } if (!pass) ng++; const g = typeof got === 'string' ? got : JSON.stringify(got); out.checks.push({ name, pass: !!pass, got: g.slice(0, 500) }); console.log(`${pass ? 'OK  ' : 'NG  '}${name}${g ? ' | ' + g.slice(0, 200) : ''}`); return !!pass; };
const must = (name, pass, got) => { if (!ok(name, pass, got)) throw new Error(`先に進めません: ${name}`); };
const H = { 'content-type': 'application/json' };
// admin: 管理画面の側から、管理者として呼ぶ。false なら参加者として、利用者画面の側から呼ぶ
const call = async (method, path, body, admin = true) => {
  const form = body instanceof FormData, headers = admin ? { ...H } : { 'content-type': H['content-type'] }; if (form) delete headers['content-type'];
  const r = await fetch(`${admin ? A : F}/api${path}`, { method, headers, body: form ? body : body && JSON.stringify(body), signal: AbortSignal.timeout(240_000) });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch {}
  return { status: r.status, body: json ?? text };
};
const until = async (what, fn, limitMs = FAKE ? 30_000 : 240_000) => { const t = Date.now(); for (;;) { const v = await fn(); if (v) return v; if (Date.now() - t > limitMs) throw new Error(`${limitMs / 1000} 秒待っても終わりません: ${what}`); await sleep(1500); } };
const logs = () => execFileSync('docker', ['logs', 'idobata-verify-transparency-idea-backend-1'], { maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const count = (text, s) => text.split(s).length - 1;
// 裏で進む抽出や結び付けが終わるまで待つ（呼び出しが増えず、途中のものも無い状態が続くまで）
const settle = async (quietMs = FAKE ? 4000 : 12_000) => {
  let last = '', since = Date.now(); const start = Date.now();
  for (;;) {
    const l = logs(), started = count(l, 'Calling LLM with options:'), ended = count(l, '[LLM usage]') + count(l, 'Error calling LLM:'), now = `${started}/${ended}`;
    if (now !== last) { last = now; since = Date.now(); }
    if (Date.now() - since > (started <= ended ? quietMs : 60_000)) return;
    if (Date.now() - start > 480_000) throw new Error('裏の処理が 8 分たっても終わりません');
    await sleep(1500);
  }
};
const keyInfo = async () => (await (await fetch('https://openrouter.ai/api/v1/key', { headers: { authorization: `Bearer ${KEY}` } })).json()).data;
let usage0 = 0;
const cost = async () => FAKE ? 0 : (await keyInfo()).usage - usage0;
let phaseStart = Date.now();
const phase = async (name) => { const c = await cost(); if (c > MAX_COST) throw new Error(`費用が $${MAX_COST} を超えたので止めました（$${c.toFixed(2)}）`); if (phase.name_) out.seconds[phase.name_] = Math.round((Date.now() - phaseStart) / 1000); phase.name_ = name; phaseStart = Date.now(); console.log(`\n== ${name}（ここまで $${c.toFixed(3)}）`); };
const file = (name, text) => { const f = new FormData(); f.append('file', new Blob([text], { type: 'text/plain' }), name); f.append('reason', '確認用'); return f; };
const clean = (t) => t.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// 続けて書いた文を、時間をおいて 1 人の参加者として送る
const talk = async (themeId, userId, messages, extra = {}) => {
  const turns = []; let threadId;
  for (const message of messages) { const r = await call('POST', `/themes/${themeId}/chat/messages`, { userId, message, threadId, context: 'theme', ...extra }, false); threadId = r.body?.threadId ?? threadId; turns.push({ user: message, status: r.status, ai: r.body?.response ?? r.body, citations: r.body?.referenceCitations }); if (r.status !== 200) break; }
  return { userId, threadId, turns };
};

let browser;
try {
  await phase('1 接続の設定');
  if (!FAKE) { const k = await keyInfo(); must('OpenRouter のキーが有効', !!k, 'キーを受け付けません'.slice(k ? 99 : 0)); usage0 = k.usage; if (k.limit === null) console.log('注意: このキーには利用額の上限が付いていません'); }
  H.authorization = 'Bearer ' + (await call('POST', '/auth/login', { email: 'admin@example.org', password: PW })).body.token;
  const conf = await call('PUT', '/system-config', FAKE ? { llm: { kind: 'openai-compatible', baseUrl: 'http://fake-llm:8000/v1', apiKey: KEY }, models: { standard: 'fake', pro: 'fake', visual: 'fake' } } : { llm: { kind: 'openrouter', apiKey: KEY } });
  must('管理画面の API で接続先を保存できる', conf.status === 200, conf.status === 200 ? '' : conf.body);
  ok('保存した応答にキーの全体が出ない', FAKE ? null : !JSON.stringify(conf.body).includes(KEY));

  await phase('2 テーマと参考資料');
  const theme = await call('POST', '/themes', { title: data.theme.title + (FAKE ? Date.now() : ''), description: data.theme.description, status: 'draft' }); must('テーマを作れる', theme.status === 201, theme.status === 201 ? '' : theme.body); const T = theme.body._id;
  const FACT = 'みどり野市の市民バス「みどり号」は、2027年4月から土曜の最終便を20時35分に延ばす。';
  must('参考資料を登録できる', (await call('POST', `/themes/${T}/documents`, file('みどり号の計画.txt', `みどり号の運行計画\n\n${FACT}\n\n平日の最終便は変わらない。`))).status === 201);
  ok('下書きのテーマは参加者に見えない', (await call('GET', `/themes/${T}/detail`, null, false)).status === 404);
  const setStatus = (id, status) => call('PUT', `/themes/${id}`, { status });
  // 参考資料のあるテーマは、資料の概要を作り終えるまで公開できない
  ok('資料の概要が無いと、公開を断る', (await setStatus(T, 'active')).status === 409);
  const makeGuides = async (id) => { const g = await call('POST', `/themes/${id}/documents/source-guides/generate`, {}); must('資料の概要の作成を始められる', g.status < 300, g.status < 300 ? '' : g.body); await settle(); };
  await makeGuides(T);
  const pub = await setStatus(T, 'active'); must('公開できる', pub.status === 200, pub.status === 200 ? '' : pub.body);

  await phase('3 参加者の会話');
  const talks = data.chatThreads.map((t) => [t.id, t.messages.filter((m) => m.role === 'user').map((m) => m.content)]);
  const [threads, asked, offTopic] = await Promise.all([
    Promise.all(talks.map(([id, ms]) => talk(T, `uuid-${id}`, ms))),
    talk(T, 'uuid-shiryo', ['土曜の夜もバスはありますか？最終便が何時になるか知りたいです。']),
    talk(T, 'uuid-hoka', ['明日の東京の天気を教えて。']),
  ]);
  out.threads = [...threads, asked, offTopic];
  const turns = out.threads.flatMap((t) => t.turns);
  must('すべての発言に AI が返事をする', turns.every((t) => t.status === 200 && typeof t.ai === 'string' && t.ai.trim()), `${turns.filter((t) => t.status === 200).length}/${turns.length}`);
  ok('参考資料にもとづいて答える（20時35分）', FAKE ? null : /20時35分|20:35|午後8時35分/.test(asked.turns[0].ai), asked.turns[0].ai);
  await Promise.all(data.importedItems.map(async (i) => ok(`取り込み: ${i.id}`, (await call('POST', `/themes/${T}/import/generic`, { sourceType: i.sourceType, content: i.content })).status === 201)));

  // 1 人は、実際の画面から話す
  browser = await chromium.launch(); const errs = [];
  const open = async (path, viewport = { width: 1300, height: 1000 }) => { const p = await (await browser.newContext({ viewport })).newPage(); p.setDefaultTimeout(20_000); p.on('pageerror', (e) => errs.push(e.message)); await p.goto(F + path); await p.waitForLoadState('networkidle'); return p; };
  {
    const p = await open(`/themes/${T}`); const box = p.getByLabel('AIへのメッセージ').locator('visible=true').first();
    await box.fill('夜の10時に仕事が終わるので、帰りのバスがありません。'); const reply = p.waitForResponse((r) => r.url().endsWith('/chat/messages'), { timeout: 90_000 });
    await box.press('Control+Enter'); if (!await Promise.race([reply.then(() => true), sleep(1500)])) await p.getByRole('button', { name: /送信/ }).locator('visible=true').first().click().catch(() => {});
    const r = await reply; const ai = (await r.json()).response; await sleep(1000);
    ok('画面から送ると、AI の返事が画面に出る', r.status() === 200 && (await p.locator('body').innerText()).includes(ai.replace(/[*#`]/g, '').trim().slice(0, 8)), ai); await p.screenshot({ path: DATA + '/chat.png' });
  }

  await phase('4 意見の抽出');
  await settle();
  const list = async (kind) => (await call('GET', `/themes/${T}/${kind}`)).body;
  const [problems, solutions] = await Promise.all([list('problems'), list('solutions')]);
  out.statements = { problems: problems.map((x) => x.statement), solutions: solutions.map((x) => x.statement) };
  must('課題と解決策が抽出される', problems.length > 0 && solutions.length > 0, `課題 ${problems.length}・解決策 ${solutions.length}`);
  const all = [...out.statements.problems, ...out.statements.solutions];
  ok('意見の文が長すぎない（120 字以内）', FAKE ? null : all.every((s) => s.length <= 120), `最長 ${Math.max(...all.map((s) => s.length))} 字`);
  ok('関係ない質問（天気）が意見にならない', FAKE ? null : !all.some((s) => s.includes('天気')), all.filter((s) => s.includes('天気')).join(' / '));

  await phase('5 締め切りと重要論点');
  must('終了にできる', (await setStatus(T, 'closed')).status === 200);
  ok('終了の後は、会話を断る', (await talk(T, 'uuid-ato', ['まだ書けますか'])).turns[0].status === 409);
  const gen = await call('POST', `/themes/${T}/generate-questions`, {}); must('重要論点を作れる', gen.status === 200, gen.body);
  const drafts = (await call('GET', `/themes/${T}/questions`)).body;
  ok('論点の数が 1〜6', drafts.length >= 1 && drafts.length <= 6, `${drafts.length} 個`);
  ok('論点は「どうすれば」の問いで、賛否を問わない', FAKE ? null : drafts.every((q) => /どうすれば|どうしたら|どのように/.test(q.questionText) && !q.questionText.includes('望ましいだろうか')));
  ok('下書きは参加者に見えない', (await call('GET', `/themes/${T}/detail`, null, false)).body.keyQuestions.length === 0);
  must('まとめて公開できる', (await call('POST', `/themes/${T}/questions/drafts/publish`, { mode: 'add' })).status === 200);

  await phase('6 意見との結び付け');
  await settle();
  const qs = (await call('GET', `/themes/${T}/detail`, null, false)).body.keyQuestions; must('公開した論点が参加者に見える', qs.length === drafts.length, `${qs.length} 個`);
  const detail = async (id) => (await call('GET', `/themes/${T}/questions/${id}/details`, null, false)).body;
  out.questions = await Promise.all(qs.map(async (q) => { const d = await detail(q._id); return { id: q._id, text: q.questionText, tagLine: q.tagLine, tags: q.tags, problems: d.relatedProblems.map((x) => [x.relevanceScore, x.statement]), solutions: d.relatedSolutions.map((x) => [x.relevanceScore, x.statement]) }; }));
  const linked = (q) => q.problems.length + q.solutions.length;
  ok('どの論点にも、意見が結び付く', out.questions.every((q) => linked(q) > 0), out.questions.map(linked).join('・') + ' 件');
  const linkedTexts = new Set(out.questions.flatMap((q) => [...q.problems, ...q.solutions].map((x) => x[1])));
  out.unlinked = all.filter((s) => !linkedTexts.has(s)); console.log(`どの論点にも結び付かない意見: ${out.unlinked.length}/${all.length} 件`);

  await phase('7 レポート');
  const targets = [...out.questions].sort((a, b) => linked(b) - linked(a)).slice(0, 2);
  for (const q of targets) for (const kind of ['debate-analysis', 'report', 'visual-report']) ok(`作成を始められる: ${kind}`, (await call('POST', `/themes/${T}/questions/${q.id}/generate-${kind}`, {})).status < 300);
  ok('作成を始められる: そのほかの意見', (await call('POST', `/themes/${T}/generate-other-opinions`, {})).status < 300);
  await Promise.all(targets.map((q) => until(`レポート（${q.tagLine}）`, async () => { const d = await detail(q.id); if (!d.debateData?.axes?.length || !d.reportExample || !d.visualReport) return false; q.debate = d.debateData; q.report = d.reportExample; q.visual = typeof d.visualReport === 'string' ? d.visualReport : d.visualReport.overallAnalysis; return true; }).catch((e) => ok(e.message, false))));
  await settle();
  for (const [i, q] of targets.entries()) { ok(`論点まとめ・意見まとめ・イラスト要約ができる（${i + 1}）`, q.debate && q.report && q.visual); if (q.visual) fs.writeFileSync(`${DATA}/visual-${i + 1}.html`, q.visual); }
  out.otherOpinions = (await call('GET', `/themes/${T}/detail`, null, false)).body.otherOpinions;

  await phase('8 論点での会話と画面');
  await setStatus(T, 'active');
  const q0 = targets[0]; const qt = await talk(T, 'uuid-ronten', ['いちばん意見が分かれているのはどこですか？', '私は、予約制にするなら電話でも受け付けてほしいです。'], { context: 'question', questionId: q0.id }); out.threads.push(qt);
  ok('論点のページの会話に答える', qt.turns.length === 2 && qt.turns.every((t) => t.status === 200), qt.turns[0].ai);
  for (const [name, path, vp] of [['theme', `/themes/${T}`], ['question', `/themes/${T}/questions/${q0.id}`], ['question-sp', `/themes/${T}/questions/${q0.id}`, { width: 390, height: 844 }]]) { const p = await open(path, vp); await sleep(800); const t = await p.locator('body').innerText(); ok(`画面が開き、論点が出る: ${name}`, t.includes(q0.tagLine) || t.includes(q0.text)); await p.screenshot({ path: `${DATA}/${name}.png`, fullPage: true }); }
  { const p = await open(`/themes/${T}/questions/${q0.id}`); await (await browser.contexts().at(-1)).grantPermissions(['clipboard-read', 'clipboard-write'], { origin: F }); const c = p.locator('[data-print-section="debate"]'); await c.getByRole('button', { name: 'Markdownをコピー' }).click(); await c.getByText('コピーしました').waitFor(); out.markdown = await p.evaluate(() => navigator.clipboard.readText()); ok('論点まとめを Markdown でコピーできる', out.markdown.includes('## 論点まとめ')); }
  ok('画面の JavaScript のエラーが無い', errs.length === 0, errs.join(' / '));

  await phase('9 長い参考資料（検索して答える方式）');
  const L = (await call('POST', '/themes', { title: '市民バスの記録を読む' + (FAKE ? Date.now() : ''), description: '長い資料をもとに、市民バスのこれからを話し合います。', status: 'draft' })).body._id;
  const TOPICS = ['停留所の屋根', '車いすの乗り降り', '運賃の支払い', '運転手の採用', '時刻表の見やすさ', '雪の日の運行', '学校への通学', '病院への通院'], SECRET = 'ひばり台停留所の待合所は、2028年10月に木造の平屋へ建て替え、費用は1,840万円とする。';
  const long = Array.from({ length: 640 }, (_, i) => `第${i + 1}節 ${TOPICS[i % 8]}\n\n第${i + 1}回の聞き取りでは、${TOPICS[i % 8]}について${(i * 7) % 43 + 3}人から話を聞いた。路線${(i * 5) % 17 + 1}番の沿線では、朝と夕方で困りごとが違うという声があった。担当者は、費用と人手の見込みを次の回までに調べると答えた。記録の番号は${1000 + i * 13}である。${'この節の内容は、次の回の話し合いで改めて確かめる。'.repeat(2)}${i === 411 ? '\n\n' + SECRET : ''}`).join('\n\n');
  must('10 万字を超える資料を登録できる', (await call('POST', `/themes/${L}/documents`, file('市民バスの記録.txt', long))).status === 201, `${long.length} 字`);
  await makeGuides(L); must('長い資料のテーマを公開できる', (await setStatus(L, 'active')).status === 200);
  const lt = await talk(L, 'uuid-nagai', ['ひばり台停留所の待合所は、いつ、いくらで建て替えますか？']); out.threads.push(lt); const la = lt.turns[0];
  ok('長い資料から探して答える（2028年10月・1,840万円）', FAKE ? null : (/2028年10月/.test(la.ai) && /1,?840万/.test(la.ai)), la.ai);
  ok('引用が付く', FAKE ? null : la.citations?.length > 0, la.citations ?? 'なし');
  await phase('10 まとめ');
} catch (e) { ok('最後まで通る', false, e.message); }
finally {
  await browser?.close();
  const l = logs(); fs.writeFileSync(DATA + '/backend.log', FAKE ? l : l.replaceAll(KEY, '***'));
  const by = {}; for (const m of l.matchAll(/^\[LLM usage\] (.*)$/gm)) { const u = JSON.parse(m[1]), k = `${u.purpose} / ${u.model}`; by[k] ??= { calls: 0, prompt: 0, cached: 0, completion: 0 }; by[k].calls++; by[k].prompt += u.promptTokens ?? 0; by[k].cached += u.cachedTokens ?? 0; by[k].completion += u.completionTokens ?? 0; }
  out.usage = by; out.llmErrors = [...l.matchAll(/^Error calling LLM:.*$/gm)].map((m) => m[0].slice(0, 300));
  ok('LLM の呼び出しに失敗が無い', out.llmErrors.length === 0, `${out.llmErrors.length} 件 ${out.llmErrors[0] ?? ''}`);
  if (!FAKE) { await sleep(5000); out.costUsd = await cost().catch(() => null); }
  // 登録したキーを消す（この後、データベースごと片付ける）
  await call('DELETE', '/system-config').catch(() => {});
  const text = JSON.stringify(out, null, 2); if (!FAKE && text.includes(KEY)) throw new Error('結果にキーが混ざったので保存しませんでした');
  fs.writeFileSync(DATA + '/result.json', text);
  const list = (xs) => xs.map((x) => `- ${x}`).join('\n');
  fs.writeFileSync(DATA + '/result.md', [`# 通しの確認の結果${FAKE ? '（偽の LLM）' : ''}`, `対象: ${out.commit}　費用: $${(out.costUsd ?? 0).toFixed(3)}　NG: ${ng} 件`, '## 機械で確かめたこと', list(out.checks.map((c) => `${c.pass === null ? '未判定' : c.pass ? 'OK' : '**NG**'} ${c.name}${c.pass === false ? ' — ' + c.got : ''}`)),
    '## 会話', ...(out.threads ?? []).map((t) => `### ${t.userId}\n\n${t.turns.map((x) => `**参加者**: ${x.user}\n\n**AI**: ${typeof x.ai === 'string' ? x.ai : JSON.stringify(x.ai)}`).join('\n\n')}`),
    '## 抽出された課題', list(out.statements?.problems ?? []), '## 抽出された解決策', list(out.statements?.solutions ?? []),
    '## 重要論点と、結び付いた意見', ...(out.questions ?? []).map((q) => `### ${q.tagLine}\n\n${q.text}\n\n${list([...q.problems, ...q.solutions].map(([s, x]) => `${s} ${x}`))}`), '## どの論点にも結び付かなかった意見', list(out.unlinked ?? []),
    '## 論点まとめと意見まとめ', ...(out.questions ?? []).filter((q) => q.debate).map((q) => `### ${q.tagLine}\n\n合意点\n\n${list(q.debate.agreementPoints ?? [])}\n\n対立軸\n\n${list((q.debate.axes ?? []).map((a) => `${a.title}: ${(a.options ?? []).map((o) => `${o.label}（${o.description}）`).join(' / ')}`))}\n\n対立点\n\n${list(q.debate.disagreementPoints ?? [])}\n\n意見まとめ\n\n${q.report?.introduction ?? ''}\n\n${list((q.report?.issues ?? []).map((i) => `${i.title}: ${i.description}`))}\n\nイラスト要約の文字\n\n${clean(q.visual ?? '')}`),
    '## LLM の使用量', '| 処理 / モデル | 回数 | 入力 | うちキャッシュ | 出力 |\n|---|---|---|---|---|\n' + Object.entries(by).map(([k, u]) => `| ${k} | ${u.calls} | ${u.prompt} | ${u.cached} | ${u.completion} |`).join('\n')].join('\n\n') + '\n');
  console.log(`\n${ng ? `NG が ${ng} 件` : 'NG なし'}${FAKE ? '' : `、費用 $${(out.costUsd ?? 0).toFixed(3)}`}\n読むもの: ${DATA}/result.md`); process.exitCode = ng ? 1 : 0;
}
