/* 시험 기록 모으기 (site/team/quiz-cloud.js)
   GitHub로 로그인한 팀원의 끝낸 회차(항목, 단계, 맞힌 수, 걸린 시간, 푼 시각)를 시험 전용 DB로 보낸다.
   url 이나 key 가 비어 있으면 아무것도 나오지 않고, 시험은 지금처럼 이 브라우저에만 남는다.
   key 에는 공개용 키(sb_publishable_ 로 시작)만 넣는다. sb_secret_ 키와 비밀번호는 절대 넣지 않는다.
   누가 무엇을 볼 수 있는지는 DB의 접근 규칙(RLS)이 정한다. 화면에서 숨기는 것으로 막지 않는다. */
const QUIZ_CLOUD = {url:"https://rjtndgavbuhwdslgdqsh.supabase.co", key:"sb_publishable_O1fFaGTNeeBJflOFXWt0CA_YqwzucxL"};
(() => {
  const {url, key} = QUIZ_CLOUD;
  if (!url || !/^sb_publishable_/.test(key) || !/(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) return;
  const LIB = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/dist/umd/supabase.js";
  const SRI = "sha384-FwcSWLQVADltHPNUvAcFYVAWQOxfo21+ooyn1d4/w2k41CctUzs4Fn9o3nO11RE7";
  const back = new URLSearchParams(location.search), box = document.createElement("div");
  const FROM = "robotTeamLoginFrom";   // 로그인을 누른 곳(todo = 내 할 일 창, control = control/ 관제 판, study = study/ 학습 노트). 돌아왔을 때 그 자리를 다시 연다
  let sb = null, me = null, rows = [], note = "", started = null, busy = false;
  box.className = "card"; box.style.marginBottom = "12px"; box.id = "cloudBox"; box.hidden = true;
  $("#lvMsg").before(box);
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  const waiting = () => qs.rec.filter(r => !r.up);
  function draw(){
    const msg = note ? `<p class="small" role="status" style="margin:8px 0 0">${esc(note)}</p>` : "";
    if (!me){ box.innerHTML = `<b>팀 기록에 남기기</b> <span class="small muted">로그인하지 않아도 시험은 그대로 풀 수 있습니다. 로그인하면 끝낸 회차의 점수와 시각이 팀 기록에 남고 팀장이 볼 수 있습니다. GitHub 메일과 프로필은 로그인 서버에 저장됩니다.</span>
      <div class="quizbar" style="margin:10px 0 0"><button type="button" class="btn" data-c="in"${sb ? "" : " disabled"}>GitHub로 로그인</button></div>${msg}`; return; }
    const w = waiting().length, seats = [...new Set(rows.map(r => r.seat))], many = seats.length > 1, p = r => Math.round(r.correct / r.total * 100);
    const sum = many ? `<h3>자리별 정답률</h3><div class="tscroll"><table id="cloudSeats"><thead><tr><th>자리</th><th>푼 회차</th><th>평균</th><th>마지막으로 푼 때</th></tr></thead><tbody>${seats.sort().map(s => { const a = rows.filter(r => r.seat === s), ok = a.reduce((n, r) => n + r.correct, 0), all = a.reduce((n, r) => n + r.total, 0); return `<tr><td>${esc(s)}</td><td>${a.length}번</td><td>${Math.round(ok / all * 100)}%</td><td class="mono">${fmtAt(a[0].done_at)}</td></tr>`; }).join("")}</tbody></table></div>` : "";
    const list = rows.length ? `<h3 style="margin-top:14px">${many ? "팀 전체 회차" : "내 회차"} (최근 ${rows.length}개)</h3><div class="tscroll" style="max-height:340px;overflow:auto"><table id="cloudRows"><thead><tr><th>푼 때</th>${many ? "<th>자리</th>" : ""}<th>항목</th><th>단계</th><th>정답률</th><th>걸린 시간</th></tr></thead><tbody>${rows.map(r => `<tr><td class="mono">${fmtAt(r.done_at)}</td>${many ? `<td>${esc(r.seat)}</td>` : ""}<td>${esc((subOf(r.subject) || [])[1] || r.subject)}</td><td>${LVN[r.level] || r.level}</td><td>${p(r)}% (${r.correct}/${r.total})</td><td>${fmtDur(r.seconds)}</td></tr>`).join("")}</tbody></table></div>` : `<p class="small muted" style="margin:8px 0 0">아직 팀 기록에 남은 회차가 없습니다.</p>`;
    box.innerHTML = `<b>팀 기록에 연결됨</b> <span class="small muted">끝낸 회차는 저절로 보냅니다.</span>
      <div class="quizbar" style="margin:10px 0 0">${w ? `<button type="button" class="btn" data-c="send">이 브라우저의 지난 기록 ${w}개 보내기</button>` : ""}<button type="button" class="btn ghost" data-c="out">로그아웃</button></div>${msg}
      <details style="margin-top:10px"${box.querySelector("details[open]") ? " open" : ""}><summary>팀 기록 보기</summary>${sum}${list}</details>`;
  }
  function why(e){
    if (e && (e.code === "42501" || e.code === "23502")) return "아직 팀원 명단에 없는 계정입니다. 팀장에게 GitHub 아이디를 알려 주세요. 기록은 이 브라우저에 남아 있습니다.";
    return "팀 기록에 연결하지 못했습니다. 기록은 이 브라우저에 남아 있으니 나중에 다시 보내면 됩니다.";
  }
  async function load(){
    const {data, error} = await sb.from("quiz_run").select("user_id,seat,subject,level,total,correct,seconds,done_at").order("done_at", {ascending:false}).limit(500);
    if (error){ note = why(error); return draw(); }
    rows = data;
    /* 다른 기기에서 통과한 단계도 연다 */
    let more = false;
    rows.filter(r => r.user_id === me.id && r.correct >= Math.ceil(r.total * PASS) && subOf(r.subject)).forEach(r => { const p = qs.pass[r.subject] = qs.pass[r.subject] || {}; if (!p[r.level]){ p[r.level] = 1; more = true; } });
    if (more){ saveQuiz(); drawQuizBar(); }
    draw();
  }
  async function send(list){
    if (!me || !list.length || busy) return;
    busy = true;
    list.forEach(r => { if (!r.id) r.id = uuid(); });
    saveQuiz();
    const {error} = await sb.from("quiz_run").upsert(list.map(r => ({run_id:r.id, subject:r.s, level:r.l, total:r.n, correct:r.ok, seconds:Math.min(Math.max(r.d || 0, 0), 86400), done_at:new Date(r.t).toISOString()})), {onConflict:"run_id", ignoreDuplicates:true});
    busy = false;
    if (error){ note = why(error); return draw(); }
    list.forEach(r => { r.up = 1; }); saveQuiz(); note = list.length + "개 회차를 팀 기록에 남겼습니다.";
    await load();
  }
  /* index.html 의 endRun 이 회차가 끝날 때 부른다 */
  window.quizRunDone = r => { send([r]); };
  async function signIn(from){
    try { sessionStorage.setItem(FROM, from); } catch (e) {}
    const {error} = await sb.auth.signInWithOAuth({provider:"github", options:{redirectTo:location.origin + location.pathname.replace(/index\.html$/, "")}});
    if (error){ note = why(error); draw(); }
    return !error;
  }
  const signOut = async () => { await sb.auth.signOut({scope:"local"}); if (window.caches){ await caches.delete("robotTeamControl"); await caches.delete("robotTeamNotes"); } };   // 받아 둔 관제 판(control/)과 학습 노트(study/)도 지운다
  /* 내 할 일 창(my-todo.js)이 같은 로그인을 쓴다. 자리는 DB의 명단이 알려 준다(tools/quiz-cloud/my_seat.sql).
     그 함수가 아직 없으면 내 시험 기록에 적힌 자리를 쓰고, 그것도 없으면 seat 가 빈 값이다. */
  window.teamLogin = {
    async signIn(){ await start(); return sb ? signIn("todo") : false; },
    async signOut(){ await start(); if (sb) await signOut(); },
    async seat(){
      const a = await sb.rpc("my_seat");
      if (!a.error) return {seat:a.data || "", sure:true};
      const b = await sb.from("quiz_run").select("seat").eq("user_id", me.id).limit(1);
      return {seat:!b.error && b.data[0] ? b.data[0].seat : "", sure:false};
    }
  };
  box.addEventListener("click", async e => {
    const b = e.target.closest("button[data-c]"); if (!b || !sb) return;
    b.disabled = true; note = "";
    if (b.dataset.c === "in") signIn("quiz");
    else if (b.dataset.c === "send") send(waiting());
    else { await signOut(); me = null; rows = []; note = "로그아웃했습니다."; draw(); }
  });
  /* 처음 한 번만 준비한다. 끝나면(성공이든 실패든) 이어지는 약속(Promise)을 돌려준다 */
  function start(){ return started = started || boot(); }
  async function boot(){
    /* GitHub 로그인이 꺼져 있으면 칸을 숨겨 둔다. 서버가 쉬고 있으면(무료 프로젝트는 안 쓰면 멈춘다) 알려 준다 */
    try { const a = await fetch(url + "/auth/v1/settings", {headers:{apikey:key}}); if (!a.ok) throw a.status; if (!(await a.json()).external.github) return; }
    catch (e) { note = why(); box.hidden = false; return draw(); }
    box.hidden = false;
    const s = document.createElement("script"); s.src = LIB; s.integrity = SRI; s.crossOrigin = "anonymous";
    s.onerror = () => { note = why(); draw(); };
    s.onload = () => {
      sb = supabase.createClient(url, key, {auth:{flowType:"pkce", storageKey:"robotTeamQuizAuth"}});
      sb.auth.onAuthStateChange((ev, ses) => { const u = ses && ses.user, was = me && me.id; me = u || null;
        /* 이 안에서 바로 sb 를 부르면 서로 기다리다 멈춘다. 그래서 한 박자 늦게 부른다 */
        if (u && from === "control") return location.replace("control/");   // 관제 판에서 로그인을 누른 사람은 그리로 돌려보낸다
        if (u && from === "study") return location.replace("study/");
        if (u && u.id !== was) setTimeout(load, 0); draw();
        if ((me && me.id) !== was || ev === "INITIAL_SESSION") setTimeout(() => document.dispatchEvent(new CustomEvent("teamlogin", {detail:{on:!!me}})), 0); });
    };
    /* 위 onload 가 sb 를 만든 뒤에 끝나야 하므로 반드시 그 아래에 둔다 */
    const ready = new Promise(ok => { s.addEventListener("load", ok); s.addEventListener("error", ok); });
    document.head.append(s);
    return ready;
  }
  draw();
  let from = "", saved = false;
  try { if (back.has("code") || back.has("error")) from = sessionStorage.getItem(FROM) || ""; saved = !!localStorage.getItem("robotTeamQuizAuth"); } catch (e) {}
  if (back.has("code") || back.has("error")){
    if (back.has("error")){ note = "로그인하지 못했습니다. 다시 눌러 주세요."; history.replaceState(null, "", location.pathname); }
    start(); if (from !== "todo") location.hash = "#quiz";
    try { sessionStorage.removeItem(FROM); } catch (e) {}
  } else if (location.hash === "#quiz" || saved) start();   // 로그인해 둔 사람만 다른 탭에서도 바로 잇는다
  window.addEventListener("hashchange", () => { if (location.hash === "#quiz") start(); });
})();
