/* 홈페이지 팝업(data/popups.json). 마롱허브 → 홈페이지 → 사이트 콘텐츠 → 팝업에서 고칩니다.
   여기서는 숨긴 것과 이미 끝난 것을 빼고, 기간은 보는 사람의 화면에서 한국 날짜로 다시 확인합니다(사이트를 새로 만들지 않아도 제때 뜨고 사라지게). */
export const kstToday = (now = Date.now()) => new Date(now + 9 * 3600e3).toISOString().slice(0, 10);
const POS = { '가운데': 'c', '왼쪽 위': 'lt', '오른쪽 위': 'rt', '왼쪽 아래': 'lb', '오른쪽 아래': 'rb' };
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function activePopups(items, isHome, today = kstToday()) {
  return (Array.isArray(items) ? items : []).filter((x) => x && x.show === true && /^\/uploads\/[\w.\-/%]+$/.test(x.image || '') && !x.image.includes('..')
    && DATE.test(x.start || '') && (!x.end || (DATE.test(x.end) && x.end >= today)) && (isHome || x.where === '모든 페이지'))
    .map((x) => ({ id: String(x.id), title: String(x.title || '안내'), start: x.start, end: x.end || '', image: x.image,
      link: /^(https:\/\/|\/(?!\/))[^\s"'<>]*$/i.test(x.link || '') ? x.link : '', width: Math.min(900, Math.max(240, Number(x.width) || 420)), pos: POS[x.pos] || 'c' }));
}
