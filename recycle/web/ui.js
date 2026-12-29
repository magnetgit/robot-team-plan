/* 새 화면 (2026-12-29): 3D 크게 + 1호기·2호기 칸 + 오른쪽 단추. 맨 위에서 관제 화면(web/)으로 바꿔도 시뮬레이션은 계속 돎 */
import { on, call, post, page, start, Sock, ctlFetch } from './bus.js';
import { SCEN, Runner, word } from './scenarios.js';
import { make } from './view3d.js';
const $ = id => document.getElementById(id), all = q => [...document.querySelectorAll(q)], el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
let st = null, V3 = null, sel = 1, simUp = false, ctlUp = false, R = null;
const boot = { sim: '3D 켜는 중', ctl: '', speed: '' }, showBoot = () => { $('boot').textContent = [boot.sim, boot.ctl, simUp && ctlUp ? boot.speed : ''].filter(Boolean).join(' · '); };
on.load = (t, f) => { $('loadT').textContent = t || '화면을 그리는 중'; $('loadB').style.width = (f || 0) * 100 + '%'; if (!t) { simUp = true; boot.sim = ''; begin(); } showBoot(); };
on.ctlSay = (t, v) => { boot.ctl = t; if (v) { ctlUp = true; boot.ctl = ''; attach(); openCtl(); } showBoot(); lock(); };
on.fail = (who, why) => { boot[who === '관제' ? 'ctl' : 'sim'] = who + '를 켜지 못했습니다'; $('boot').className = 'bad'; $('boot').title = why; console.error(who, why); if (who !== '관제') $('loadT').textContent = '시뮬레이터를 켜지 못했습니다. 크롬이나 엣지 최신판에서 열어 주세요. (' + why.slice(-160) + ')'; showBoot(); };
on.speed = m => { boot.speed = m.speed >= 92 * m.rate ? '제 속도로 도는 중' : `이 PC에서는 ${(m.speed / 100).toFixed(1)}배까지`; showBoot(); };

