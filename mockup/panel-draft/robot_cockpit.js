/* 조종석 배치 (2026-12-14)
   robot.html 의 기능(버튼 id·이벤트)은 그대로 두고 자리만 옮기고, 실시간 그림(로봇 주변·로봇팔·서보)을 더함.
   읽는 값: 라이다(본문의 lidar), 속도(state.lastVel), 집기(/panel/pick_state),
           서보(/panel/servo_guard 가 있으면 그것, 없으면 /panel/motor_state) */
(function () {
  'use strict';
  const $i = id => document.getElementById(id);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const cardOf = n => n && n.closest('.card');
  const COL = { red: ['빨강', '#ef4444'], green: ['초록', '#22c55e'], blue: ['파랑', '#3b82f6'] };
  const NAMES = { 1: '밑동', 2: '어깨', 3: '팔꿈치', 4: '손목', 5: '손목 회전', 10: '그리퍼' };

  /* ---------- 자리 옮기기 ---------- */
  const main = document.querySelector('main'), ck = el('div', 'ck'); ck.id = 'cockpit';
  main.prepend(ck);                                                       // 먼저 화면에 붙여야 옮긴 뒤에도 id 로 찾을 수 있음
  const card = (id, title, right) => { const c = el('section', 'card', `<h2>${title}<span class="right small">${right || ''}</span></h2>`); c.id = id; ck.append(c); return c; };
  const camOld = cardOf($i('camBox')), mapOld = $i('mapCard'), pickOld = $i('pickCard'), quick = cardOf($i('modeBtn')),
        team = $i('teamDrive'), armOld = cardOf($i('joints'));

  const cam = card('ckCam', '카메라');
  cam.querySelector('.right').append($i('camStartBtn'), $i('photoBtn'));
  cam.append($i('camBox'));
  $i('camBox').append(el('div', 'hud', '<span id="hudV">정지</span><span id="hudF">앞 -</span>'));

  const map = card('ckMap', '지도'), mf = el('div', 'fill');
  map.querySelector('.right').append($i('mapState'));
  mf.append($i('mapPair')); map.append(mf, $i('exploreInfo'));

  const radar = card('ckRadar', '로봇 주변', '<span id="rdTxt">-</span>');
  radar.append(el('div', 'fill', '<canvas class="ckcv" id="rdCv" role="img" aria-label="로봇 주변 장애물 그림"></canvas>'));

  const drive = card('ckDrive', '주행', '누르는 동안만 움직임'), dv = el('div', 'drv');
  const side = el('div', 'drvside', `<div><div class="lab">조작 대상</div><div class="seg" id="segMode"><button data-m="drive">바퀴</button><button data-m="arm">로봇팔</button></div></div>
    <div><div class="lab">속도 <b id="spdNow" style="color:var(--text)"></b></div><div class="seg" id="segSpd"></div></div>
    <div id="sideGuard" class="small"></div><div class="row" id="sideBtns"></div>`);
  dv.append($i('tpad'), side, $i('tpadWhy')); drive.append(dv);

  const pk = card('ckPick', '블록 집기');
  pk.querySelector('.right').append($i('pickSummary'));
  const pb = el('div', 'pk', `<div class="pkc"><div><div class="lab">집을 블록</div><div class="cubes" id="pkA"></div></div><div><div class="lab">넣을 상자</div><div class="cubes box" id="pkB"></div></div></div>
    <div class="flow" id="pkFlow"><button data-j="find">① 찾기<small>대기</small></button><span class="ar">→</span><button data-j="grab">② 집기<small>대기</small></button><span class="ar">→</span><button data-j="place">③ 넣기<small>대기</small></button></div>
    <div class="pkrow" id="pkRow"><button class="primary" id="pkAll">세 단계 이어서 하기</button></div>`);
  pk.append(pb);

  const arm = card('ckArm', '로봇팔', '<span id="svAge">-</span>');
  arm.querySelector('.right').append($i('homeBtn'));
  arm.append(el('div', 'armw', '<div class="fill"><canvas class="ckcv" id="armCv" role="img" aria-label="로봇팔 옆모습"></canvas></div><div class="sv" id="svList"></div>'));

  /* ---------- 아래 탭 ---------- */
  const bar = el('div', 'tabsbar'), wrap = el('div'), panes = {};
  bar.setAttribute('role', 'tablist'); ck.after(bar, wrap);
  for (const [k, t] of [['map', '지도 작업'], ['arm', '로봇팔 조절'], ['auto', '자율 · 명령'], ['check', '점검 · 조작키'], ['log', '기록']]) {
    const b = el('button', '', t); b.dataset.t = k; b.setAttribute('role', 'tab'); bar.append(b);
    panes[k] = el('div', 'tabpane'); panes[k].id = 'tab-' + k; wrap.append(panes[k]);
  }
  function showTab(k) {
    if (!panes[k]) k = 'map';
    bar.querySelectorAll('button').forEach(b => { const on = b.dataset.t === k; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    for (const p in panes) panes[p].classList.toggle('on', p === k);
    try { localStorage.setItem('ckTab', k); } catch {}
  }
  bar.onclick = e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.t); };
  mapOld.querySelector('h2').textContent = '지도 작업';
  camOld.querySelector('h2').firstChild.textContent = '카메라 설정 ';
  pickOld.classList.add('oldpick');
  team.querySelector('h2').remove();
  const fold = k => document.querySelector(`details.card[data-fold="${k}"]`);
  panes.map.classList.add('one');
  const put = (k, ...c) => panes[k].append(...c.filter(Boolean));
  put('map', mapOld);
  put('arm', armOld, $i('motorCard'));
  put('auto', $i('classCard'), $i('autoCard'), fold('ai'), $i('posCard'));
  put('check', camOld, fold('lidar'), fold('pad'), fold('check'), quick, fold('topics'));
  put('log', cardOf($i('log')), team);
  wrap.append(pickOld);                                                   // 원래 집기 버튼: 보이지 않지만 동작은 이것을 씀
  wrap.querySelectorAll('details.card').forEach(d => { d.open = true; });
  main.querySelectorAll(':scope > .col').forEach(c => { if (c.querySelector('.card')) wrap.append(c); else c.remove(); });
  quick.querySelector('h2').textContent = '조명 · 속도 값';

  /* ---------- 주행 칸 ---------- */
  $i('segMode').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.m !== state.mode) $i('modeBtn').click(); };
  state.speedLevels.forEach((v, i) => { const b = el('button', '', Math.round(v * 100) + '%'); b.onclick = () => setSpeed(i - state.speedIdx); $i('segSpd').append(b); });
  const gl = $i('optGuard').closest('label');
  $i('optGuard').nextSibling.textContent = ' 앞이 막히면 멈추기'; gl.title = '라이다로 앞이 막히면 전진을 막습니다';
  $i('sideGuard').append(gl, ' ', $i('guardNote'));
  $i('sideBtns').append($i('beepBtn'), $i('ledBtn'));

  /* ---------- 집기 칸 ---------- */
  const sel = { a: 'red', b: 'red' };
  $i('pkRow').append($i('pickStopBtn'));
  $i('pickLog').className = 'pklog'; $i('pickLog').removeAttribute('style'); pb.append($i('pickLog'));
  function drawSel() { for (const [box, key] of [['pkA', 'a'], ['pkB', 'b']]) $i(box).querySelectorAll('button').forEach(b => { const on = b.dataset.c === sel[key]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }
  for (const [box, key] of [['pkA', 'a'], ['pkB', 'b']]) {
    for (const [c, [ko, hex]] of Object.entries(COL)) { const b = el('button', '', `<i style="background:${hex};--c:${hex}"></i>${ko}`); b.dataset.c = c; $i(box).append(b); }
    $i(box).onclick = e => { const b = e.target.closest('button'); if (!b) return; sel[key] = b.dataset.c; if (key === 'a') sel.b = b.dataset.c; drawSel(); };
  }
  drawSel();
  $i('pkFlow').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    document.querySelector(`.pickBtn[data-job="${b.dataset.j}"][data-color="${b.dataset.j === 'place' ? sel.b : sel.a}"]`).click();
  };
  $i('pkAll').onclick = () => { $i('classCmd').value = `${COL[sel.a][0]} 블록을 ${COL[sel.b][0]} 상자에 넣어 줘`; $i('classRunBtn').click(); };
  const onStr = (t, f) => ros.subscribe(t, 'std_msgs/msg/String', m => { try { f(JSON.parse(m.data)); } catch (e) { console.error(t, e); } });
  const JOB = { '찾기': 'find', '집기': 'grab', '놓기': 'place', find: 'find', grab: 'grab', place: 'place' };
  onStr('/panel/pick_state', d => {
    const key = Object.keys(JOB).find(x => String(d.job || '').includes(x)); if (!key) return;
    const b = $i('pkFlow').querySelector(`[data-j="${JOB[key]}"]`), ok = d.result && d.result.includes('성공');
    b.className = d.running ? 'run' : ok ? 'okk' : d.result ? 'err' : '';
    b.querySelector('small').textContent = d.running ? `진행 중 ${d.sec || 0}초` : ok ? '성공' : d.result ? '실패' : '대기';
    if (d.running) { let after = false; $i('pkFlow').querySelectorAll('button').forEach(x => { if (after) { x.className = ''; x.querySelector('small').textContent = '대기'; } if (x === b) after = true; }); }
  });

  /* ---------- 서보 값 ---------- */
  const sv = { at: 0, src: '', rows: {}, gate: false, period: 2 };
  onStr('/panel/servo_guard', d => { sv.at = performance.now(); sv.src = 'guard'; sv.gate = d.gate; sv.period = d.period; sv.rows = d.servos || {}; });
  onStr('/panel/motor_state', d => {
    if (!d.servos || (sv.src === 'guard' && performance.now() - sv.at < 20000)) return;
    sv.at = performance.now(); sv.src = 'motor'; sv.period = 3; sv.rows = {};
    for (const s of d.servos) sv.rows[s.id] = { pos: s.pos, temp: s.temp, target: s.target, state: s.pos == null ? 'none' : s.stall_sec >= 6 ? 'stall' : s.temp >= 65 ? 'hot' : s.temp >= 55 ? 'warm' : 'ok' };
  });
  const svFresh = () => !!sv.at && performance.now() - sv.at < Math.max(8000, sv.period * 2500);
  let svHtml = '';
  function drawServo() {
    const fresh = svFresh(), age = sv.at ? Math.round((performance.now() - sv.at) / 1000) : null;
    $i('svAge').textContent = age == null ? '온도 값 없음' : fresh ? (sv.src === 'guard' && sv.gate ? '보호 켜짐' : '감시 중') : `${age}초 전 값`;
    let h = '';
    for (const id of [1, 2, 3, 4, 5, 10]) {
      const r = sv.rows[id] || {}, t = r.temp, s = fresh ? (r.state || 'none') : 'none';
      h += `<div class="s ${s}"><span>${NAMES[id]}</span><div class="bar" title="온도. 흰 선은 65°C"><i style="width:${t == null ? 0 : Math.max(4, Math.min(100, t / 90 * 100)).toFixed(0)}%"></i><u></u></div><b>${t == null ? '-' : Number(t) + '°'}</b>`;
      if (s === 'hot') h += '<div class="st"><span>과열: 식을 때까지 쉬는 중</span></div>';
      if (s === 'stall') h += `<div class="st"><span>걸림${r.left > 0 ? `: ${Number(r.left)}초 쉬는 중` : ''}</span>${sv.src === 'guard' ? `<button data-rel="${id}">풀기</button>` : ''}</div>`;
      h += '</div>';
    }
    if (!fresh) h += '<button class="small" data-watch="1">온도 감시 켜기</button>';
    if (h !== svHtml) { svHtml = h; $i('svList').innerHTML = h; }
  }
  $i('svList').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.watch) $i(motor.watching ? 'motorCheckBtn' : 'motorWatchBtn').click();
    else if (b.dataset.rel && ros.publish('/panel/servo_guard_cmd', 'std_msgs/msg/String', { data: JSON.stringify({ release: +b.dataset.rel }) })) log(NAMES[b.dataset.rel] + ' 보호 풀기를 요청했습니다');
  };

  /* ---------- 그리기 도우미 ---------- */
  function ctx(id) {
    const c = $i(id), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width), h = Math.round(r.height);
    if (w < 20 || h < 20) return null;
    if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
    const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = g.lineJoin = 'round'; g.fillStyle = '#0a0d11'; g.fillRect(0, 0, w, h);
    return [g, w, h];
  }
  const tcol = t => t == null ? '#6b7684' : t >= 65 ? '#ff5d5d' : t >= 55 ? '#f5b041' : '#3ecf8e';
  const dcol = d => d < 0.3 ? '#ff5d5d' : d < 0.6 ? '#f5b041' : '#3ecf8e';
  const font = (g, s, b) => { g.font = `${b ? '700 ' : ''}${s}px system-ui,"Malgun Gothic",sans-serif`; };
  const fresh = ms => performance.now() - lidar.at < ms && lidar.pts.length > 0;

  /* ---------- 로봇 주변 (위에서 본 그림) ---------- */
  function near(a0, w) { let m = Infinity; for (const p of lidar.pts) { let d = Math.abs(p.a - a0); if (d > Math.PI) d = 2 * Math.PI - d; if (d <= w && p.r < m) m = p.r; } return m; }
  const dtxt = d => d === Infinity ? '-' : d.toFixed(2) + ' m';
  function drawRadar() {
    const ok = fresh(1500), f = near(0, 25 * Math.PI / 180), D = { f, l: near(Math.PI / 2, .44), b: near(Math.PI, .44), r: near(-Math.PI / 2, .44) };
    const [vx, vy, vz] = state.lastVel, n = Math.hypot(vx, vy), hv = $i('hudV'), hf = $i('hudF');
    hv.textContent = n < .01 && Math.abs(vz) < .02 ? '정지' : ((n >= .01 ? n.toFixed(2) + ' m/s ' : '') + (Math.abs(vz) >= .02 ? (vz > 0 ? '왼쪽 돌기' : '오른쪽 돌기') : '')).trim();
    hf.textContent = '앞 ' + (ok ? dtxt(f) : '-'); hf.className = ok && f < .3 ? 'bad' : ok && f < .6 ? 'warn' : '';
    $i('rdTxt').textContent = ok ? '라이다 실시간' : '라이다 안 들어옴';
    const q = ctx('rdCv'); if (!q) return;
    const [g, w, h] = q, cx = w / 2, cy = h * 0.53, R = 1.5, s = Math.min(w / 2 - 8, h / 2 - 14) / R;
    font(g, 10);
    for (const r of [0.5, 1, 1.5]) {
      g.beginPath(); g.arc(cx, cy, r * s, 0, 7); g.strokeStyle = r % 1 ? '#1b2129' : '#2a313b'; g.lineWidth = 1; g.stroke();
      if (r % 1 === 0) { g.fillStyle = '#5c6775'; g.textAlign = 'left'; g.fillText(r + 'm', cx + r * s * .71 + 3, cy + r * s * .71 + 3); }
    }
    if (ok) {
      for (const [a, d] of [[0, D.f], [Math.PI / 2, D.l], [Math.PI, D.b], [-Math.PI / 2, D.r]]) {     // 방향마다 비어 있는 거리를 부채꼴로
        const a0 = -Math.PI / 2 - a; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, Math.min(d, R) * s, a0 - .44, a0 + .44); g.closePath(); g.fillStyle = dcol(d) + '24'; g.fill();
      }
      for (const p of lidar.pts) {
        const x = cx - Math.sin(p.a) * p.r * s, y = cy - Math.cos(p.a) * p.r * s; if (x < 0 || y < 0 || x > w || y > h) continue;
        g.fillStyle = dcol(p.r); g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill();
      }
    }
    const bw = Math.max(18, .22 * s), bl = Math.max(24, .30 * s);                                     // 로봇 몸 약 22 x 30 cm
    g.fillStyle = '#7d8895'; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.fillRect(cx + x * bw * .45 - bw * .1, cy + y * bl * .3 - bl * .13, bw * .2, bl * .26);
    g.fillStyle = '#1f2a36'; g.strokeStyle = '#4ea1ff'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(cx - bw * .4, cy - bl / 2, bw * .8, bl, 4); g.fill(); g.stroke();
    g.fillStyle = '#4ea1ff'; g.beginPath(); g.moveTo(cx, cy - bl * .36); g.lineTo(cx - bw * .2, cy - bl * .08); g.lineTo(cx + bw * .2, cy - bl * .08); g.fill();
    const head = (x, y, a) => { g.beginPath(); g.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.lineTo(x + Math.cos(a + 2.2) * 8, y + Math.sin(a + 2.2) * 8); g.lineTo(x + Math.cos(a - 2.2) * 8, y + Math.sin(a - 2.2) * 8); g.fill(); };
    g.strokeStyle = g.fillStyle = '#fff'; g.lineWidth = 3;
    if (n > .01) { const a = Math.atan2(-vx, -vy), L = bl * .6 + 12 + n * 90, x = cx + Math.cos(a) * L, y = cy + Math.sin(a) * L; g.beginPath(); g.moveTo(cx + Math.cos(a) * bl * .55, cy + Math.sin(a) * bl * .55); g.lineTo(x, y); g.stroke(); head(x, y, a); }
    if (Math.abs(vz) > .02) { const c = vz > 0, r = bl * .85, e = c ? -2.5 : -.64; g.beginPath(); g.arc(cx, cy, r, c ? -.64 : -2.5, e, c); g.stroke(); head(cx + Math.cos(e) * r, cy + Math.sin(e) * r, e + (c ? -Math.PI / 2 : Math.PI / 2)); }
    font(g, 13, 1); g.textAlign = 'left';
    for (const [t, d, x, y, al] of [['앞', D.f, cx, 16, .5], ['뒤', D.b, cx, h - 7, .5], ['왼쪽', D.l, 8, cy + 4, 0], ['오른쪽', D.r, w - 8, cy + 4, 1]]) {
      const tx = `${t} ${ok ? dtxt(d) : '-'}`, tw = g.measureText(tx).width, x0 = x - tw * al;
      g.fillStyle = '#0a0d11cc'; g.fillRect(x0 - 4, y - 13, tw + 8, 18); g.fillStyle = ok ? dcol(d) : '#6b7684'; g.fillText(tx, x0, y);
    }
  }

  /* ---------- 로봇팔 (옆에서 본 그림). 마디 길이와 각도 식은 로봇의 pick/pickpose.py 와 같음 ---------- */
  const shown = {};
  function drawArm() {
    const q = ctx('armCv'); if (!q) return;
    const [g, w, h] = q, rad = d => d * Math.PI / 180, isNew = svFresh();
    const val = i => { const r = sv.rows[i]; return r && r.pos != null ? r.pos : state.armAligned ? state.armTarget.get(i) : null; };
    const P = i => { const v = val(i); shown[i] = shown[i] == null ? v : shown[i] + (v - shown[i]) * .25; return shown[i]; };
    const s = Math.min(w / .40, (h - 46) / .31), X = x => w * .5 + (x - .145) * s, Y = z => h - 18 - z * s;
    g.strokeStyle = '#3a434f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.stroke();
    font(g, 10); g.fillStyle = '#5c6775'; g.textAlign = 'left'; g.fillText('바닥', 4, h - 5);
    g.fillStyle = '#1f2a36'; g.strokeStyle = '#3d4b5c'; g.lineWidth = 1.5; g.beginPath(); g.roundRect(X(-.15), Y(.115), .30 * s, .075 * s, 5); g.fill(); g.stroke();
    g.fillStyle = '#7d8895'; for (const x of [-.1, .1]) { g.beginPath(); g.arc(X(x), Y(.04), .04 * s, 0, 7); g.fill(); }
    if ([2, 3, 4].some(i => val(i) == null)) { font(g, 12); g.fillStyle = '#8b95a3'; g.textAlign = 'center'; g.fillText('팔 위치를 아직 모릅니다', w / 2, 20); return; }
    const a1 = .24 * P(2) - 30, a2 = a1 + .24 * P(3) - 120, a3 = a2 + .24 * P(4) - 120;
    const add = (p, a, l) => [p[0] + l * Math.cos(rad(a)), p[1] + l * Math.sin(rad(a))];
    const p0 = [.045, .155], p1 = add(p0, a1, .074), p2 = add(p1, a2, .074), pg = add(p2, a3, .085), pt = add(p2, a3, .139);
    const seg = (a, b, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(X(a[0]), Y(a[1])); g.lineTo(X(b[0]), Y(b[1])); g.stroke(); };
    seg([.045, .115], p0, '#566375', 11); seg(p0, p1, '#8ea0b5', 9); seg(p1, p2, '#8ea0b5', 8); seg(p2, pg, '#8ea0b5', 7);
    const g10 = val(10) == null ? null : P(10), op = .004 + .024 * Math.max(0, Math.min(1, (520 - (g10 == null ? 150 : g10)) / 370)), nx = -Math.sin(rad(a3)), nz = Math.cos(rad(a3));
    for (const k of [1, -1]) { const b = [pg[0] + nx * op * k, pg[1] + nz * op * k], t = [pt[0] + nx * op * k, pt[1] + nz * op * k]; seg(pg, b, '#c3cfdd', 4); seg(b, t, '#c3cfdd', 4); }
    for (const [p, id] of [[p0, 2], [p1, 3], [p2, 4]]) {
      const r = sv.rows[id] || {}, bad = isNew && (r.state === 'stall' || r.state === 'hot');
      g.fillStyle = bad ? '#ff5d5d' : tcol(isNew ? r.temp : null); g.beginPath(); g.arc(X(p[0]), Y(p[1]), bad ? 9 : 7, 0, 7); g.fill(); g.strokeStyle = bad ? '#fff' : '#0a0d11'; g.lineWidth = 2; g.stroke();
    }
    font(g, 11, 1); g.textAlign = 'left'; g.fillStyle = '#cfd8e3'; g.fillText(`손끝: 앞 ${(pt[0] * 100).toFixed(0)}cm, 높이 ${(pt[1] * 100).toFixed(0)}cm`, 6, 15);
    font(g, 11); g.fillStyle = '#8b95a3'; g.fillText('그리퍼: ' + (g10 == null ? '모름' : g10 < 250 ? '열림' : g10 > 495 ? '닫힘, 빈손' : g10 >= 430 ? '물고 있음' : '반쯤 닫힘'), 6, 30);
  }

  /* ---------- 지금 상태 한 줄 ---------- */
  const st = el('span', 'pill', '확인 중'); st.id = 'ckState'; $i('panelTitle').after(st);
  function alerts() {
    const a = [], mv = panelIn.mv;
    if (!ros.open) a.push(['bad', '로봇 연결 안 됨']);
    if (state.estop) a.push(['bad', '비상 정지 걸림']);
    if (svFresh()) for (const id in sv.rows) {
      const r = sv.rows[id], n = NAMES[id];
      if (r.state === 'hot') a.push(['bad', `${n} 과열 ${r.temp}°C`]); else if (r.state === 'stall') a.push(['bad', `${n} 걸림`]);
      else if (r.state === 'warm') a.push(['warn', `${n} 따뜻함 ${r.temp}°C`]); else if (r.state === 'none') a.push(['bad', `${n} 응답 없음`]);
    }
    if (ros.open && mv != null) { if (mv < 7000) a.push(['bad', `배터리 ${(mv / 1000).toFixed(2)} V, 충전 필요`]); else if (mv < 7400) a.push(['warn', `배터리 ${(mv / 1000).toFixed(2)} V`]); }
    if (ros.open && !fresh(3500)) a.push(['warn', '라이다 안 들어옴']); else if (ros.open && near(0, .44) < .3) a.push(['warn', '앞이 가까움']);
    return a.sort((x, y) => (x[0] === 'bad' ? 0 : 1) - (y[0] === 'bad' ? 0 : 1));
  }
  function drawState() {
    const a = alerts();
    st.className = 'pill ' + (a.length ? a[0][0] : 'ok');
    st.textContent = a.length ? a.slice(0, 2).map(x => x[1]).join(' · ') + (a.length > 2 ? ` 외 ${a.length - 2}` : '') : '이상 없음';
    st.title = a.map(x => x[1]).join('\n');
    $i('segMode').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === state.mode));
    $i('segSpd').querySelectorAll('button').forEach((b, i) => b.classList.toggle('on', i === state.speedIdx));
    $i('spdNow').textContent = `최대 ${(cfg.maxLinear * state.speedLevels[state.speedIdx]).toFixed(2)} m/s`;
  }

  const two = el('div', 'barrow'); $i('ctlBar').before(two); two.append($i('ctlBar'), $i('readyBar'));      // 조작 권한 줄과 준비 줄을 한 줄로

  /* ---------- 높이 맞추기, 돌리기 ---------- */
  function fit() {
    const r = document.documentElement.style;
    r.setProperty('--ck-head', document.querySelector('header').offsetHeight + 'px');
    r.setProperty('--ck-top', Math.round(ck.getBoundingClientRect().top + scrollY + 58) + 'px');            // 58: 아래 탭 줄이 조금 보이게
  }
  addEventListener('resize', fit); setInterval(fit, 1500); fit();
  let t0 = 'map'; try { t0 = localStorage.getItem('ckTab') || 'map'; } catch {} showTab(t0);
  let last = 0;
  (function loop(t) { requestAnimationFrame(loop); if (t - last < 90) return; last = t; try { drawRadar(); drawArm(); } catch (e) { console.error(e); } })(0);
  setInterval(() => { try { drawState(); drawServo(); } catch (e) { console.error(e); } }, 300);
  window.__cockpit = { sv, alerts, showTab };
})();
