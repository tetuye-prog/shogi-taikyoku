// 成績と段級位の計算の確認: node tests/record.mjs
import assert from 'node:assert';import{readFileSync}from'node:fs';
globalThis.self=globalThis;new Function(readFileSync(new URL('../docs/record.js',import.meta.url),'utf8'))();
const R=RECORD,g=(o={})=>({w:0,lv:2,hc:'平手',me:0,sty:'棒銀',tm:0,ply:80,md:0,ast:0,d:'2026-01-01',...o});
for(const bad of[null,1,'x',[],{r:'a',k:99,lv:[1],sty:{a:1},g:[null,3]},{r:NaN,k:-1}]){const L=R.fix(bad);assert(L.k===0&&L.r===340&&!L.g.length,JSON.stringify(L))}
let L=R.fix();const x=R.add(L,g());assert(x.r1>x.r0&&L.n===1&&L.lv[2][0]===1&&L.sty['棒銀'][0]===1&&L.run===1);
let r=L.r;R.add(L,g({ast:1}));assert(L.r===r&&L.as[0]===1&&L.lv[2][0]===1&&L.run===1);
assert(R.add(L,g({md:1,ln:5,w:1}))===null&&L.end[5][1]===1&&L.r===r);R.add(L,g({md:1,ln:5,ast:1}));assert(L.end[5][0]===0);
assert(JSON.stringify(R.fix(JSON.parse(JSON.stringify(L))))===JSON.stringify(L));
assert(R.foe(g({hc:'二枚落ち'}))<R.foe(g())&&R.foe(g({hc:'二枚落ち',me:1}))>R.foe(g()));
assert(R.prog(340,0).pct===0&&R.prog(449.9,0).left===1&&R.prog(5000,16).next===null);
// 昇級のあと1回負けただけでは下がらず、負け続ければ下がる。下限より下へは行かない
L=R.fix({r:780,k:4,n:50});R.add(L,g({lv:1,w:1}));assert(L.k===4&&L.best===4);for(let i=0;i<8;i++)R.add(L,g({lv:1,w:1}));assert(L.k<4&&L.best===4&&L.run===0);
for(let i=0;i<300;i++)R.add(L,g({lv:0,w:1}));assert(L.r===340&&L.k===0&&L.g.length===100);
// 実力どおりに勝ち負けする人は、その強さの段級位に落ち着く
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
for(const t of[500,1100,1700]){L=R.fix();let s=0;const lv=R.LVR.indexOf(R.LVR.reduce((a,b)=>Math.abs(b-t)<Math.abs(a-t)?b:a));for(let i=0;i<400;i++){R.add(L,g({lv,w:rnd()<1/(1+10**((R.LVR[lv]-t)/400))?0:1}));if(i>=100)s+=L.r}s/=300;console.log('実力',t,R.RANKS[R.rank(t)],'→ 平均',Math.round(s),R.RANKS[R.rank(s)]);assert(Math.abs(s-t)<80)}
L=R.fix();const h=[];for(let i=0;i<10;i++){R.add(L,g());h.push(R.RANKS[L.k])}console.log('中級に10連勝',h.join(' '));
L=R.fix();const h2=[];for(let i=0;i<10;i++){R.add(L,g({lv:0}));h2.push(R.RANKS[L.k])}console.log('入門に10連勝',h2.join(' '));
// おまかせ：点が上がるほど強い相手になり、駒落ちの分も見る。ずっとおまかせで指しても実力に落ち着く
const ord=[0,6,1,7,2,8,3,9,4,10,5];assert(R.LVR.length===11&&ord.every((v,i)=>!i||R.LVR[v]>R.LVR[ord[i-1]]));
let pre=0;for(let r=340;r<2300;r+=5){const k=ord.indexOf(R.pick(r,'平手',0));assert(k===pre||k===pre+1);pre=k}assert(pre===10&&R.pick(340,'平手',0)===0);
assert(R.LVR[R.pick(900,'二枚落ち',0)]>R.LVR[R.pick(900,'平手',0)]&&R.LVR[R.pick(900,'二枚落ち',1)]<R.LVR[R.pick(900,'平手',0)]);
for(const t of[500,900,1300,1800]){L=R.fix();let s=0;for(let i=0;i<400;i++){const lv=R.pick(L.r,'平手',0);R.add(L,g({lv,w:rnd()<1/(1+10**((R.LVR[lv]-t)/400))?0:1}));if(i>=100)s+=L.r}s/=300;console.log('おまかせ 実力',t,'→ 平均',Math.round(s));assert(Math.abs(s-t)<80)}
console.log('OK');
