// 詰将棋の早解きの全問題を検算する（node tests/check_tsume.mjs [元データ [出力先]]）。make_tsume.c とは別の作りで、成らない手も含む全合法手を調べる
//  1. 詰み手数が記載どおり（それより短い詰みがない）  2. 攻め方の正解が毎手1つだけ（最後の手の成・不成だけは例外）
//  3. 2手長い詰み（余詰）もない（1手詰を除く）  4. 受け方の手が最も長く粘る手で、最後に攻め方の持駒が余らない  5. 駒の枚数と置き場所が正しい
import fs from 'fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url),load=f=>(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
load('engine.js');load('tsume.js');const src=process.argv[2]?fs.readFileSync(process.argv[2],'utf8').trim().split('\n'):TSUME.L;
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608);
let pos,path,T,N;const set=()=>{b.set(pos);e.setpos();for(const m of path)e.play(m)},key=()=>{e.getpos();return b.slice(0,98).join()},mv=()=>{const n=e.moves();return[...o.slice(0,n)]};
function at(d){if(++N>60000)throw 'limit';set();const k=d+key();if(T.has(k))return T.get(k);set();let r=false;for(const m of mv()){path.push(m);set();if(e.check()&&df(d-1))r=true;path.pop();if(r)break}T.set(k,r);return r}
function df(d){set();const l=mv();if(!l.length)return true;if(d<=0)return false;for(const m of l){path.push(m);const r=at(d-1);path.pop();if(!r)return false}return true}
const TOT=[0,18,4,4,4,4,2,2,1],good=[],why={};let skip=0;
for(const t of src){let p,bad='';try{p=TSUME.parse(t);pos=p.b;path=[];T=new Map;N=0;
 const n=Array(9).fill(0);pos.slice(0,81).forEach((v,i)=>{if(!v)return;const ty=v&15,c=v>>4,r=c?8-(i/9|0):i/9|0;n[ty===8?8:ty&7]++;if((ty===1||ty===2)&&!r||ty===3&&r<2)bad='置けない場所'});
 for(let f=0;f<9;f++)for(const v of[1,17])if(pos.slice(0,81).filter((x,i)=>x===v&&i%9===f).length>1)bad='二歩';
 for(let i=1;i<8;i++)n[i]+=pos[81+i]+pos[89+i];if(n.join()!==TOT.join()||p.line.length!==p.n)bad='枚数';
 pos[97]=1;set();if(e.check())bad='初めから王手';pos[97]=0;
 if(!bad&&p.n>1&&at(p.n-2))bad='もっと短い';
 for(let i=0;i<p.n&&!bad;i++){const m=p.line[i],d=p.n-i;set();const l=mv();if(!l.includes(m)){bad='反則手';break}
  if(i%2){path.push(m);const s=at(d-1),q=d>2&&at(d-3);path.pop();if(!s||q)bad='受けが最長でない'}
  else for(const x of l){path.push(x);set();const w=e.check()&&df(d-1),z=!w&&d>1&&e.check()&&df(d+1);path.pop();
   if(x===m?!w:w&&!(d===1&&(x^m)===65536)){bad='正解が1つでない';break}if(z){bad='余詰';break}}
  path.push(m)}
 if(!bad){set();if(mv().length||!e.check())bad='詰んでいない';e.getpos();if([...b.slice(82,89)].some(v=>v))bad='駒余り'}}
 catch(z){if(z!=='limit')throw z;skip++;continue}
 if(bad){why[bad]=(why[bad]||0)+1;if(!process.argv[2])console.log(bad,t)}else good.push(t)}
console.log(`正しい ${good.length} ／ 全${src.length}　打ち切り ${skip}`,why,[1,3,5,7].map(n=>n+'手詰 '+good.filter(t=>+t[0]===n).length).join('、'));
if(process.argv[3])fs.writeFileSync(process.argv[3],good.join('\n')+'\n');else if(good.length!==src.length&&!process.argv[2])process.exitCode=1;
