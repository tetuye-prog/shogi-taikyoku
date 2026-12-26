// 入玉宣言の判定の確認: node tests/nyugyoku.mjs
// tests/nyugyoku.json（先手が入玉して条件がそろう手順の見本）は node tests/nyugyoku.mjs make で作り直す
import assert from 'node:assert';import{readFileSync,writeFileSync}from'node:fs';
globalThis.self=globalThis;const url=f=>new URL(f,import.meta.url),rd=f=>readFileSync(url(f),'utf8');
new Function(rd('../docs/nyugyoku.js'))();new Function(rd('../docs/engine.js'))();
const E=(await WebAssembly.instantiate(Buffer.from(ENGINE_B64,'base64'),{env:{now:()=>performance.now()}})).instance.exports,B=new Int32Array(E.memory.buffer,E.buf(),128),O=new Int32Array(E.memory.buffer,E.out(),608);
const start=off=>{const b=Array(98).fill(0),k=[2,3,4,5,8,5,4,3,2];k.forEach((t,i)=>{b[i]=t|16;b[18+i]=17;b[54+i]=1;b[72+i]=t});b[10]=23;b[16]=22;b[64]=6;b[70]=7;off.forEach(i=>b[i]=0);if(off.length)b[97]=1;return b};
const read=()=>{E.getpos();return{b:[...B.slice(0,81)],h:[[...B.slice(81,89)],[...B.slice(89,97)]],s:B[97]}},set=(mv,b=start([]))=>{B.set(b);E.setpos();mv.forEach(m=>E.play(m))},lm=()=>[...O.slice(0,E.moves())];
const pos=(l,h0={},h1={})=>{const b=Array(81).fill(0),h=[Array(8).fill(0),Array(8).fill(0)];l.forEach(([i,p])=>b[i]=p);for(const t in h0)h[0][t]=h0[t];for(const t in h1)h[1][t]=h1[t];return{b,h}};
// 始まりの局面：敵陣に駒はない。どの駒落ちでも両者の点の合計は54
const HC={'平手':[],'香落ち':[8],'角落ち':[16],'飛車落ち':[10],'二枚落ち':[10,16],'四枚落ち':[10,16,0,8]};
for(const h in HC){const b=start(HC[h]),flip=pos([],{},{}),all=[[0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0]];
 b.slice(0,81).forEach(q=>{if(q&&(q&15)!==8)all[q>>4][q&7]++});flip.h=all;const a=NYU.count(flip,0,h),z=NYU.count(flip,1,h);
 assert.equal(a.pts+z.pts,54,h);assert.equal(a.need+z.need,55);assert.equal(z.need,h==='平手'?27:28);const p={b:b.slice(0,81),h:pos([]).h},r=NYU.count(p,0,h);assert(!r.king&&!r.n&&!r.pts&&!r.ok)}
// 条件の境目。敵陣の10枚（と金5・龍・馬・金3）＝18点、持ち駒で点を足す
const ten=[[0,9],[1,9],[2,9],[3,9],[4,9],[5,15],[6,14],[7,5],[8,5],[9,5]],K=[20,8],up=l=>l.map(([i,p])=>[80-i,p|16]);
let r=NYU.count(pos([K,...ten],{1:10}),0);assert.deepEqual(r,{king:true,n:10,pts:28,need:28,chk:false,ok:true});
assert(!NYU.count(pos([K,...ten],{1:9}),0).ok);assert(!NYU.count(pos([K,...ten],{1:10}),0,'平手',true).ok);assert(!NYU.count(pos([[29,8],...ten],{1:10}),0).ok); // 1点足りない／王手／玉が4段目
r=NYU.count(pos([K,...ten.slice(0,9)],{1:18}),0);assert(r.n===9&&r.pts===35&&!r.ok);assert.equal(NYU.count(pos([K,...ten,[27,7],[30,1]],{1:9}),0).pts,27); // 4段目の駒は数えない
assert(NYU.count(pos(up([K,...ten]),{},{1:9}),1).ok&&!NYU.count(pos(up([K,...ten]),{},{1:8}),1).ok);assert.equal(NYU.count(pos([],{7:2,6:2,5:1,1:3}),0).pts,24);
if(process.argv[2]==='make'){ // 先手は駒を取り、敵陣へ進める。後手は取らず、王手もしない
 let sd=7;const rnd=()=>(sd=sd*48271%2147483647)/2147483647,V=[0,1,1,1,2,2,9,9];let done=null;
 for(let t=0;t<200&&!done;t++){let part=0;const mv=[],c0=()=>NYU.count(read(),0,'平手',!!E.check());
  for(let i=0;i<360;i++){set(mv);const l=lm();if(!l.length||E.repeat())break;const p=read();if(!(i&1)){const x=c0();if(x.ok){if(part>4)done=mv;break}part+=x.king}
   let bm=0,bs=-1e9;for(const m of l){set([...mv,m]);const q=read(),n=lm().length,chk=!!E.check();if(!n||E.repeat())continue;let s=rnd()*2;
    if(i&1){const to=m&255,cap=p.b[((to/11|0)-2)*9+to%11-1];s-=(cap?50:0)+(chk?80:0)}
    else{const x=NYU.count(q,0);q.b.forEach((v,j)=>{if(v&&!(v>>4)){const y=j/9|0;s+=(v&15)===8?(mv.length>30?(8-Math.max(y,1))*6:0):y<3?6:(8-y)*.6}});s+=x.pts*2+(chk?-30:0);
     // 取られる手は避ける
     for(const o of lm()){const to=o&255,v=q.b[((to/11|0)-2)*9+to%11-1];if(v&&!(v>>4)&&(o>>8&255)<200)s-=V[v&7]*1.5}}
    if(s>bs){bs=s;bm=m}}
   if(!bm)break;mv.push(bm)}}
 assert(done,'見本を作れませんでした');writeFileSync(url('nyugyoku.json'),JSON.stringify(done)+'\n');console.log(done.length+'手')}
const mv=JSON.parse(rd('nyugyoku.json'));mv.forEach((m,i)=>{set(mv.slice(0,i));assert(lm().includes(m),i)});set(mv);
const e=NYU.count(read(),0,'平手',!!E.check());assert(e.ok&&read().s===0);set(mv.slice(0,-2));const f=NYU.count(read(),0,'平手',!!E.check());assert(f.king&&!f.ok);console.log('入玉宣言 OK',mv.length,e);
