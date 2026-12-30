/* 3D 화면 (2026-12-29). live.html 의 3D 부분을 옮기고 로봇을 두 대로. 장식·블록 편집·로봇 모양 계산은 그때 것 그대로 */
import * as THREE from 'three';
import { STLLoader } from 'three/addons/loaders/STLLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { light, hall, Eye, TRUE, ride } from './look.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const COLOR = { 1: '#22d3ee', 2: '#fb923c' };
const W = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
const rgb = c => new THREE.Color(c[0] / 255, c[1] / 255, c[2] / 255);
const $ = id => document.getElementById(id);
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));

export function make({ view, eyes = {}, S, post, onPick, onMsg, addButtons }) {
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(Math.min(2, devicePixelRatio)); view.prepend(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0e151d);
const cam = new THREE.PerspectiveCamera(45, 1, 0.02, 50), ctl = new OrbitControls(cam, renderer.domElement);
light(renderer, scene); cam.layers.enable(1); const over = o => { o.traverse(q => q.layers.set(1)); return o; };      // 이름표·선은 1층: 로봇 카메라에는 안 보임
const solids = [];
function boxAt(x, y, z0, sx, sy, sz, m) { const b = new THREE.Mesh(new THREE.BoxGeometry(sx, sz, sy), m); b.position.copy(W(x, y, z0 + sz / 2)); b.castShadow = b.receiveShadow = true; scene.add(b); solids.push(b); return b; }
const A = S.arena; const ax0 = Math.min(...A.map(p => p[0])), ax1 = Math.max(...A.map(p => p[0])), ay0 = Math.min(...A.map(p => p[1])), ay1 = Math.max(...A.map(p => p[1]));
const cx = (ax0 + ax1) / 2, cy = (ay0 + ay1) / 2;
hall(scene, cx, -cy);
const rugTex = new THREE.TextureLoader().load(S.virtual ? 'web/mat_hd.jpg' : S.mat || 'mat.png'); rugTex.colorSpace = THREE.SRGBColorSpace; rugTex.anisotropy = 8;
const rug = new THREE.Mesh(new THREE.PlaneGeometry(ax1 - ax0, ay1 - ay0), new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.78, envMapIntensity: 0.6 })); rug.rotation.x = -Math.PI / 2; rug.position.copy(W(cx, cy, 0)); rug.receiveShadow = true; scene.add(rug);
const fh = S.fence_h || 0.4, fm = mat(0x2b2f35, { transparent: true, opacity: 0.5, roughness: 0.6 }), postM = mat(0x111111);
// 울타리: 서버가 준 실제 판 자리 (동쪽은 양 끝 1장씩, 가운데 뚫림)
for (const [[x0, y0], [x1, y1]] of (S.fence_segs || A.map((p, i) => [p, A[(i + 1) % A.length]]))) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 0.45));
  for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n;
    const pan = new THREE.Mesh(new THREE.BoxGeometry(L / n - 0.015, fh, 0.01), fm); pan.position.copy(W(x0 + (x1 - x0) * (a + b) / 2, y0 + (y1 - y0) * (a + b) / 2, fh / 2 + 0.02)); pan.rotation.y = Math.atan2(y1 - y0, x1 - x0); scene.add(pan);
    const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, fh + 0.05, 8), postM); pp.position.copy(W(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, (fh + 0.05) / 2)); scene.add(pp); }
}
const blockMesh = {}, boxMesh = {};
const xTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(16, 16, 64, 64); g.strokeStyle = '#111'; g.lineWidth = 14; g.beginPath(); g.moveTo(30, 30); g.lineTo(66, 66); g.moveTo(66, 30); g.lineTo(30, 66); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
for (const o of S.scenario) { const m = mat(rgb(o.color).multiplyScalar(0.62), { roughness: 0.92, envMapIntensity: 0.6 });
  if (o.kind === 'block' || o.kind === 'tray') { /* 블록·색 상자는 상태(wb, tr)를 받아 만듦 */ } else { const b = boxAt(o.x, o.y, 0, o.sx, o.sy, o.h, m); b.userData.on = o.name; boxMesh[o.name] = b; } }
