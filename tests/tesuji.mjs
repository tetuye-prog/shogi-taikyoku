// 手筋の判定の確認: node tests/tesuji.mjs
// 図鑑の例をエンジンで1手ずつ指し、合法で、決めた手でちょうど判定され、先後を入れかえても同じになり、ねらい通り得をしていることを確かめる
//   node tests/tesuji.mjs play [局数] … 自己対局で、どの手筋が何局で出るか
import fs from 'node:fs';import assert from 'node:assert';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js','shapes.js','tesuji.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608),y=new Int32Array(e.memory.buffer,e.sty(),1296);
const cell=s=>((s/11|0)-2)*9+s%11-1,T=' PLNSGBRK',sq=s=>(s[1]-1)*9+9-s[0],read=()=>{e.getpos();return{b:[...b.slice(0,81)],h:[[...b.slice(81,89)],[...b.slice(89,97)]],s:b[97]}};
const cut=x=>({m:x,to:cell(x&255),from:(x>>8&255)>=200?-1:cell(x>>8&255),drop:(x>>8&255)>=200?(x>>8&255)-200:0,pro:x>>16&1}),moves=()=>[...o.slice(0,e.moves())].map(cut);
const go=x=>{const p0=read();e.play(x.m);return TESUJI.find(p0,read(),x,!!e.check(),moves())};
const L=SHAPES.L.filter(s=>s.k===2);
if(process.argv[2]==='play'){const N=+process.argv[3]||50,cnt={},k=[2,3,4,5,8,5,4,3,2];let sum=0,mv=0;for(let g=0;g<N;g++){b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;e.setpos();e.clear(g+1);const st=[STRATEGIES[Math.random()*25|0],STRATEGIES[Math.random()*25|0]],got=new Set;
 for(let i=0;i<200&&e.moves();i++){y.set(st[i%2].now(read().b,i%2,i));e.setsty(200);e.think(60,5,30,5,1);const f=go(cut(o[0]));mv++;f.forEach(v=>got.add(v.n+i%2))}
 sum+=got.size;got.forEach(n=>cnt[n.slice(0,-1)]=(cnt[n.slice(0,-1)]||0)+1)}
 console.log(`${N}局、1局・両者あわせて平均 ${(sum/N).toFixed(1)}種類、平均${mv/N|0}手`);L.forEach(s=>console.log(s.n.padEnd(8,'　'),cnt[s.n]||0));process.exit()}
assert(L.length>=18&&new Set(SHAPES.L.map(s=>s.n)).size===SHAPES.L.length&&SHAPES.L.findIndex(s=>s.k===2)===SHAPES.L.length-L.length);
const val=[0,1,3,4,5,6,8,10,0,1,3,4,5,0,8,10],mat=p=>[0,1].map(c=>p.b.reduce((a,v)=>a+(v&&v>>4===c?val[v&15]+(v&8&&(v&15)!==8?2:0):0),0)+p.h[c].reduce((a,n,t)=>a+n*val[t],0)).reduce((a,v)=>a-v);
const bad=[];
for(const s of L)for(const c of[0,1]){
 // c=1 は先後を入れかえた形
 const P=s.st,f=i=>c?80-i:i;b.fill(0);P.b.forEach((v,i)=>{if(v)b[f(i)]=v^c<<4});P.h.forEach((h,k)=>h.forEach((n,t)=>b[81+(k^c)*8+t]=n));b[97]=c;e.setpos();
 assert(!e.check(),s.n+' はじめから王手');b[97]=1-c;e.setpos();const q=e.check();b[97]=c;e.setpos();assert(!q,s.n+' はじめから相手玉に王手');
 const w=c?-1:1,m0=w*mat(read());let mate=false;
 s.d.forEach((m,j)=>{const dr=/^[A-Z]/.test(m),t=f(sq(m.slice(dr?1:2))),a=dr?-1:f(sq(m)),x=moves().find(v=>v.to===t&&v.from===a&&v.pro===(m[4]?1:0)&&(!dr||v.drop===T.indexOf(m[0])));assert(x,`${s.n} 指せない手 ${m}`);
  if(!c&&j===s.at-1){const p=read(),pos=b.slice();e.clear(1);e.think(1500,14,0,-1,1);const best=o[1],bm=o[0],pv=[...o.slice(5,5+o[4])].map(cut).map(v=>(v.drop?T[v.drop]:9-v.from%9+''+((v.from/9|0)+1))+(9-v.to%9)+((v.to/9|0)+1)+(v.pro?'+':'')).join(' ');let mine=best;if(bm!==x.m){e.play(x.m);e.think(1500,14,0,-1,1);mine=-o[1]}console.log(s.n.padEnd(8,'　'),bm===x.m?'最善':'最善との差 '+(best-mine)+'（'+pv+'）',mine);if(!(best-mine<200))bad.push(s.n);
   b.fill(0);p.b.forEach((v,i)=>b[i]=v);p.h.forEach((h,k)=>h.forEach((v,i)=>b[81+k*8+i]=v));b[97]=p.s;e.setpos()}
  const r=go(x),got=r.find(v=>v.n===s.n);assert(j===s.at-1?got:j>=s.at||!got,`${s.n} ${j+1}手目 ${r.map(v=>v.n)}`);
  if(j===s.at-1){const p=read();assert(got.k.length&&got.k.every(i=>i>=0&&i<81),s.n);if(!c){const g=SHAPES.board(s,s.at);assert.deepEqual(g.b,p.b);if(r.length>1)console.log('   いっしょに判定：'+r.map(v=>v.n))}}
  if(!moves().length)mate=true});
 const p=read(),q2=SHAPES.board(s);if(!c)assert.deepEqual(q2.b,p.b,s.n+' 図');
 if(s.d.length>2)assert(mate||w*mat(p)>m0,s.n+' 得をしていない '+(w*mat(p)-m0));
 assert(s.t.length>=20&&s.t.length<=70,s.n+' 説明 '+s.t.length)}
// 記録は同じ保存に入る
const st={};globalThis.localStorage={getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=v}};const i=SHAPES.L.findIndex(s=>s.n==='王手飛車');assert(SHAPES.add(i,0,'2026-01-02')&&!SHAPES.add(i,0,'2026-02-02'));assert.deepEqual(SHAPES.load(),{'王手飛車':[2,0,'2026-01-02']});
assert(!SHAPES.find({b:Array(81).fill(0),h:[Array(8).fill(0),Array(8).fill(0)]},0,9).length);
assert(!bad.length,'良くない手：'+bad);console.log(`OK 手筋${L.length}`);
