/* 내 할 일 창 (site/team/my-todo.js)
   내 자리의 급한 일, 곧 할 일, 모두 함께 할 일, 진도를 창으로 띄운다. 할 일은 진행도 탭과 같은 자료(data.json)를 쓴다.
   - 자리는 GitHub로 로그인하면 DB의 명단이 알려 준다(quiz-cloud.js 의 teamLogin). 로그인하지 않고 자리만 골라도 된다.
   - 누가 어느 자리인지(GitHub 아이디와 자리)는 공개되므로 이 파일에 적지 않는다.
   - 저절로 뜨는 것은 자리를 아는 브라우저에서 하루 한 번이다. 그 밖에는 오른쪽 아래 단추로 연다. */
(() => {
  const SEAT = "robotTeamMySeat", SEEN = "robotTeamTodoSeen", TOP = 5;
  const get = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) {} };
  const back = new URLSearchParams(location.search);
  let seat = get(SEAT), on = false, fresh = false, note = "", wantOpen = false, checked = false;
  try { wantOpen = sessionStorage.getItem("robotTeamLoginFrom") === "todo" && (back.has("code") || back.has("error")); } catch (e) {}
  if (wantOpen && back.has("error")) note = "로그인하지 못했습니다. 다시 눌러 주세요.";

  const css = document.createElement("style");
  css.textContent = `
#myBtn{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:30;min-height:46px;padding:10px 18px;border-radius:99px;font-weight:600;box-shadow:0 4px 16px rgba(0,0,0,.22)}
#myBtn b{display:inline-block;min-width:22px;margin-left:6px;padding:0 7px;border-radius:99px;background:var(--bad);color:var(--panel);font-size:13px;text-align:center}
#myTodo{width:min(620px,calc(100vw - 24px));max-width:none;max-height:min(86vh,820px);max-height:min(86dvh,820px);padding:0;border:1px solid var(--line);border-radius:14px;background:var(--panel);color:var(--ink);overscroll-behavior:contain}
#myTodo::backdrop{background:rgba(8,18,23,.55)}
#myTodo .mh{position:sticky;top:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;background:var(--panel);border-bottom:1px solid var(--line)}
#myTodo .mh h2{margin:0;font-size:20px;line-height:1.35}
#myTodo .mh h2:focus{outline:none}
#myTodo .mb{padding:14px 20px 20px}
#myTodo .mb h3{margin:20px 0 0;font-size:16px}
#myTodo .mb>p{margin:0 0 10px}
#myTodo li p{margin:0}
#myTodo summary{cursor:pointer;margin-top:10px;font-size:14px;color:var(--steel)}
#myTodo .seats{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}
#myTodo .seats .btn,#myTodo .mf .btn,#myTodo .mh .btn{min-height:44px}
#myTodo .mf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:20px;padding-top:14px;border-top:1px solid var(--line)}
@media print{#myBtn{display:none}}`;
  document.head.append(css);

  const btn = document.createElement("button"), dlg = document.createElement("dialog");
  btn.type = "button"; btn.id = "myBtn"; btn.className = "btn";
  dlg.id = "myTodo"; dlg.setAttribute("aria-labelledby", "myTitle");
  document.body.append(btn, dlg);

  const parts = m => String(m.role || "").split(" · ");
  const seatOf = m => parts(m)[0] === "부팀장" ? parts(m)[1] : parts(m)[0];
  const mine = () => AUTO && seat ? AUTO.members.find(m => parts(m).includes(seat)) : null;
  const nextWork = d => { do d = addDays(d, 1); while (!isWork(d)); return d; };
  const gap = d => Math.round((new Date(d + "T00:00:00Z") - new Date(DATA.today + "T00:00:00Z")) / 864e5);

  /* 내 기준의 상태. "모두 함께" 할 일은 남이 체크해도 내 것은 남아 있어야 하므로 내 기록만 본다 */
  function state(t, m){
    if (t.owner !== "all") return taskState(t, AUTO);
    if (t.status === "merged") return "ok";
    const L = (AUTO.memberLogs || {})[m.id] || {};
    return t.status === "done" || (L.done || []).some(x => x.task === t.id) ? "done" : (L.doing || []).includes(t.id) ? "doing" : "todo";
  }
  function sorted(m){
    const soon = nextWork(DATA.today), end = addDays(weekRange(DATA.today)[1], 7), out = {hot:[], next:[], all:[], later:0, wait:0, urgent:0};
    AUTO.tasks.filter(t => t.owner === m.id || t.owner === "all").forEach(t => {
      const s = state(t, m); if (s === "ok") return; if (s === "done"){ out.wait++; return; }
      const hot = !!t.due && t.due <= soon;
      if (hot) out.urgent++;
      if (!hot && !(t.due && t.due <= end) && s !== "doing") out.later++;
      else (t.owner === "all" ? out.all : hot ? out.hot : out.next).push(t);
    });
    /* 오늘·다음 작업일이 기한인 것 → 지난 것(최근 것부터) → 그 뒤(가까운 것부터) */
    const rank = t => !t.due || t.due > soon ? 2 : t.due < DATA.today ? 1 : 0;
    const by = (a, b) => rank(a) - rank(b) || String(a.due || "9").localeCompare(String(b.due || "9")) * (rank(a) === 1 ? -1 : 1);
    [out.hot, out.next, out.all].forEach(l => l.sort(by));
    return out;
  }
  function item(t, m){
    const s = state(t, m), d = t.due ? gap(t.due) : null, L = (AUTO.memberLogs || {})[m.id] || {}, stop = (L.blocked || []).find(b => b.task === t.id);
    const when = d === null ? "" : d < 0 ? `<span class="pill bad">${-d}일 지남</span>` : d === 0 ? '<span class="pill sig">오늘까지</span>' : d === 1 ? '<span class="pill sig">내일까지</span>' : `<span class="pill">${d}일 남음</span>`;
    return `<li class="st-${s}"><span class="bx" aria-hidden="true">${BOX[s]}</span><div><p>${esc(t.title)}</p>
      ${when} ${s === "doing" ? '<span class="pill warn">하는 중</span>' : ""} <span class="sub2">${esc(t.id)}${t.due ? " · 기한 " + fmtMD(t.due) : ""}</span>
      ${stop ? `<div class="sub2"><span class="pill bad">막힘</span> ${esc(stop.why)}</div>` : ""}</div></li>`;
  }
  function block(title, list, m, empty){
    if (!list.length) return empty ? `<h3>${title}</h3><p class="small muted" style="margin:6px 0 0">${empty}</p>` : "";
    const ul = l => `<ul class="ck">${l.map(t => item(t, m)).join("")}</ul>`, rest = list.slice(TOP);
    return `<h3>${title} <span class="muted small">${list.length}개</span></h3>${ul(list.slice(0, TOP))}${rest.length ? `<details><summary>나머지 ${rest.length}개 보기</summary>${ul(rest)}</details>` : ""}`;
  }
  function head(t){ return `<div class="mh"><h2 id="myTitle" tabindex="-1">${t}</h2><button type="button" class="btn ghost" data-m="close">닫기</button></div>`; }
  function draw(){
    const m = mine(), o = m && sorted(m);
    btn.innerHTML = `내 할 일${o && o.urgent ? `<b aria-label="급한 일 ${o.urgent}개">${o.urgent}</b>` : ""}`;
    const msg = note ? `<p class="small" role="status">${esc(note)}</p>` : "", login = window.teamLogin && !on ? `<button type="button" class="btn" data-m="in">GitHub로 로그인</button>` : "";
    if (!m){
      dlg.innerHTML = head("내 할 일") + `<div class="mb">${msg}
        ${login ? `<p>로그인해 두면 내 자리의 급한 일과 진도를 하루 한 번 먼저 보여 줍니다. GitHub 메일과 프로필은 로그인 서버에 저장됩니다.</p>${login}<h3>로그인하지 않고 자리만 고르기</h3>` : `<h3 style="margin-top:0">내 자리 고르기</h3>`}
        <div class="seats">${(AUTO ? AUTO.members : []).map(x => `<button type="button" class="btn ghost" data-seat="${esc(seatOf(x))}">${esc(seatOf(x))}${x.nm ? " " + esc(x.nm) : ""}</button>`).join("")}</div>
        <p class="small muted" style="margin:10px 0 0">고른 자리는 이 브라우저에만 남습니다.</p>${on ? `<div class="mf"><button type="button" class="btn ghost" data-m="out">로그아웃</button></div>` : ""}</div>`;
      return;
    }
    const all = AUTO.tasks.filter(t => t.owner === m.id), ph = (AUTO.phases || []).find(p => DATA.today <= p.end), now = ph ? all.filter(t => t.phase === ph.id) : [];
    const line = (name, l) => { const s = score(l, AUTO); return `<div style="margin-top:8px"><div class="small"><b>${esc(name)}</b> 확인됨 ${s.ok}% · 본인 체크까지 ${s.self}% <span class="muted">(할 일 ${s.n}개)</span></div>${bar(s)}</div>`; };
    const R = DATA.roles, r = DATA.today <= R.until && R.rows.find(x => parts(m).includes(x.who));
    dlg.innerHTML = head(`${esc(seatOf(m))}${m.nm ? " " + esc(m.nm) : ""}의 할 일`) + `<div class="mb">${msg}
      ${AUTO_FROM === "snapshot" ? `<div class="note2">최신 자료를 읽지 못해 ${esc(AUTO.generated)} 저장본을 보여 줍니다. 지금과 다를 수 있습니다.</div>` : ""}
      ${line("내 진도", all)}${now.length ? line(ph.name + " 단계", now) : ""}
      ${r ? `<h3>${fmtMD(R.date)}에 나눈 일</h3><ul class="pts small">${r.now.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${block("급한 일", o.hot, m, "기한이 지났거나 다음 작업일까지인 일이 없습니다.")}
      ${block("모두 함께 할 일", o.all, m)}
      ${block("곧 할 일", o.next, m)}
      <p class="small muted" style="margin:16px 0 0">${[o.wait ? `체크하고 팀장 확인을 기다리는 일 ${o.wait}개.` : "", o.later ? `그 뒤의 할 일 ${o.later}개.` : "", `계획표 ${esc(AUTO.generated)} 기준입니다. 이미 끝낸 일이 보이면 <code>/evening</code>으로 체크해 주세요.`].filter(Boolean).join(" ")}</p>
      <div class="mf"><a href="#progress" data-m="go">진행도에서 전체 보기</a><span style="flex:1"></span>${on ? `<button type="button" class="btn ghost" data-m="out">로그아웃</button>` : `<button type="button" class="btn ghost" data-m="change">자리 바꾸기</button>${login}`}</div></div>`;
  }
  function open(){ draw(); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $("#myTitle").focus(); if (mine()) put(SEEN, DATA.today); }
  /* 새 자료를 받은 뒤에만 저절로 연다. 옛 저장본으로 띄우면 끝난 일이 급한 일로 보인다 */
  function auto(){ draw(); if (fresh && !dlg.open && (!wantOpen || checked) && (wantOpen || (mine() && get(SEEN) !== DATA.today))){ wantOpen = false; open(); } }

  btn.onclick = open;
  dlg.addEventListener("click", async e => {
    if (e.target === dlg) return dlg.close();   // 창 바깥을 누르면 닫힌다
    const s = e.target.closest("[data-seat]"), b = e.target.closest("[data-m]"), k = b && b.dataset.m;
    if (s){ seat = s.dataset.seat; put(SEAT, seat); note = ""; return open(); }
    if (k === "close" || k === "go") dlg.close();
    else if (k === "change"){ seat = ""; put(SEAT, ""); note = ""; open(); }
    else if (k === "in"){ b.disabled = true; if (!await teamLogin.signIn()){ note = "로그인 서버에 연결하지 못했습니다. 자리만 골라서 볼 수 있습니다."; draw(); } }
    else if (k === "out"){ b.disabled = true; await teamLogin.signOut(); }
  });
  document.addEventListener("teamdata", () => { fresh = AUTO_FROM !== "snapshot"; if (dlg.open) return; auto(); });
  document.addEventListener("teamlogin", async e => {
    const was = on; on = e.detail.on; checked = true;
    if (on){
      const a = await teamLogin.seat().catch(() => ({seat:"", sure:false}));
      if (a.seat){ seat = a.seat; put(SEAT, seat); note = ""; }
      else if (a.sure && !seat) note = "아직 팀원 명단에 없는 계정입니다. 팀장에게 GitHub 아이디를 알려 주세요. 그동안은 자리를 골라 볼 수 있습니다.";
      else if (!seat) note = "로그인했지만 자리를 아직 읽지 못했습니다. 한 번만 골라 주세요.";
    } else if (was){ seat = ""; put(SEAT, ""); note = "로그아웃했습니다."; }
    if (dlg.open){ draw(); $("#myTitle").focus({preventScroll:true}); } else auto();
  });
  draw();
})();
