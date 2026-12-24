// ゲーム棚を圏外でも遊べるようにする。画面は保存した分だけを使い、保存がないときだけ通信する。
// 中身の入れ替えは、棚を開いたときに画面（index.html）が files.json と見くらべて行う。保存場所は tana- と tanafont だけ
const C='tana-1',F='tanafont-1';
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open(F).then(c=>c.match(q.url,{ignoreVary:true})).then(h=>h||fetch(q)));return}
 if(u.origin!==location.origin||u.pathname.endsWith('/files.json')||u.search.startsWith('?v='))return; // ?v= は、画面が新しい分を取りに行くとき
 const k=u.origin+u.pathname.replace(/\/$/,'/index.html');
 e.respondWith(caches.open(C).then(c=>c.match(k,{ignoreVary:true})).then(h=>h||fetch(q)))});
