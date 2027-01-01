// 更新を公開するときは CACHE の番号を上げる
const CACHE='shogi-33',FILES=['./','index.html','doki.js','engine.js','strategies.js','explain.js','kansou.js','endgames.js','openings.js','tsume.js','record.js','shapes.js','tesuji.js','waza.js','games.js','kifu.js','review.js','voice.js','nyugyoku.js','hibi.js','backup.js','news.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('shogi-')&&x!==CACHE&&x!=='shogi-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 const own=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
 e.respondWith(caches.match(e.request,{ignoreSearch:own}).then(h=>h||fetch(e.request).then(r=>{if(font&&(r.ok||r.type==='opaque')){const c=r.clone();e.waitUntil(caches.open('shogi-fonts').then(x=>x.put(e.request,c)))}return r})))});
