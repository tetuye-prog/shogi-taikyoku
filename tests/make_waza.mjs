// 手筋の練習問題（docs/waza.js）を作る
//   node tests/make_waza.mjs find 秒数 出力先 … エンジン同士で指し、「名前のつく手筋が、ほかの手よりはっきり良い」局面を集める（1行に1問。何本か同時に動かしてよい）
//   node tests/make_waza.mjs find 秒数 出力先 両王手,空き王手 … その手筋だけを集める（よく出る手筋に時間を使わない分、早い）
//   node tests/make_waza.mjs pack 出力先… … 集めた分を長く読み直して確かめ、手筋ごとに PER 問まで選んで docs/waza.js に書く（いまの問題は残し、足りない分だけ足す）
// 確かめ方は tests/waza.mjs と同じ（check を共用する）
import fs from 'node:fs';globalThis.self=globalThis;const D=new URL('../docs/',import.meta.url);
for(const f of['engine.js','strategies.js','shapes.js','tesuji.js'])(0,eval)(fs.readFileSync(new URL(f,D),'utf8'));
const e=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports;
const b=new Int32Array(e.memory.buffer,e.buf(),128),o=new Int32Array(e.memory.buffer,e.out(),608),y=new Int32Array(e.memory.buffer,e.sty(),1296);
const cell=s=>((s/11|0)-2)*9+s%11-1,read=()=>{e.getpos();return{b:[...b.slice(0,81)],h:[[...b.slice(81,89)],[...b.slice(89,97)]],s:b[97]}};
const cut=m=>({m,to:cell(m&255),from:(m>>8&255)>=200?-1:cell(m>>8&255),pro:m>>16&1}),moves=()=>[...o.slice(0,e.moves())].map(cut);
export const PER=10,NAMES=SHAPES.L.filter(s=>s.k===2).map(s=>s.n);
export const put=sp=>{b.fill(0);[...sp].forEach((c,i)=>b[i<81?i:i<88?i+1:i+2]=parseInt(c,32));e.setpos()},load=p=>{b.fill(0);p.b.forEach((v,i)=>b[i]=v);p.h.forEach((h,k)=>h.forEach((v,t)=>b[81+k*8+t]=v));b[97]=p.s;e.setpos()};
// 先手番の形にそろえる（後手番なら、先後を入れかえて盤を回す）
const flip=p=>p.s?{b:p.b.map((_,i)=>p.b[80-i]).map(v=>v?v^16:0),h:[p.h[1],p.h[0]],s:0}:p,str=p=>[...p.b,...p.h[0].slice(1),...p.h[1].slice(1)].map(v=>v.toString(32)).join('')+'0';
export const names=(m,strict)=>{const a=read();if(strict&&!moves().some(x=>x.m===m))return null;e.play(m);return TESUJI.find(a,read(),cut(m),!!e.check(),moves())};
const val=[0,1,3,4,5,6,8,10,0,1,3,4,5,0,8,10],mat=p=>[0,1].map(c=>p.b.reduce((a,v)=>a+(v&&v>>4===c?val[v&15]+(v&8&&(v&15)!==8?2:0):0),0)+p.h[c].reduce((a,n,t)=>a+n*val[t],0)).reduce((a,v)=>a-v);
// ねらった駒を取って得をする手筋。取れるところまで、手順で確かめる
const WIN=new Set(['両王手','王手飛車','十字飛車','ふんどしの桂','割り打ちの銀','田楽刺し','角の両取り','空き王手']);
const MATE=new Set(['頭金','腹金','尻金']);
// slack=1 は出来た問題の検算用。読むたびに点が少し動くので、差の基準に余裕を持たせ、得をする手順は waza.js に残した分で見る
// ms で読み、最善手が手筋で、2番目の手よりはっきり良ければ {n 名前, line 手順（こちらの手で終わる）, gap 差} を返す。だめなら理由の文字
export function check(sp,ms,slack){put(sp);if(read().s)return'手番';const n=moves().length;if(n<8)return'手が少ない';e.clear(1);e.skip(0);e.think(ms,20,0,-1,1);const m=o[0],s=o[1];let pv=[...o.slice(5,5+o[4])];put(sp);const f=names(m);if(!f.length)return'手筋でない';
 // 頭金は、すぐ詰む手がそれ1つだけならよい（ほかの手でも勝てる局面が多いため）
 if(MATE.has(f[0].n)){put(sp);const q=moves().filter(x=>{put(sp);e.play(x.m);return e.check()&&!e.moves()});return q.length===1&&q[0].m===m?{n:f[0].n,line:[m],gap:9999,s}:'ほかにも詰む'}
 put(sp);e.clear(1);e.skip(m);e.think(ms,20,0,-1,1);const s2=o[1];e.skip(0);const gap=s-s2;
 if(slack?s2>1700||s<-900:s2>1200||s<-600)return'大差';if(gap<(slack?.6:1)*(f[0].n==='割り打ちの銀'?250:WIN.has(f[0].n)||s>29000?350:['焦点の歩','たたきの歩','と金作り','成り捨て','歩頭の桂'].includes(f[0].n)?250:150))return'差が小さい';
 const over=s>29000;put(sp);const k0=mat(read()),key=new Set(f[0].k);const any=['両王手','空き王手'].includes(f[0].n);let win=over,end=over?pv.length:0;pv=pv.slice(0,over?7:6);
 // 両王手と空き王手は玉のほかにねらう駒が決まっていないので、どの駒を取ってもよい。手順を進め、ねらった駒を取ったところ（なければ3手目）で止める
 pv.forEach((x,i)=>{const c=cut(x),p=read();e.play(x);if(i>0&&i%2===0&&!end&&(any||key.has(c.to))&&p.b[c.to]&&p.b[c.to]>>4===1&&(p.b[c.to]&15)!==8){end=i+1}if(i%2&&end&&i>=end&&mat(read())-k0>=3)win=true;if(any&&i===2&&!end&&mat(read())-k0>=4)end=3;if(end&&i===end-1&&mat(read())-k0>=4)win=true});
 if(!slack&&WIN.has(f[0].n)&&(!win||!end))return'得が見えない';if(!end)end=Math.min(3,pv.length);if(end%2===0)end--;if(!slack&&(end<1||end>7))return'手順が長い';
 return{n:f[0].n,line:pv.slice(0,end),gap:over?9999:gap,s}}
