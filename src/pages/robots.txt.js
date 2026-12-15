import { ORIGIN } from '../lib/data.js';
/* 임시 주소(github.io) 동안은 사이트맵을 알리지 않습니다(페이지 쪽 noindex 와 함께). 진짜 도메인에서는 자동으로 다시 나옵니다. */
const TEMP = /\.github\.io/.test(ORIGIN);
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nDisallow: ${new URL(ORIGIN + '/').pathname}track.html\nDisallow: ${new URL(ORIGIN + '/').pathname}track/\nDisallow: ${new URL(ORIGIN + '/').pathname}confirm.html\nDisallow: ${new URL(ORIGIN + '/').pathname}confirm/${TEMP ? '\n' : `\n\nSitemap: ${ORIGIN}/sitemap-index.xml\n`}`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