const decor = {};                                     // 물건 이름 → [모양 묶음]. 색 상자·밀린 물건을 따라 움직임
function makeText(t, h, bg) { const c = document.createElement('canvas'), g = c.getContext('2d'), F = 44; g.font = `700 ${F}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`; const w = Math.ceil(g.measureText(t).width) + 40;
  c.width = w; c.height = 68; g.font = `700 ${F}px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans KR",sans-serif`; g.fillStyle = bg || 'rgba(15,18,24,.85)'; g.beginPath(); g.roundRect(0, 0, w, 68, 14); g.fill(); g.fillStyle = bg ? '#081018' : '#fff'; g.textBaseline = 'middle'; g.fillText(t, 20, 36);
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, depthTest: false, transparent: true })); s.scale.set(h * w / 68, h, 1); s.renderOrder = 9; return s; }
if (S.virtual) {
  for (const [t, x, y, z] of S.labels) { const s = makeText(t, z > 0.3 ? 0.085 : 0.055); s.position.copy(W(x, y, z)); scene.add(over(s)); }
  const gl = new GLTFLoader(), got = {};
  Promise.all(S.decor.map(async d => { const g = await (got[d.f] ||= gl.loadAsync('web/nv/' + d.f + '.glb')); const o = g.scene.clone(), wrap = new THREE.Group();
    o.scale.set(d.s[0], d.s[2], d.s[1]); o.rotation.y = d.yaw * Math.PI / 180; o.position.y = d.z; wrap.add(o);
    o.traverse(q => { if (q.isMesh) { q.castShadow = q.receiveShadow = true; for (const k of ['map', 'normalMap', 'roughnessMap']) if (q.material[k]) q.material[k].anisotropy = 8; } });
    const home = S.scenario.find(q => q.name === d.on); wrap.userData.off = [d.x - home.x, d.y - home.y]; wrap.position.copy(W(d.x, d.y)); scene.add(wrap); (decor[d.on] ||= []).push(wrap); }))
    .then(() => { for (const nm in decor) if (boxMesh[nm]) boxMesh[nm].visible = false; window.DECOR_OK = 1; })
    .catch(e => { console.warn('물건 모양을 못 받음', e); });
}
function syncDecor(st) { if (!S.virtual) return; const at = {}; for (const q of st.tr || []) at[q[0]] = [q[1], q[2]]; for (const q of st.mv || []) at[q[0]] = [q[1], q[2]];
  for (const nm in decor) { const tray = trayMesh[nm], gone = S.scenario.find(q => q.name === nm)?.kind === 'tray' && !at[nm];
    if (tray) for (const c of tray.children) c.material.visible = false;
    for (const w of decor[nm]) { w.visible = !gone; const a = st.turn?.[nm] || 0; w.rotation.y = a; if (tray) w.position.copy(tray.position); else if (at[nm]) { const [ox, oy] = w.userData.off, c = Math.cos(a), s = Math.sin(a); w.position.copy(W(at[nm][0] + c * ox - s * oy, at[nm][1] + s * ox + c * oy)); } } }
  for (const nm in at) if (boxMesh[nm]) { boxMesh[nm].position.x = at[nm][0]; boxMesh[nm].position.z = -at[nm][1]; } }
const MODEL = fetch('model.json').then(r => r.json()), geo = {}, sl_ = new STLLoader();
const stl = f => geo[f] ||= sl_.loadAsync(f);
function makeRobot(no) {
const R = S.robot || { foot: [-0.103, 0.109, 0.087], wheel_r: 0.04, lidar: [0.073, 0, 0.16], cam: [0.10, 0, 0.27] };
const robot = new THREE.Group(); scene.add(robot);
const [fb, ff, fw] = R.foot, Lr = ff - fb, mid = (ff + fb) / 2;
const blk = mat(0x1f2329, { metalness: 0.35, roughness: 0.55 }), dark = mat(0x0b0d10), alu = mat(0x9aa3ad, { metalness: 0.6, roughness: 0.4 });
const gold = mat(0xc9a227, { metalness: 0.5, roughness: 0.4 }), rubber = mat(0x15171a, { roughness: 0.95 }), pcb = mat(0x166534, { roughness: 0.6 });
function part(geo, m, x, y, z, parent = robot) { const o = new THREE.Mesh(geo, m); o.position.set(x, z, -y); o.castShadow = true; parent.add(o); return o; }
// 몸: 아래 판 · 옆 판(검정 알루미늄) · 위 판 · 앞 범퍼
part(new THREE.BoxGeometry(Lr - 0.07, 0.006, fw * 2 - 0.075), blk, mid, 0, 0.035);
part(new THREE.BoxGeometry(Lr - 0.07, 0.055, 0.006), blk, mid, fw - 0.04, 0.065); part(new THREE.BoxGeometry(Lr - 0.07, 0.055, 0.006), blk, mid, -fw + 0.04, 0.065);
part(new THREE.BoxGeometry(Lr - 0.02, 0.006, fw * 2 - 0.035), blk, mid, 0, 0.097);
part(new THREE.BoxGeometry(0.012, 0.03, fw * 2 - 0.08), dark, ff - 0.01, 0, 0.055);
// 배터리 · 라즈베리파이 · 확장보드
part(new THREE.BoxGeometry(0.10, 0.028, 0.07), mat(0x1e3a8a), mid - 0.02, 0, 0.055);
part(new THREE.BoxGeometry(0.085, 0.012, 0.056), pcb, fb + 0.07, 0, 0.108); part(new THREE.BoxGeometry(0.02, 0.016, 0.02), alu, fb + 0.035, 0.015, 0.112);
part(new THREE.BoxGeometry(0.03, 0.01, 0.045), gold, fb + 0.09, -0.03, 0.115);
// 라이다 (둥근 검정 + 위 덮개)
part(new THREE.CylinderGeometry(0.036, 0.038, 0.03, 24), dark, R.lidar[0], 0, R.lidar[2] - 0.035); part(new THREE.CylinderGeometry(0.032, 0.036, 0.012, 24), mat(0x30343a), R.lidar[0], 0, R.lidar[2] - 0.014);
// 메카넘 바퀴 (비스듬한 롤러)
const wheels = [];
for (const [wx, wy] of [[ff - 0.045, fw - 0.018], [ff - 0.045, -fw + 0.018], [fb + 0.045, fw - 0.018], [fb + 0.045, -fw + 0.018]]) {
  const wh = new THREE.Group(); wh.position.set(wx, R.wheel_r, -wy); robot.add(wh); wheels.push(wh);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(R.wheel_r * 0.55, R.wheel_r * 0.55, 0.034, 16), gold); hub.rotation.x = Math.PI / 2; hub.castShadow = true; wh.add(hub);
  for (const side of [-1, 1]) { const plate = new THREE.Mesh(new THREE.CylinderGeometry(R.wheel_r * 0.8, R.wheel_r * 0.8, 0.003, 18), alu); plate.rotation.x = Math.PI / 2; plate.position.z = side * 0.017; wh.add(plate); }
  const diag = (wx > mid) === (wy > 0) ? 1 : -1;
  for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; const r = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.026, 3, 8), rubber);
    r.position.set(Math.cos(a) * (R.wheel_r - 0.009), Math.sin(a) * (R.wheel_r - 0.009), 0); r.rotation.order = 'ZXY'; r.rotation.z = a; r.rotation.x = Math.PI / 2 + diag * Math.PI / 4; r.castShadow = true; wh.add(r); } }
