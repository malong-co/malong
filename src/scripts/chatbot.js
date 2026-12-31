/* 상담 챗봇: 버튼과 입력 칸으로만 답하는 선택형 대화(마케팅팀 기획서 260612).
   문구와 선택지는 data/chatbot.json(마롱허브 → 사이트 콘텐츠 → 상담 챗봇). 순서는 아래 NODE 에서 정합니다.
   이름·연락처를 내면 바로 허브 접수함에 남고, 그 뒤에 고른 내용과 자료를 같은 접수에 덧붙입니다. */
import cfg from '../../data/chatbot.json';
const KEY = 'ml_bot', TEL = '1644-4762', EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'pdf', 'ppt', 'pptx', 'ai', 'zip'], MAX = 20 * 1024 * 1024;
const HOME = ['처음으로', 'menu'], BACK = ['이전 단계로', '<'], ETC = '기타(입력)';
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const rich = (e, s) => { String(s).split('**').forEach((x, i) => e.append(i % 2 ? el('strong', '', x) : x)); return e; };
const plan = (t) => t + (/제작$/.test(t) ? '을 계획 중이에요' : ' 제작을 계획 중이에요');

export default function start(conf, test) {
  const base = document.body.dataset.base || '/';
  const NODE = {
    hello: { m: cfg.hello, f: 'who', t: 'menu' },
    menu: { m: cfg.menu, one: 1, o: [['제작 문의/견적', 'type', '제작 관련하여 문의하고 싶어요'], ['마롱컴퍼니 포트폴리오 보기', base + 'work/'], ['자주 묻는 질문 (FAQ)', 'faq']] },
    type: { m: cfg.q_type, k: '제작 유형', o: [...cfg.types.map((t) => [t, t === cfg.type_skip ? 'when' : 'mat', plan(t)]), [ETC, 'etcType'], HOME] },
    etcType: { m: ETC + '를 선택하셨습니다. 내용을 입력해주세요.', k: '제작 유형', h: '조형물 유형', f: 'text', t: 'mat' },
    mat: { m: cfg.q_material, k: '소재', o: [...cfg.materials.map((t) => [t, 'when', /모르/.test(t) ? '제작 소재는 추천이 필요해요' : t + ' 소재로 제작을 원해요']), [ETC, 'etcMat'], BACK] },
    etcMat: { m: ETC + '를 선택하셨습니다. 내용을 입력해주세요.', k: '소재', h: '조형물 소재', f: 'text', t: 'when' },
    when: { m: cfg.q_when, k: '완성 시기', o: [...cfg.periods.map((t) => [t, 'ref', /미정/.test(t) ? '아직 정해진 일정이 없는 상태예요' : '선택한 일정에 맞춰 진행하고 싶어요']), BACK] },
    ref: { m: cfg.q_file, o: [['네, 첨부할 자료가 있어요', 'file'], ['아니요, 첨부할 자료가 없어요', 'done']] },
    file: { m: '참고할 자료를 첨부해주세요!', k: '참고 자료', f: 'file', t: 'done' },
    done: { m: cfg.done, end: 1 },
    faq: { m: cfg.faq_intro, o: [...cfg.faq.map((x, i) => [x.q, 'faq' + i]), ['무료 견적 문의하기', 'type'], HOME] },
  };
  cfg.faq.forEach((x, i) => { NODE['faq' + i] = { m: x.a, one: 1, o: [['자주 묻는 질문 더 보기', 'faq'], ['무료 견적 문의하기', 'type'], HOME] }; });

  /* ----- 접수 ----- */
  let id = '', ans = {}, chain = Promise.resolve(null);
  try { const s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (s && Date.now() - s.at < 2.5 * 3600e3) id = s.id; } catch (e) {}   // 다른 페이지로 옮겨도 연락처를 다시 묻지 않게 접수 번호만 기억한다
  const newId = () => [...crypto.getRandomValues(new Uint8Array(16))].map((x) => ('0' + x.toString(16)).slice(-2)).join('');
  const call = (p, token) => {
    const c = new AbortController(), to = setTimeout(() => c.abort(), 20000);
    return fetch(conf.hub + '/functions/v1/web-submit', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p, token }) })
      .then((r) => r.json()).catch(() => null).finally(() => clearTimeout(to));
  };
  /** 고른 내용 보내기. 앞서 보낸 것이 끝난 뒤에 보내서 순서가 뒤바뀌지 않게 한다. */
  const more = (o) => { const p = { type: 'chat_more', id, items: Object.entries(ans), ...o }; chain = chain.then(() => call(p)); return chain; };

  /* ----- 자동 입력 방지(Turnstile) ----- */
  let token = '', ts = '', widget = null, wake = null;
  const fire = () => { if (wake) { const f = wake; wake = null; f(); } };
  function captcha(box) {
    const render = () => { try { widget = window.turnstile.render(box, { sitekey: conf.ts, appearance: 'interaction-only', language: 'ko', size: 'flexible',
      callback: (t) => { token = t; ts = 'ok'; fire(); }, 'expired-callback': () => { token = ''; }, 'timeout-callback': () => { token = ''; }, 'error-callback': () => { token = ''; ts = 'fail'; fire(); } }); } catch (e) { ts = 'fail'; fire(); } };
    ts = 'load'; token = '';
    if (window.turnstile) return render();
    const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = () => { if (window.turnstile) render(); else { ts = 'fail'; fire(); } }; s.onerror = () => { ts = 'block'; fire(); }; document.head.appendChild(s);
  }
  const again = () => { token = ''; ts = 'load'; try { window.turnstile.reset(widget); } catch (e) { ts = 'fail'; } };
  const human = () => new Promise((ok) => { if (token) return ok(true); if (ts === 'fail') again(); if (ts === 'block') return ok(false); const t = setTimeout(fire, 15000); wake = () => { clearTimeout(t); ok(!!token); }; });

  /* ----- 화면 ----- */
  const root = el('div', 'bot'); root.setAttribute('data-clarity-mask', 'true');
  root.innerHTML = '<button type="button" class="bot-b" aria-expanded="false" aria-controls="bot-p"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11.5H11L7 20v-3.5H4z"/><path d="M8.5 10.7h.01M12 10.7h.01M15.5 10.7h.01"/></svg><span>상담 챗봇</span></button>' +
    '<section class="bot-p" id="bot-p" role="dialog" aria-label="마롱컴퍼니 상담 챗봇" hidden><header><button type="button" class="bot-k" aria-label="이전 단계로" disabled><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2 2 10l8 8"/></svg></button><span class="bot-l"></span><b>마롱컴퍼니</b><button type="button" class="bot-x" aria-label="챗봇 닫기">×</button></header><div class="bot-log" aria-live="polite" tabindex="-1"></div></section>';
  const $ = (q) => root.querySelector(q), btn = $('.bot-b'), panel = $('.bot-p'), log = $('.bot-log'), bk = $('.bot-k');
  const logo = document.querySelector('.logo svg'); if (logo) $('.bot-l').append(logo.cloneNode(true));
  let cur = '', hist = [], tm = 0, opened = false;
  const down = () => { log.scrollTop = log.scrollHeight; };
  /** 누른 단추가 꺼지거나 사라지면 초점이 창 밖으로 빠진다. 대화 칸으로 돌려 키보드로 이어서 쓸 수 있게 한다. */
  const keep = () => { if (!panel.hidden && !panel.contains(document.activeElement)) log.focus({ preventScroll: true }); };
  const live = (c, on) => { if (!c) return; c.querySelectorAll('button,input').forEach((x) => { x.disabled = !on; if (on) x.classList.remove('hit'); }); if (c.tagName === 'FORM') { c.classList.toggle('sent', !on); c.querySelector('.bot-go').textContent = on ? '제출' : '제출완료'; } };
  const last = () => { const a = log.querySelectorAll('.bot-ch,form'); return a[a.length - 1]; };
  function go(to, said, noBack) {
    clearTimeout(tm);
    if (cur) { live(last(), false); hist = noBack ? [] : [...hist, { cur, ans: { ...ans }, n: log.childNodes.length }]; }
    if (said) log.append(el('div', 'bot-me', said));
    cur = to; bk.disabled = !hist.length;
    const w = el('div', 'bot-who'); w.append(el('span')); if (logo) w.firstChild.append(logo.cloneNode(true)); w.append('상담원 (AI)');
    const d = el('div', 'bot-m', '…'); log.append(w, d); down();
    tm = setTimeout(() => { d.textContent = ''; rich(d, NODE[to].m); draw(to); keep(); down(); }, 320);
  }
  function back() {
    clearTimeout(tm); const s = hist.pop(); if (!s) return; cur = s.cur; ans = s.ans;
    while (log.childNodes.length > s.n) log.lastChild.remove();
    const l = log.lastChild; if (l.matches('.bot-ch,form')) live(l, true); else { l.textContent = ''; rich(l, NODE[cur].m); draw(cur); }
    bk.disabled = !hist.length; down();
  }
  /** 마지막 단계: 허브에 잘 남은 것을 확인한 뒤에만 완료라고 말한다. */
  function finish(said, from) {
    live(last(), false); if (from) from.classList.add('hit'); if (said) log.append(el('div', 'bot-me', said)); bk.disabled = true;
    const d = el('div', 'bot-m', '접수하고 있어요…'); log.append(d); down();
    const send = () => more({ done: true }).then((j) => {
      if (j && j.ok) { d.remove(); cur = ''; hist = []; try { sessionStorage.removeItem(KEY); } catch (e) {} id = ''; go('done'); bk.disabled = true; return; }
      d.textContent = '선택하신 내용을 보내지 못했어요. 연락처는 접수되었으니 다시 눌러 주시거나 ' + TEL + ' 로 연락 주세요.';
      const c = el('div', 'bot-ch one'), b = el('button', '', '다시 보내기'); b.type = 'button'; b.onclick = () => { c.remove(); d.textContent = '접수하고 있어요…'; send(); }; c.append(b); d.after(c); keep(); down();
    });
    send();
  }
  function draw(name) {
    const n = NODE[name]; if (n.end) return; if (n.f) return log.append(form(n));
    const c = el('div', 'bot-ch' + (n.one ? ' one' : ''));
    n.o.forEach(([t, to, say]) => {
      if (to[0] === '/') { const a = el('a', '', t); a.href = to; a.target = '_blank'; a.rel = 'noopener'; return c.append(a); }
      const b = el('button', to === '<' || to === 'menu' ? 'nv' : '', t); b.type = 'button';
      b.onclick = () => {
        if (to === '<') return back();
        if (to === 'done') return finish(say || t, b);
        const was = { ...ans }; go(to, say || t); hist[hist.length - 1].ans = was; b.classList.add('hit');
        if (to === 'menu') ans = {}; else if (n.k && !/^etc/.test(to)) { ans[n.k] = t; if (t === cfg.type_skip) delete ans['소재']; void more(); }
      };
      c.append(b);
    });
    log.append(c);
  }
  const WHY = { name: '회사명과 성함을 확인해주세요.', phone: '연락처를 확인해주세요.', consent: '개인정보 수집·이용에 동의해주세요.', busy: '짧은 시간에 너무 많이 접수하셨어요. ' + TEL + ' 로 연락 주시면 바로 도와드릴게요.' };
  const NET = '보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러주세요. 계속 안 되면 ' + TEL + ' 로 연락 주세요.';
  function form(n) {
    const f = el('form'); f.noValidate = true; const r = ' <em aria-hidden="true">*</em>';
    f.innerHTML = (n.f === 'who' ? '<h3>상담 정보</h3><label><span>회사명 / 성함' + r + '</span><input name="n" autocomplete="name" maxlength="60" required placeholder="회사명과 성함을 입력하세요."></label><label><span>연락처' + r + '</span><input name="p" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" required placeholder="연락처를 입력하세요."></label>' +
      '<label class="ck"><input type="checkbox" name="c" required><span>[필수] 개인정보 수집·이용에 동의합니다.</span></label><p class="nt">수집 항목: 회사명·성함, 연락처, 상담에서 고른 내용과 첨부 자료 · 목적: 견적 상담과 회신 · 보유 기간: 1년. 동의하지 않으면 챗봇 상담을 이용할 수 없어요. <a href="' + base + 'privacy/" target="_blank" rel="noopener">자세히</a></p><input class="hp" name="w" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="bot-ts"></div>'
      : n.f === 'text' ? '<h3></h3><label><span>' + ETC + r + '</span><input name="x" maxlength="60" autocomplete="off" required placeholder="내용을 입력하세요."></label>'
      : '<label><span>참고 이미지/시안 첨부' + r + '</span><span class="fl"><input type="file" name="u" multiple accept="image/*,.' + EXT.slice(6).join(',.') + '"><i>파일 첨부</i></span></label><p class="nt">사진, PDF, PPT, AI, ZIP · 5개까지, 하나에 20MB까지</p>') +
      '<p class="er" role="alert"></p><button class="bot-go">제출</button>';
    if (n.f === 'text') f.querySelector('h3').textContent = n.h;
    const er = f.querySelector('.er'), g = f.querySelector('.bot-go'); let busy = false, ready = null;
    const bad = (t, k) => { er.textContent = t; const x = k && f.elements[k]; if (x) { x.setAttribute('aria-invalid', 'true'); x.focus(); } down(); };
    const wait = (on, t) => { busy = on; g.disabled = on; g.textContent = on ? t : '제출'; };
    f.oninput = (e) => { e.target.removeAttribute('aria-invalid'); er.textContent = ''; };
    if (n.f === 'who') setTimeout(() => captcha(f.querySelector('.bot-ts')), 0);
    if (n.f === 'file') f.elements.u.onchange = () => { ready = null; er.textContent = ''; f.querySelector('.fl i').textContent = [...f.elements.u.files].map((x) => x.name).join(', ') || '파일 첨부'; };
    f.onsubmit = async (e) => {
      e.preventDefault(); if (busy) return; er.textContent = ''; const v = (k) => f.elements[k].value.trim();
      if (n.f === 'text') { if (!v('x')) return bad('내용을 입력해주세요.', 'x'); const t = v('x'), was = { ...ans }; go(n.t); hist[hist.length - 1].ans = was; ans[n.k] = t; void more(); return; }
      if (n.f === 'who') {
        const dg = v('p').replace(/\D/g, '').length;
        if (!v('n')) return bad('회사명과 성함을 입력해주세요.', 'n');
        if (dg < 8 || dg > 15 || !/^[0-9+() -]+$/.test(v('p'))) return bad(WHY.phone, 'p');
        if (!f.elements.c.checked) return bad(WHY.consent, 'c');
        wait(true, '확인하고 있어요…');
        if (!(await human())) { wait(false); return bad((ts === 'block' ? '자동 입력 방지 확인을 불러오지 못했어요. 광고 차단 기능을 잠시 꺼 주세요. ' : '자동 입력 방지 확인을 통과하지 못했어요. 다시 눌러주세요. ') + '계속 안 되면 ' + TEL + ' 로 연락 주세요.'); }
        const q = new URLSearchParams(location.search), nid = f.dataset.id || (f.dataset.id = newId());
        const p = { type: 'chat', id: nid, name: v('n'), phone: v('p'), hp: f.elements.w.value, consentPrivacy: true, consentVer: 'v1', page: (location.pathname.replace(base, '') || 'home').slice(0, 40), ref: String(document.referrer || '').slice(0, 200) };
        ['utm_source', 'utm_medium', 'utm_campaign'].forEach((k) => { const x = q.get(k); if (x) p[k] = x.slice(0, 80); });
        const j = await call(p, token); wait(false); again();   // 확인 값은 한 번만 쓸 수 있다
        if (!j || !j.ok) return bad((j && WHY[j.error]) || NET);
        id = nid; try { sessionStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() })); } catch (x) {}
        document.dispatchEvent(new CustomEvent('ml:track', { detail: { lead: 'chatbot' } }));
        return go('menu', null, true);
      }
      const fs = [...f.elements.u.files];
      if (!fs.length) return bad('파일을 첨부해주세요.');
      if (fs.length > 5) return bad('파일은 5개까지 첨부할 수 있어요.');
      const no = fs.find((x) => !EXT.includes((x.name.split('.').pop() || '').toLowerCase())); if (no) return bad('‘' + no.name + '’은(는) 받을 수 없는 종류예요.');
      const big = fs.find((x) => x.size > MAX || !x.size); if (big) return bad('‘' + big.name + '’은(는) ' + (big.size ? '20MB를 넘어요.' : '비어 있는 파일이에요.'));
      wait(true, '올리는 중…'); bk.disabled = true;
      const stop = (t) => { wait(false); bk.disabled = false; bad(t); };
      if (!ready) {   // 다시 누르면 이미 올린 파일은 건너뛰고 이어서 올린다
        ans[n.k] = fs.map((x) => x.name).join(', ').slice(0, 120);
        const j = await more({ files: fs.map((x) => ({ name: x.name, size: x.size })) });
        if (!j || !j.ok || !j.uploads || j.uploads.length !== fs.length) return stop(j && j.error === 'files' ? '자료를 더 받을 수 없어요. 남은 자료는 상담 때 보내 주세요.' : NET);
        ready = fs.map((x, i) => ({ x, url: j.uploads[i], ok: false }));
      }
      for (const u of ready) if (!u.ok) {
        try { const r = await fetch(u.url, { method: 'PUT', headers: { 'Content-Type': u.x.type || 'application/octet-stream', 'x-upsert': 'false' }, body: u.x }); u.ok = r.ok || r.status === 409; } catch (x) { u.ok = false; }
        if (!u.ok) return stop('‘' + u.x.name + '’을(를) 올리지 못했어요. 다시 눌러주세요. 계속 안 되면 ' + TEL + ' 로 연락 주세요.');
      }
      wait(false); finish();
    };
    return f;
  }
  function open(on) {
    panel.hidden = !on; btn.setAttribute('aria-expanded', String(on)); root.classList.toggle('open', on);
    document.documentElement.classList.toggle('bot-on', on);
    if (!on) return btn.focus();
    if (!opened) { opened = true; go(id ? 'menu' : 'hello'); }
    log.focus({ preventScroll: true }); down();
  }
  btn.onclick = () => open(panel.hidden); $('.bot-x').onclick = () => open(false); bk.onclick = back;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden && (panel.contains(document.activeElement) || document.activeElement === document.body)) open(false); });
  document.body.append(root); if (test) open(true);
}
