import lead from '../../../data/lead.json';
import settings from '../../../data/settings.json';
/* 소재 찾기·견적 문의 페이지(find.html, quote.html)가 읽는 설정.
   endpoint 는 이메일·문의를 받는 Apps Script 웹앱 주소 — 마롱허브의 '문의 접수 설정'에서 바꿉니다.
   비워 두면 이메일 입력 단계가 꺼지고, 문의는 예전처럼 카카오톡/복사 방식으로 동작합니다.
   hub_url · hub_key 는 마롱허브(Supabase)의 프로젝트 주소와 공개(publishable) 키입니다. 있으면 견적 문의가 허브 접수함에도 들어갑니다.
   turnstile_site_key 는 자동 입력 방지(Cloudflare Turnstile)의 사이트 키(공개 값)입니다. 있으면 문의·이메일 입력이 캡차 확인을 거치는 허브 접수 함수로 갑니다. 비워 두면 예전 방식 그대로입니다.
   ※ 공개 키만 넣습니다. service_role·secret 키나 DB 비밀번호는 절대 넣지 마세요(이 저장소는 공개입니다). */
const keyOk = (k) => (/^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(String(k || '').trim()) ? String(k).trim() : '');
const tsKeyOk = (k) => (/^[0-9]x[0-9A-Za-z_-]{10,}$/.test(String(k || '').trim()) ? String(k).trim() : '');
const ok = (u) => (/^https:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '');
export function GET() {
  const hubUrl = ok(lead.hub_url).replace(/\/+$/, '');
const hubKey = keyOk(lead.hub_key);
const body = { endpoint: ok(lead.endpoint), kakao: ok(settings.kakao_url), privacy: '', hub_url: hubUrl && hubKey ? hubUrl : '', hub_key: hubUrl && hubKey ? hubKey : '', ts_key: hubUrl && hubKey ? tsKeyOk(lead.turnstile_site_key) : '' };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