/* ---------- 관제 서버에 붙기 ---------- */
let sock = null;
function attach() {
  R = new Runner({ sendUi: m => sock.send(JSON.stringify(m)), sendAgent: m => page({ t: 'agent', ...m }), sim: c => post(c), state: () => st });
  const open = () => { sock = new Sock(); sock.onmessage = e => R.onUi(JSON.parse(e.data)); sock.onclose = () => setTimeout(open, 1000); }; open();
  on.ctlMsg = o => { if (o.t === 'log') log(`${o.no}호기 에이전트`, o.text); else { R.onAgent(o); bots(); } };
  R.say = t => say2(null, t); R.human = () => $('sim').hidden; lock();
}
/* ---------- 1호기·2호기 칸 ---------- */
const F = ['정지', '제어권', '작업', '배터리', '바퀴', '팔 온도', '든 것', '위치 차이'];
for (const no of [1, 2]) { const b = $('bot' + no); b.innerHTML = `<h2><b>${no}호기</b><span class="r" id="st${no}">켜는 중</span></h2><div class="eyes"><figure><figcaption>카메라 <button class="eb" id="eyeB${no}" title="로봇 코드가 블록을 찾을 때 실제로 쓰는 그림으로 바꿔 보기">코드용 그림 보기</button></figcaption><canvas id="eye${no}" width="640" height="400" role="img" aria-label="${no}호기 카메라 화면"></canvas><img id="cam${no}" alt="${no}호기 로봇 코드가 보는 그림" hidden></figure><figure><figcaption>라이다 <span id="near${no}" title="가장 가까운 것까지"></span></figcaption><canvas id="scan${no}" width="300" height="300"></canvas></figure></div><dl class="dev">${F.map((f, i) => `<div class="${i < 3 ? 'wide' : ''}"><dt>${f}</dt><dd id="d${no}_${i}">-</dd></div>`).join('')}</dl>`; }
const put = (no, i, t, c = '') => { const e = $(`d${no}_${i}`); if (e.textContent !== t) e.textContent = t; e.className = c; };
const WHO = { control: '관제', local: '정비 화면 (직접 몰기)' }, ST = { idle: '쉬는 중', running: '일하는 중', moving: '이동 중', waiting: '기다리는 중', stopped: '멈춤', error: '멈춤', offline: '끊김' };
const CAUSE = { STOP: '멈춤 명령', ESTOP: '비상정지', E8: '관제와 끊김', E12: '서보 과열', E7: '사람이 멈춤' }, HOLD = { hand_in: '사람 손이 있어 기다림', spacing: '1호기가 가까워 기다림' };
const STEP = t => { const [k, a] = [t.split('(')[0], t.split("'")[1]]; const N = { 'red cube': '빨강 블록', 'green cube': '초록 블록', 'blue cube': '불량(X) 블록', 'plain cube': '파랑 블록', 'red box': '빨강 수거함', 'green box': '초록 수거함', 'blue box': '파랑 수거함', 'reject box': '불량함' }; return `${N[a] || a || ''} ${{ move: '앞으로 가기', pick: '집기', place: '넣기', inspect: '검사' }[k] || k}`.trim(); };
function bots() {
  if (!st) return;
  for (const r of st.robots) { const a = R?.r(r.no) || { stop: [] }, no = r.no, stop = a.stop || [], hold = st.ctl?.hold?.[no - 1];
    $('st' + no).textContent = stop.length ? '멈춤' : hold ? '기다리는 중' : a.waiting ? '통로 기다리는 중' : a.task ? '일하는 중' : r.running ? '움직이는 중' : '쉬는 중'; $('st' + no).className = 'r ' + (stop.length ? 'bad' : hold || a.waiting ? 'warn' : '');
    put(no, 0, stop.length ? stop.map(c => CAUSE[c] ? `${CAUSE[c]} (${c})` : c).join(', ') : '없음', stop.length ? 'bad' : ''); put(no, 1, a.ready ? (WHO[a.ctrl] || a.ctrl) + (a.key ? ' · 통로 열쇠 있음' : '') : '-');
    put(no, 2, hold ? HOLD[hold] || hold : a.task ? `${a.task} ${a.step + 1}/${a.steps.length} ${STEP(a.steps[a.step] || '')}` : '없음', hold ? 'warn' : '');
    const d = r.dev, t = Math.max(...d.servos.map(s => s[3])); put(no, 3, d.batt.toFixed(2) + ' V', d.batt < 7 ? 'bad' : d.batt < 7.4 ? 'warn' : ''); put(no, 4, Math.abs(d.cmd[0]) + Math.abs(d.cmd[1]) + Math.abs(d.cmd[2]) > 0.001 ? Math.hypot(d.cmd[0], d.cmd[1]).toFixed(2) + ' m/s' : '섬');
    put(no, 5, (a.temp > 60 ? a.temp : t).toFixed(0) + '°C', a.temp > 60 || t >= 55 ? 'bad' : ''); put(no, 6, r.held ? (/X/.test(r.held) ? '불량(X) 블록' : r.held.replace(/ [\d(].*/, '')) : '없음', r.held ? 'good' : '');
    put(no, 7, r.belief ? (Math.hypot(r.belief[0] - r.pose[0], r.belief[1] - r.pose[1]) * 100).toFixed(1) + ' cm' : '-'); }
  const a = R?.r(sel); if (a?.ready) { const mine = a.ctrl !== 'control'; $('ctrlInfo').textContent = `${sel}호기 제어권: ${mine ? '정비 화면' : '관제'}`; $('bOwn').textContent = mine ? '관제에 돌려주기' : '직접 몰기'; $('bOwn').classList.toggle('on', mine);
    $('ownSay').textContent = mine ? '화살표를 누르고 있거나 키보드 W A S D, Q E로 몹니다. 다 쓰면 관제에 돌려주세요.' : '누르면 관제에게서 제어권을 받아 옵니다. 하던 작업은 멈춥니다.'; } lock();
}
function lidar(r) { const c = $('scan' + r.no), g = c.getContext('2d'), N = c.width, o = N / 2, k = o / 3; g.fillStyle = '#080c11'; g.fillRect(0, 0, N, N); g.strokeStyle = '#243243'; for (let q = 1; q <= 3; q++) { g.beginPath(); g.arc(o, o, q * k - 1, 0, 7); g.stroke(); }
  let near = 9; if (r.scan) { g.fillStyle = r.no === 1 ? '#22d3ee' : '#fb923c'; r.scan.r.forEach((v, i) => { if (v == null) return; near = Math.min(near, v); if (v > 3) return; const a = r.scan.a0 + i * r.scan.inc; g.fillRect(o - Math.sin(a) * v * k - 2, o - Math.cos(a) * v * k - 2, 4, 4); }); }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(o, o - 10); g.lineTo(o - 7, o + 7); g.lineTo(o + 7, o + 7); g.fill(); $('near' + r.no).textContent = near < 9 ? `${near.toFixed(2)} m` : ''; }
let mapIm = null, mapAt = null;
function map2() { const c = $('map2d'), g = c.getContext('2d'); if (!V3) return; const [x0, y0, x1, y1] = V3.bounds, p = 0.12, k = Math.min(c.width / (x1 - x0 + 2 * p), c.height / (y1 - y0 + 2 * p)), P = (x, y) => [(x - x0 + p) * k, c.height - (y - y0 + p) * k];
  g.fillStyle = '#7f7f7f'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingEnabled = false; if (mapIm) { const m = mapAt, q = P(m.ox, m.oy + m.h * m.res); g.drawImage(mapIm, q[0], q[1], m.w * m.res * k, m.h * m.res * k); }
  for (const r of st.robots) { const [x, y, a] = r.belief || r.pose, q = P(x, y); g.fillStyle = r.no === 1 ? '#0891b2' : '#ea580c'; g.beginPath(); g.arc(q[0], q[1], 9, 0, 7); g.fill(); g.strokeStyle = g.fillStyle; g.lineWidth = 3; g.beginPath(); g.moveTo(...q); g.lineTo(q[0] + Math.cos(a) * 19, q[1] - Math.sin(a) * 19); g.stroke(); g.fillStyle = '#fff'; g.font = '700 12px sans-serif'; g.textAlign = 'center'; g.fillText(r.no, q[0], q[1] + 4); } }
/* ---------- 0.1초마다 3D 상태 ---------- */
let ver = -1, logT = -1;
async function begin() {
  const S = JSON.parse(await call('/scene')), adds = all('button[data-add]');
  V3 = make({ view: $('view'), eyes: { 1: $('eye1'), 2: $('eye2') }, S, post, addButtons: adds }); $('load').hidden = true; $('hud').hidden = false; window.SIMV = V3;
  for (const no of [1, 2]) $('eyeB' + no).onclick = () => { const e = V3.bots[no].eye, raw = e.mode === 'real'; e.mode = raw ? 'raw' : 'real'; $('eye' + no).hidden = raw; $('cam' + no).hidden = !raw; $('eyeB' + no).textContent = raw ? '실제처럼 보기' : '코드용 그림 보기'; }; lock(); poll(); eye(); phys(S);
}
/* 엔비디아 물건의 물리 값: 파일에 적힌 것과 줄인 크기로 다시 계산한 것 */
function phys(S) {
  if (!S.virtual) return; $('pushMax').textContent = S.push_max; const row = (tag, a) => { const r = el('tr'); a.forEach(v => r.append(el(tag, '', v))); return r; }, f = (v, n) => v.toFixed(n);
  $('phys').append(row('th', ['물건', '원본 무게', '여기 무게', '무게중심 높이', '마찰', '로봇이 밀면']));
  const one = (n, raw, kg, z, mu) => $('phys').append(row('td', [n, raw < 0.01 ? '-' : f(raw, 2) + ' kg', f(kg, 2) + ' kg', f(z * 100, 1) + ' cm', `${mu}`, kg * mu * 9.8 < S.push_max ? '밀림' : '안 밀림']));
  for (const [n, e] of Object.entries(S.extra)) if (e.iz) one(n.replace('노랑 상자', '노랑 상자 (불량함)'), S.decor.filter(d => d.on === n).reduce((s, d) => s + S.props[d.f].mass, 0), e.kg, e.com[2], e.mu);
  for (const [n, k, s] of [['종이 상자', 'box_corrugated_brown_b04', 1], ['사자 조각', 'decor_figure_lionBronze_a01', 0.35]]) { const q = S.props[k]; one(n, q.mass, q.mass * s ** 3, q.com[2] * s, q.friction); }
}
$('bNvOff').onclick = async () => { for (const kind of ['nvbox', 'nvlion']) await post({ type: 'thing_take', kind }); };
const guard = { on: true };
$('bGuard').onclick = async () => { guard.on = !guard.on; $('bGuard').textContent = '헛돎 막기 ' + (guard.on ? '켬' : '끔'); $('bGuard').setAttribute('aria-pressed', guard.on); await post({ type: 'guard', on: guard.on }); };
function drift() { $('errSay').textContent = st.robots.filter(r => r.guard && (r.guard.jam || r.guard.ride)).map(r => `${r.no}호기: ` + (r.guard.jam ? '헛돌아 멈춤' : '물건을 밀고 가는 중')).join(' · '); }
async function poll() { try { st = JSON.parse(await call('/state?mv=' + ver)); } catch (e) { console.warn(e); return setTimeout(poll, 500); }
  battery();
  if (st.map) { ver = st.map_ver; const im = new Image(); mapAt = st.map; im.onload = () => { mapIm = im; }; im.src = 'data:image/png;base64,' + st.map.png; }
  V3.update(st); bots(); st.robots.forEach(lidar); map2(); drift(); arm();
  all('#rate button').forEach(b => b.classList.toggle('on', +b.dataset.x === st.rate)); all('#pick button').forEach(b => b.classList.toggle('on', +b.dataset.r === sel));
  const h = st.robots.reduce((a, r) => a + r.nhits, 0); $('hud').textContent = `${Math.floor(st.t / 60)}분 ${String(Math.floor(st.t % 60)).padStart(2, '0')}초 · 부딪힘 ${h}번` + (st.ctl?.gap ? ` · 두 로봇 사이 ${st.ctl.gap.toFixed(2)} m` : ''); $('hud').className = h ? 'bad' : '';
  for (const l of st.logs) if (l.t > logT) log('', `${l.t.toFixed(1)}초 ${l.msg}`); if (st.logs.length) logT = st.t < logT - 5 ? -1 : Math.max(logT, st.logs.at(-1).t);
  setTimeout(poll, 70); }
let who = 1; async function eye() { try { if (!$('sim').hidden && !$('cam' + who).hidden) { const b = await call('/cam.jpg?r=' + who); if (b) { const im = $('cam' + who), u = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); im.onload = () => URL.revokeObjectURL(u); im.src = u; } } } catch { /* 다음에 다시 */ } who = 3 - who; setTimeout(eye, 200); }
function log(a, t) { const L = $('log'), d = el('div', '', (a ? a + ' · ' : '') + t); L.prepend(d); while (L.children.length > 160) L.lastChild.remove(); }

