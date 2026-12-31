/* 방문 분석을 불러온다. 이름·이메일·전화번호·문의 내용은 어디에도 보내지 않는다.
   추적 거부(DNT·GPC)를 켠 브라우저와 자동화 도구, 개발용 주소에서는 불러오지 않는다. */
(function () {
  var me = document.getElementById('ml-an'), nav = window.navigator || {};
  if (!me || nav.webdriver || nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.globalPrivacyControl) return;
  if (/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  var ga = me.getAttribute('data-ga'), cl = me.getAttribute('data-cl');
  function load(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  if (ga) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });   // 방문 통계만 허용하고 광고용 저장·전달은 모두 막는다
    window.gtag('js', new Date());
    window.gtag('config', ga, { allow_google_signals: false, allow_ad_personalization_signals: false });   // 광고용 추적은 쓰지 않는다
    load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ga));
  }
  if (cl) {
    /* 챗봇에서 나눈 글이 화면 기록에 남지 않게, 챗봇이 만드는 칸은 생기는 즉시 가린다 */
    var hide = function (n) { if (n.nodeType === 1 && /zerotalk/i.test(n.id + ' ' + (n.getAttribute('class') || ''))) n.setAttribute('data-clarity-mask', 'true'); };
    [].forEach.call(document.body.children, hide);
    new MutationObserver(function (l) { l.forEach(function (m) { [].forEach.call(m.addedNodes, hide); }); }).observe(document.body, { childList: true });
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    load('https://www.clarity.ms/tag/' + encodeURIComponent(cl));
  }

  /* 버튼과 접수 완료. 어떤 버튼·어떤 접수인지만 보낸다 */
  document.addEventListener('ml:track', function (e) {
    var d = e.detail || {};
    if (d.lead) {
      if (ga) window.gtag('event', 'generate_lead', { lead_type: d.lead });
      if (cl) window.clarity('event', 'lead_' + d.lead);
    } else if (d.button) {
      if (ga) window.gtag('event', 'button_click', { button: d.button, place: d.place });
      if (cl) window.clarity('event', 'click_' + d.button);
    }
  });
})();
