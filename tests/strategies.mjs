// 戦型の検証: node tests/strategies.mjs shape [局数]  … 決め手の駒がそろった割合
//             node tests/strategies.mjs win [局数] [レベル] … 従来の4戦型との勝敗
import fs from 'fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608),y=new Int32Array(e.memory.buffer,e.sty(),1296);
const LV=[0,[500,1,500,0],[500,2,220,0],[800,4,90,1],[400,6,25,1],[60,40,6,1]];
function start(){const k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;e.setpos()}
function game(st,c,lv,max){start();game.n=(game.n|0)+1;e.clear(Math.random()*1e9|0);y.set(st.t);e.setsty(200+LV[lv][2]/2|0);const opp=1+Math.random()*4|0;let best=0,rook=0;const hit=game.hit||={};const rk=st.key.find(k=>k[0]===7);
 for(let i=0;i<max;i++){if(!e.moves())return{r:i%2===c?-1:1,best,rook};const x=e.repeat();if(x)return{r:0,best,rook};
  const l=LV[lv];e.think(l[0],l[1],l[2],i%2===c?5:opp,l[3]);e.play(o[0]);
  if(i%2===c){e.getpos();const at=([t,s])=>b[c?80-s:s]===(t|c<<4);best=Math.max(best,st.key.length?st.key.filter(at).length/st.key.length:1);if(rk&&at(rk))rook=1;st.key.forEach(k=>{if(at(k))(hit[k]||=new Set).add(game.n)})}}
 return{r:0,best,rook}}
const[,,mode,N=6,L=4]=process.argv;let W=0,Dr=0,Lo=0;
if(mode==='shape')for(const s of STRATEGIES){let a='';game.hit={};for(const lv of[3,4]){let f=0,p=0,r=0;for(let g=0;g<N;g++){const q=game(s,g%2,lv,64);f+=q.best===1;p+=q.best;r+=q.rook}a+=`  L${lv} 完成${f}/${N} 平均${Math.round(p/N*100)}% 飛${r}`}console.log(s.name.padEnd(12,'　')+a+'  '+s.key.map(k=>' PLNSGBRK'[k[0]]+(9-k[1]%9)+((k[1]/9|0)+1)+'='+(game.hit[k]?.size||0)).join(' '))}
else{for(let g=0;g<N;g++){const q=game(STRATEGIES[g%STRATEGIES.length],(g/STRATEGIES.length|0)%2^g%2,+L,300);q.r>0?W++:q.r<0?Lo++:Dr++}console.log(`新戦型 ${W}勝 ${Dr}分 ${Lo}敗`)}
