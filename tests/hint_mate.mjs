// 終盤モードの全局面で、ヒント（1.5秒）が最短の詰みを答えるか: node tests/hint_mate.mjs
import fs from 'fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','endgames.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608);let ok=0,mx=0;const no=[];
for(const p of ENDGAMES){const[a,,s]=p.split(' ');b.fill(0);[...s].forEach((c,i)=>b[i<81?i:i<88?i+1:i+2]=parseInt(c,32));e.setpos();e.clear(1);const t=performance.now();e.think(1500,40,0,-1,1);mx=Math.max(mx,performance.now()-t);if(30000-o[1]===+a)ok++;else no.push([a,30000-o[1]].join('→'))}
console.log(`最短 ${ok}/${ENDGAMES.length}  最大 ${mx|0}ms`,no.join(' '));
