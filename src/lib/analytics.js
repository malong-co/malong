/* 방문 분석(구글 애널리틱스 4, 마이크로소프트 클래리티). 아이디는 data/analytics.json 에 적는다. 비어 있거나 모양이 틀리면 켜지지 않는다. */
import conf from '../../data/analytics.json';
const pick = (v, re) => { const s = String(v || '').trim(); return re.test(s) ? s : ''; };
export const GA4 = pick(conf.ga4_id, /^G-[A-Z0-9]{6,14}$/);
export const CLARITY = pick(conf.clarity_id, /^[a-z0-9]{8,14}$/);
/* 고객의 접수 코드가 주소에 붙거나 프로젝트 내용이 보이는 페이지는 분석하지 않는다 */
const PRIVATE = ['track/', 'confirm/'];
export const analyticsOn = (path) => !!(GA4 || CLARITY) && !PRIVATE.some((p) => path.startsWith(p));
/* 적은 내용이 화면에 글자로 다시 나오는 페이지는 화면 기록에서 글자를 모두 가린다 */
export const maskAll = (path) => path.startsWith('quote/') || path.startsWith('find/');