// 팔 (시뮬에서 받은 마디 점으로 매번 다시 놓음)
const AG = S.arm_geo || { base: [0.10, 0, 0.115] };
part(new THREE.CylinderGeometry(0.03, 0.034, 0.018, 20), blk, AG.base[0], 0, AG.base[2] - 0.009);
const armBase = part(new THREE.BoxGeometry(0.04, 0.035, 0.045), blk, AG.base[0], 0, AG.base[2] + 0.017);
const RV = p => new THREE.Vector3(p[0], p[2], -p[1]);
function link(r, m) { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), m); o.castShadow = true; robot.add(o); return o; }
function placeLink(o, a, b) { const A = RV(a), B = RV(b), d = B.clone().sub(A), L = d.length(); o.position.copy(A.clone().add(B).multiplyScalar(0.5)); o.scale.set(1, Math.max(L, 1e-3), 1); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
const armM = mat(0x23272e, { metalness: 0.4, roughness: 0.5 }), servoM = mat(0x111317, { roughness: 0.6 }), finM = mat(0xb8bec7, { metalness: 0.6, roughness: 0.35 });
const lk = { up: link(0.014, armM), fo: link(0.013, armM), wr: link(0.012, armM), f1: link(0.005, finM), f2: link(0.005, finM), palm: link(0.009, servoM) };
const joints = ['S', 'E', 'W'].map(() => { const j = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.045), servoM); j.castShadow = true; robot.add(j); return j; });
let hw = null;                                   // 제조사 모델 (불러온 뒤)
const camBox = new THREE.Group(); robot.add(camBox);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.025), mat(0x1a1c20)); b.castShadow = true; camBox.add(b);
  for (const z of [-0.025, 0.025]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.006, 12), mat(0x0a0a0a, { emissive: 0x111827 })); l.position.set(z, 0, 0.0126); camBox.add(l); } }
