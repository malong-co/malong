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

/* 2-1) 방문 분석 아이디: 비워 두면 꺼지고, 적었으면 모양이 맞아야 한다 */
try {
  const an = JSON.parse(readFileSync('data/analytics.json', 'utf8'));
  if (an.ga4_id && !/^G-[A-Z0-9]{6,14}$/.test(an.ga4_id)) errors.push('analytics.json 의 ga4_id: G- 로 시작하는 측정 ID여야 합니다. (예: G-AB12CD34EF)');
  if (an.clarity_id && !/^[a-z0-9]{8,14}$/.test(an.clarity_id)) errors.push('analytics.json 의 clarity_id: 클래리티 프로젝트 ID(영문 소문자와 숫자)여야 합니다.');
} catch (e) { errors.push('data/analytics.json 을 읽지 못했습니다: ' + e.message); }

/* 2-2) 상담 챗봇: 빠진 문구가 있으면 대화가 끊긴다 */
try {
  const b = JSON.parse(readFileSync('data/chatbot.json', 'utf8')), str = (v) => typeof v === 'string' && !!v.trim();
  if (typeof b.on !== 'boolean') errors.push('chatbot.json 의 on: 켜짐(true) 또는 꺼짐(false)이어야 합니다.');
  if (!['업무 시간 외에만', '항상'].includes(b.when)) errors.push('chatbot.json 의 when: 업무 시간 외에만, 항상 중 하나여야 합니다.');
  for (const k of ['hello', 'menu', 'q_type', 'q_material', 'q_when', 'q_file', 'done', 'faq_intro']) if (!str(b[k])) errors.push(`chatbot.json 의 ${k}: 비어 있습니다.`);
  for (const k of ['types', 'materials', 'periods']) if (!Array.isArray(b[k]) || !b[k].length || !b[k].every(str)) errors.push(`chatbot.json 의 ${k}: 선택지가 하나 이상 있어야 하고 빈 항목이 없어야 합니다.`);
  if (!Array.isArray(b.holidays) || !b.holidays.every((x) => /^\d{4}-\d{2}-\d{2}$/.test(x))) errors.push('chatbot.json 의 holidays: 2027-01-01 모양의 날짜여야 합니다.');
  if (b.type_skip && !(b.types || []).includes(b.type_skip)) errors.push('chatbot.json 의 type_skip: 유형 선택지에 있는 글자와 똑같아야 합니다.');
  if (!Array.isArray(b.faq) || !b.faq.length || !b.faq.every((x) => x && str(x.q) && str(x.a))) errors.push('chatbot.json 의 faq: 질문과 답변을 모두 적어야 합니다.');
} catch (e) { errors.push('data/chatbot.json 을 읽지 못했습니다: ' + e.message); }

/* 3) 사이트 문구(data/texts.json)와 개인정보처리방침(data/privacy.json) */
try {
  const { TEXT_KEYS, LIST_KEYS } = await import('../src/lib/textKeys.mjs');
  let texts = {};
  try { texts = JSON.parse(readFileSync('data/texts.json', 'utf8')); } catch (e) { errors.push('data/texts.json 을 읽지 못했습니다: ' + e.message); }
  for (const [g, keys] of Object.entries(TEXT_KEYS)) for (const k of keys) {
    const v = (texts[g] || {})[k];
    if (LIST_KEYS.includes(g + '.' + k)) { if (!Array.isArray(v) || !v.length || v.some((x) => typeof x !== 'string' || !x.trim())) errors.push(`texts.json 의 ${g}.${k}: 글자 목록이어야 하고 비어 있으면 안 됩니다.`); }
    else if (typeof v !== 'string' || !v.trim()) errors.push(`texts.json 의 ${g}.${k}: 비어 있거나 빠져 있습니다. (사이트 문구 편집에서 채워 주세요)`);
  }
} catch (e) { errors.push('사이트 문구 점검 실패: ' + e.message); }
try {
  const pv = JSON.parse(readFileSync('data/privacy.json', 'utf8'));
  for (const k of ['page_title', 'page_description', 'cap', 'lead', 'effective_date']) if (typeof pv[k] !== 'string' || !pv[k].trim()) errors.push(`privacy.json 의 ${k}: 비어 있거나 빠져 있습니다.`);
  if (!Array.isArray(pv.sections) || !pv.sections.length) errors.push('privacy.json 의 sections: 항목이 하나 이상 있어야 합니다.');
  else pv.sections.forEach((sec, i) => {
    if (!sec || typeof sec.title !== 'string' || !sec.title.trim()) errors.push(`privacy.json ${i + 1}번째 항목: 제목이 없습니다.`);
    for (const b of (sec && sec.blocks) || []) if (!['문단', '목록'].includes(b.kind) || typeof b.text !== 'string') errors.push(`privacy.json ${i + 1}번째 항목: 내용 모양이 올바르지 않습니다.`);
  });
} catch (e) { errors.push('data/privacy.json 을 읽지 못했습니다: ' + e.message); }

if (errors.length) {
  console.error('\n[check-config] 설정 점검 실패 ' + errors.length + '건\n' + errors.map((e) => ' - ' + e).join('\n') + '\n');
  process.exit(1);
}
console.log('[check-config] 분류 목록 · 작품 데이터 · 사이트 문구 · 개인정보처리방침 점검 통과');
