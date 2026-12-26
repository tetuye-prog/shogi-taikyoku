// 途中の局面の検算: node tests/openings.mjs
// 平手から全部の手が合法で、終局・千日手・王手・すぐの詰みがなく、読んだ点が互角に近いことを確かめる
import fs from 'node:fs';import assert from 'node:assert';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js','openings.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608);
function start(){const k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;e.setpos()}
const {L,moves}=OPENINGS,N=new Set(STRATEGIES.map(s=>s.name)),seen=new Set;
for(const x of L){const l=moves(x),t=`${x[0]?'中盤':'序盤'} ${x[1]} 対 ${x[2]} ${l.length}手`;start();
 for(const[i,m]of l.entries()){const n=e.moves();assert([...o.slice(0,n)].includes(m),`${t} ${i+1}手目 ${x[5].split(' ')[i]}`);e.play(m);assert(!e.repeat(),t)}
 assert(e.moves()>5&&!e.check(),t);e.getpos();const k=b.slice(0,98).join();assert(!seen.has(k),t+' 重複');seen.add(k);
 const total=[...b.slice(81,97)].reduce((a,v)=>a+v,0)+[...b.slice(0,81)].filter(v=>v).length;assert(total===40,t);
 if(x[0])assert(!x[3]&&!x[4]);else assert(N.has(x[3])&&N.has(x[4]),t);assert(x[1].length<=7&&x[2].length<=7,t+' 名前が長い');
 e.think(1500,40,0,-1,1);const s=o[1];e.setpos();b[97]^=1;e.setpos();e.think(400,40,0,-1,1);assert(Math.abs(o[1])<25000,t+' 手番を渡すと詰み');
 console.log(t,s);assert(Math.abs(s)<(x[0]?230:290),t+' 点の差 '+s)}
assert(L.filter(x=>!x[0]).length>=12&&L.filter(x=>x[0]).length>=12);console.log('OK',L.length);
