/* 공개용 (2026-12-29): 관제 서버 없이 3D 시뮬레이터만. ui.js 가 쓰는 이름은 bus.js 와 같게 두고, 로봇에게 줄 동작은 이 화면이 바로 보냄 */
export const on = { load: () => {}, speed: () => {}, ctlSay: () => {}, ctlMsg: () => {}, fail: () => {} };
const sim = new Worker('web/simworker.js'), ch = new MessageChannel();
let n = 0; const wait = new Map();
sim.onmessage = e => { const m = e.data;
  if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.err ? w?.[1](new Error(m.err)) : w?.[0](m.r); }
  else if (m.load !== undefined) { on.load(m.load, m.f); if (!m.load) on.ctlSay('', true); } else if (m.fail) on.fail('시뮬레이터', m.fail); else if (m.speed !== undefined) on.speed(m);
  else if (m.yolo) sim.postMessage({ yolo: { id: m.yolo.id, error: '이 묶음에는 YOLO 모델이 없습니다' } }); };
sim.onerror = e => on.fail('시뮬레이터', e.message || '일꾼이 켜지지 않음');
export const call = (path, body) => new Promise((ok, no) => { const id = ++n; wait.set(id, [ok, no]); sim.postMessage({ id, path, body }); });
export const post = async c => { try { return JSON.parse(await call('/cmd', JSON.stringify(c))); } catch (e) { return { ok: false, text: String(e.message || e) }; } };
const ends = new Map(); let k = 0;
const send = m => ch.port2.postMessage(JSON.stringify(m));
ch.port2.onmessage = e => { const m = JSON.parse(e.data); if (m.done) { ends.get(m.id)?.(m); ends.delete(m.id); } };
export const start = () => { sim.postMessage({ port: ch.port1 }, [ch.port1]); sim.postMessage({ start: 1 }); };
/* 동작 하나를 시키고 끝날 때까지 */
export const act = (no, kind, arg) => new Promise(ok => { const id = ++k; ends.set(id, ok); send({ no, do: 'act', id, kind, arg }); });
export const page = m => { if (m.do === 'drive') send({ no: m.no, do: 'wheel', v: m.v }); };
export class Sock { constructor() { this.readyState = 1; } send() {} close() {} }
export const ctlFetch = async () => new Response(null, { status: 404 });
