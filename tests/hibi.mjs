// 今日の3つ・連続の日数・こよみの確認: node tests/hibi.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';globalThis.self=globalThis;
const st={};globalThis.localStorage={getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=v}};
for(const f of['hibi.js','tsume.js'])(0,eval)(readFileSync(new URL('../docs/'+f,import.meta.url),'utf8'));
const H=HIBI,K=H.KEY,D=n=>new Date(Date.UTC(2026,11,1+n)).toISOString().slice(0,10),find=k=>{for(let n=0;;n++)if(H.task(D(n)).k===k)return D(n)};
for(const v of['{x','null','[]','{"d":[1]}','{"d":{"2026-13-01":[1,0],"2026-02-30":[1,0],"a":[1,0],"2026-12-01":[9,0],"2026-12-02":1}}']){st[K]=v;assert.deepEqual(H.load(),{v:1,d:{}},v)}
// 初めてのときだけ、それまでの対局の日付を入れる
delete st[K];H.seed(['2026-12-01','2026-12-02','','2026-12-02']);assert.deepEqual(H.load().d,{'2026-12-01':[1,0],'2026-12-02':[1,0]});H.seed(['2026-12-05']);assert(!H.load().d['2026-12-05']);
// 連続：1つでもすれば続く。今日がまだでも、昨日までの連続は残る
assert.deepEqual(H.runs(H.load(),'2026-12-03'),{now:2,top:2,all:2});assert.equal(H.runs(H.load(),'2026-12-04').now,0);
H.hit('2026-12-03',{z:1});assert.equal(H.runs(H.load(),'2026-12-03').now,2,'印がまだの日は数えない');
assert.equal(H.hit('2026-12-03',{z:1,q:1})&2,2);assert.equal(H.runs(H.load(),'2026-12-03').now,3);
assert.deepEqual(H.runs(H.fix({d:{'2026-12-31':[1,0],'2027-01-01':[2,0],'2028-02-29':[4,0],'2028-03-01':[1,0],'2028-02-28':[1,0]}}),'2027-01-01'),{now:2,top:3,all:5});
// 日替わりの課題：合うことをしたときだけ済む
const ev={k:{s:0},e:{g:1,sp:1},o:{g:1,op:1},w:{g:1,me:1},s:{s:1},t:{g:1,tm:2},h:{s:2}};
for(const k in ev){for(const j in ev){st[K]='{"d":{}}';const r=H.hit(find(k),ev[j]);assert.equal(!!(r&4),j===k,k+j);assert.equal(!!(r&1),!!ev[j].g)}}
st[K]='{"d":{}}';for(let i=1;i<=6;i++)assert.equal(H.hit(find('z'),{z:1}),i===5?4:0);
st[K]='{"d":{}}';for(let i=1;i<=6;i++)assert.equal(H.hit(find('p'),{p:1}),i===5?4:0);assert.deepEqual(H.load().d[find('p')],[4,0,6]);assert.equal(H.hit(find('z'),{p:1}),0);assert.deepEqual(H.fix({d:{'2026-12-01':[1,2,'x'],'2026-12-02':[1,2,3]}}).d,{'2026-12-01':[1,2],'2026-12-02':[1,2,3]});
assert.equal(H.count(7),3);assert.equal(H.count(5),2);
// 今日の詰将棋：同じ日は同じ問題、曜日で手数が決まり、かたよらない
const seen={};for(let n=0;n<700;n++){const d=D(n),p=H.puzzle(d,TSUME.L),w=new Date(d).getUTCDay();assert.equal(p.n,w===0?7:w>4?5:3);assert.equal(+TSUME.L[p.id][0],p.n);(seen[p.n]||=new Set).add(p.id)}
for(const n of[3,5,7]){const all=TSUME.L.filter(t=>+t[0]===n).length;console.log(n+'手詰',seen[n].size,'／',all);assert(seen[n].size>Math.min(all,n===3?400:100)*.6)}
// こよみ
assert.deepEqual([H.month('2026-12').length,H.month('2026-12')[2],H.month('2028-02').at(-1)],[33,'2026-12-01','2028-02-29']);assert.equal(H.shift('2026-12',1),'2027-01');assert.equal(H.shift('2026-01',-1),'2025-12');
console.log('OK');
