// Works without signal once it's been opened, and opens instantly even with a weak signal in the car.
// Each new version is fetched in the background and used from the next visit.
const C="car-quiz-50",F=["./","questions.js","people.js","towns.js","extra.js","trivia.js","quiz.js","manifest.webmanifest","icon.png"];
addEventListener("install",e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const fromCache=req=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match("./"));
addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const url=new URL(e.request.url);
  // The web font: keep a copy, so it looks the same offline
  if(/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const k=n.clone();caches.open(C).then(c=>c.put(e.request,k));return n})));return;
  }
  if(url.origin!==location.origin)return;
  // Show the saved copy straight away and refresh it in the background; new versions arrive with the next visit
  const fresh=fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>{
    if(r){e.waitUntil(fresh.catch(()=>{}));return r}
    // Nothing saved yet: wait for the network, but not for ever
    return Promise.race([fresh,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>fromCache(e.request));
  }));
});
