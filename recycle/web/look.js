/* 3D 화면의 빛·건물과, 로봇 카메라 화면 (2026-12-29). 색과 손가락 자리는 1호기 카메라 사진(12/17·18)에서 잼. 로봇 코드가 쓰는 그림은 여기 것이 아니라 파이썬 쪽 그림 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export const EYE = 2;                                                   /* 이 층은 로봇 카메라에만 보임. 1층은 큰 화면에만(이름표·선) */
export function light(renderer, scene) {
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a9098, 0.85));
  const sun = new THREE.DirectionalLight(0xfff6e8, 1.3); sun.position.set(1.6, 4.4, 2.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.006; sun.shadow.bias = -0.0002; sun.shadow.radius = 3;
  Object.assign(sun.shadow.camera, { left: -2.3, right: 2.3, top: 2.3, bottom: -2.3, near: 1, far: 8 }); scene.add(sun);
}
/* 건물 안: 콘크리트 바닥, 벽 아래 띠, 창. 벽은 안쪽에서만 보여 밖에서 들여다봐도 안 가림 */
export function hall(scene, cx, cz) {
  const X = 7.2, Z = 6.4, H = 3, g = new THREE.Group(); g.position.set(cx, 0, cz); scene.add(g);
  const t = new THREE.TextureLoader().load('web/floor.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(X / 1.2, Z / 1.2); t.anisotropy = 8;
  const f = new THREE.Mesh(new THREE.PlaneGeometry(X, Z), new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, envMapIntensity: 0.6 })); f.rotation.x = -Math.PI / 2; f.position.y = -0.004; f.receiveShadow = true; g.add(f);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const q = c.getContext('2d'); q.fillStyle = '#c3c8cb'; q.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 16) { q.fillStyle = 'rgba(70,80,88,.16)'; q.fillRect(x, 0, 3, 512); q.fillStyle = 'rgba(255,255,255,.3)'; q.fillRect(x + 3, 0, 2, 512); }
  q.fillStyle = '#5d6b74'; q.fillRect(0, 400, 1024, 112); q.fillStyle = '#e3b341'; q.fillRect(0, 392, 1024, 8);
  for (const x of [90, 430, 770]) { q.fillStyle = '#78858e'; q.fillRect(x - 8, 82, 186, 146); q.fillStyle = '#eaf4fb'; q.fillRect(x, 90, 170, 130); q.fillStyle = '#78858e'; q.fillRect(x + 82, 90, 6, 130); q.fillRect(x, 152, 170, 6); }
  const w = new THREE.CanvasTexture(c); w.colorSpace = THREE.SRGBColorSpace; w.anisotropy = 8;
  for (const [x, z, r, L] of [[0, -Z / 2, 0, X], [0, Z / 2, Math.PI, X], [-X / 2, 0, Math.PI / 2, Z], [X / 2, 0, -Math.PI / 2, Z]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshStandardMaterial({ map: w, roughness: 0.85, envMapIntensity: 0.7 })); p.position.set(x, H / 2, z); p.rotation.y = r; g.add(p); }
}
/* 실제 사진의 색 (가운데 값). 이름의 첫 글자로 고름 */
export const TRUE = { 빨: 0xd0261c, 초: 0x33b16d, 파: 0x2487ba };
const M = 0.077 / 432, FL = [[0, 0], [24, 0], [73, 22], [113, 65], [150, 110], [150, 300], [0, 300]], FR = [[0, 0], [28, 2], [92, 25], [130, 50], [160, 80], [160, 300], [0, 300]];   /* 손가락 윤곽(화소)과 손끝 거리 7.7cm */
/* 손에 문 블록 놓기 (2026-12-29): 파이썬이 준 [손끝에서 본 자리 3, 방향 9]와 손의 세 방향으로. 전에는 바닥에 놓인 것처럼 늘 똑바로 그려서 손목이 기울면 손가락과 어긋나 보였음 */
export function ride(o, tip, tool, lat, g) { const up = tool.clone().cross(lat), at = (a, l, u) => tool.clone().multiplyScalar(a).addScaledVector(lat, l).addScaledVector(up, u), ax = i => at(g[3 + i], g[6 + i], g[9 + i]);
  o.position.copy(tip).add(at(g[0], g[1], g[2])); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(ax(0), ax(2), ax(1).negate())); }
