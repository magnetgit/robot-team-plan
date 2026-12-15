/* 관제 목업: 작업장 3D 지도 (2026-12-15)
   - 로봇 뒤쪽 위에서 따라가며 보는 화면(드론 시점)과, 바로 위에서 내려다보는 화면.
   - 데이터는 control.html 의 가짜 상태(window.MAP3D_STATE)를 매 프레임 읽기만 한다. 바꾸지 않는다.
   - three.js 는 vendor/ 에 같이 둔다(r171, MIT). 인터넷이 없어도 열린다.
   - 로봇 모양은 robot_model.js 에 따로 있다. 그 파일만 바꾸면 모양을 갈아 끼울 수 있다.
   좌표: 목업 지도는 cm (가로 0~300, 세로 0~200, 세로는 아래로 +). 3D 는 m, X=가로, Z=세로, Y=위. */
import * as THREE from './vendor/three.module.min.js';
import { makeRobot } from './robot_model.js';

const COLORS = { robot1: 0x22d3ee, robot2: 0xf59e0b };
const ST_OFF = -24, IT_OFF = -22;                 // 공정함·부품을 로봇이 멈추는 곳보다 조금 앞(위)에 그림 (cm)
const v3 = (x, y, h = 0) => new THREE.Vector3(x / 100, h, y / 100);

let renderer, scene, cam, host, hud, ro, raf = 0, lastT = 0, failed = false;
let mode = 'chase', follow = 'robot1', zoom = 1;
const robots = {}, bins = {}, stocks = {}, paths = {};
let zone, zoneEdge, zoneLabel;
const camPos = new THREE.Vector3(1.5, 3, 2.6), camLook = new THREE.Vector3(1.5, 0, 1);

/* ---------- 글자 표 (스프라이트) ---------- */
function makeLabel(text, { h = 0.06, bg = 'rgba(9,13,18,.82)', fg = '#e8eef5', bold = true } = {}) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.renderOrder = 10;
  let cur = null;
  sp.userData.set = (t, color) => {
    const key = t + '|' + (color || '');
    if (key === cur) return; cur = key;
    const F = 44, pad = 22, font = `${bold ? 700 : 500} ${F}px "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif`;
    g.font = font; const w = Math.ceil(g.measureText(t).width) + pad * 2 + (color ? 34 : 0), hh = F + 26;
    c.width = w; c.height = hh; g.font = font;
    g.fillStyle = bg; const r = 16; g.beginPath(); g.roundRect(0, 0, w, hh, r); g.fill();
    let x = pad; if (color) { g.fillStyle = color; g.beginPath(); g.arc(pad + 10, hh / 2, 10, 0, 7); g.fill(); x += 34; }
    g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(t, x, hh / 2 + 2);
    tex.needsUpdate = true; sp.scale.set(h * w / hh, h, 1);
  };
  sp.userData.set(text);
  return sp;
}

