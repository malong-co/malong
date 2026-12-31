/* 상담 챗봇 단추를 보일지 정합니다(대화 화면은 필요할 때만 불러옵니다).
   켜기·시간은 data/chatbot.json. 주소 끝에 ?chatbot=test 를 붙이면 꺼져 있거나 업무 시간이어도 시험해 볼 수 있습니다. */
(function () {
  var me = document.getElementById('ml-bot'); if (!me) return;
  var test = /[?&]chatbot=test(&|$)/.test(location.search);
  function closedNow() {
    var k = new Date(Date.now() + 9 * 3600e3), day = k.getUTCDay(), h = k.getUTCHours();   // 한국 시각
    return day === 0 || day === 6 || h < 9 || h >= 18 || (me.dataset.off || '').split(',').indexOf(k.toISOString().slice(0, 10)) >= 0;
  }
  if (!test && !(me.dataset.on === '1' && (me.dataset.always === '1' || closedNow()))) return;
  import('./chatbot.js').then(function (m) { m.default(me.dataset, test); }).catch(function () {});
})();