function drawArm(a) {
  if (!a) return; if (hw) { hw.arm(a); return; } const P = a.pts;
  placeLink(lk.up, P.S, P.E); placeLink(lk.fo, P.E, P.W);
  const tool = [P.T[0] - P.W[0], P.T[1] - P.W[1], P.T[2] - P.W[2]], tl = Math.hypot(...tool), u = tool.map(v => v / tl);
  const palm = [P.T[0] - u[0] * 0.055, P.T[1] - u[1] * 0.055, P.T[2] - u[2] * 0.055];
  placeLink(lk.wr, P.W, palm); placeLink(lk.f1, [P.F1[0] - u[0] * 0.055, P.F1[1] - u[1] * 0.055, P.F1[2] - u[2] * 0.055], P.F1); placeLink(lk.f2, [P.F2[0] - u[0] * 0.055, P.F2[1] - u[1] * 0.055, P.F2[2] - u[2] * 0.055], P.F2);
  placeLink(lk.palm, [P.F1[0] - u[0] * 0.055, P.F1[1] - u[1] * 0.055, P.F1[2] - u[2] * 0.055], [P.F2[0] - u[0] * 0.055, P.F2[1] - u[1] * 0.055, P.F2[2] - u[2] * 0.055]);
  ['S', 'E', 'W'].forEach((k, i) => { joints[i].position.copy(RV(P[k])); joints[i].rotation.y = Math.atan2(-(P.T[1] - P.S[1]), P.T[0] - P.S[0]); });
  camBox.position.copy(RV(P.C)); const fwd = RV(P.C).clone().add(new THREE.Vector3(u[0], u[2], -u[1])); camBox.lookAt(robot.localToWorld(fwd.clone()));
  armBase.rotation.y = Math.atan2(-(P.T[1] - P.S[1]), P.T[0] - P.S[0]);
  const stall = Object.keys(a.stalled || {}).length > 0; armM.emissive.setHex(stall ? 0x7f1d1d : 0x000000);
}
const fr = part(new THREE.ConeGeometry(0.015, 0.04, 10), mat(0xe11d48), ff + 0.02, 0, 0.07); fr.rotation.z = -Math.PI / 2;
/* 2026-12-07: 제조사(Hiwonder 공식 landerpi_description) 3D 모델. 못 불러오면 예전 상자 모양 그대로. 색은 실제 사진을 보고 정함 */
(async () => {
  const M = await MODEL; if (!M.joints) return;
  const root = new THREE.Group(); root.rotation.x = -Math.PI / 2;                       // URDF 는 z 가 위
  const L = { base_footprint: root }, J = {}, mats = {}, left = M.joints.slice();
  for (let guard = 0; left.length && guard < 300; guard++) { const j = left.shift(); if (!L[j.parent]) { left.push(j); continue; }
    const fix = new THREE.Group(); fix.position.set(...j.xyz); fix.rotation.set(j.rpy[0], j.rpy[1], j.rpy[2], 'ZYX');
    const mv = new THREE.Group(); fix.add(mv); L[j.parent].add(fix); L[j.child] = mv; J[j.name] = { mv, ax: new THREE.Vector3(...j.axis).normalize() }; }
  const look = n => n.startsWith('wheel') ? [0xc4c6c9, 0.05, 0.6] : n === 'depth_cam_link' ? [0xc9ccd0, 0.3, 0.45] : n === 'lidar_frame' ? [0x15161a, 0.2, 0.5]
    : /jaw|guide|gripper_(left|right|base)/.test(n) ? [0x2a2c30, 0.3, 0.55] : [0x24262a, 0.3, 0.55];      // 2026-12-28: 실물 사진 색 (검은 몸, 회색 바퀴 살, 은색 카메라)
  await Promise.all(Object.entries(M.links).map(async ([n, f]) => { if (!L[n]) return; const g = await stl('model/' + f);
    const [c, me, ro] = look(n); mats[n] = new THREE.MeshStandardMaterial({ color: c, metalness: me, roughness: ro });
    const o = new THREE.Mesh(g, mats[n]); o.castShadow = true; L[n].add(o); }));
  // 2026-12-28: 검은 롤러, 라즈베리파이 케이스·보드 (전선은 뺌. 크기와 자리는 사진 눈대중)
  await Promise.all((M.extra || []).map(async e => { if (!L[e.link]) return; const g = await stl('model/' + e.file);
    const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: e.color, metalness: 0.1, roughness: e.rough })); o.castShadow = true; L[e.link].add(o); }));
  const rot = (n, a) => { const j = J[n]; if (j) j.mv.quaternion.setFromAxisAngle(j.ax, a); };
  const sl = (n, d) => { const j = J[n]; if (j) j.mv.position.copy(j.ax).multiplyScalar(d); };
  const d2r = v => (v - 500) * 0.24 * Math.PI / 180;
  const api = { J, L, t: 0,
    arm(a) { rot('joint1', d2r(a.p[1])); for (const k of [2, 3, 4]) rot('joint' + k, d2r(a.p[k])); rot('joint5', -d2r(a.p[5]));
      const d = Math.max(0, Math.min(0.019, (0.055 - a.open) / 2)); sl('left_jaw_joint', d); sl('right_jaw_joint', -d);      // 두 집게 사이 = 시뮬 벌어짐 (모델은 5.5cm 까지)
      const g = -d / 0.0115995; rot('gripper_base_joint', g); rot('gripper_left_join', -1.5 * g); rot('gripper_right_joint', -1.5 * g);
      const st = Object.keys(a.stalled || {}).length > 0; for (const n of ['link1', 'link2', 'link3', 'link4']) if (mats[n]) mats[n].emissive.setHex(st ? 0x7f1d1d : 0); },
    wheels(c, dt) { const r = 0.0325, k = 0.141; const s = { wheel_left_front_joint: c[0] - c[1] - k * c[2], wheel_right_front_joint: c[0] + c[1] + k * c[2], wheel_left_back_joint: c[0] + c[1] - k * c[2], wheel_right_back_joint: c[0] - c[1] + k * c[2] };
      for (const [n, v] of Object.entries(s)) { const j = J[n]; if (j) { j.a = ((j.a || 0) + v / r * dt) % (2 * Math.PI); rot(n, j.a); } } } };
  robot.children.forEach(o => { if (o !== fr && o !== tag && o !== ring && !o.isLineLoop) o.visible = false; }); robot.add(root); hw = api; 
})().catch(e => console.warn('제조사 모델을 못 불러옴 → 상자 모양', e));
robot.add(over(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([W(fb, -fw, 0.003), W(ff, -fw, 0.003), W(ff, fw, 0.003), W(fb, fw, 0.003)]), new THREE.LineBasicMaterial({ color: COLOR[no] }))));
const tag = makeText(no + '호기', 0.075, COLOR[no]); tag.position.set(0, 0.43, 0); robot.add(over(tag));
const ring = new THREE.Mesh(new THREE.RingGeometry(0.21, 0.225, 48), new THREE.MeshBasicMaterial({ color: COLOR[no], side: THREE.DoubleSide, transparent: true, opacity: 0.9 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.006; robot.add(over(ring));
return { robot, ring, arm: drawArm, wheels: (c, dt) => hw && hw.wheels(c, dt), to: null, at: null, now: null, pose3: null, cmd: [0, 0, 0] };
}
/* ---------- 블록 편집 (2026-12-07): 추가·제거·마우스로 끌어 옮기기 ---------- */
const BE = { sel: null, drag: null, add: null, hold: {} };
const selBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true })); selBox.visible = false; scene.add(over(selBox));
function syncBlocks(wb) {
  const seen = new Set();
  for (const [nm, bx, by, bz, yaw, col, size, held] of wb) { seen.add(nm); let m = blockMesh[nm];
    if (!m) { m = blockMesh[nm] = new THREE.Mesh(new RoundedBoxGeometry(size, size, size, 3, 0.0012), mat(TRUE[nm[0]] || rgb(col), { roughness: 0.42 })); m.castShadow = m.receiveShadow = true; m.userData = { nm, size }; scene.add(m);
      if (/X/.test(nm) || S.extra?.[nm]?.x) { const k = new THREE.Mesh(new THREE.BoxGeometry(size * 1.01, size * 1.01, size * 1.01), new THREE.MeshStandardMaterial({ map: xTex, transparent: true, roughness: 0.7 })); m.add(k); } }
    m.userData.held = held; m.rotation.set(0, yaw || 0, 0);
    if (BE.drag && BE.drag.nm === nm) continue;                       // 끄는 동안은 마우스 자리가 우선
    if (BE.hold[nm] > performance.now()) continue;                    // 막 놓은 블록: 서버가 새 자리를 알려 줄 때까지 잠깐
    m.position.copy(W(bx, by, bz)); }
  for (const nm of Object.keys(blockMesh)) if (!seen.has(nm)) { scene.remove(blockMesh[nm]); blockMesh[nm].geometry.dispose(); blockMesh[nm].material.dispose(); delete blockMesh[nm]; if (BE.sel === nm) pickBlock(null); }
  const s = BE.sel && blockMesh[BE.sel]; if (BE.sel && trayMesh[BE.sel]) return; selBox.visible = !!s; if (s) { selBox.position.copy(s.position); selBox.rotation.copy(s.rotation); selBox.scale.setScalar(s.userData.size * 1.25); }
}
/* 색 상자 (색마다 1개): 서버의 tr 로 만들고 옮김 */
const trayMesh = {};
function dropTray(nm) { const g = trayMesh[nm]; scene.remove(g); for (const c of g.children) { const i = solids.indexOf(c); if (i >= 0) solids.splice(i, 1); c.geometry.dispose(); c.material.dispose(); } delete trayMesh[nm]; }
function syncTrays(tr, turn = {}) {
  const seen = new Set();
  for (const [nm, x, y, sx, sy, h, col] of tr) { seen.add(nm); let g = trayMesh[nm]; const sig = [sx, sy, h, ...col].map(v => +v.toFixed(3)).join();
    if (g && g.userData.sig !== sig) { dropTray(nm); g = null; }
    if (!g) { g = trayMesh[nm] = new THREE.Group(); g.userData = { nm, sx, sy, h, sig }; const t = 0.006;
      for (const [px, py, a, b, c] of [[0, 0, sx, sy, 0.005], [0, t / 2 - sy / 2, sx, t, h], [0, sy / 2 - t / 2, sx, t, h], [t / 2 - sx / 2, 0, t, sy, h], [sx / 2 - t / 2, 0, t, sy, h]]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(a, c, b), mat(rgb(col))); m.position.copy(W(px, py, c / 2)); m.castShadow = m.receiveShadow = true; m.userData.tray = nm; g.add(m); solids.push(m); }
      g.position.copy(W(x, y, 0)); scene.add(g); }
    if ((BE.drag && BE.drag.nm === nm) || BE.hold[nm] > performance.now()) continue;
    g.position.copy(W(x, y, 0)); g.rotation.y = turn[nm] || 0; }
  for (const nm of Object.keys(trayMesh)) if (!seen.has(nm)) { dropTray(nm); if (BE.sel === nm) pickBlock(null); }
  const g = BE.sel && trayMesh[BE.sel]; if (g) selTray(g);
  const have = new Set(tr.map(q => q[7])); addButtons.filter(b => b.dataset.add.startsWith('box:')).forEach(b => { const on = have.has(b.dataset.add.slice(4)); b.disabled = on; b.title = on ? "이미 놓여 있습니다 (색마다 1개)" : ""; });
}
function selTray(g) { const u = g.userData; selBox.visible = true; selBox.rotation.set(0, g.rotation.y, 0); selBox.scale.set(u.sx + 0.01, u.h + 0.01, u.sy + 0.01); selBox.position.copy(g.position); selBox.position.y = u.h / 2; }
function blkMsg(t) { $('blkInfo').textContent = t; }
function pickBlock(nm) { BE.sel = nm; $('bBlkTurn').disabled = $('bBlkDel').disabled = !nm; $('bBlkTurn').textContent = nm && trayMesh[nm] ? '90° 돌리기' : '15° 돌리기'; if (!nm) selBox.visible = false; blkMsg(nm ? '고른 것: ' + nm : ''); }
async function blkCmd(c) { const q = await post(c); if (!q.ok) blkMsg(q.text || '안 됨'); return q; }
{ const ray = new THREE.Raycaster(), nd = new THREE.Vector2();
  const aim = e => { const b = renderer.domElement.getBoundingClientRect(); nd.set((e.clientX - b.left) / b.width * 2 - 1, -(e.clientY - b.top) / b.height * 2 + 1); ray.setFromCamera(nd, cam); return b; };
  const hitBlock = e => { const b = aim(e); const h = ray.intersectObjects(Object.values(blockMesh))[0]; if (h) return h.object;
    let best = null, bd = 12; for (const m of Object.values(blockMesh)) { const p = m.position.clone().project(cam); if (p.z > 1) continue;      // 작아서 빗나가도 12화소 안이면 잡음
      const d = Math.hypot((p.x + 1) / 2 * b.width + b.left - e.clientX, (1 - p.y) / 2 * b.height + b.top - e.clientY); if (d < bd) { bd = d; best = m; } } return best; };
  const ground = e => { aim(e); const h = ray.intersectObjects([rug, ...solids])[0]; return h ? h.point : null; };
  const hitTray = e => { aim(e); const h = ray.intersectObjects([rug, ...solids])[0]; return h && trayMesh[h.object.userData.tray] || null; };
  const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), flat = (e, y) => { aim(e); pl.constant = -(y || 0); return ray.ray.intersectPlane(pl, new THREE.Vector3()); };
  const addMode = c => { BE.add = c; addButtons.forEach(b => b.classList.toggle('on', b.dataset.add === c)); view.style.cursor = c ? 'crosshair' : ''; if (c) blkMsg('놓을 곳을 화면에서 클릭하세요 (Esc 취소)'); };
  addButtons.forEach(b => b.onclick = () => addMode(BE.add === b.dataset.add ? null : b.dataset.add));
  view.addEventListener('pointerdown', async e => {
    if (e.button !== 0 || e.target !== renderer.domElement) return;
    if (BE.add) { const p = ground(e), c = BE.add; e.stopPropagation(); view.focus(); addMode(null); if (!p) return blkMsg('바닥이나 상자 위를 클릭하세요'); const q = await blkCmd({ ...(c.startsWith('box:') ? { type: 'tray_add', color: c.slice(4) } : c.startsWith('nv') ? { type: 'thing_put', kind: c } : { type: 'block_add', color: c }), x: p.x, y: -p.z }); if (q.ok) c.startsWith('nv') ? blkMsg('놓았습니다. 로봇을 직접 몰아 밀어 보세요.') : pickBlock(q.name); return; }
    const m = hitBlock(e);
    const g = m ? null : hitTray(e);
    if (g) { const h0 = ray.intersectObjects(g.children)[0].point, u = g.userData; e.stopPropagation(); view.focus(); pickBlock(u.nm); selTray(g);
      const ride = Object.values(blockMesh).filter(b => !b.userData.held && Math.abs(b.position.x - g.position.x) < u.sx / 2 && Math.abs(b.position.z - g.position.z) < u.sy / 2 && b.position.y < u.h + 0.1);      // 안에 든 블록도 같이
      BE.drag = { nm: u.nm, tray: g, gy: h0.y, dx: g.position.x - h0.x, dz: g.position.z - h0.z, ride, x0: e.clientX, y0: e.clientY, on: false, last: null }; view.setPointerCapture(e.pointerId); view.style.cursor = 'grabbing'; return; }
    if (!m) { pickBlock(null); return; }
    e.stopPropagation(); view.focus(); pickBlock(m.userData.nm);
    if (m.userData.held) return blkMsg('로봇이 잡고 있는 블록입니다');
    BE.drag = { nm: m.userData.nm, x0: e.clientX, y0: e.clientY, on: false, t: 0, last: null }; view.setPointerCapture(e.pointerId); view.style.cursor = 'grabbing';
  }, true);
  view.addEventListener('pointermove', e => { const d = BE.drag; if (!d) { if (!BE.add && e.buttons === 0) view.style.cursor = hitBlock(e) || hitTray(e) ? 'grab' : ''; return; }
    if (!d.on && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return; d.on = true;
    if (d.tray) { const p = flat(e, d.gy), g = d.tray, u = g.userData; if (!p) return; const cl = (v, a, b) => Math.min(Math.max(v, a), b);
      const x = cl(p.x + d.dx, ax0 + u.sx / 2 + 0.01, ax1 - u.sx / 2 - 0.01), z = cl(p.z + d.dz, -ay1 + u.sy / 2 + 0.01, -ay0 - u.sy / 2 - 0.01);
      for (const b of d.ride) { BE.hold[b.userData.nm] = performance.now() + 1000; b.position.x += x - g.position.x; b.position.z += z - g.position.z; }
      g.position.set(x, 0, z); selTray(g); d.last = [x, -z]; return; }
    const p = ground(e), m = blockMesh[d.nm]; if (!p || !m) return; d.last = [p.x, -p.z]; m.position.set(p.x, p.y + m.userData.size / 2 + 0.004, p.z); selBox.position.copy(m.position);
    const n = performance.now(); if (n - d.t > 150) { d.t = n; post({ type: 'block_move', name: d.nm, x: p.x, y: -p.z }); } });
  const end = async () => { const d = BE.drag; if (!d) return; view.style.cursor = ''; if (!d.on || !d.last) { BE.drag = null; return; }
    if (d.tray) { const q = await blkCmd({ type: 'tray_move', name: d.nm, x: d.last[0], y: d.last[1] }); BE.drag = null; const t = q.ok ? performance.now() + 150 : 0; BE.hold[d.nm] = t; for (const b of d.ride) BE.hold[b.userData.nm] = t; return; }
    await blkCmd({ type: 'block_move', name: d.nm, x: d.last[0], y: d.last[1] }); BE.drag = null; BE.hold[d.nm] = performance.now() + 150; };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  $('bBlkTurn').onclick = () => BE.sel && blkCmd({ type: trayMesh[BE.sel] ? 'tray_turn' : 'block_turn', name: BE.sel, deg: 15 });
  const del = () => { const n = BE.sel; if (n) { const t = trayMesh[n] ? 'tray_del' : 'block_del'; pickBlock(null); blkCmd({ type: t, name: n }); } };
  $('bBlkDel').onclick = del;
  addEventListener('keydown', e => { if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === 'Delete') del(); if (e.key === 'Escape') { addMode(null); pickBlock(null); } });
}
const mix = (a, b, k) => typeof b === 'number' && typeof a === 'number' ? a + (b - a) * k : Array.isArray(b) ? b.map((v, i) => mix(a?.[i], v, k)) : b && typeof b === 'object' ? Object.fromEntries(Object.entries(b).map(([n, v]) => [n, mix(a?.[n], v, k)])) : b;

