// 囲い・戦法の判定の確認: node tests/shapes.mjs
// 図鑑の組み方をエンジンで1手ずつ指し、合法で、最後の手でちょうど完成し、後手でも同じく判定されることを確かめる
//   node tests/shapes.mjs play [局数] … 自己対局で、どの形が何局で出るか
import fs from 'node:fs';import assert from 'node:assert';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js','shapes.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608),y=new Int32Array(e.memory.buffer,e.sty(),1296);
const cell=s=>((s/11|0)-2)*9+s%11-1,read=()=>{e.getpos();return{b:[...b.slice(0,81)],h:[[...b.slice(81,89)],[...b.slice(89,97)]],s:b[97]}};
function start(turn=0){const k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;b[97]=turn;e.setpos()}
const sq=s=>(s[1]-1)*9+9-s[0],T=' PLNSGBRK';
function play(m,c){const dr=/^[A-Z]/.test(m),f=i=>c?80-i:i,t=f(sq(m.slice(dr?1:2))),a=dr?-1:f(sq(m)),pr=m[4]?1:0,n=e.moves();
 const x=[...o.slice(0,n)].find(v=>cell(v&255)===t&&(dr?(v>>8&255)-200===T.indexOf(m[0]):(v>>8&255)<200&&cell(v>>8&255)===a)&&(v>>16&1)===pr);assert(x!==undefined,'指せない手 '+m);e.play(x)}
const {L,find,board,keys}=SHAPES;
if(process.argv[2]==='play'){const N=+process.argv[3]||50,cnt=L.map(()=>0);let sum=0;for(let g=0;g<N;g++){start();e.clear(g+1);const st=[STRATEGIES[Math.random()*25|0],STRATEGIES[Math.random()*25|0]],got=new Set;
 for(let i=0;i<90&&e.moves();i++){{const p=read();y.set(st[i%2].now(p.b,i%2,i))}e.setsty(200);e.think(120,5,30,5,0);e.play(o[0]);const p=read();for(const k of find(p,i%2,i+1))got.add(k+'/'+i%2)}
 sum+=got.size;new Set([...got].map(v=>+v.split('/')[0])).forEach(k=>cnt[k]++)}
 console.log(`1局・両者あわせて平均 ${(sum/N).toFixed(1)}個`);L.forEach((s,i)=>console.log(s.n.padEnd(9,'　'),cnt[i]));process.exit()}
assert(new Set(L.map(s=>s.n)).size===L.length);
start();assert(!find(read(),0,0).length&&!find(read(),1,0).length);
L.forEach((s,i)=>{
 for(const c of s.alt?[0]:[0,1]){start(c);let n=0;s.d.forEach((m,j)=>{const w=s.alt?j&1:c;play(m,s.alt?0:w);n++;const p=read(),got=find(p,w,n).includes(i);
   assert(got===(j===s.d.length-1),`${s.n} ${j+1}手目 ${got?'早く完成':'完成しない'}`);
   if(j===s.d.length-1&&!c){const q=board(s),own=a=>a.map(v=>s.alt||!(v&16)?v:0);assert.deepEqual(own(q.b),own(p.b),s.n+' 図');assert(keys(s).length>0&&keys(s).every(k=>q.b[k]),s.n)}
   if(!s.alt){play(j%2?'4849':'4948',1-w);n++}})}
 assert(s.t.length>=20&&s.t.length<=70,s.n+' 説明 '+s.t.length)});
// 記録：壊れた中身でも読め、初めてのときだけ true
const st={};globalThis.localStorage={getItem:k=>st[k]??null,setItem:(k,v)=>{st[k]=v}};
for(const v of['{x','null','[]','{"矢倉":3,"銀冠":[-1,"a"],"ない形":[1,1,""]}']){st['shogi-zukan']=v;assert.deepEqual(SHAPES.load(),{})}
assert(SHAPES.add(1,0,'2026-01-02')&&!SHAPES.add(1,0,'2026-02-02')&&!SHAPES.add(2,1,'2026-01-01')&&SHAPES.add(2,0,'2026-01-03'));
assert.deepEqual(SHAPES.load(),{'矢倉':[2,0,'2026-01-02'],'銀矢倉':[1,1,'2026-01-03']});
console.log(`OK 囲い${L.filter(s=>!s.k).length} 戦法${L.filter(s=>s.k).length}`);
