/* 배터리 칸 (2026-12-29). 두 시뮬레이터가 같이 씀. BATTERY.mount(자리, 보내기, 로봇 번호들) → BATTERY.update([{no, power, busy}]) */
(() => {
  const CSS = `.bt{display:grid;gap:8px;font-size:13px}.bt .r1{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 10px;align-items:center}.bt .r1 b{font-variant-numeric:tabular-nums}
.bt .bar{height:10px;background:#2a313b;border-radius:5px;overflow:hidden}.bt .bar i{display:block;height:100%}.bt .sub{grid-column:1/-1;font-size:12px;color:#9fb0c4;font-variant-numeric:tabular-nums}
.bt .opt{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;font-size:12.5px}.bt .opt select{max-width:100%}.bt .msg{font-size:12.5px;color:#fecaca;background:#3b1114;border:1px solid #b91c1c;border-radius:6px;padding:6px 9px}.bt .msg[hidden]{display:none}
.bt button.go{background:#15803d;border-color:#22c55e;color:#fff;font-weight:700}`;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const COL = { ok: '#22c55e', warn: '#f59e0b', empty: '#ef4444' };
  let post, box, rows = {}, speed, limit, auto, msg, wait = {};
  const both = c => Promise.all(Object.keys(rows).map(no => post({ ...c, robot: +no })));
  const pick = (label, opts, title, f) => { const l = el('label', '', label + ' '), s = el('select'); for (const [v, t] of opts) { const o = el('option', '', t); o.value = v; s.append(o); } s.title = title; s.onchange = () => { f(s.value); s.blur(); }; l.append(s); return [l, s]; };
  globalThis.BATTERY = {
    mount(host, send, nos = [1]) {
      post = send; rows = {}; const st = el('style'); st.textContent = CSS; box = el('div', 'bt'); host.append(st, box);
      for (const no of nos) { const r = el('div', 'r1'), v = el('b'), bar = el('div', 'bar'), i = el('i'), b = el('button', '', '완충'), sub = el('div', 'sub'); bar.append(i); b.onclick = () => { post({ type: 'charge', robot: no }); b.blur(); };
        b.title = '배터리를 8.39 V로 채웁니다'; r.append(v, bar, b, sub); box.append(r); rows[no] = { v, i, b, sub, name: nos.length > 1 ? `${no}호기 ` : '' }; }
      const o = el('div', 'opt'), [l1, s1] = pick('닳는 빠르기', [[1, '실제처럼'], [5, '5배'], [20, '20배'], [60, '60배']], '전압이 처지는 크기는 그대로이고 닳는 시간만 빨라집니다', x => both({ type: 'batt_speed', x: +x }));
      const [l2, s2] = pick('팔 작업 하한', [['7.0', '7.0 V (시험)'], ['7.6', '7.6 V (실제 로봇)']], '이보다 낮으면 집기와 놓기를 시작하지 않습니다. 시뮬레이터에서만 바뀝니다', v => both({ type: 'batt_arm_min', v: +v }));
      const l3 = el('label', '', ' 다 되면 저절로 완충'); auto = el('input'); auto.type = 'checkbox'; l3.prepend(auto); speed = s1; limit = s2; o.append(l1, l2, l3); msg = el('div', 'msg'); msg.hidden = true; msg.setAttribute('role', 'status'); box.append(msg, o); return o;
    },
    update(list) {
      const low = [];
      for (const { no, power: p, busy } of list) { const r = rows[no]; if (!r || !p) continue; const c = COL[p.level];
        r.v.textContent = `${r.name}${p.v.toFixed(2)} V`; r.v.style.color = c; r.i.style.width = p.pct + '%'; r.i.style.background = c; r.b.classList.toggle('go', p.level === 'empty');
        r.sub.textContent = p.level === 'empty' ? '7.0 V 아래입니다. 자동 이동과 팔 작업이 막힙니다' : `7.0 V까지 가만히 두면 약 ${Math.round(p.left / p.speed)}분` + (p.sag >= 0.02 ? ` · 힘쓰는 중 ${p.sag.toFixed(2)} V 처짐` : '') + (p.arm_ok ? '' : ` · ${p.arm_min.toFixed(1)} V 아래라 팔 작업 막힘`);
        if (document.activeElement !== speed) speed.value = p.speed; if (document.activeElement !== limit) limit.value = p.arm_min.toFixed(1);
        if (p.level === 'empty') { low.push(r.name.trim() || '로봇'); if (auto.checked && !busy && !p.forced) { wait[no] ??= Date.now(); if (Date.now() - wait[no] > 2500) { wait[no] = Date.now(); post({ type: 'charge', robot: no }); } } } else wait[no] = undefined; }
      msg.hidden = !low.length; const t = low.join('와 ') + ' 배터리가 다 됐습니다. 완충을 눌러 주세요.'; if (msg.textContent !== t) msg.textContent = t;
    },
    empty: list => list.some(r => r.power?.level === 'empty' && !r.power.forced),      // E6 이 잠깐 낮춘 것은 다 된 것으로 치지 않음
  };
})();
