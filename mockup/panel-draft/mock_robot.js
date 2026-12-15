/* 모의 로봇 (2026-12-09)
   주소 끝에 ?mock=1 을 붙여 패널을 열면, 실제 로봇 대신 이 파일이 rosbridge 인 척합니다.
   - 패널의 통신 코드(Bridge)는 그대로 둡니다. WebSocket 만 가짜로 바꿉니다.
   - 로봇에는 아무 것도 보내지 않습니다. 네트워크 연결을 만들지 않습니다.
   흉내 내는 것: 바퀴(cmd_vel → 위치), 라이다(3m x 3m 방 + 상자 2개), 배터리, 카메라 그림,
                 서보 위치, /panel/robot_cmd 의 조회 명령(ping 등), /rosapi/topics.
   흉내 내지 않는 것: SLAM 맵, 자동 탐색, 집기·놓기, AI. 이 명령들은 "모의 모드에서는 하지 않음" 으로 답합니다. */
(function () {
  'use strict';
  const MOCK = new URLSearchParams(location.search).get('mock') === '1';
  window.PANEL_MOCK = MOCK;
  if (!MOCK) return;

  const RealWS = window.WebSocket;
  const ROOM = 1.5;                                   // 방 반쪽 길이 (m)
  const BOXES = [{ x: 0.8, y: 0.6, r: 0.12 }, { x: -0.7, y: -0.5, r: 0.12 }];
  const world = { x: 0, y: 0, th: 0, vx: 0, vy: 0, wz: 0, lastCmd: 0, mv: 7900, t0: Date.now(),
                  servo: { 1: 497, 2: 728, 3: 122, 4: 97, 5: 500, 10: 149 }, estop: false,
                  now: { 1: 497, 2: 728, 3: 122, 4: 97, 5: 500, 10: 149 }, temp: { 1: 27, 2: 31, 3: 33, 4: 28, 5: 25, 10: 26 },
                  jam: {}, hold: {} };                // jam: 화면 시험용. 예) __mockWorld.jam[4] = 1 이면 손목이 안 움직임
  window.__mockWorld = world;

  function rayDist(ox, oy, ang) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let best = 12;
    if (dx > 1e-6) best = Math.min(best, (ROOM - ox) / dx);
    if (dx < -1e-6) best = Math.min(best, (-ROOM - ox) / dx);
    if (dy > 1e-6) best = Math.min(best, (ROOM - oy) / dy);
    if (dy < -1e-6) best = Math.min(best, (-ROOM - oy) / dy);
    for (const b of BOXES) {
      const fx = ox - b.x, fy = oy - b.y;
      const bq = fx * dx + fy * dy, c = fx * fx + fy * fy - b.r * b.r, disc = bq * bq - c;
      if (disc >= 0) { const t = -bq - Math.sqrt(disc); if (t > 0.02) best = Math.min(best, t); }
    }
    return best;
  }
  function step(dt) {
    if (Date.now() - world.lastCmd > 600) { world.vx = world.vy = world.wz = 0; }   // 명령이 끊기면 멈춤 (실제 컨트롤러 흉내)
    const c = Math.cos(world.th), s = Math.sin(world.th);
    let nx = world.x + (world.vx * c - world.vy * s) * dt, ny = world.y + (world.vx * s + world.vy * c) * dt;
    const lim = ROOM - 0.15;
    nx = Math.max(-lim, Math.min(lim, nx)); ny = Math.max(-lim, Math.min(lim, ny));
    for (const b of BOXES) { if (Math.hypot(nx - b.x, ny - b.y) < b.r + 0.15) { nx = world.x; ny = world.y; } }
    world.x = nx; world.y = ny; world.th += world.wz * dt;
    world.mv = Math.max(6900, 7900 - (Date.now() - world.t0) / 1000 * 0.5);          // 30분에 0.9V 쯤 내려감
  }
  let cam = null;
  function cameraJpeg() {
    if (!cam) { cam = document.createElement('canvas'); cam.width = 480; cam.height = 300; }
    const g = cam.getContext('2d');
    g.fillStyle = '#20303a'; g.fillRect(0, 0, 480, 300);
    g.fillStyle = '#31424d'; g.fillRect(0, 170, 480, 130);
    const cols = ['#d33', '#3a6', '#36c'];
    for (let i = 0; i < 3; i++) {                     // 방향에 따라 옆으로 흐르는 색 상자 (보이는 척만 함)
      const a = ((i * 2.1 - world.th) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
      if (Math.abs(a) < 0.6) { g.fillStyle = cols[i]; g.fillRect(240 + a * 400 - 18, 150, 36, 36); }
    }
    g.fillStyle = '#fff'; g.font = '14px sans-serif';
    g.fillText('모의 카메라 (실제 영상 아님)', 12, 22);
    g.fillText(`x ${world.x.toFixed(2)}  y ${world.y.toFixed(2)}  방향 ${(world.th * 180 / Math.PI).toFixed(0)}°`, 12, 42);
    return cam.toDataURL('image/jpeg', 0.6).split(',')[1];
  }

  class FakeRosWS {
    constructor(url) {
      this.url = url; this.readyState = 0; this.subs = new Map(); this.timers = [];
      this.onopen = this.onclose = this.onmessage = this.onerror = null;
      setTimeout(() => { if (this.readyState !== 0) return; this.readyState = 1; if (this.onopen) this.onopen({}); this._start(); }, 150);
    }
    _emit(o) { if (this.readyState === 1 && this.onmessage) this.onmessage({ data: JSON.stringify(o) }); }
    _pub(topic, msg) { if (this.subs.has(topic)) this._emit({ op: 'publish', topic, msg }); }
    _start() {
      let last = performance.now();
      this.timers.push(setInterval(() => { const n = performance.now(); step((n - last) / 1000); last = n; }, 50));
      this.timers.push(setInterval(() => this._pub('/ros_robot_controller/battery', { data: Math.round(world.mv) }), 1000));
      this.timers.push(setInterval(() => {
        const n = 360, ranges = new Array(n);
        for (let i = 0; i < n; i++) ranges[i] = +rayDist(world.x, world.y, world.th + (i / n) * 2 * Math.PI).toFixed(3);
        this._pub('/scan', { header: { frame_id: 'lidar_frame' }, angle_min: 0, angle_max: 2 * Math.PI, angle_increment: 2 * Math.PI / n,
                             range_min: 0.05, range_max: 12, ranges, intensities: [] });
      }, 200));
      this.timers.push(setInterval(() => {                // 서보 보호 프로그램(servo_guard.py)이 보내는 값 흉내
        const N = { 1: '밑동', 2: '어깨', 3: '팔꿈치', 4: '손목', 5: '손목 회전', 10: '그리퍼' }, servos = {}, w = world;
        for (const i in N) {
          if (!w.jam[i]) w.now[i] += (w.servo[i] - w.now[i]) * 0.7;
          const stuck = w.jam[i] && Math.abs(w.servo[i] - w.now[i]) > 30;
          w.hold[i] = stuck ? (w.hold[i] || 0) + 1 : 0;
          w.temp[i] += stuck && w.hold[i] < 6 ? 3 : (27 - w.temp[i]) * 0.02;
          const st = w.temp[i] >= 65 ? 'hot' : w.hold[i] >= 6 ? 'stall' : w.temp[i] >= 55 ? 'warm' : 'ok';
          servos[i] = { name: N[i], pos: Math.round(w.now[i]), target: w.servo[i], temp: Math.round(w.temp[i]), state: st, left: st === 'stall' ? 6 : null };
        }
        this._pub('/panel/servo_guard', { data: JSON.stringify({ t: Date.now() / 1000, period: 1, gate: true, servos, events: [] }) });
      }, 1000));
      this.timers.push(setInterval(() => this._pub('/panel/camera/compressed', { format: 'jpeg', data: cameraJpeg() }), 200));
    }
    send(raw) {
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (m.op === 'subscribe') this.subs.set(m.topic, true);
      else if (m.op === 'unsubscribe') this.subs.delete(m.topic);
      else if (m.op === 'publish') this._onPublish(m.topic, m.msg || {});
      else if (m.op === 'call_service') this._onCall(m);
    }
    _onPublish(topic, msg) {
      if (topic === '/controller/cmd_vel') {
        const l = msg.linear || {}, a = msg.angular || {};
        world.vx = +l.x || 0; world.vy = +l.y || 0; world.wz = +a.z || 0; world.lastCmd = Date.now();
      } else if (topic === '/ros_robot_controller/bus_servo/set_position') {
        for (const p of (msg.position || [])) world.servo[p.id] = p.position;
      } else if (topic === '/panel/robot_cmd') {
        let c; try { c = JSON.parse(msg.data); } catch { return; }
        const READ = { ping: '모의 로봇 응답', blocks_list: '[]', map_list: '[]', pos_list: '[]' };
        const ok = Object.prototype.hasOwnProperty.call(READ, c.action);
        setTimeout(() => this._pub('/panel/robot_cmd_result', { data: JSON.stringify({ id: c.id, ok,
          msg: ok ? READ[c.action] : `모의 모드에서는 '${c.action}' 을(를) 하지 않습니다 (실제 로봇에 연결해야 합니다)` }) }), 120);
      } else if (this.subs.has(topic)) {
        setTimeout(() => this._pub(topic, msg), 10);     // 패널끼리 주고받는 토픽(조작 권한 등)은 그대로 되돌려 줌
      }
    }
    _onCall(m) {
      if (m.service === '/rosapi/topics') {
        const topics = ['/controller/cmd_vel', '/scan', '/ros_robot_controller/battery', '/panel/camera/compressed',
                        '/ros_robot_controller/bus_servo/set_position', '/panel/robot_cmd', '/panel/robot_cmd_result', '/panel/heartbeat'];
        const types = ['geometry_msgs/msg/Twist', 'sensor_msgs/msg/LaserScan', 'std_msgs/msg/UInt16', 'sensor_msgs/msg/CompressedImage',
                       'ros_robot_controller_msgs/msg/ServosPosition', 'std_msgs/msg/String', 'std_msgs/msg/String', 'std_msgs/msg/String'];
        return this._emit({ op: 'service_response', id: m.id, result: true, values: { topics, types } });
      }
      this._emit({ op: 'service_response', id: m.id, result: false, values: '모의 모드에는 없는 서비스입니다: ' + m.service });
    }
    close() {
      if (this.readyState === 3) return;
      this.readyState = 3; this.timers.forEach(clearInterval); this.timers = [];
      if (this.onclose) this.onclose({});
    }
  }
  FakeRosWS.CONNECTING = 0; FakeRosWS.OPEN = 1; FakeRosWS.CLOSING = 2; FakeRosWS.CLOSED = 3;

  // rosbridge 주소(…:9090)로 가는 연결만 가짜로 바꿉니다. 다른 WebSocket 은 그대로 둡니다.
  window.WebSocket = function (url, protocols) {
    if (/:9090(\/|$)/.test(String(url))) return new FakeRosWS(url);
    return protocols === undefined ? new RealWS(url) : new RealWS(url, protocols);
  };
  Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
})();