/* ---------- 장면 만들기 (한 번) ---------- */
function build(st) {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0e13);
  scene.fog = new THREE.Fog(0x0a0e13, 4.5, 10);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x0a0e13, 0.9));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(2.6, 4.2, 2.4); sun.target.position.set(1.5, 0, 1);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4, near: 0.5, far: 10 });
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ color: 0x0f141a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(1.5, -0.002, 1); ground.receiveShadow = true; scene.add(ground);

  /* 작업장 바닥 3 m × 2.15 m (공정함 자리 때문에 위쪽을 조금 더 그림) */
  const top = -0.15, A = { w: 3, d: 2 - top };
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(A.w, A.d), new THREE.MeshStandardMaterial({ color: 0x1a222b, roughness: 0.85, metalness: 0.05 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(1.5, 0, top + A.d / 2); floor.receiveShadow = true; scene.add(floor);
  const gl = [];
  for (let x = 0; x <= 3.001; x += 0.25) gl.push(x, 0.001, top, x, 0.001, 2);
  for (let z = 0; z <= 2.001; z += 0.25) gl.push(0, 0.001, z, 3, 0.001, z);
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gl, 3));
  scene.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x2b3744, transparent: true, opacity: 0.8 })));
  const wallM = new THREE.MeshStandardMaterial({ color: 0x3b4756, roughness: 0.6 });
  for (const [w, d, x, z] of [[3.04, 0.02, 1.5, top - 0.01], [3.04, 0.02, 1.5, 2.01], [0.02, A.d, -0.01, top + A.d / 2], [0.02, A.d, 3.01, top + A.d / 2]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), wallM); m.position.set(x, 0.025, z); m.castShadow = m.receiveShadow = true; scene.add(m);
  }

  /* 공용 구역 띠 */
  const Z = st.ZONE, zd = (Z.y2 - Z.y1) / 100;
  zone = new THREE.Mesh(new THREE.PlaneGeometry(3, zd), new THREE.MeshBasicMaterial({ color: 0x00a86b, transparent: true, opacity: 0.16, depthWrite: false }));
  zone.rotation.x = -Math.PI / 2; zone.position.set(1.5, 0.002, (Z.y1 + Z.y2) / 200); scene.add(zone);
  const zl = [0, 0.003, Z.y1 / 100, 3, 0.003, Z.y1 / 100, 0, 0.003, Z.y2 / 100, 3, 0.003, Z.y2 / 100];
  const zg = new THREE.BufferGeometry(); zg.setAttribute('position', new THREE.Float32BufferAttribute(zl, 3));
  zoneEdge = new THREE.LineSegments(zg, new THREE.LineDashedMaterial({ color: 0x00a86b, dashSize: 0.06, gapSize: 0.04 }));
  zoneEdge.computeLineDistances(); scene.add(zoneEdge);
  zoneLabel = makeLabel('공용 구역 · 비어 있음', { h: 0.055 }); zoneLabel.position.set(0.42, 0.06, (Z.y1 + Z.y2) / 200); scene.add(zoneLabel);

  /* 공정함 셋 (위가 열린 상자) */
  for (const [k, s] of Object.entries(st.STATIONS)) {
    const col = new THREE.Color(st.ITEMS[k].c), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
    const W = 0.44, D = 0.22, H = 0.09, t = 0.012;
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, t, D), m); base.position.y = t / 2; g.add(base);
    for (const [w, d, x, z] of [[W, t, 0, -D / 2], [W, t, 0, D / 2], [t, D, -W / 2, 0], [t, D, W / 2, 0]]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), m); wall.position.set(x, H / 2, z); wall.castShadow = wall.receiveShadow = true; g.add(wall);
    }
    const inside = new THREE.Group(); g.add(inside);
    const lb = makeLabel(s.ko, { h: 0.06 }); lb.position.y = 0.2; g.add(lb);
    g.position.copy(v3(s.pos.x, s.pos.y + ST_OFF)); scene.add(g);
    bins[k] = { inside, lb, col, n: -1, ko: s.ko };
  }

  /* 보관대와 부품 */
  const xs = Object.values(st.ITEMS).map(s => s.pos.x), y = Object.values(st.ITEMS)[0].pos.y + IT_OFF;
  const shelf = new THREE.Mesh(new THREE.BoxGeometry((Math.max(...xs) - Math.min(...xs)) / 100 + 0.3, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.7 }));
  shelf.position.copy(v3((Math.max(...xs) + Math.min(...xs)) / 2, y, 0.01)); shelf.receiveShadow = shelf.castShadow = true; scene.add(shelf);
  for (const [k, s] of Object.entries(st.ITEMS)) {
    const g = new THREE.Group(); g.position.copy(v3(s.pos.x, s.pos.y + IT_OFF, 0.02)); scene.add(g);
    const lb = makeLabel(s.ko, { h: 0.05 }); lb.position.set(0, 0.22, 0); g.add(lb);
    stocks[k] = { g, lb, col: new THREE.Color(s.c), n: -1, ko: s.ko };
  }

  /* 로봇 대기 자리와 로봇 */
  for (const r of st.S.robots) {
    const c = COLORS[r.id] || 0x94a3b8;
    const pts = [[-14, -10], [14, -10], [14, 10], [-14, 10], [-14, -10]].map(([dx, dy]) => v3(r.home.x + dx, r.home.y + dy, 0.003));
    const hl = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: c, dashSize: 0.03, gapSize: 0.025, transparent: true, opacity: 0.6 }));
    hl.computeLineDistances(); scene.add(hl);
    const rb = makeRobot(THREE, { color: c, name: r.name });
    rb.group.position.copy(v3(r.pose.x, r.pose.y)); rb.group.rotation.y = Math.PI / 2;
    const tag = makeLabel(r.name, { h: 0.06 }); tag.position.y = 0.34; rb.group.add(tag);
    rb.tag = tag; rb.yaw = Math.PI / 2; rb.prev = rb.group.position.clone(); rb.color = c;
    scene.add(rb.group); robots[r.id] = rb;
    /* 가는 길(점선)과 도착점 */
    const pg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(pg, new THREE.LineDashedMaterial({ color: c, dashSize: 0.05, gapSize: 0.035 }));
    const dot = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.05, 32), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }));
    dot.rotation.x = -Math.PI / 2; scene.add(line, dot); paths[r.id] = { line, dot };
  }
}