export class Eye {
  constructor(scene, canvas) { this.cv = canvas; this.g = canvas.getContext('2d'); this.cam = new THREE.PerspectiveCamera(2 * Math.atan(200 / 432) * 180 / Math.PI, 1.6, 0.012, 30); this.cam.layers.enable(EYE);
    this.top = new THREE.Group(); scene.add(this.top); const grip = this.grip = new THREE.Group(); grip.position.set(48 * M, -0.0374, -0.077); this.top.add(grip);
    const m = new THREE.MeshStandardMaterial({ color: 0x050605, roughness: 0.8, envMapIntensity: 0.35 });
    this.f = [FL, FR].map((E, i) => { const s = i ? 1 : -1, sh = new THREE.Shape(E.map(([x, y]) => new THREE.Vector2(s * x * M, -y * M))), o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.002, bevelEnabled: true, bevelSize: 0.0003, bevelThickness: 0.0003, bevelSegments: 2 }), m); o.position.set(0, 0.0133, -0.002); grip.add(o); return o; });
    this.pos = null; this.q = new THREE.Quaternion(); this.box = null; this.mode = 'real'; }
  set(e, a, src) { const V = i => new THREE.Vector3(e[i], e[i + 2], -e[i + 1]), p = V(0), q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(3), V(6).negate(), V(9).negate())); this.to = [p, q]; this.arm = a; 
    const nm = src && src.userData.nm; if (nm !== this.nm) { if (this.box) this.grip.remove(this.box); this.box = null; this.nm = nm; if (src) { const b = this.box = src.clone(); b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); this.grip.add(b); b.traverse(o => { o.castShadow = o.receiveShadow = false; o.layers.set(EYE); }); } }
    if (this.box && a.grab) ride(this.box, new THREE.Vector3(), new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), a.grab); }
  /* 매 프레임: 로봇 자리에 맞춰 부드럽게 */
  move(robot, k) { if (!this.to) return; if (!this.pos) { this.pos = this.to[0].clone(); this.q.copy(this.to[1]); } this.pos.lerp(this.to[0], k); this.q.slerp(this.to[1], k); robot.updateMatrixWorld();
    const c = this.cam; c.position.copy(robot.localToWorld(this.pos.clone())); c.quaternion.copy(robot.quaternion).multiply(this.q); this.top.position.copy(c.position); this.top.quaternion.copy(c.quaternion);
    const op = (this.box ? Math.min(this.arm.open, this.box.userData.size) : this.arm.open) * 1000, gap = (op < 29.9 ? op / 29.9 * 172 : 172 + Math.min(1, (op - 29.9) / 35.1) * 120) * M; this.grip.rotation.z = -(this.arm.p[5] - 500) * 0.24 * Math.PI / 180; this.f[0].position.x = -gap / 2; this.f[1].position.x = gap / 2; }
  /* 큰 화면 구석에 그린 뒤 같은 순간에 옮겨 담음 (그다음 큰 화면이 덮음) */
  shot(renderer, scene, hide, fence) { if (!this.pos || !this.cv.clientWidth) return false; const c = renderer.domElement, pr = renderer.getPixelRatio(), s = Math.min(1, c.width / 640, c.height / 400), w = Math.floor(640 * s), h = Math.floor(400 * s), was = hide.map(o => o.visible);
    hide.forEach(o => { o.visible = false; }); const op = fence.opacity; fence.opacity = 1; this.top.traverse(o => o.layers.enable(EYE)); if (this.f[0].layers.mask !== 1 << EYE) this.f.forEach(o => o.layers.set(EYE));
    renderer.setViewport(0, 0, w / pr, h / pr); renderer.setScissor(0, 0, w / pr, h / pr); renderer.setScissorTest(true); renderer.render(scene, this.cam);
    this.g.drawImage(c, 0, c.height - h, w, h, 0, 0, this.cv.width, this.cv.height);
    renderer.setScissorTest(false); renderer.setViewport(0, 0, c.width / pr, c.height / pr); hide.forEach((o, i) => { o.visible = was[i]; }); fence.opacity = op; return true; }
}
