// 合意点の条件を「2 件以上」から「課題どうし、または解決策どうしで 2 件以上」に変えると何が落ちるかを、保存した返事で見る（LLM は呼ばない）
// 使い方: node replay-agreements.mjs <after.json>
import fs from 'node:fs';
const { runs } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
for (const r of runs.filter((x) => x.stage === 'debate')) {
  for (const p of JSON.parse(r.raw[0].replace(/^```(json)?|```$/g, '')).agreementPoints ?? []) {
    const ids = [...new Set(p.sources)];
    const same = Math.max(...['P', 'S'].map((k) => ids.filter((id) => id.startsWith(k)).length));
    const flagged = r.unsupported.some((u) => r.units[Number(u.id.slice(1)) - 1]?.text === p.text);
    console.log(`${same >= 2 ? '残る' : '落ちる'} | 検査役: ${flagged ? '意見に無い' : 'よい'} | ${ids} | ${r.case} | ${p.text}`);
  }
}
