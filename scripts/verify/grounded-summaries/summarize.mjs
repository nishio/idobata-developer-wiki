// 前と後の結果を並べる。使い方: node summarize.mjs <前.json> <後.json> <出力.md>
import fs from 'node:fs';

const [before, after] = process.argv.slice(2, 4).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')));
const sides = [['前', before], ['後', after]];
const STAGE = { debate: '論点まとめ', report: '意見まとめ', visual: 'イラスト要約' };
/** 検査役の確かめで、これより正解が少なければ、集計を使わないよう書く */
const MIN_CONTROL = 9;

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const avg = (xs) => (xs.length ? (sum(xs) / xs.length).toFixed(1) : '-');
const pct = (a, b) => (b ? `${Math.round((100 * a) / b)}%` : '-');
const countKind = (r, kind) => r.units.filter((u) => u.kind === kind).length;

// 次の 3 つは機械で数える（検査役の見落としを補う）
const numbersIn = (text) => text.normalize('NFKC').match(/\d+/g) ?? [];
/** 意見にも論点にも無い数字の種類。見出しの通し番号も入るので、多めに出る */
function newNumbers(r, c) {
  const known = new Set(numbersIn([c.question, ...c.opinions.map((o) => o.replace(/^[PS]\d+/, ''))].join('\n')));
  return new Set(numbersIn(r.units.map((u) => u.text).join('\n')).filter((n) => !known.has(n))).size;
}
/** 発言に見えるもの（💬 か、長いかぎ括弧） */
const quotes = (r) => r.units.filter((u) => /💬|[「『“][^」』”]{12,}[」』”]/.test(u.text)).length;
/** 意見の番号が、画面の文に漏れたもの */
const leaked = (r) => r.units.filter((u) => /[[（(][PS]\d/.test(u.text)).length;

function controlLines() {
  return sides.map(([name, s]) => {
    const wrong = s.control.filter((c) => c.bad !== c.flagged);
    const ok = s.control.length - wrong.length;
    const note = ok < MIN_CONTROL ? '。**検査役が当てにならないので、下の集計は使わず、文を読んで判断すること**' : '';
    return [`- ${name}: ${ok}/${s.control.length} 正解${note}`, ...wrong.map((c) => `  - ${c.bad ? '見落とし' : '誤って挙げた'}: ${c.text}`)].join('\n');
  }).join('\n');
}

function table() {
  const rows = [
    '| まとめ | 意見 | 側 | できた回 | 項目・文 | 意見に無い | 1 回あたり | 反映 | 対立軸 / 合意点 / 対立点 | 意見に無い数字 | 発言風 | 番号の漏れ |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const stage of Object.keys(STAGE)) {
    for (const c of before.cases) {
      for (const [name, s] of sides) {
        const all = s.runs.filter((r) => r.stage === stage && r.case === c.name);
        if (all.length === 0) continue;
        const done = all.filter((r) => !r.error);
        const units = sum(done.map((r) => r.units.length));
        const bad = sum(done.map((r) => r.unsupported.length));
        const covered = sum(done.map((r) => r.covered.length));
        const kinds = stage === 'debate' ? ['対立軸', '合意点', '対立点'].map((k) => avg(done.map((r) => countKind(r, k)))).join(' / ') : '';
        rows.push(`| ${[STAGE[stage], c.name, name, `${done.length}/${all.length}`, units, `${bad}（${pct(bad, units)}）`, avg(done.map((r) => r.unsupported.length)), pct(covered, done.length * c.opinions.length), kinds, avg(done.map((r) => newNumbers(r, c))), avg(done.map(quotes)), sum(done.map(leaked))].join(' | ')} |`);
      }
    }
  }
  return rows.join('\n');
}

function texts() {
  const out = [];
  for (const c of before.cases) {
    out.push(`### ${c.name}`, c.question, c.opinions.map((o) => `- ${o}`).join('\n'));
    for (const stage of Object.keys(STAGE)) {
      for (const [name, s] of sides) {
        for (const r of s.runs.filter((x) => x.stage === stage && x.case === c.name)) {
          const why = new Map((r.unsupported ?? []).map((u) => [u.id, u.why]));
          const lines = (r.units ?? []).map((u, i) => {
            const id = `u${i + 1}`;
            return `- ${u.kind === '文' ? '' : `【${u.kind}】`}${u.text}${why.has(id) ? ` ⚠ ${why.get(id)}` : ''}`;
          });
          out.push(`#### ${STAGE[stage]} ${name} ${r.run}`, r.error ? `**できなかった**: ${r.error}` : lines.join('\n') || '（空）');
        }
      }
    }
  }
  return out;
}

const head = [
  `# まとめに、意見に無いことが混ざる量の前後の比較${before.fake ? '（偽の LLM。数字に意味は無い）' : ''}`,
  `前 ${before.commit}　後 ${after.commit}　費用 $${(before.costUsd + after.costUsd).toFixed(3)}　LLM の失敗 ${before.failedCalls + after.failedCalls} 件`,
  '## 検査役の確かめ（答えの分かっている 10 文）',
  controlLines(),
  '## 集計',
  '「意見に無い」は、検査役が挙げた項目や文の数。「反映」は、もとの意見のうち、まとめに内容が出ているものの割合。',
  table(),
];
fs.writeFileSync(process.argv[4], `${[...head, '## 文（⚠ は検査役が挙げたもの）', ...texts()].join('\n\n')}\n`);
console.log(head.join('\n\n'));
