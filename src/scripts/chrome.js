/* 모든 페이지 공통: 복사 버튼 · STANDS 문구 순환 · 예전 주소(#/…) 이동 */
(function () {
  var base = document.body.getAttribute('data-base') || '/';

  /* 예전 사이트의 #/… 주소로 들어온 경우 새 주소로 보냅니다 (홈에서만) */
  if (location.pathname === base || location.pathname === base.replace(/\/$/, '') || location.pathname === base + 'index.html') {
    var h = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean), to = '';
    if (location.hash.indexOf('#/') === 0 && h.length) {
      if (h[0] === 'w' && h[1]) to = 'work/' + encodeURIComponent(h[1]) + '/';
      else if (h[0] === 'work') to = h[1] ? 'materials/' + encodeURIComponent(h[1]) + '/' : 'work/';
      else if (h[0] === 'about') to = 'about/' + (/^s[1-3]$/.test(h[1] || '') ? '#' + h[1] : '');
      else if (h[0] === 'biz') to = 'business/' + (/^(arch|public|exhibit)$/.test(h[1] || '') ? h[1] : 'public') + '/';
      if (to) location.replace(base + to);
    }
  }

  /* 버튼 클릭 측정: 어떤 버튼이 얼마나 눌리는지 횟수만 센다(마롱허브 마케팅 지표).
     보내는 값은 버튼 이름·자리·페이지 이름(첫 경로 한 마디)뿐이고, 주소·쿠키·브라우저 정보는 보내지도 저장하지도 않는다.
     방문(visit)은 한 사람이 탭을 연 뒤 처음 본 페이지 한 번만 센다. 브라우저의 추적 거부(DNT·GPC)나 자동화 도구, 검색 로봇은 세지 않는다. */
  (function () {
    var hub = document.body.getAttribute('data-hub') || '';
    var nav = window.navigator || {};
    if (!hub || !window.fetch || nav.webdriver || nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.globalPrivacyControl) return;
    if (/bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(nav.userAgent || '') || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
    var root = base.replace(/\/+$/, '');
    var seg = (location.pathname.indexOf(root) === 0 ? location.pathname.slice(root.length) : location.pathname).split('/').filter(Boolean)[0] || 'home';
    var pg = seg.replace(/\.html$/, '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40) || 'other';
    function send(t, pl) {
      try {
        fetch(hub + '/functions/v1/web-submit', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify({ p: { type: 'click', t: t, pl: pl, pg: pg } }) }).catch(function () {});
      } catch (x) { /* 측정 실패는 조용히 넘긴다 */ }
    }
    function target(a) {
      var h = a.getAttribute('href') || '';
      if (/^tel:/i.test(h)) return 'tel';
      if (/^mailto:/i.test(h)) return 'mail';
      var host = a.hostname || '';
      if (/kakao/i.test(host)) return 'kakao';
      if (host && host !== location.hostname) return a.closest('.famf, .bzst, .famnav, .hm-end .st') ? 'stands' : '';
      var path = (a.pathname.indexOf(root) === 0 ? a.pathname.slice(root.length) : a.pathname).replace(/^\/+/, '');
      var m = /^(quote|find|track)(\/|\.html)?$/.exec(path);
      return m ? m[1] : '';
    }
    function place(a) {
      if (a.closest('.fab')) return 'float';
      if (a.closest('.side')) return 'rail';
      if (a.closest('.top')) return 'topbar';
      if (a.closest('.foot')) return 'footer';
      if (a.closest('.bzst')) return 'stands';
      var s = a.closest('[data-place]'), v = s && s.getAttribute('data-place');
      return v === 'hero' || v === 'cta' ? v : 'content';
    }
    function onTap(e) {
      var a = e.target && e.target.closest && e.target.closest('a[href]');
      if (!a || (e.type === 'auxclick' && e.button !== 1)) return;
      var t = target(a);
      if (t) { send(t, place(a)); document.dispatchEvent(new CustomEvent('ml:track', { detail: { button: t, place: place(a) } })); }
    }
    document.addEventListener('click', onTap, true);
    document.addEventListener('auxclick', onTap, true);
    try { if (!sessionStorage.getItem('mlv')) { sessionStorage.setItem('mlv', '1'); send('visit', 'page'); } } catch (x) { /* 저장소를 못 쓰면 방문은 세지 않는다(여러 번 세는 것보다 낫다) */ }
  })();

  document.addEventListener('click', function (e) {
    var c = e.target.closest && e.target.closest('[data-copy]');
    if (!c) return;
    var val = c.getAttribute('data-copy');
    var done = function () { var o = c.textContent; c.textContent = 'Copied'; setTimeout(function () { c.textContent = o; }, 1200); };
    try { navigator.clipboard.writeText(val).then(done, done); } catch (x) { done(); }
  });

  var box = document.querySelector('.famnav .fns');
  if (box && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var it = box.querySelectorAll('span'), n = 0, t = null, a = document.querySelector('.famnav');
    var tick = function () { it[n].classList.remove('on'); n = (n + 1) % it.length; it[n].classList.add('on'); };
    var start = function () { if (!t) t = setInterval(tick, 3600); };
    var stop = function () { clearInterval(t); t = null; };
    a.addEventListener('mouseenter', stop); a.addEventListener('mouseleave', start); a.addEventListener('focus', stop); a.addEventListener('blur', start);
    start();
  }
})();
