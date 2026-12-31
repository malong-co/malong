/* 회사소개서 받기 창. 자동 입력 방지(Cloudflare Turnstile)를 통과한 요청만 마롱허브 접수 함수가 받습니다. */
(function () {
  var dlg = document.getElementById('bro'); if (!dlg || !dlg.showModal) return;
  var form = document.getElementById('bro-f'), done = document.getElementById('bro-d'), again = document.getElementById('bro-a');
  var msg = form.querySelector('.bro-e'), go = form.querySelector('.bro-go'), label = go.textContent;
  var id = '', file = '', what = dlg.dataset.what || '소개서', token = '', widget = null, state = '', waiting = null;
  var TEL = '계속 안 되면 1644-4762 로 연락 주세요.';
  function newId() { var a = new Uint8Array(12); crypto.getRandomValues(a); return [].map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function wake() { if (waiting) { var f = waiting; waiting = null; f(); } }
  function render() {
    try {
      widget = window.turnstile.render('#bro-ts', {
        sitekey: dlg.dataset.ts, appearance: 'interaction-only', language: 'ko',
        callback: function (t) { token = t; state = 'ok'; wake(); },
        'expired-callback': function () { token = ''; }, 'timeout-callback': function () { token = ''; },
        'error-callback': function () { token = ''; state = 'fail'; wake(); }
      });
    } catch (e) { state = 'fail'; wake(); }
  }
  function captcha() {
    if (state) return;
    state = 'load';
    if (window.turnstile) { render(); return; }
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = function () { if (window.turnstile) render(); else { state = 'fail'; wake(); } };
    s.onerror = function () { state = 'block'; wake(); };
    document.head.appendChild(s);
  }
  function resetCaptcha() { token = ''; if (state === 'block') { state = ''; captcha(); return; } state = 'load'; try { window.turnstile.reset(widget); } catch (e) { state = ''; } }
  function bad(t, name) { msg.textContent = t; var el = name && form.elements[name]; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } }
  function busy(on) { go.disabled = on; go.textContent = on ? '확인하고 있어요…' : label; }
  /* 화면에 붙이지 않은 링크로 받는다: 방문 분석이 누른 링크를 기록할 때 임시 파일 주소가 남지 않게 */
  function save(url) { var a = document.createElement('a'); a.href = url; a.download = ''; a.rel = 'noopener'; a.click(); }
  var WHY = {
    name: ['성함을 확인해 주세요.', 'name'], company: ['회사명을 확인해 주세요.', 'company'], phone: ['전화번호를 확인해 주세요.', 'phone'], consent: ['개인정보 수집·이용에 동의해 주세요.', 'c1'],
    busy: ['짧은 시간에 너무 많이 요청하셨어요. 잠시 뒤에 다시 시도해 주세요.'], nofile: ['지금은 ' + what + '를 준비하고 있어요. 1644-4762 로 연락 주시면 보내 드릴게요.'],
    captcha: ['자동 입력 방지 확인을 통과하지 못했어요. 다시 눌러 주세요. ' + TEL], captcha_down: ['자동 입력 방지 확인을 할 수 없어요. 잠시 뒤에 다시 눌러 주세요. ' + TEL]
  };
  function send() {
    var f = form.elements, q = new URLSearchParams(location.search);
    var p = { type: 'brochure', id: id, name: f.name.value.trim(), company: f.company.value.trim(), phone: f.phone.value.trim(), hp: f.hp.value,
      consentPrivacy: true, consentMarketing: f.c2.checked, consentVer: 'v1', page: dlg.dataset.page, ref: String(document.referrer || '').slice(0, 200) };
    if (file) p.file = file;
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { var v = q.get(k); if (v) p[k] = v.slice(0, 80); });
    var c = new AbortController(), to = setTimeout(function () { c.abort(); }, 20000);
    fetch(dlg.dataset.hub + '/functions/v1/web-submit', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p: p, token: token }) })
      .then(function (r) { return r.json(); }).catch(function () { return null; })
      .then(function (j) {
        clearTimeout(to); busy(false); resetCaptcha();   // 확인 값은 한 번만 쓸 수 있다
        if (j && j.ok && j.url) { document.dispatchEvent(new CustomEvent('ml:track', { detail: { lead: file ? 'blog_file' : 'brochure' } })); again.onclick = function () { save(j.url); return false; }; form.hidden = true; done.hidden = false; done.focus(); if (dlg.open) save(j.url); id = newId(); return; }
        var w = (j && WHY[j.error]) || ['보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요. ' + TEL]; bad(w[0], w[1]);
      });
  }
  form.addEventListener('input', function (e) { e.target.removeAttribute('aria-invalid'); msg.textContent = ''; });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (go.disabled) return; msg.textContent = '';
    var f = form.elements, n = f.phone.value.replace(/\D/g, '').length;
    if (!f.name.value.trim()) return bad('성함을 적어 주세요.', 'name');
    if (!f.company.value.trim()) return bad('회사명을 적어 주세요.', 'company');
    if (n < 8 || n > 15 || !/^[0-9+() -]+$/.test(f.phone.value.trim())) return bad('전화번호를 확인해 주세요.', 'phone');
    if (!f.c1.checked) return bad('개인정보 수집·이용에 동의해 주셔야 받으실 수 있어요.', 'c1');
    busy(true);
    if (token) return send();
    if (state === 'fail' || state === 'block' || !state) { if (state) resetCaptcha(); else captcha(); }
    var t = setTimeout(wake, 15000);
    waiting = function () { clearTimeout(t); if (token) send(); else { busy(false); bad(state === 'block' ? '자동 입력 방지 확인을 불러오지 못했어요. 광고 차단 기능을 잠시 끄고 다시 눌러 주세요. ' + TEL : WHY.captcha[0]); } };
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // 바깥을 누르면 닫힌다(적은 내용은 남는다)
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-brochure]'); if (!b) return;
    var k = b.getAttribute('data-brochure') || ''; k = /^post-/.test(k) ? k : '';
    if (go.disabled && k !== file) { dlg.showModal(); return; }   // 앞 자료를 보내는 중이면 그대로 보여 준다
    if (k !== file) { file = k; id = ''; }
    if (!done.hidden) { done.hidden = true; form.hidden = false; }
    if (!id) id = newId();
    msg.textContent = ''; dlg.showModal(); captcha();
  });
})();
