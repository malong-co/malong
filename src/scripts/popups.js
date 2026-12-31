/* 팝업 띄우기: 기간(한국 날짜)과 '오늘 하루 보지 않기'를 확인합니다. PC 는 정한 자리에 함께, 휴대폰은 가운데에 하나씩 보여 줍니다. */
(function () {
  var box = document.getElementById('pops'); if (!box) return;
  var today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10), KEY = 'ml-pop-';
  var phone = window.matchMedia('(max-width: 639px)');
  function seen(id) { try { return localStorage.getItem(KEY + id) === today; } catch (e) { return false; } }
  var list = [].filter.call(box.querySelectorAll('.pop'), function (p) {
    return p.dataset.start <= today && (!p.dataset.end || p.dataset.end >= today) && !seen(p.dataset.id);
  });
  function show(p) {
    if (!p.hidden || p.dataset.wait) return;
    var im = p.querySelector('img'); p.dataset.wait = '1';
    im.onload = function () { delete p.dataset.wait; if (list.indexOf(p) >= 0) p.hidden = false; };
    im.onerror = function () { delete p.dataset.wait; drop(p); };   // 사진이 없으면 빈 창을 띄우지 않는다
    im.src = im.dataset.src;
  }
  function draw() {
    var n = {};
    list.forEach(function (p, i) {
      if (phone.matches && i > 0) { p.hidden = true; return; }
      var k = p.className; n[k] = (n[k] || 0) + 1; p.style.setProperty('--o', (n[k] - 1) * 28 + 'px'); show(p);
    });
  }
  function drop(p) { p.hidden = true; list = list.filter(function (x) { return x !== p; }); draw(); }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var p = b.closest('.pop');
    if (b.hasAttribute('data-today')) { try { localStorage.setItem(KEY + p.dataset.id, today); } catch (x) { /* 저장이 막혀 있으면 이번만 닫는다 */ } }
    drop(p);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || document.querySelector('.ovl')) return;
    var open = list.filter(function (p) { return !p.hidden; }); if (open.length) drop(open[open.length - 1]);
  });
  if (phone.addEventListener) phone.addEventListener('change', draw);
  draw();
})();
