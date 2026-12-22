// 終盤モードの全局面を検算: 不成も含む全合法手で、両者の最短の詰み手数が記載どおりか（node tests/check_endgames.mjs）
import fs from 'fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','endgames.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608);
const mv=()=>{const n=e.moves();return[...o.slice(0,n)]};
let pos,path,T,N;const set=()=>{b.set(pos);e.setpos();path.forEach(m=>e.play(m))},key=()=>{e.getpos();return b.slice(0,98).join()};
function at(d){if(++N>400000)throw 'limit';set();const k=d+key();if(T.has(k))return T.get(k);set();const l=mv();let r=false;for(const m of l){path.push(m);set();if(e.check()&&df(d-1))r=true;path.pop();if(r)break}T.set(k,r);return r}
function df(d){set();const l=mv();if(!l.length)return true;if(d<=0)return false;for(const m of l){path.push(m);const r=at(d-1);path.pop();if(!r)return false}return true}
const len=()=>{for(const d of[1,3,5,7,9]){T=new Map;N=0;path=[];if(at(d))return d}return 0};
const good=[];let bad=0,skip=0;for(const p of ENDGAMES){const[a,c,s]=p.split(' '),q=[...s].map(x=>parseInt(x,32));const mk=side=>{pos=Array(98).fill(0);q.forEach((v,i)=>pos[i<81?i:i<88?i+1:i+2]=v);pos[97]=side};
 try{mk(0);const x=len();mk(1);const y=len();if(x===+a&&y===+c)good.push(p);else{bad++;console.log('不一致',a,c,'→',x,y)}}catch(z){if(z!=='limit')throw z;skip++}
 // 駒の総数
 const n=Array(9).fill(0);q.slice(0,81).forEach(v=>{const t=v&15;if(t)n[t===8?8:t&7]++});q.slice(81).forEach((v,i)=>n[i%7+1]+=v);if(n.slice(1).join()!=='18,4,4,4,4,2,2,2'){console.log('駒数が不正',n.join());bad++}}
console.log(`一致 ${good.length} 不一致 ${bad} 打ち切り ${skip} / 全${ENDGAMES.length}`);if(process.argv[2])fs.writeFileSync(process.argv[2],good.join('\n')+'\n');
