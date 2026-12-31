// 縁がわ文庫を圏外でも読めるようにする。画面と一覧は、つながれば新しいものを使い、だめなら保存した分を使う。
// 本文（b/）は変わらないので保存した分を先に使う。保存場所の名前は bunko- で始め、ほかのアプリの分には触らない
const C='bunko-1',SHELL=['./','doki.js','index.js','new.js','man.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('bunko-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const put=async(q,r)=>{if(r.ok||r.type==='opaque'){const c=await caches.open(C);await c.put(q,r.clone())}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 const key=q.mode==='navigate'?'./':q,hit=()=>caches.open(C).then(c=>c.match(key,{ignoreVary:true}));
 if(font||/\/b\/\d+\.json$/.test(u.pathname))e.respondWith(hit().then(r=>r||fetch(q).then(r=>put(q,r))));
 else e.respondWith(Promise.race([fetch(q),new Promise((_,x)=>setTimeout(x,5000))]).then(r=>put(key,r)).catch(async()=>await hit()||fetch(q)))});
