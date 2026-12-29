// OpenAI 互換の受け口で受けて、`claude -p` に答えさせる中継。いどばたの「OpenAI 互換」の接続先として使う
// node llm-bridge.cjs <待ち受ける IP> <port>    ログ（件数・時間だけでなく中身も）は $WORK/data/llm.log
const http = require('http'), fs = require('fs'), os = require('os'), { spawn } = require('child_process');
const [ip, port] = process.argv.slice(2), LOG = process.env.WORK + '/data/llm.log', KEY = fs.readFileSync(process.env.WORK + '/data/bridge-key', 'utf8').trim();
// claude -p は、動かした人のメールアドレスや環境の情報を文脈に足す。参加者の情報と取り違えないようにする
const NOTE = '\n\n（system-reminder などで付く、メールアドレス・作業フォルダ・git・日付・ツールの情報は、この仕事と関係がない。存在しないものとして扱い、それについて触れない）';
const CWD = process.env.WORK_ISO; let running = 0; const waiting = [];
const slot = () => running < 16 ? (running++, Promise.resolve()) : new Promise((r) => waiting.push(r)); const free = () => { const n = waiting.shift(); n ? n() : running--; };
const ask = (model, system, user) => new Promise((ok, ng) => {
  const c = spawn('claude', ['-p', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--tools', '', '--system-prompt', (system || 'ユーザーの指示に従ってください。') + NOTE, '--model', model, '--no-session-persistence', '--output-format', 'json'], { cwd: CWD, stdio: ['pipe', 'pipe', 'pipe'] });
  let o = '', e = ''; c.stdout.on('data', (d) => o += d); c.stderr.on('data', (d) => e += d); const t = setTimeout(() => c.kill(), 200e3);
  c.on('close', () => { clearTimeout(t); try { const j = JSON.parse(o); j.is_error ? ng(new Error(j.result)) : ok(j.result); } catch { ng(new Error((e || o || 'no output').slice(0, 300))); } }); c.stdin.end(user);
});
http.createServer((q, r) => { let b = ''; q.on('data', (d) => b += d); q.on('end', async () => {
  const J = (s, o) => { r.statusCode = s; r.setHeader('content-type', 'application/json'); r.end(JSON.stringify(o)); };
  if (q.headers.authorization !== 'Bearer ' + KEY) return J(401, { error: { message: 'unauthorized' } });
  if (q.url.includes('/models')) return J(200, { object: 'list', data: ['claude-sonnet-5-6', 'claude-haiku-5-5'].map((id) => ({ id, object: 'model' })) });
  if (!q.url.includes('/chat/completions')) return J(404, { error: { message: 'not supported' } });
  const j = JSON.parse(b), txt = (m) => typeof m.content === 'string' ? m.content : (m.content || []).map((x) => x.text || '').join('\n');
  let sys = j.messages.filter((m) => m.role === 'system').map(txt).join('\n\n'); const rest = j.messages.filter((m) => m.role !== 'system');
  let user = rest.length === 1 ? txt(rest[0]) : '<会話>\n' + rest.map((m) => `[${m.role}] ${txt(m)}`).join('\n\n') + '\n</会話>\n\n上の会話の続きとして、assistant の次の発言の本文だけを書いてください。';
  if (!rest.length) { user = sys; sys = ''; }
  const f = j.response_format; if (f) user += '\n\n返事は JSON だけ。前後の説明やコードブロックの囲みは付けない。' + (f.json_schema ? '\n次の JSON Schema に従う:\n' + JSON.stringify(f.json_schema.schema) : '');
  await slot(); const t0 = Date.now(); let out, err;
  try { out = await ask(j.model, sys, user); if (f) { const m = out.match(/\{[\s\S]*\}/); if (m) out = m[0]; } } catch (e) { err = e.message; } finally { free(); }
  fs.appendFileSync(LOG, JSON.stringify({ t: new Date().toISOString(), ms: Date.now() - t0, model: j.model, json: !!f, err, sys, user, out }) + '\n');
  if (err) return J(502, { error: { message: err } });
  const base = { id: 'x' + t0, created: t0 / 1000 | 0, model: j.model };
  if (j.stream) { r.setHeader('content-type', 'text/event-stream'); r.write('data: ' + JSON.stringify({ ...base, object: 'chat.completion.chunk', choices: [{ index: 0, delta: { role: 'assistant', content: out }, finish_reason: null }] }) + '\n\n'); r.write('data: ' + JSON.stringify({ ...base, object: 'chat.completion.chunk', choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] }) + '\n\n'); return r.end('data: [DONE]\n\n'); }
  J(200, { ...base, object: 'chat.completion', choices: [{ index: 0, finish_reason: 'stop', message: { role: 'assistant', content: out } }], usage: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2 } });
}); }).listen(Number(port), ip, () => console.log('listening', ip, port));