/* ---------- 시나리오 ---------- */
const res = {}, btn = {}; let running = null, quit = false;
for (const s of SCEN) { const b = btn[s.id] = el('button'); b.append(el('span', 'id', s.id === 'ES' ? '정지' : s.id === 'SP' ? '거리' : s.id), el('span', 'nm', s.name), el('span', 'rs')); b.title = s.see + (s.code ? ` (${s.code})` : ''); b.onclick = () => go([s]); $('scen').append(b); }
function say2(s, t, c) { if (s) { $('scenSay').replaceChildren(el('b', c, s), el('span', 'mute', t)); } else $('scenSay').lastChild.textContent = t; }
function lock() { const no = !(simUp && ctlUp && V3 && R); for (const s of SCEN) btn[s.id].disabled = no || !!running; for (const i of ['bAll', 'bReset', 'bTask', 'bOwn']) $(i).disabled = no || !!running; $('bScenStop').disabled = !running; for (const b of all('#pad button')) b.disabled = no || !!running; for (const i of ['bExp', 'bExpStop']) $(i).disabled = !V3 || !!running; }
const mark = () => { for (const s of SCEN) { const r = res[s.id], e = btn[s.id].lastChild; e.textContent = running === s ? '하는 중' : r ? (r.ok ? '통과' : r.dead ? '시작 못 함' : '실패') : ''; e.className = 'rs ' + (running === s ? 'warn' : r ? (r.ok ? 'good' : r.dead ? 'warn' : 'bad') : ''); btn[s.id].classList.toggle('run', running === s); } const v = Object.values(res); $('scenSum').textContent = v.length ? `통과 ${v.filter(r => r.ok).length} · 실패 ${v.filter(r => !r.ok && !r.dead).length}${v.some(r => r.dead) ? ` · 시작 못 함 ${v.filter(r => r.dead).length}` : ''} · 전체 ${SCEN.length}` : `${SCEN.length}개`; };
async function go(list) { if (running) return; quit = false; for (const s of list) { if (quit) break; running = s; mark(); lock(); say2(s.name, s.see + (s.code ? ` (${s.code})` : '')); $('scenSay').append(el('span', 'mute')); const r = await R.run(s); if (!quit || r.ok) res[s.id] = r; say2(`${s.name}: ${quit && !r.ok ? '그만함' : r.ok ? '통과' : r.dead ? '시작 못 함' : '실패'}`, r.dead ? r.text : `${r.text} (시뮬레이터 시간 ${r.sec}초)`, r.ok ? 'good' : r.dead ? 'warn' : 'bad'); if (r.dead) quit = true; running = null; mark(); } lock(); }
window.SCENGO = ids => go(SCEN.filter(s => ids.includes(s.id))); window.SCENRES = res; window.SIMST = () => [st, R];
$('bAll').onclick = () => go(SCEN); $('bScenStop').onclick = () => { quit = true; R.stop = true; };
$('bReset').onclick = async () => { running = { id: '' }; lock(); say2('처음 모습으로 돌리는 중', '정지를 풀고 로봇과 블록을 처음 자리에 놓습니다.'); try { await R.reset(); say2('처음 모습입니다', '시나리오를 고르거나 로봇을 직접 몰아 보세요.'); } catch (e) { say2('처음으로 돌리지 못했습니다', e.message, 'bad'); } running = null; lock(); };
/* ---------- 배터리 ---------- */
const cells = () => st.robots.map(r => ({ no: r.no, power: r.dev.power, busy: r.running || !!running }));
let bLoop = null, loops = 0;
function battery() { if (!bLoop) { const o = BATTERY.mount($('batt'), post, st.robots.map(r => r.no)); bLoop = el('button', '', '시나리오를 7.0 V까지 되풀이'); bLoop.title = '완충하고, 한 대라도 7.0 V 아래가 될 때까지 시나리오를 차례로 되풀이합니다'; bLoop.onclick = loop; if (SCEN.length && !$('scen').closest('.card').hidden) o.append(bLoop); }
  BATTERY.update(cells()); bLoop.disabled = $('bAll').disabled; }
