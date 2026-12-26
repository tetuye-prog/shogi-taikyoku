// ヒントの理由の文の確認: node tests/explain.mjs
// 自己対局の局面で、取り返されて損になる手や駒の交換を「逃がしています」と言わないことを確かめる
import assert from 'node:assert';import{readFileSync}from'node:fs';globalThis.self=globalThis;
for(const f of['engine.js','explain.js'])new Function(readFileSync(new URL('../docs/'+f,import.meta.url),'utf8'))();
const E=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports,B=new Int32Array(E.memory.buffer,E.buf(),128),O=new Int32Array(E.memory.buffer,E.out(),608);
const cell=s=>((s/11|0)-2)*9+s%11-1,to=m=>cell(m&255),drop=m=>(m>>8&255)>=200?(m>>8&255)-200:0,from=m=>cell(m>>8&255),pro=m=>m>>16&1;
const read=()=>{E.getpos();return{b:[...B.slice(0,81)],h:[[...B.slice(81,89)],[...B.slice(89,97)]],s:B[97]}},put=(p,s=p.s)=>{p.b.forEach((v,i)=>B[i]=v);p.h.forEach((h,c)=>h.forEach((v,i)=>B[81+c*8+i]=v));B[97]=s;E.setpos()};
const moves=(p,s)=>{put(p,s);return[...O.slice(0,E.moves())].map(m=>({m,to:to(m),from:drop(m)?-1:from(m),drop:drop(m),pro:pro(m),gain:E.gain(m)}))};
const st=()=>{const b=Array(81).fill(0),k=[2,3,4,5,8,5,4,3,2],h=()=>Array(8).fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;return{b,h:[h(),h()],s:0}};
const C={逃がす:0,交換:0,調べた手:0};let sd=11;const rnd=()=>(sd=sd*48271%2147483647)/2147483647;
for(let g=0;g<12;g++){let p=st();E.clear(g+1);for(let n=0;n<110;n++){const l=moves(p,p.s);if(!l.length)break;put(p);const check0=!!E.check();E.think(15,3,120,0,0);const best=O[0];
  if(n>16&&!check0){put(p,1-p.s);E.think(15,3,0,-1,0);const threat={m:O[0],score:O[1]};
   for(const r of l.filter(r=>r.m===best||rnd()<.25)){put(p);E.play(r.m);const p1=read(),check1=!!E.check(),t=EXPLAIN({p0:p,p1,m:r.m,to,from,drop,pro,moves,name:()=>'その手',check0,check1,only:false,gain:r.gain,score:100,second:null,threat,brink:false,ply:n}).join('');
    C.調べた手++;assert(!/undefined|NaN/.test(t),t);const cap=p.b[r.to],back=moves(p1,1-p.s).filter(x=>x.to===r.to);
    if(t.includes('逃がしています')){C.逃がす++;assert(!(cap&&back.length),'交換なのに：'+t);assert(!back.some(x=>x.gain>=150),'取られるのに：'+t)}
    if(t.includes('と交換する手')){C.交換++;assert(cap&&back.length,t)}}}
  put(p);E.play(best);p=read()}}
assert(C.逃がす>20&&C.交換>5,JSON.stringify(C));console.log('ヒントの文 OK',C);
