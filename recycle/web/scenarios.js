/* 공개용 (2026-12-29): 관제가 없어서 시나리오는 없고, 블록 하나 옮기기만 차례로 시킴. 통로는 한 번에 한 대씩 */
import { act } from './bus.js';
const KO = { blocked: '길이 막힘', grasp_fail: '집기 실패', not_found: '물건을 못 찾음', stopped: '멈춤' };
export const word = w => KO[w] || w || '';
export const SCEN = [];
const PLACE = { 'red cube': 'red box', 'green cube': 'green box', 'plain cube': 'blue box', 'blue cube': 'reject box' };
let road = Promise.resolve();                        /* 통로 차례 */
const alone = f => { const r = road.then(f); road = r.catch(() => {}); return r; };
export class Runner {
  constructor(io) { this.io = io; this.say = () => {}; this.human = () => false; this.n = 0; this.q = {}; for (const no of [1, 2]) this.q[no] = { no, ready: true, ctrl: 'local', stop: [], task: null, steps: [], step: 0, waiting: false, temp: 0 }; }
  onUi() {} onAgent() {} r(no) { return this.q[no]; } async ui() {}
  sleep(s) { return new Promise(ok => setTimeout(ok, s * 1000)); }
  async task(no, item) { const q = this.q[no], to = PLACE[item]; if (q.task) throw new Error('하던 일이 끝난 뒤에 시켜 주세요');
    q.task = '옮기기 ' + (++this.n); q.steps = [`move('${item}')`, `pick('${item}')`, `move('${to}')`, `place('${to}')`]; q.step = 0; this.go(q, item, to); return q.task; }
  async go(q, item, to) { const S = document.getElementById('say'); let bad = null; const id = q.task;
    for (const [i, [kind, arg]] of [['move', item], ['pick', item], ['move', to], ['place', to]].entries()) { q.step = i; q.waiting = kind === 'move';
      const run = () => { q.waiting = false; return q.task === id ? act(q.no, kind, arg) : { ok: false, code: 'stopped' }; }; const r = await (kind === 'move' ? alone(run) : run()); if (!r.ok) { bad = r.code || 'stopped'; break; } }
    if (q.task === id) { q.task = null; q.waiting = false; S.textContent = `${q.no}호기: ` + (bad ? `옮기지 못했습니다 (${word(bad)})` : '블록을 옮겼습니다'); } }
  async reset() { for (const q of Object.values(this.q)) { q.task = null; q.waiting = false; } await this.io.sim({ type: 'scen_reset', mix: true }); await this.sleep(2.5); }
}