async function loop() { for (const r of st.robots) await post({ type: 'charge', robot: r.no }); await new Promise(f => setTimeout(f, 1500)); loops = 0; quit = false; const bad = [];
  while (!quit && !BATTERY.empty(cells())) { for (const s of SCEN) { if (quit || BATTERY.empty(cells())) break; await go([s]); loops++; if (!quit && res[s.id] && !res[s.id].ok) bad.push(s.name); await new Promise(f => setTimeout(f, 300)); } }
  const stopped = quit; say2(stopped ? '되풀이를 그만뒀습니다' : '7.0 V까지 다 했습니다', `시나리오 ${loops}번 가운데 실패 ${bad.length}번` + (bad.length ? ': ' + bad.join(', ') : ''), bad.length ? 'warn' : 'good'); }
mark();
/* ---------- 조종 ---------- */
const say = t => { $('say').textContent = t || ''; };
all('#pick button').forEach(b => b.onclick = async () => { hands(); sel = +b.dataset.r; const q = await post({ type: 'select', robot: sel }); say(q.text); bots(); });
$('bOwn').onclick = async () => { const a = () => R.r(sel), p = type => page({ t: 'agent', do: 'panel', no: sel, type }); $('bOwn').disabled = true; try { if (a().ctrl === 'control') { say('제어권을 받아 오는 중'); p('ctrl.request'); await R.wait(() => a().ctrl !== 'control', 30, '제어권 받기'); p('cmd.resume'); await R.sleep(0.4); say(`${sel}호기를 직접 몰 수 있습니다`); $('view').focus(); } else { hands(); p('ctrl.return'); await R.wait(() => a().ctrl === 'control', 30, '돌려주기'); await R.ui({ type: 'cmd.resume', robot_id: 'sim' + sel }).catch(() => {}); say('관제에 돌려줬습니다'); } } catch (e) { say(e.message); } lock(); };
const keys = new Set(), KEY = { w: 'w', s: 's', a: 'a', d: 'd', q: 'q', e: 'e', arrowup: 'w', arrowdown: 's', arrowleft: 'q', arrowright: 'e' }; let moving = false;
function drive() { const has = k => (keys.has(k) ? 1 : 0), v = [(has('w') - has('s')) * 0.22, (has('a') - has('d')) * 0.2, (has('q') - has('e')) * 1.2]; all('#pad button').forEach(b => b.classList.toggle('on', keys.has(b.dataset.k)));
  if (!v.some(Boolean) && !moving) return; if (!R || R.r(sel).ctrl === 'control') { if (v.some(Boolean)) say('먼저 "직접 몰기"를 눌러 주세요'); return; } moving = v.some(Boolean); if (moving && st.rate > 1) post({ type: 'rate', x: 1 }); page({ t: 'agent', do: 'drive', no: sel, v }); }