/* 상자 안·보관대 위 블록 개수를 맞춤 */
const cubeGeo = new THREE.BoxGeometry(0.045, 0.045, 0.045);
function fillCubes(group, n, col, layout) {
  while (group.children.length) group.remove(group.children[0]);
  const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.45 });
  for (let i = 0; i < n; i++) { const c = new THREE.Mesh(cubeGeo, m); c.castShadow = true; c.position.copy(layout(i)); group.add(c); }
}

function targetOf(st, r) {
  const t = r.task && st.T(r.task);
  if (t && t.status !== '멈춤') { const s = t.steps[t.cur]; if (s && s.kind === 'move') return s.target; }
  if (!t && (r.returning || r.lowbatt)) return r.home;
  return null;
}

/* ---------- 매 프레임 ---------- */
function frame(ms) {
  raf = 0;
  if (!host || !host.isConnected || host.closest('[hidden]') || document.hidden) return;
  const dt = Math.min(0.1, (ms - (lastT || ms)) / 1000); lastT = ms;
  const st = window.MAP3D_STATE && window.MAP3D_STATE();
  if (st) {
    if (!scene) build(st);
    const Z = st.ZONE, own = Z.owner && st.S.robots.find(r => r.id === Z.owner);
    zone.material.color.set(own ? 0x8b5cf6 : 0x00a86b); zone.material.opacity = own ? 0.22 : 0.14; zoneEdge.material.color.set(own ? 0x8b5cf6 : 0x00a86b);
    zoneLabel.userData.set(own ? '공용 구역 · 사용 중: ' + own.name : '공용 구역 · 비어 있음');
    for (const [k, b] of Object.entries(bins)) {
      const n = st.S.recv[k]; b.lb.userData.set(`${b.ko} · 받음 ${n}`, '#' + b.col.getHexString());
      if (n !== b.n) { b.n = n; fillCubes(b.inside, Math.min(n, 8), b.col, i => new THREE.Vector3(-0.15 + (i % 4) * 0.1, 0.035, i < 4 ? -0.04 : 0.04)); }
    }
    for (const [k, s] of Object.entries(stocks)) {
      const n = st.S.stock[k]; s.lb.userData.set(`${s.ko} ${n}`, '#' + s.col.getHexString());
      if (n !== s.n) { s.n = n; fillCubes(s.g, Math.min(n, 4), s.col, i => new THREE.Vector3(0, 0.0225 + i * 0.047, 0)); }
    }
    for (const r of st.S.robots) {
      const rb = robots[r.id]; if (!rb) continue;
      const goal = v3(r.pose.x, r.pose.y), p = rb.group.position;
      const k = 1 - Math.exp(-dt * 8); p.lerp(goal, k);
      const d = goal.clone().sub(rb.prev); d.y = 0;
      const moving = r.state === 'moving' && d.length() > 0.0004;
      if (moving) { const want = Math.atan2(-d.z, d.x); let diff = want - rb.yaw; diff = Math.atan2(Math.sin(diff), Math.cos(diff)); rb.yaw += diff * (1 - Math.exp(-dt * 6)); }
      rb.group.rotation.y = rb.yaw; rb.prev.copy(p);
      rb.update(r, dt, { moving, carryColor: r.carry ? st.ITEMS[r.carry].c : null });
      rb.tag.userData.set(r.name, r.conn ? (r.stopped ? '#ef4444' : r.state === 'waiting' ? '#a78bfa' : r.state === 'idle' ? '#9ca3af' : '#22c55e') : '#6b7280');
      const pt = paths[r.id], tg = targetOf(st, r);
      pt.line.visible = pt.dot.visible = !!tg;
      if (tg) {
        const a = p.clone(); a.y = 0.004; const b = v3(tg.x, tg.y, 0.004);
        pt.line.geometry.setFromPoints([a, b]); pt.line.computeLineDistances(); pt.dot.position.copy(b);
        pt.dot.scale.setScalar(1 + 0.25 * Math.sin(ms / 250));
      }
    }
    moveCamera(dt);
    hudText(st);
  }
  renderer.render(scene, cam);
  raf = requestAnimationFrame(frame);
}

