/* 관제 3D 지도에 쓰는 로봇 모양 (목업, 2026-12-15)
   LanderPi를 대강 흉내 낸 모양: 메카넘 바퀴 4개, 납작한 몸체, 라이다, 앞 카메라, 5축 팔 + 집게.
   이 파일만 바꾸면 로봇 모양을 갈아 끼울 수 있다. map3d.js 는 아래 약속만 쓴다.

   약속
     makeRobot(THREE, { color, name })  ->  { group, update(r, dt, info) }
       group  : 바닥(y=0)에 놓인 THREE.Group. 앞쪽은 +X, 위쪽은 +Y.
       update : 매 프레임 부름. r 는 관제 목업의 로봇 상태(state, carry, conn, stopped),
                info = { moving: 지금 움직이는지, carryColor: 들고 있는 블록 색(없으면 null) }

   나중에 실제 모양으로 바꿀 때
     - 3D 파일(GLB)을 쓰면 GLTFLoader 로 불러와 group 에 넣고, 바퀴·팔 마디 이름을 찾아 update 에서 돌리면 된다.
     - 필요한 것: 로봇 치수(몸체 길이·폭·높이, 바퀴 지름, 팔 마디 길이), 팔 서보 각도와 화면 각도의 짝, 가능하면 제조사 CAD 또는 직접 만든 GLB. */
