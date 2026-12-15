/* 관제 목업: 작업장 3D 지도 (2026-12-15)
   - 로봇 뒤쪽 위에서 따라가며 보는 화면(드론 시점)과, 바로 위에서 내려다보는 화면.
   - 데이터는 control.html 의 가짜 상태(window.MAP3D_STATE)를 매 프레임 읽기만 한다. 바꾸지 않는다.
   - three.js 는 vendor/ 에 같이 둔다(r171, MIT). 인터넷이 없어도 열린다.
   - 로봇 모양은 robot_model.js 에 따로 있다. 그 파일만 바꾸면 모양을 갈아 끼울 수 있다.
   - 경기장 크기·바닥 그림·공용 구역·놓을 상자·집을 블록·대기 자리는 layout.js (window.LAYOUT) 에서 읽는다. 자리는 지금 임의 배치.
   좌표: 목업 지도는 cm (울타리 안쪽 북서 모서리가 0, 가로는 오른쪽 +, 세로는 아래로 +). 3D 는 m, X=가로, Z=세로, Y=위. */
import * as THREE from './vendor/three.module.min.js';
import { makeRobot } from './robot_model.js';

const COLORS = { robot1: 0x22d3ee, robot2: 0xf59e0b };
const v3 = (x, y, h = 0) => new THREE.Vector3(x / 100, h, y / 100);