function hands() { keys.clear(); drive(); }
const typing = e => /^(INPUT|SELECT|TEXTAREA)$/.test(e.composedPath()[0].tagName || '');
addEventListener('keydown', e => { if (typing(e) || e.ctrlKey || e.metaKey || e.altKey || running) return; if (e.code === 'Space' && moving) { e.preventDefault(); return hands(); } const k = KEY[e.key.toLowerCase()]; if (k) { if (R && R.r(sel).ctrl !== 'control') e.preventDefault(); if (!keys.has(k)) { keys.add(k); drive(); } } });
addEventListener('keyup', e => { const k = KEY[e.key.toLowerCase()]; if (k && keys.delete(k)) drive(); }); addEventListener('blur', hands);
all('#pad button').forEach(b => { const k = b.dataset.k; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); keys.add(k); drive(); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { if (keys.delete(k)) drive(); }; b.onkeydown = e => { if (e.key === 'Enter' && !e.repeat) { keys.add(k); drive(); setTimeout(() => { keys.delete(k); drive(); }, 400); } }; });
setInterval(() => moving && drive(), 100);
const SV = [[1, '몸통 돌리기'], [2, '어깨'], [3, '팔꿈치'], [4, '손목'], [5, '손목 돌리기'], [10, '집게']], held = {}, sent = {};
for (const [id, nm] of SV) { const l = el('label', '', nm), i = el('input'), o = el('output', '', '-'); l.htmlFor = i.id = 'sv' + id; Object.assign(i, { type: 'range', min: 0, max: 1000, step: 5 }); o.id = 'sv_' + id; $('arm').append(l, i, o); const send = async () => { const q = await post({ type: 'arm_set', robot: sel, id, val: +i.value }); if (!q.ok) say(q.text); };
  i.oninput = () => { held[id] = Date.now(); if (Date.now() - (sent[id] || 0) > 90) { sent[id] = Date.now(); send(); } }; i.onchange = () => { held[id] = Date.now(); send(); }; }