export function makeRobot(THREE, { color = 0x22d3ee, name = '' } = {}) {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.25, ...o });
  const dark = M(0x1c2229), mid = M(0x323b45), light = M(0xc9d2db, { roughness: 0.4 }),
        acc = M(color, { emissive: color, emissiveIntensity: 0.35 }), rubber = M(0x0d0f12, { roughness: 0.9, metalness: 0 });
  const box = (w, h, d, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.castShadow = o.receiveShadow = true; return o; };
  const cyl = (r, h, m, seg = 20) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), m); o.castShadow = true; return o; };

  const group = new THREE.Group(), body = new THREE.Group();
  group.add(body);
  const L = 0.26, W = 0.17, WR = 0.04;                       // 몸체 길이·폭, 바퀴 반지름 (m, 대강)

  /* 바퀴: 메카넘 롤러를 비스듬한 줄로 표시 */
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = new THREE.Group();
    const tire = cyl(WR, 0.034, rubber, 24); tire.rotation.x = Math.PI / 2; w.add(tire);
    const hub = cyl(0.016, 0.036, light, 12); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let i = 0; i < 8; i++) {                               // 롤러
      const rl = box(0.008, 0.008, 0.036, mid), a = i / 8 * Math.PI * 2;
      rl.position.set(Math.cos(a) * WR, Math.sin(a) * WR, 0); rl.rotation.set(0, (sx * sz) * 0.6, a); w.add(rl);
    }
    w.position.set(sx * (L / 2 - 0.045), WR, sz * (W / 2 + 0.02));
    group.add(w); wheels.push(w);
  }

  /* 몸체 */
  const chassis = box(L, 0.045, W, dark); chassis.position.y = WR + 0.01; body.add(chassis);
  const stripe = box(L + 0.004, 0.012, W + 0.004, acc); stripe.position.y = WR + 0.0; body.add(stripe);
  const deck = box(L - 0.03, 0.012, W - 0.02, mid); deck.position.y = WR + 0.04; body.add(deck);
  const bat = box(0.09, 0.03, 0.07, M(0x2a62b8)); bat.position.set(-0.05, WR + 0.062, 0); body.add(bat);

  /* 라이다 (뒤쪽 위) */
  const lidarBase = cyl(0.03, 0.02, dark); lidarBase.position.set(-0.085, WR + 0.085, 0); body.add(lidarBase);
  const lidar = cyl(0.026, 0.022, M(0x111418, { metalness: 0.6 })); lidar.position.set(-0.085, WR + 0.105, 0); body.add(lidar);
  const lidarRing = new THREE.Mesh(new THREE.TorusGeometry(0.027, 0.003, 6, 24), acc); lidarRing.rotation.x = Math.PI / 2; lidarRing.position.copy(lidar.position); body.add(lidarRing);

  /* 앞 카메라 (깊이 카메라 모양) */
  const camPole = box(0.012, 0.07, 0.012, mid); camPole.position.set(0.105, WR + 0.08, 0); body.add(camPole);
  const camBody = box(0.025, 0.022, 0.09, dark); camBody.position.set(0.11, WR + 0.12, 0); body.add(camBody);
  for (const z of [-0.025, 0.025]) { const lens = cyl(0.007, 0.004, M(0x0a0a0a, { metalness: 0.9, roughness: 0.2 }), 12); lens.rotation.z = Math.PI / 2; lens.position.set(0.124, WR + 0.12, z); body.add(lens); }

  /* 팔: 밑동(돌기) → 어깨 → 팔꿈치 → 손목 → 집게 */
  const arm = new THREE.Group(); arm.position.set(0.03, WR + 0.05, 0); body.add(arm);
  arm.add(cyl(0.028, 0.02, light));
  const shoulder = new THREE.Group(); shoulder.position.y = 0.02; arm.add(shoulder);
  const up = box(0.022, 0.1, 0.03, light); up.position.y = 0.05; shoulder.add(up);
  const elbow = new THREE.Group(); elbow.position.y = 0.1; shoulder.add(elbow);
  const fore = box(0.02, 0.09, 0.028, light); fore.position.y = 0.045; elbow.add(fore);
  const wrist = new THREE.Group(); wrist.position.y = 0.09; elbow.add(wrist);
  const hand = box(0.03, 0.03, 0.04, dark); hand.position.y = 0.015; wrist.add(hand);
  const fingers = [-1, 1].map(s => { const f = box(0.008, 0.04, 0.008, mid); f.position.set(0, 0.045, s * 0.014); wrist.add(f); return f; });
  const held = box(0.035, 0.035, 0.035, M(0xffffff)); held.position.y = 0.05; held.visible = false; wrist.add(held);
  for (const g of [shoulder, elbow]) { const j = cyl(0.012, 0.034, acc, 12); j.rotation.x = Math.PI / 2; g.add(j); }

  /* 바닥 상태 고리 */
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.19, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.003; group.add(ring);

  /* 팔 자세 (라디안, 마디마다 앞(+X)으로 숙이면 -) */
  const POSE = {
    fold:  { s: 0.25, e: -2.0, w: -0.9 },                      // 접고 다님
    reach: { s: -1.0, e: -1.2, w: -0.94 },                     // 앞 바닥으로 뻗음 (집게가 아래를 봄)
    hold:  { s: -0.3, e: -1.0, w: -0.5 }                       // 들고 다님
  };
  const cur = { ...POSE.fold };
  let t = 0, spin = 0, wheelAng = 0;

  function update(r, dt, info = {}) {
    t += dt;
    const working = r.state === 'picking' || r.state === 'placing';
    const goal = working ? POSE.reach : r.carry ? POSE.hold : POSE.fold;
    const k = 1 - Math.exp(-dt * 4);
    for (const j of ['s', 'e', 'w']) cur[j] += (goal[j] - cur[j]) * k;
    shoulder.rotation.z = cur.s; elbow.rotation.z = cur.e; wrist.rotation.z = cur.w;
    const open = working ? 0.012 + 0.008 * Math.sin(t * 3) : r.carry ? 0.0 : 0.012;
    fingers[0].position.z = -0.006 - open; fingers[1].position.z = 0.006 + open;
    held.visible = !!info.carryColor && !working;
    if (info.carryColor) held.material.color.set(info.carryColor);
    if (info.moving) { wheelAng -= dt * 9; for (const w of wheels) w.rotation.z = wheelAng; }
    if (r.conn && !r.stopped) { spin += dt * 6; lidar.rotation.y = spin; }
    const c = !r.conn ? 0x6b7280 : r.stopped ? 0xef4444 : r.state === 'waiting' ? 0xa78bfa : r.state === 'idle' ? 0x9ca3af : color;
    ring.material.color.set(c);
    ring.material.opacity = r.state === 'waiting' || r.stopped ? 0.35 + 0.35 * Math.abs(Math.sin(t * 3)) : 0.55;
    body.position.y = info.moving ? Math.sin(t * 22) * 0.0015 : 0;
  }
  group.userData.robotName = name;
  return { group, update };
}
