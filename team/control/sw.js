/* 관제 판 파일 내주기 (site/team/control/sw.js)
   관제 판의 파일은 이 공개 사이트에 없다. index.html 이 로그인한 팀원의 권한으로 비공개 저장 칸에서 받아
   이 브라우저의 보관함에 풀어 두면, app/ 아래 주소를 그 보관함에서만 꺼내 준다. */
const BOX = "robotTeamControl", ROOT = new URL("./", self.location.href).href, APP = ROOT + "app/";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = e.request.url.split(/[?#]/)[0];
  if (!u.startsWith(APP)) return;
  e.respondWith((async () => {
    const box = await caches.open(BOX), page = e.request.mode === "navigate";
    /* .done 은 다 풀었을 때만 생긴다. 없으면 로그인 화면으로 돌려보낸다 */
    if (page && !await box.match(APP + ".done")) return Response.redirect(ROOT);
    return await box.match(u === APP ? APP + "index.html" : u) || (page ? Response.redirect(ROOT) : new Response("없는 파일", {status:404}));
  })());
});