let renderer, scene, cam, host, hud, ro, raf = 0, lastT = 0, failed = false;
let mode = 'chase', follow = 'robot1', zoom = 1;
const robots = {}, bins = {}, stocks = {}, paths = {};
let zone, zoneEdge, zoneLabel;
let AW = 3.1, AD = 2.7;                            // 경기장 가로·세로 (m), build 에서 layout 으로 바꿈
const camPos = new THREE.Vector3(1.55, 3.4, 2.9), camLook = new THREE.Vector3(1.55, 0, 1.35);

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
  const L = st.L, D = L.drop.size;
  AW = L.arena.w / 100; AD = L.arena.h / 100;
  const cx = AW / 2, cz = AD / 2, R = Math.max(AW, AD);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0e13);
  scene.fog = new THREE.Fog(0x0a0e13, 4.5 + R, 10 + R);
  scene.add(new THREE.HemisphereLight(0xcfe3ff, 0x0a0e13, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(cx + 1.1, 4.2, cz + 1.4); sun.target.position.set(cx, 0, cz);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sh = R * 0.85;
  Object.assign(sun.shadow.camera, { left: -sh, right: sh, top: sh, bottom: -sh, near: 0.5, far: 10 });
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0005; scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ color: 0x0f141a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(cx, -0.002, cz); ground.receiveShadow = true; scene.add(ground);

  /* 경기장 바닥: 12월 초 실제 경기장 깔개 그림 (layout.js 의 arena.floor) */
  const floorM = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.9, metalness: 0 });
  new THREE.TextureLoader().load(L.arena.floor, t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; floorM.map = t; floorM.color.set(0xffffff); floorM.needsUpdate = true; });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(AW, AD), floorM);
  floor.rotation.x = -Math.PI / 2; floor.position.set(cx, 0, cz); floor.receiveShadow = true; scene.add(floor);
  /* 울타리 (실제 높이 약 42 cm 를 낮게 그림: 따라가기 화면을 가리지 않게) */
  const wallM = new THREE.MeshStandardMaterial({ color: 0xc9d1da, roughness: 0.6, transparent: true, opacity: 0.55 });
  const t = 0.015, H = 0.1;
  for (const [w, d, x, z] of [[AW + 2 * t, t, cx, -t / 2], [AW + 2 * t, t, cx, AD + t / 2], [t, AD, -t / 2, cz], [t, AD, AW + t / 2, cz]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), wallM); m.position.set(x, H / 2, z); m.castShadow = true; scene.add(m);
  }

  /* 공용 구역 (네모) */
  const Z = st.ZONE, zw = (Z.x2 - Z.x1) / 100, zd = (Z.y2 - Z.y1) / 100;
  zone = new THREE.Mesh(new THREE.PlaneGeometry(zw, zd), new THREE.MeshBasicMaterial({ color: 0x00d18a, transparent: true, opacity: 0.16, depthWrite: false }));
  zone.rotation.x = -Math.PI / 2; zone.position.set((Z.x1 + Z.x2) / 200, 0.003, (Z.y1 + Z.y2) / 200); scene.add(zone);
  const zp = [[Z.x1, Z.y1], [Z.x2, Z.y1], [Z.x2, Z.y2], [Z.x1, Z.y2], [Z.x1, Z.y1]].map(([x, y]) => v3(x, y, 0.004));
  zoneEdge = new THREE.Line(new THREE.BufferGeometry().setFromPoints(zp), new THREE.LineDashedMaterial({ color: 0x00d18a, dashSize: 0.06, gapSize: 0.04 }));
  zoneEdge.computeLineDistances(); scene.add(zoneEdge);
  zoneLabel = makeLabel('공용 구역 · 비어 있음', { h: 0.055 }); zoneLabel.position.copy(v3(Z.x1 + 32, (Z.y1 + Z.y2) / 2, 0.06)); scene.add(zoneLabel);

  /* 놓을 상자 셋 (위가 열린 낮은 상자, 크기는 layout.js) */
  for (const [k, s] of Object.entries(st.STATIONS)) {
    const col = new THREE.Color(st.ITEMS[k].c), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
    const W = D.w / 100, DD = D.d / 100, HH = D.h / 100, t = 0.008;
    const base = new THREE.Mesh(new THREE.BoxGeometry(W, t, DD), m); base.position.y = t / 2; g.add(base);
    for (const [w, d, x, z] of [[W, t, 0, -DD / 2], [W, t, 0, DD / 2], [t, DD, -W / 2, 0], [t, DD, W / 2, 0]]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, HH, d), m); wall.position.set(x, HH / 2, z); wall.castShadow = wall.receiveShadow = true; g.add(wall);
    }
    const inside = new THREE.Group(); g.add(inside);
    const lb = makeLabel(s.ko, { h: 0.06 }); lb.position.y = 0.2; g.add(lb);
    g.position.copy(v3(s.at.x, s.at.y)); scene.add(g);
    bins[k] = { inside, lb, col, n: -1, ko: s.ko, W, DD };
  }

  /* 집을 블록 자리 (바닥 점선 네모 + 남은 블록) */
  for (const [k, s] of Object.entries(st.ITEMS)) {
    const g = new THREE.Group(); g.position.copy(v3(s.at.x, s.at.y)); scene.add(g);
    const q = 0.11, sq = [[-q, -q], [q, -q], [q, q], [-q, q], [-q, -q]].map(([x, z]) => new THREE.Vector3(x, 0.004, z));
    const ol = new THREE.Line(new THREE.BufferGeometry().setFromPoints(sq), new THREE.LineDashedMaterial({ color: 0xffffff, dashSize: 0.025, gapSize: 0.018, transparent: true, opacity: 0.75 }));
    ol.computeLineDistances(); g.add(ol);
    const cubes = new THREE.Group(); g.add(cubes);
    const lb = makeLabel(s.ko, { h: 0.05 }); lb.position.set(0, 0.2, 0); g.add(lb);
    stocks[k] = { g: cubes, lb, col: new THREE.Color(s.c), n: -1, ko: s.ko };
  }

  /* 로봇 대기 자리와 로봇 */
  for (const r of st.S.robots) {
    const c = COLORS[r.id] || 0x94a3b8;
    const pts = [[-15, -11], [15, -11], [15, 11], [-15, 11], [-15, -11]].map(([dx, dy]) => v3(r.home.x + dx, r.home.y + dy, 0.003));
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
const cubeGeo = new THREE.BoxGeometry(0.04, 0.04, 0.04);   // 실제 블록은 3 cm, 잘 보이게 조금 크게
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
      if (n !== b.n) { b.n = n; fillCubes(b.inside, Math.min(n, 8), b.col, i => new THREE.Vector3(-b.W / 2 + 0.04 + (i % 4) * (b.W - 0.08) / 3, 0.028, i < 4 ? -b.DD / 4 : b.DD / 4)); }
    }
    for (const [k, s] of Object.entries(stocks)) {
      const n = st.S.stock[k]; s.lb.userData.set(`${s.ko} ${n}`, '#' + s.col.getHexString());
      if (n !== s.n) { s.n = n; fillCubes(s.g, Math.min(n, 4), s.col, i => new THREE.Vector3((i % 2 ? 0.03 : -0.03), 0.02, (i < 2 ? -0.03 : 0.03))); }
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
    const h = Math.max((AD + 0.25) / (2 * tn), (AW + 0.25) / (2 * tn * asp)) * zoom;
    wantPos = new THREE.Vector3(AW / 2, h, AD / 2 + h * 0.02); wantLook = new THREE.Vector3(AW / 2, 0, AD / 2);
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