function arm() { const a = st.robots.find(r => r.no === sel)?.arm; if (!a) return; for (const [id] of SV) { if (Date.now() - (held[id] || 0) > 600) $('sv' + id).value = a.target[id]; $('sv_' + id).textContent = Math.round(a.p[id]); $('sv_' + id).className = a.stalled?.[id] ? 'bad' : ''; } }
all('[data-arm]').forEach(b => b.onclick = async () => say((await post({ type: 'arm_pose', robot: sel, name: b.dataset.arm })).text)); $('bGo').onclick = async () => say((await post({ type: 'arm_grip', robot: sel, close: false })).text); $('bGc').onclick = async () => say((await post({ type: 'arm_grip', robot: sel, close: true })).text);
$('bTask').onclick = async () => { try { const id = await R.task(sel, $('item').value); say(`${sel}호기에 ${id}을 시켰습니다`); } catch (e) { say(e.message.replace(/: (\w+)$/, (_, w) => ': ' + word(w))); } };
$('bMix').onclick = () => post({ type: 'mix' });
$('bBlkHome').onclick = () => post({ type: 'reset_blocks' });
$('bExp').onclick = async () => { const q = await post({ type: 'explore', robot: 'all', min: 3 }); $('mapInfo').textContent = q.ok ? '그리는 중' : ''; if (!q.ok) say(q.text); }; $('bExpStop').onclick = async () => { await post({ type: 'stop', robot: 'all' }); $('mapInfo').textContent = ''; };
/* ---------- 보기 ---------- */
all('#rate button').forEach(b => b.onclick = () => post({ type: 'rate', x: +b.dataset.x }));
all('[data-look]').forEach(b => b.onclick = () => V3?.look(b.dataset.look)); $('bMap3').onclick = e => { const o = e.target.classList.toggle('on'); e.target.setAttribute('aria-pressed', o); V3?.setMap(o); };
let ctlUi = null;
all('#mode button').forEach(b => b.onclick = async () => { const ctl = b.dataset.m === 'ctl', H = $('ctlhost'); all('#mode button').forEach(q => { q.classList.toggle('on', q === b); q.setAttribute('aria-pressed', q === b); });
  const v = $('view'), s = $('side'); if (ctl) { v.slot = 'three'; s.slot = 'sim'; H.append(v, s); } else { v.removeAttribute('slot'); s.removeAttribute('slot'); $('sim').prepend(v); $('sidebox').append(s); }
  $('sim').hidden = ctl; H.hidden = !ctl; if (ctl) openCtl(); });
/* 관제 화면은 관제가 켜지자마자 뒤에서 붙여 둠. 시뮬레이션 화면에서 돌린 일도 로그에 남게 */
function openCtl() { if (ctlUi) return; globalThis.CTL_WS = Sock; globalThis.CTL_FETCH = ctlFetch; ctlUi = null; }
showBoot(); lock(); start();