function moveCamera(dt) {
  const k = 1 - Math.exp(-dt * 3.2);
  let wantPos, wantLook;
  if (mode === 'chase' && robots[follow]) {
    const rb = robots[follow], p = rb.group.position, f = new THREE.Vector3(Math.cos(rb.yaw), 0, -Math.sin(rb.yaw));
    wantPos = p.clone().addScaledVector(f, -0.95 * zoom).add(new THREE.Vector3(0, 0.75 * zoom, 0));
    wantLook = p.clone().addScaledVector(f, 0.45).add(new THREE.Vector3(0, 0.05, 0));
  } else {
    const asp = cam.aspect || 2, tn = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const h = Math.max(2.35 / (2 * tn), 3.3 / (2 * tn * asp)) * zoom;
    wantPos = new THREE.Vector3(1.5, h, 0.93 + h * 0.02); wantLook = new THREE.Vector3(1.5, 0, 0.92);
  }
  camPos.lerp(wantPos, k); camLook.lerp(wantLook, k);
  cam.position.copy(camPos); cam.lookAt(camLook);
}

const ST_KO = { idle: '쉬는 중', moving: '이동 중', picking: '집는 중', placing: '놓는 중', waiting: '기다리는 중', error: '오류', charging: '충전 중' };
let hudLast = '';
function hudText(st) {
  if (!hud) return;
  let s;
  if (mode === 'chase') {
    const r = st.S.robots.find(x => x.id === follow);
    if (!r) return;
    const t = r.task && st.T(r.task), step = t && t.steps[t.cur];
    const what = !r.conn ? '연결 끊김' : r.stopped ? '멈춤(관제)' : ST_KO[r.state] || r.state;
    const goal = t ? `${t.id} · ${step ? step.action : '마무리'}` : (r.returning ? '대기 자리로' : '작업 없음');
    s = `<b>${r.name}</b> 따라가는 중 · ${what} · ${goal} · 배터리 ${r.battery.toFixed(2)} V`;
  } else s = '<b>위에서 보기</b> · 로봇을 누르면 그 로봇을 따라갑니다';
  if (s !== hudLast) { hud.innerHTML = s; hudLast = s; }
}

/* ---------- 바깥에서 부르는 것 ---------- */
/* WebGL2 가 되는 브라우저인지 먼저 본다 (three.js r171 은 WebGL2 만 씀) */
let why = '';
const supported = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { why = String(e.message || e); return false; } })();
if (!supported && !why) why = 'WebGL2 를 켤 수 없음';
function init() {
  if (!supported) { failed = true; return false; }
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  } catch (e) { failed = true; why = String(e.message || e); return false; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;border-radius:10px;touch-action:none';
  cam = new THREE.PerspectiveCamera(48, 2, 0.02, 30);
  renderer.domElement.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.min(2.2, Math.max(0.5, zoom * (e.deltaY > 0 ? 1.1 : 0.9))); }, { passive: false });
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  renderer.domElement.addEventListener('click', e => {
    const b = renderer.domElement.getBoundingClientRect();
    ndc.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(ndc, cam);
    for (const [id, rb] of Object.entries(robots)) if (ray.intersectObject(rb.group, true).length) { setFollow(id); setMode('chase'); window.dispatchEvent(new CustomEvent('map3d-change', { detail: { mode, follow } })); break; }
  });
  ro = new ResizeObserver(resize);
  return true;
}
function resize() {
  if (!host || !renderer) return;
  const w = host.clientWidth || 600, h = host.clientHeight || 360;
  renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
}
export function mount(el) {
  if (!el) return;
  if (failed || (!renderer && !init())) { el.innerHTML = '<p class="sub" style="padding:16px">이 브라우저에서는 3D 화면을 그릴 수 없습니다(WebGL 없음). "평면"으로 보세요.</p>'; return; }
  host = el;
  el.querySelectorAll('canvas').forEach(c => c !== renderer.domElement && c.remove());
  el.prepend(renderer.domElement);
  hud = el.querySelector('.map3d-hud');
  ro.disconnect(); ro.observe(el); resize(); hudLast = '';
  wake();
}
export function wake() { if (!raf && renderer) { lastT = 0; raf = requestAnimationFrame(frame); } }
export function setMode(m) { mode = m === 'top' ? 'top' : 'chase'; hudLast = ''; wake(); }
export function setFollow(id) { if (robots[id] || !scene) follow = id; hudLast = ''; wake(); }
export function getView() { return { mode, follow }; }

window.MAP3D = { mount, wake, setMode, setFollow, getView, ready: true, get supported() { return supported && !failed; }, get why() { return why; } };
window.dispatchEvent(new Event('map3d-ready'));
document.addEventListener('visibilitychange', wake);
