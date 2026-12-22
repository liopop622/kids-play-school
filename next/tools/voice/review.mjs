// 대사 검수용 글 파일 만들기. 사용: node next/tools/voice/review.mjs <나올 파일.md>
import fs from 'node:fs';
import { reviewList, doubtful } from './review-list.mjs';

const man = JSON.parse(fs.readFileSync(new URL('../../voice/manifest.json', import.meta.url)));
const list = await reviewList();
const keys = new Set(list.flatMap((s) => s.groups.flatMap((g) => g.rows.map((r) => r.key))));
const bad = [...keys].filter((k) => doubtful(man[k])).length;
let md = `# 놀이 학교 대사 검수\n\n대사 ${keys.size}개를 아이가 듣는 순서대로 적었어요. ⚠ 표시 ${bad}개는 녹음을 기계가 받아쓴 글이 대사와 달라서 먼저 들어 보면 좋은 문장이에요.\n`;
for (const s of list) {
  md += `\n## ${s.title} (${s.sub}${s.id.endsWith('-common') ? '' : ', ' + s.id})\n`;
  for (const g of s.groups) {
    if (!g.rows.length) continue;
    md += `\n**${g.name}**\n\n`;
    for (const r of g.rows) md += `- ${r.label}: ${r.text}${doubtful(man[r.key]) ? ` ⚠ (기계가 들은 말: ${man[r.key].asr})` : ''}\n`;
  }
}
fs.writeFileSync(process.argv[2], md);
const missing = [...keys].filter((k) => !man[k]);
console.log(`판 묶음 ${list.length}, 대사 ${keys.size}개, 먼저 들어 볼 문장 ${bad}개, 녹음 없음 ${missing.length}개`);