const mapTex = new THREE.Texture(); mapTex.magFilter = THREE.NearestFilter; mapTex.colorSpace = THREE.SRGBColorSpace; let mapMesh = null, showMap = false;
const hitG = new THREE.Group(); scene.add(hitG); let hitSig = '';
const bots = {}, lines = {}; for (const no of S.robots) { bots[no] = makeRobot(no); lines[no] = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: COLOR[no] })); scene.add(over(lines[no])); if (eyes[no]) bots[no].eye = new Eye(scene, eyes[no]); }
/* 시나리오가 놓는 것: 종이 상자, 사람 손, 피규어 */
const thing = {};
const NVF = { nvbox: ['box_corrugated_brown_b04', 1], nvlion: ['decor_figure_lionBronze_a01', 0.35] };
function thingMesh(k, sx, sy, h) { const g = new THREE.Group(); if (NVF[k]) { const [f, s] = NVF[k]; new GLTFLoader().loadAsync('web/nv/' + f + '.glb').then(q => { const o = q.scene; o.scale.setScalar(s); o.position.y = -h / 2; o.traverse(m => { if (m.isMesh) m.castShadow = m.receiveShadow = true; }); g.add(o); }).catch(e => console.warn('물건 모양을 못 받음', e)); return g; }
  const add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, mat(c)); m.position.set(x, z - h / 2, -y); m.castShadow = true; g.add(m); return m; };
  if (k === 'hand') { add(new THREE.CapsuleGeometry(0.022, 0.05, 4, 12), 0xe8b896, 0, 0, 0.05); add(new THREE.CylinderGeometry(0.02, 0.026, 0.16, 14), 0x3b5b8c, 0, 0, 0.16); for (let i = 0; i < 4; i++) add(new THREE.CapsuleGeometry(0.006, 0.03, 3, 8), 0xe8b896, 0, -0.018 + i * 0.012, 0.012); }
  else if (k === 'figure') { add(new THREE.CylinderGeometry(0.04, 0.045, 0.012, 20), 0x2b2f36, 0, 0, 0.006); add(new THREE.CapsuleGeometry(0.022, 0.05, 4, 12), 0x8a6b45, 0, 0, 0.06); add(new THREE.SphereGeometry(0.02, 16, 12), 0xe8b896, 0, 0, 0.118); }
  else { add(new THREE.BoxGeometry(sx, h, sy), 0xb58854, 0, 0, h / 2); add(new THREE.BoxGeometry(sx * 1.004, h * 1.004, 0.03), 0xd9c39a, 0, 0, h / 2); }
  return g; }
