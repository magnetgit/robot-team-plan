/* 학습 노트 파일 내주기 (site/team/study/sw.js). 만든 방식은 ../control/sw.js 와 같다.
   index.html 이 볼 수 있는 사람의 권한으로 비공개 저장 칸에서 받아 이 브라우저의 보관함에 풀어 두면, app/ 아래 주소를 거기서만 꺼내 준다. */
const BOX = "robotTeamNotes", ROOT = new URL("./", self.location.href).href, APP = ROOT + "app/";
const FRESH = 12 * 3600 * 1000;   // 마지막으로 권한을 확인한 지 12시간이 지나면 다시 확인하러 보낸다(승인이 취소된 사람)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  let u = e.request.url.split(/[?#]/)[0];
  if (!u.startsWith(APP)) return;
  if (u.endsWith("/")) u += "index.html";
  e.respondWith((async () => {
    const box = await caches.open(BOX), page = e.request.mode === "navigate";
    if (page){
      const ok = await box.match(APP + ".seen");
      if (!ok || !(Date.now() - Number(await ok.text()) < FRESH)) return Response.redirect(ROOT);
    }
    const hit = await box.match(u);
    if (!hit) return page ? Response.redirect(ROOT) : new Response("없는 파일", {status:404});
    /* 사파리는 영상을 조각으로 달라고 한다 */
    const r = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get("range") || "");
    if (!r) return hit;
    const b = await hit.blob(), from = +r[1], to = Math.min(r[2] ? +r[2] : b.size - 1, b.size - 1);
    if (from > to) return new Response("", {status:416, headers:{"content-range":`bytes */${b.size}`}});
    return new Response(b.slice(from, to + 1), {status:206, headers:{"content-type":hit.headers.get("content-type"), "content-range":`bytes ${from}-${to}/${b.size}`, "content-length":String(to - from + 1), "accept-ranges":"bytes"}});
  })());
});
