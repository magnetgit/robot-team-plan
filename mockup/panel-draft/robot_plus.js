/* 팀 패널 추가 기능 (2026-12-09 초안, 12/17 제어권 더함)
   robot.html 의 본문 스크립트 다음에 읽힘. 본문의 ros, cfg, ctl, state, panelIn, ROBOT_ID 등을 그대로 씀.
   부팀장 패널(RobotControlUI)에서 가져온 생각: 준비 체크리스트, 배터리 추세, 토픽 신선도 점, 누르는 동안만 주행 버튼,
   보내는 명령 미리 보기. 로봇 쪽 코드는 바꾸지 않음. */
(function () {
  'use strict';
  const $id = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const name = (typeof ROBOT_NAME !== 'undefined') ? ROBOT_NAME : '로봇';

  /* ---------- 제목, 모의 모드 띠, 설정 없음 띠 ---------- */
  $id('panelTitle').textContent = '로봇 제어 · ' + name + (MOCK ? ' (모의)' : '');
  document.title = name + (MOCK ? ' 모의' : '') + ' · 로봇 제어 패널';
  const top = $id('ctlBar');
  if (MOCK) {
    const d = document.createElement('div'); d.className = 'mockbar';
    d.innerHTML = '<b>모의 모드</b>: 실제 로봇에 연결하지 않습니다. 바퀴·라이다·배터리·카메라는 가짜이고, SLAM·탐색·집기·AI 는 "모의 모드에서는 하지 않음"으로 답합니다. 관제 v2에서 이 패널은 로봇 옆 <b>정비 화면</b>이 되어, 제어권을 받은 동안만 움직입니다.' +
      (window.PANEL_PUBLIC ? ' <a href="../hmi.html" style="color:#fff">관제 v2 목업 열기</a>' : '');
    top.before(d);
  } else if (!(window.PANEL_CONFIG && ((window.PANEL_CONFIG.robots || {})[ROBOT_ID] || {}).url)) {
    const d = document.createElement('div'); d.className = 'noconf';
    d.innerHTML = '이 PC 에 ' + esc(name) + ' 주소가 없습니다. <code>panel/config.example.json</code> 을 <code>config.local.json</code> 으로 복사해 주소를 적거나, 주소창에 직접 넣으세요. 로봇 없이 보려면 <a href="?robot=' + ROBOT_ID + '&mock=1" style="color:#fff">모의 모드</a>.';
    top.before(d);
  }

  /* ---------- 토픽 신선도: 받은 메시지 시각을 기록 (구독을 새로 만들지 않음) ---------- */
  const seen = new Map();
  const onmsg = ros._onmsg.bind(ros);
  ros._onmsg = raw => {
    if (typeof raw === 'string') { const m = raw.match(/"topic"\s*:\s*"([^"]+)"/); if (m) seen.set(m[1], performance.now()); }
    return onmsg(raw);
  };
  const age = t => (t && seen.has(t)) ? (performance.now() - seen.get(t)) / 1000 : Infinity;
  const freshCls = t => { const a = age(t); return a < 2 ? 'ok' : a < 5 ? 'warn' : 'bad'; };

  /* ---------- 배터리 추세: 20초마다 기록, 90개(30분), 2분 모이면 10분당 변화 ---------- */
  const trend = [];
  setInterval(() => {
    if (panelIn.mv == null || !ros.open) return;
    trend.push([Date.now(), panelIn.mv]); if (trend.length > 90) trend.shift();
  }, 20000);
  function trendText() {
    if (trend.length < 2 || trend[trend.length - 1][0] - trend[0][0] < 120000) return '추세: 모으는 중';
    const n = trend.length, xs = trend.map(p => (p[0] - trend[0][0]) / 600000), ys = trend.map(p => p[1]);
    const mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let sxy = 0, sxx = 0; for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; }
    const per10 = sxx ? sxy / sxx : 0;
    const word = per10 > 10 ? '충전되는 중' : per10 < -10 ? '내려가는 중' : '그대로';
    return `추세: <b>${word}</b> (10분에 ${per10 >= 0 ? '+' : ''}${(per10 / 1000).toFixed(2)} V)`;
  }

  /* ---------- 관제 v2 규칙: 제어권 (관제 / 정비 화면) · 2026-12-17 ----------
     부팀장 로봇 에이전트 정비 화면 규칙을 따름: 멈추는 것은 누구나, 움직이는 것은 제어권 쪽만.
     로봇 에이전트와 관제 서버가 아직 없어서, 실제 연결에서는 표시만 하고 막지 않음.
     모의 모드에서는 [요청]을 누르면 1.5초 뒤 가짜 관제가 승인한 것으로 치고, 그 전에는 화면 주행을 막음. */
  const own = { ctrl: MOCK ? '관제' : '없음(관제 전)', asked: false };
  function ctrlAsk() {
    if (!MOCK || own.asked || own.ctrl === '정비 화면') return;
    own.asked = true; drawReady();
    setTimeout(() => { own.asked = false; own.ctrl = '정비 화면'; drawReady(); }, 1500);
  }
  function ctrlBack() { if (MOCK) { own.ctrl = '관제'; panelIn.touch = null; drawReady(); } }
  window.PANEL_OWN = own;

  /* ---------- 준비 체크리스트 ---------- */
  const bar = document.createElement('div'); bar.className = 'ready'; bar.id = 'readyBar'; bar.setAttribute('aria-live', 'polite');
  $id('connDiag').after(bar);
  function items() {
    const mv = panelIn.mv;
    return [
      ['연결', ros.open ? 'ok' : 'bad', ros.open ? '됨' : '안 됨', ros.open ? '' : ['연결', () => $id('connectBtn').click()]],
      ['조작 권한', ctl.role === 'owner' ? 'ok' : 'warn', ctl.role === 'owner' ? '내가 조작' : '보기 전용', ''],
      ['비상 정지', state.estop ? 'bad' : 'ok', state.estop ? '걸림' : '풀림', state.estop ? ['풀기', () => $id('releaseBtn').click()] : ''],
      ['배터리', mv == null ? 'warn' : mv >= 7400 ? 'ok' : mv >= 7000 ? 'warn' : 'bad', mv == null ? '모름' : (mv / 1000).toFixed(2) + ' V' + (mv < 7000 ? ' · 팔 막힘' : ''), ''],
      ['라이다', freshCls(cfg.scanTopic), age(cfg.scanTopic) < 5 ? '받는 중' : '안 들어옴', ''],
      ['손목 4번', 'ok', WRIST_LOCK ? '잠김(명령 안 보냄)' : '사용', ''],
      ['제어권', own.ctrl === '정비 화면' ? 'ok' : 'warn', own.asked ? '관제 승인 기다림' : own.ctrl,
        !MOCK ? '' : own.ctrl === '정비 화면' ? ['관제에 돌려주기', ctrlBack] : own.asked ? '' : ['요청', ctrlAsk]]
    ];
  }
  function drawReady() {
    const it = items(), ok = it.filter(x => x[1] === 'ok').length;
    bar.innerHTML = `<span class="ttl">준비 ${ok}/${it.length}</span>` + it.map((x, i) =>
      `<span class="chip ${x[1]}"><span class="dot ${x[1]}"></span>${x[0]} ${esc(x[2])}${x[3] ? ` <button data-fix="${i}">${x[3][0]}</button>` : ''}</span>`).join('') +
      `<span class="trend">${trendText()}</span>` +
      `<span class="fresh" title="마지막으로 받은 지 2초 안 초록, 5초 안 노랑, 그 뒤 빨강">` +
      [['배터리', cfg.batteryTopic], ['라이다', cfg.scanTopic], ['카메라', cfg.cameraTopic]].map(([l, t]) => `<span><span class="dot ${freshCls(t)}"></span>${l}</span>`).join('') + '</span>';
    bar.querySelectorAll('[data-fix]').forEach(b => { b.onclick = () => { const f = items()[+b.dataset.fix][3]; if (f) f[1](); }; });
  }
  setInterval(drawReady, 1000); drawReady();

  /* ---------- 누르는 동안만 주행 버튼 + 보내는 명령 미리 보기 ---------- */
  const card = document.createElement('section'); card.className = 'card'; card.id = 'teamDrive';
  card.innerHTML = `<h2>화면 주행 <span class="right small muted">누르는 동안만 움직임 · 놓으면 멈춤</span></h2>
    <div class="tpad" id="tpad">
      <button data-t="0,0,1" aria-label="왼쪽으로 돌기">↺</button><button data-t="1,0,0" aria-label="앞으로">↑</button><button data-t="0,0,-1" aria-label="오른쪽으로 돌기">↻</button>
      <button data-t="0,1,0" aria-label="왼쪽 옆으로">←</button><button data-t="" aria-label="멈춤">■</button><button data-t="0,-1,0" aria-label="오른쪽 옆으로">→</button>
      <span></span><button data-t="-1,0,0" aria-label="뒤로">↓</button><span></span>
    </div>
    <p class="small muted" id="tpadWhy" style="min-height:1.4em;margin:4px 0"></p>
    <h2 style="margin-top:10px">보내는 명령 <span class="right small muted">최근 40개 · 하트비트·조작 권한 신호는 뺌</span></h2>
    <div class="outlog" id="outLog">아직 보낸 명령이 없습니다.</div>`;
  const colL = document.querySelector('.colL');
  if (colL) colL.prepend(card); else document.querySelector('main').prepend(card);

  const tpad = $id('tpad'), why = $id('tpadWhy');
  function tStop() { panelIn.touch = null; tpad.querySelectorAll('button').forEach(b => b.classList.remove('on')); }
  tpad.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b) return; e.preventDefault();
    if (!b.dataset.t) return tStop();
    if (state.estop) { why.textContent = '비상 정지 중이라 움직이지 않습니다.'; return; }
    if (ctl.role !== 'owner') { why.textContent = '보기 전용이라 움직이지 않습니다. 위쪽 막대에서 조작 권한을 받으세요.'; return; }
    if (state.mode !== 'drive') { why.textContent = '로봇팔 모드라 바퀴를 움직이지 않습니다.'; return; }
    if (MOCK && own.ctrl !== '정비 화면') { why.textContent = '제어권이 관제에 있습니다. 위 준비 줄의 제어권 [요청]으로 받으세요 (관제 v2 규칙).'; return; }
    why.textContent = '';
    const [x, y, z] = b.dataset.t.split(',').map(Number);
    panelIn.touch = [x, y, z, 0]; b.classList.add('on');
    try { b.setPointerCapture(e.pointerId); } catch {}
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => tpad.addEventListener(n, tStop));
  window.addEventListener('blur', tStop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) tStop(); });
  tpad.addEventListener('contextmenu', e => e.preventDefault());

  const out = []; let lastVel = '';
  const SKIP = new Set(['/panel/heartbeat', '/panel/control_owner', '/panel/control_request', '/panel/control_reply', '/panel/servo_query']);
  panelIn.onPublish = (topic, msg) => {
    if (SKIP.has(topic)) return;
    let s;
    if (topic === cfg.cmdVelTopic) {
      const l = msg.linear || {}, a = msg.angular || {};
      s = `바퀴 x ${(+l.x || 0).toFixed(2)} y ${(+l.y || 0).toFixed(2)} 회전 ${(+a.z || 0).toFixed(2)}`;
      if (s === lastVel) return; lastVel = s;
    } else if (topic === '/panel/robot_cmd') {
      try { const c = JSON.parse(msg.data); s = '로봇 명령 ' + c.action + (Object.keys(c).length > 2 ? ' ' + JSON.stringify(Object.assign({}, c, { id: undefined, action: undefined })) : ''); } catch { s = '로봇 명령'; }
    } else {
      s = topic + ' ' + JSON.stringify(msg).slice(0, 160);
    }
    out.unshift(new Date().toTimeString().slice(0, 8) + '  ' + s); out.length = Math.min(out.length, 40);
    $id('outLog').textContent = out.join('\n');
  };

  /* ---------- 두 대 같이 보기(index.html)에서 넣었을 때: 고른 화면만 패드·키보드를 받음 ---------- */
  if (EMBED) {
    document.body.classList.add('embed');
    window.addEventListener('message', e => {
      if (e.origin !== location.origin || !e.data || e.data.type !== 'panel-active') return;
      panelIn.active = !!e.data.active;
      document.body.classList.toggle('active', panelIn.active);
      if (!panelIn.active) tStop();
    });
    document.addEventListener('pointerdown', () => { try { parent.postMessage({ type: 'panel-pick', robot: ROBOT_ID }, location.origin); } catch {} }, true);
  }

  /* ---------- 모의 모드: 자동으로 연결, 로봇 노드가 없다는 안내는 모의 모드 안내로 ---------- */
  if (MOCK && !ros.wantOpen) setTimeout(() => { if (!ros.wantOpen) $id('connectBtn').click(); }, 300);
  if (MOCK) setInterval(() => {
    const mm = $id('mapMsg');
    if (mm && /panel_ai_node/.test(mm.textContent)) mm.textContent = '모의 모드에는 SLAM 맵이 없습니다. 실제 로봇에 연결하면 보입니다.';
  }, 1000);
})();
