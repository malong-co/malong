// 빌드 전 설정 점검 — 분류 목록(data/taxonomy.json)이 올바른지, 그리고 모든 작품(data/works/*.json)이 그 목록 안의 값만 쓰는지 확인합니다.
// 어긋나면 빌드를 멈추고 이유를 알려 줍니다. (어긋난 값은 사이트에서 조용히 사라지기 때문에, 미리 잡아 두려는 장치입니다)
import { readFileSync, readdirSync } from 'fs';

const errors = [];
const NAMES = { types: '유형', regions: '지역', purposes: '목적', keywords: '키워드' };

/* 1) 분류 목록 파일 */
let tax = {};
try { tax = JSON.parse(readFileSync('data/taxonomy.json', 'utf8')); }
catch (e) { errors.push('data/taxonomy.json 을 읽지 못했습니다: ' + e.message); }
const LISTS = {};
for (const name of Object.keys(NAMES)) {
  const list = tax[name];
  if (!Array.isArray(list) || !list.length) { errors.push(`taxonomy.json 의 ${name}(${NAMES[name]}) 가 비어 있거나 목록이 아닙니다.`); continue; }
  const bad = list.filter((v) => typeof v !== 'string' || !v.trim() || v !== v.trim() || v.length > 30);
  if (bad.length) errors.push(`taxonomy.json 의 ${name}(${NAMES[name]}): 비어 있거나 앞뒤 공백이 있거나 30자를 넘는 값이 있습니다. ${JSON.stringify(bad)}`);
  const dup = list.filter((v, i) => list.indexOf(v) !== i);
  if (dup.length) errors.push(`taxonomy.json 의 ${name}(${NAMES[name]}): 같은 값이 두 번 있습니다. ${JSON.stringify(dup)}`);
  LISTS[name] = list;
}

/* 2) 작품 데이터가 허용된 값만 쓰는지 */
for (const file of readdirSync('data/works').filter((f) => f.endsWith('.json'))) {
  const w = JSON.parse(readFileSync('data/works/' + file, 'utf8'));
  for (const [name, list] of Object.entries(LISTS)) {
    for (const v of w[name] || []) if (!list.includes(v)) errors.push(`작품 ${file}: ${name} 에 허용되지 않은 값 '${v}' (사이트에 표시되지 않습니다)`);
  }
}

if (errors.length) {
  console.error('\n[check-config] 설정 점검 실패 ' + errors.length + '건\n' + errors.map((e) => ' - ' + e).join('\n') + '\n');
  process.exit(1);
}
console.log('[check-config] 분류 목록 · 작품 데이터 점검 통과');
