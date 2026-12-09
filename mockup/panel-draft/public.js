/* 운영안 사이트(공개)에 올린 새 패널 초안 사본에만 있는 파일.
   - 언제나 모의 모드(?mock=1)로 연다. 처음 들어오면 두 대 같이 보기로 연다.
   - 실제 로봇에 연결하지 않는다: 모의 로봇이 아닌 WebSocket과 다른 사이트로 가는 요청을 막는다.
   - PC 서버(serve_panel.py)가 하는 일(설정 파일, 연결 진단)은 여기서 되지 않는다. */
(function () {
  'use strict';
  window.PANEL_PUBLIC = true;
  var q = new URLSearchParams(location.search);
  var page = location.pathname.split('/').pop() || 'index.html';
  var go = false;
  if (page === 'index.html' && !location.search) { q.set('view', 'two'); go = true; }
  if (q.get('mock') !== '1') { q.set('mock', '1'); go = true; }
  if (go) { location.replace(location.pathname + '?' + q.toString() + location.hash); }

  var NO = '공개 목업에서는 실제 로봇이나 다른 사이트에 연결하지 않습니다';
  window.WebSocket = function () { throw new Error(NO); };   // 모의 로봇(mock_robot.js)이 :9090 연결만 가짜로 받아 줌
  Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      var u = new URL(typeof input === 'string' ? input : input.url, location.href);
      if (u.origin !== location.origin) return Promise.reject(new Error(NO));
      if (u.pathname.indexOf('/api/') === 0) return Promise.reject(new Error('공개 목업에는 PC 서버(serve_panel.py)가 없습니다'));
    } catch (e) { return Promise.reject(e); }
    return realFetch(input, init);
  };

  var embed = q.get('embed') === '1' && window.parent !== window;
  function bar() {
    var u = document.getElementById('urlInput');
    if (u) { u.readOnly = true; u.title = NO; }
    if (embed || !document.body || document.getElementById('publicBar')) return;
    var d = document.createElement('div');
    d.id = 'publicBar';
    d.style.cssText = 'background:#ffd6e0;color:#3a0d18;padding:8px 14px;font:14px/1.5 system-ui,"Malgun Gothic",sans-serif';
    d.innerHTML = '<b>공개 목업 (초안)</b>: 모의 모드로만 열립니다. 실제 로봇에는 연결하지 않고, 화면의 값은 모두 가짜입니다. ' +
      'PC 서버가 하는 일(설정 파일, 연결 진단)은 여기서 되지 않습니다. 확정된 화면이 아닙니다. ' +
      '<a href="../../index.html#two-robots" style="color:inherit">두 대를 같이 연결할 때 주의할 점</a> · ' +
      '<a href="../../index.html#mockup" style="color:inherit">운영안 사이트로</a>';
    document.body.prepend(d);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bar); else bar();
})();