const[,me,cmd,...a]=process.argv;
if(me&&me.endsWith('make_waza.mjs')){
if(cmd==='find'){const till=performance.now()+a[0]*1e3,k=[2,3,4,5,8,5,4,3,2],cnt={},only=a[2]&&new Set(a[2].split(','));if(only)for(const n of only)if(!NAMES.includes(n))throw Error('ない手筋 '+n);let g=0;
 while(performance.now()<till){b.fill(0);k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;e.setpos();e.clear(Math.random()*1e9|0);g++;const st=[0,1].map(()=>STRATEGIES[Math.random()*25|0]),got=new Set,nz=[30,120,220][g%3];
  for(let i=0;i<170&&e.moves();i++){const p=read(),hand=()=>load(p);
   let m=0;if(i>16){e.think(25,4,0,-1,1);m=o[0];const f=names(m);hand();if(f.length&&(!only||only.has(f[0].n))&&!got.has(f[0].n)&&(cnt[f[0].n]||0)<30){const n=f[0].n,sp=str(flip(p));let r=check(sp,150);if(typeof r!=='string')r=check(sp,700);if(typeof r!=='string'&&r.n===n){got.add(n);cnt[n]=(cnt[n]||0)+1;fs.appendFileSync(a[1],JSON.stringify({n,sp,gap:r.gap})+'\n')}hand()}}
   // 手筋を絞ったときは、調べた手をそのまま指すことを多くして、先へ進む
   if(only&&i>30&&Math.random()<.7){e.play(m);continue}
   y.set(st[i%2].now(p.b,i%2,i));e.setsty(200);e.think(40,4,nz,i<40?5:-1,1);e.play(o[0])}}
 console.log(g+'局',cnt)}
if(cmd==='pack'){let L=[];try{(0,eval)(fs.readFileSync(new URL('waza.js',D),'utf8'));L=WAZA.L.map(x=>({n:x.n,sp:x.sp,line:x.line}))}catch{}
 const all=[...new Map(a.flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n')).map(t=>JSON.parse(t)).map(x=>[x.sp,x])).values()];
 // 似た局面（盤のちがいが14マス以下）は1つにする
 const near=(p,q)=>{let d=0;for(let i=0;i<81;i++)if(p[i]!==q[i]&&++d>14)return false;return true};
 for(const n of NAMES){const c=all.filter(x=>x.n===n).sort((x,y)=>y.gap-x.gap);let bad={};for(const x of c){if(L.filter(v=>v.n===n).length>=PER)break;if(L.some(v=>near(v.sp,x.sp)))continue;const r=check(x.sp,2500);if(typeof r==='string'||r.n!==n){const w=r.n||r;bad[w]=(bad[w]||0)+1;continue}L.push({n,sp:x.sp,line:r.line})}console.log(n,L.filter(v=>v.n===n).length,'候補'+c.length,bad)}
 L.sort((x,y)=>NAMES.indexOf(x.n)-NAMES.indexOf(y.n));
 const head=fs.readFileSync(new URL('waza_head.txt',import.meta.url),'utf8'),[h1,h2]=head.split('@@');
 fs.writeFileSync(new URL('waza.js',D),h1+L.map(x=>`${x.n} ${x.sp} ${x.line.join()}`).join('\n')+h2)}}