function syncThings(list) { const seen = new Set(); for (const [nm, k, x, y, z, sx, sy, h, yaw] of list) { seen.add(nm); let g = thing[nm]; if (!g) { g = thing[nm] = thingMesh(k, sx, sy, h); scene.add(g); } g.position.copy(W(x, y, z)); g.rotation.y = yaw || 0; }
  for (const nm of Object.keys(thing)) if (!seen.has(nm)) { scene.remove(thing[nm]); delete thing[nm]; } }
function update(st) {
  syncBlocks(st.wb || []); syncTrays(st.tr || [], st.turn); syncDecor(st); syncThings(st.ctl?.things || []);
  for (const r of st.robots) { const b = bots[r.no]; if (!b) continue; b.to = r.pose; b.pose3 = r.arm; b.cmd = r.dev.cmd; b.held = r.held; if (b.eye && r.eye) b.eye.set(r.eye, r.arm, blockMesh[r.held]); b.ring.scale.setScalar(st.sel === r.no ? 1.18 : 1); b.ring.material.opacity = st.sel === r.no ? 1 : 0.35;
    lines[r.no].geometry.setFromPoints((r.path || []).map(p => W(p[0], p[1], 0.012))); }
  const hits = st.robots.flatMap(r => r.hits || []), hs = hits.length + '/' + (hits.at(-1)?.t || ''); if (hs !== hitSig) { hitSig = hs; hitG.clear(); for (const h of hits) { const m = over(new THREE.Mesh(new THREE.SphereGeometry(0.035), mat(0xef4444, { emissive: 0x7f1d1d }))); m.position.copy(W(h.x, h.y, 0.05)); hitG.add(m); } }
  if (st.map) { const im = new Image(), m = st.map; im.onload = () => { mapTex.image = im; mapTex.needsUpdate = true; }; im.src = 'data:image/png;base64,' + m.png;
    if (!mapMesh) { const mw = m.w * m.res, mh = m.h * m.res; mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshBasicMaterial({ map: mapTex, transparent: true, opacity: 0.85 })); mapMesh.rotation.x = -Math.PI / 2; mapMesh.position.copy(W(m.ox + mw / 2, m.oy + mh / 2, 0.004)); mapMesh.visible = showMap; scene.add(over(mapMesh)); } }
}
let last = 0, follow = 0;
function frame() { requestAnimationFrame(frame); const n = performance.now(), dt = Math.min(0.1, (n - last) / 1000); last = n; if (!view.clientWidth || document.hidden) return;
  const k = 1 - Math.exp(-dt * 18);
  for (const no in bots) { const b = bots[no]; if (!b.to) continue; let a = b.at;
    if (!a || Math.hypot(b.to[0] - a[0], b.to[1] - a[1]) > 0.5) a = b.to.slice(); else { const d = Math.atan2(Math.sin(b.to[2] - a[2]), Math.cos(b.to[2] - a[2])); a = [a[0] + (b.to[0] - a[0]) * k, a[1] + (b.to[1] - a[1]) * k, a[2] + d * k]; }
    b.at = a; b.robot.position.copy(W(a[0], a[1])); b.robot.rotation.y = a[2]; if (b.pose3) { b.now = b.now ? mix(b.now, b.pose3, k) : b.pose3; const g = b.pose3.grab, m = g && blockMesh[b.held]; b.arm(m ? { ...b.now, open: Math.min(b.now.open, m.userData.size) } : b.now);
      if (m) { const P = b.now.pts, V = q => new THREE.Vector3(q[0], q[2], -q[1]), T = V(P.T); ride(m, T, T.clone().sub(V(P.W)).normalize(), V(P.F1).sub(V(P.F2)).normalize(), g); b.robot.updateMatrixWorld(); m.position.applyMatrix4(b.robot.matrixWorld); m.quaternion.premultiply(b.robot.quaternion); } }      // 든 블록은 그려진 집게에 붙임
    b.wheels(b.cmd, dt); b.eye?.move(b.robot, k);
    if (follow === +no) { const t = W(a[0], a[1], 0.1), off = cam.position.clone().sub(ctl.target); ctl.target.copy(t); cam.position.copy(t.clone().add(off)); } }
  ctl.update(); renderer.shadowMap.needsUpdate = true;
  if (n - eyeT > 90) { const no = S.robots[eyeN++ % S.robots.length], b = bots[no]; if (b.eye?.mode === 'real' && b.eye.shot(renderer, scene, [b.robot, ...(blockMesh[b.held] ? [blockMesh[b.held]] : [])], fm)) eyeT = n; }      // 로봇 카메라 화면: 한 대씩 번갈아
  renderer.render(scene, cam); }
let eyeT = 0, eyeN = 0;
const resize = () => { const w = view.clientWidth, h = view.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
new ResizeObserver(resize).observe(view); resize();
const look = k => { follow = 0; const fit = Math.max(1, 1.75 / (cam.aspect || 1)); if (k === 'top') { ctl.target.copy(W(cx, cy)); cam.position.copy(W(cx, cy - 0.01, 3.5 * fit)); } else if (k === 'all') { ctl.target.copy(W(cx, cy - 0.12)); cam.position.copy(W(cx, cy - 2.55 * fit, 2.35 * fit)); }
  else { const p = bots[k]?.at || [0, 0, 0]; ctl.target.copy(W(p[0], p[1], 0.1)); cam.position.copy(W(p[0] - Math.cos(p[2]) * 0.9, p[1] - Math.sin(p[2]) * 0.9, 0.75)); follow = +k; } ctl.update(); };
look('all'); requestAnimationFrame(frame);
return { update, look, setMap: on => { showMap = on; if (mapMesh) mapMesh.visible = on; }, bounds: [ax0, ay0, ax1, ay1], renderer, bots };
}
