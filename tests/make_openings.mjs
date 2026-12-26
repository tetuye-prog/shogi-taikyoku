// 途中の局面（docs/openings.js）を作る: node tests/make_openings.mjs   （10〜20分）
//   check … 序盤の手順だけを調べる（書き出さない）／ add … いまの中盤の局面を調べ直して残し、足りない形だけを作る
// 序盤は、よく知られた駒組みの手順を下に並べたもの。中盤は、そこからエンジン同士で指し進め、駒がぶつかったあとの互角の局面を選んだもの
import fs from 'node:fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608),y=new Int32Array(e.memory.buffer,e.sty(),1296);
// [先手の形, 後手の形, 先手のねらい（strategies.js の名前）, 後手のねらい, 手順]
const SRC=[
['矢倉','矢倉','矢倉','矢倉','7776 8384 7968 3334 6766 7162 5756 5354 3948 3142 4958 4132 6978 5141 5969 7374 5867 6152 6877 4233 8879 2231 3736 4344'],
['腰掛け銀','腰掛け銀','腰掛け銀','腰掛け銀','7776 8384 2726 4132 6978 8485 8877 3334 7968 2277+ 6877 3142 3938 7172 9796 9394 4746 6364 3847 7263 5968 4233 3736 5142 1716 1314 2937 7374 4756 6354 4958 6152 6879 8173'],
['棒銀','角換わり','棒銀','早繰り銀','7776 8384 2726 4132 6978 8485 8877 3334 7968 2277+ 6877 3142 3938 4233 2625 7172 3827 7374 2726 7273 1716 1314'],
['相掛かり','相掛かり','相掛かり','相掛かり','2726 8384 2625 8485 6978 4132 2524 2324 2824 P23 2426 7172 3938 8586 8786 8286 P87 8684 1716 1314 9796 9394'],
['横歩取り','横歩取らせ','力戦','力戦','7776 3334 2726 8384 2625 8485 6978 4132 2524 2324 2824 8586 8786 8286 2434 2233 3436 3122 P87 8684 3626 5152 5958 7172'],
['居飛車の急戦','四間飛車','舟囲い急戦','四間飛車・美濃囲い','7776 3334 2726 4344 3948 8242 5968 5162 6878 6272 5756 7282 4958 7172 7968 3132 2625 2233 3736 4152 9796 9394 6857 6364'],
['居飛車穴熊','四間飛車','居飛車穴熊','四間飛車・美濃囲い','7776 3334 2726 4344 3948 8242 5968 5162 6878 6272 5756 7282 2625 2233 8877 3132 7888 7172 4958 3243 6766 4152 5867 6364 9998 5263 8899 7374 7988 9394'],
['居飛車の速攻','中飛車','早繰り銀','ゴキゲン中飛車','7776 3334 2726 5354 2625 8252 3948 5455 5968 2233 3736 5162 4837 6272 3746 3142 6878 4253 4958 7282 7968 5344'],
['石田流','居飛車','石田流','左美濃','7776 3334 7675 8384 2878 7162 5948 5142 4838 4232 3828 6152 3938 8485 6766 6364 7876 6263 7978 3142 6958 4344 1716 1314 7867'],
['向かい飛車','三間飛車','向かい飛車・美濃囲い','三間飛車・美濃囲い','7776 3334 6766 8232 7968 3435 6867 5162 8877 6272 2888 7282 8786 7172 8685 3536 3736 3236 P37 3634 5948 9394 4838 3142 3828 6151 3938'],
['雁木','矢倉','雁木','矢倉','7776 8384 2726 8485 8877 3334 6766 7162 7968 6152 6867 5354 3948 7374 4746 4132 4847 5141 6978 3142 5969 4233 4958 2231 3736 4344'],
['四間飛車','右四間飛車','四間飛車・美濃囲い','右四間飛車','7776 3334 6766 6364 2868 7162 7978 6263 7867 8262 5948 6354 4838 5142 3828 4232 3938 7374 8877 6152 6958 1314 1716 8384'],
['中飛車','居飛車','ゴキゲン中飛車','左美濃','5756 8384 7776 8485 8877 5142 2858 4232 5655 6152 5948 7162 4838 6364 3828 6263 3938 7374 7968 1314 1716 3334 6857 3142 5756 4344'],
['左美濃','三間飛車','左美濃','三間飛車・美濃囲い','7776 3334 2726 4344 2625 2233 3948 8232 5968 5162 6878 6272 5756 7282 4958 7172 8877 3142 7888 4243 7978 4152 6766 6364 5867 5263'],
['居飛車','向かい飛車','舟囲い急戦','向かい飛車・美濃囲い','7776 3334 2726 4344 2625 2233 3948 8222 5968 5162 6878 6272 4958 7282 5756 7172 3736 3132 7968 3243 9796 9394 4746 4152'],
];
const cell=s=>((s/11|0)-2)*9+s%11-1,sq=s=>(s[1]-1)*9+9-s[0],T=' PLNSGBR',nm=c=>''+(9-c%9)+((c/9|0)+1);
const read=()=>{e.getpos();return{b:[...b.slice(0,81)],h:[[...b.slice(81,89)],[...b.slice(89,97)]],s:b[97]}};
function start(){const k=[2,3,4,5,8,5,4,3,2];b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;e.setpos()}
const text=m=>{const d=(m>>8&255)-200,t=nm(cell(m&255));return d>=0?T[d]+t:nm(cell(m>>8&255))+t+(m>>16&1?'+':'')},legal=()=>{const n=e.moves();return[...o.slice(0,n)]};
const set=l=>{start();l.forEach((t,i)=>{const m=legal().find(m=>text(m)===t);if(!m)throw Error(`指せない手 ${i+1}手目 ${t}`);e.play(m)})};
const think=(ms,d,nz,sty,mate)=>{e.think(ms,d,nz,sty,mate);return{m:o[0],s:o[1]}};
// 先手から見た点。相手に手番を渡したときの詰みも調べる
function look(l,ms){set(l);const g=l.length%2?-1:1,r=think(ms,40,0,-1,1);if(e.check()||Math.abs(r.s)>25000)return null;read();b[97]^=1;e.setpos();const q=think(ms/4,40,0,-1,1);return Math.abs(q.s)>25000?null:{v:r.s*g}}
// 中盤は、読む時間を変えて3回とも互角のものだけを使う（読みが深くなると形勢が変わる、不安定な局面を除く）
const steady=l=>{for(const ms of[1500,3000,7000]){e.clear(ms);const k=look(l,ms);if(!k||Math.abs(k.v)>170)return false}return true};
const mode=process.argv[2],old=mode==='add'?((0,eval)(fs.readFileSync(new URL('openings.js',D),'utf8')),OPENINGS.L.filter(x=>x[0])):[];
const out=[];
for(const[a,c,sa,sc,seq]of SRC){const l=seq.split(' '),name=`${a} 対 ${c}`;for(const s of[sa,sc])if(!STRATEGIES.some(x=>x.name===s))throw Error(s);
 let r;try{r=look(l,1500)}catch(x){console.log(name,x.message);continue}
 console.log('序盤',name,l.length,r&&r.v);if(!r)continue;out.push([0,a,c,sa,sc,seq]);if(mode==='check')continue;
 const st=[sa,sc].map(s=>STRATEGIES.find(x=>x.name===s).t);let got=0;
 for(const x of old)if(x[1]===a&&x[2]===c&&steady(x[5].split(' '))){out.push(x);got++}
 if(mode==='add'&&got)continue;
 for(let g=0;g<20&&got<(mode==='add'?2:3);g++){const w=[...l];e.clear(Date.now()%1e9);
  for(let i=0;i<44;i++){set(w);if(!legal().length||e.repeat())break;const p=read(),h=p.h.flat().reduce((x,v)=>x+v,0);
   // 両者が駒を取り合い、敵陣に駒が入る前後で、互角のところ
   if(i>=10&&h>=3&&p.h.every(x=>x.some(v=>v))&&(i+g)%2===0){const q=think(250,40,0,-1,1);if(Math.abs(q.s)<120){if(!out.some(x=>x[5]===w.join(' '))&&steady(w)){out.push([1,a,c,'','',w.join(' ')]);got++;console.log('　中盤',w.length,'持ち駒',h);break}}set(w)}
   y.set(st[w.length%2]);e.setsty(200);w.push(text(think(120,7,25,5,0).m))}}}
if(mode!=='check')fs.writeFileSync(new URL('openings.js',D),`// 途中の局面から始める対局の局面。tests/make_openings.mjs で作り、tests/openings.mjs で検算する。直接編集しない
// [0 序盤／1 中盤, 先手の形, 後手の形, 先手のねらい, 後手のねらい（strategies.js の名前。中盤は空）, 平手からの手順]
// 手順は「元の位置 行き先」（+ は成り、P23 は打つ手）。保存とKIFにも手順ごと残るので、どうやってできた局面かを後から見られる
{
const T=' PLNSGBR',sq=(f,r)=>(+r+1)*11+10-f;
const move=t=>/^[A-Z]/.test(t)?sq(t[1],t[2])|200+T.indexOf(t[0])<<8:sq(t[2],t[3])|sq(t[0],t[1])<<8|(t[4]?65536:0);
self.OPENINGS={move,moves:o=>o[5].split(' ').map(move),L:${JSON.stringify(out).replace(/\],\[/g,'],\n[').replace('[[','[\n[')}};
}
`);
console.log('序盤',out.filter(x=>!x[0]).length,'中盤',out.filter(x=>x[0]).length);
