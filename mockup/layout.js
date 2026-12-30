/* 작업장 배치 (관제 지도 · 3D 화면 · 시뮬레이터가 함께 씀)
   ─────────────────────────────────────────────────────────────
   ※ 공용 구역, 놓을 상자, 집을 블록, 로봇 대기 자리는 12/30에 팀장이 정한 배치입니다. 시뮬레이터에서 정한 값이고 잰 값이 아닙니다.
     실제 자리를 재면 이 파일의 숫자만 바꾸면 됩니다. 다른 파일은 고치지 않아도 됩니다.
   - 단위: cm. 기준점은 작업장 울타리 안쪽 왼쪽 위(북서) 모서리. x는 오른쪽(동), y는 아래쪽(남)으로 커짐.
   - 작업장 크기와 바닥: 12월 초 실제 작업장(울타리 안쪽 3.10 m × 2.70 m)과 그 바닥 깔개 그림.
     이전 개인 3D 시뮬레이터(landerpi-sim)와 같은 크기·같은 그림입니다 (그림 1 cm = 2 화소).
   - 놓을 상자·집을 블록은 그 물건의 가운데 자리. 로봇은 공용 구역 쪽으로 reach cm 떨어진 곳에 멈춰 집고 놓습니다.
   - 시뮬레이터 화면의 "배치" 칸에서 숫자를 바꾸면 그 브라우저에서만 바로 써 볼 수 있습니다(파일은 그대로). */
(function () {
  const DEFAULT = {
    name: '2026-12-30 배치 (잰 값 아님)',
    arbitrary: true,
    arena: { w: 310, h: 270, floor: 'arena_mat.jpg', floorPxPerCm: 2 },
    reach: 20,                                     // 물건 가운데에서 로봇이 멈추는 곳까지 (cm)
    zone: { x: 0, y: 126.5, w: 310, h: 45.5 },     // 공용 구역 (한 번에 한 대만 들어감)
    drop: {                                        // 놓을 상자 (공정함), 크기는 가로 w × 깊이 d × 높이 h
      size: { w: 30, d: 22, h: 7 },
      red: { x: 64.5, y: 58.5 }, blue: { x: 141.5, y: 58.5 }, green: { x: 104, y: 58.5 }
    },
    pick: {                                        // 집을 블록 자리 (블록 한 변 3 cm)
      red: { x: 77, y: 200 }, blue: { x: 179, y: 200 }, green: { x: 223, y: 200 }
    },
    reject: { x: 213, y: 56 },                     // 불량함 (노란 상자)
    home: { robot1: { x: 176.5, y: 96 }, robot2: { x: 277, y: 96 } }  // 로봇 대기 자리. 2호기는 초록 수거함 앞(104, 96)에서 옮김(12/30 팀장)
  };

  /* 시뮬레이터 화면에서 바꾼 배치 (이 브라우저에만 저장) */
  const clone = o => JSON.parse(JSON.stringify(o));
  const BASE = JSON.stringify(DEFAULT);   // 저장할 때 같이 적는 기본 배치. 기본 배치가 바뀌면 옛 배치에서 저장한 값은 쓰지 않는다(지우지는 않음)
  let L = clone(DEFAULT), custom = false;
  try {
    const v = JSON.parse(localStorage.getItem('mockLayout') || 'null');
    if (v && typeof v === 'object' && v.base === BASE) {
      const num = (a, b) => (typeof a === 'number' && isFinite(a) ? a : b);
      const pt = (p, d) => ({ x: num(p && p.x, d.x), y: num(p && p.y, d.y) });
      for (const k of ['x', 'y', 'w', 'h']) L.zone[k] = num(v.zone && v.zone[k], L.zone[k]);
      for (const g of ['drop', 'pick']) for (const c of ['red', 'blue', 'green']) L[g][c] = pt(v[g] && v[g][c], L[g][c]);
      for (const r of ['robot1', 'robot2']) L.home[r] = pt(v.home && v.home[r], L.home[r]);
      L.reject = pt(v.reject, L.reject);
      custom = JSON.stringify(L) !== BASE;
    }
  } catch (e) { /* 저장된 값이 이상하면 기본 배치 */ }

  /* 작업장 밖으로 나간 값은 안쪽으로 */
  const A = L.arena, cl = (v, a, b) => Math.min(b, Math.max(a, v));
  const inA = p => { p.x = cl(p.x, 5, A.w - 5); p.y = cl(p.y, 5, A.h - 5); };
  for (const g of ['drop', 'pick']) for (const c of ['red', 'blue', 'green']) inA(L[g][c]);
  for (const r of ['robot1', 'robot2']) inA(L.home[r]);
  inA(L.reject);
  L.zone.x = cl(L.zone.x, 0, A.w - 10); L.zone.y = cl(L.zone.y, 0, A.h - 10);
  L.zone.w = cl(L.zone.w, 10, A.w - L.zone.x); L.zone.h = cl(L.zone.h, 10, A.h - L.zone.y);

  L.custom = custom;
  window.LAYOUT_DEFAULT = DEFAULT;
  window.LAYOUT_BASE = BASE;
  window.LAYOUT = L;
})();
