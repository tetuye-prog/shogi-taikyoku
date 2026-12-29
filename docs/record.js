// 成績と段級位。保存は shogi-log（対局の保存 shogi-v1 とは別）。段級位はこのアプリだけの目安で、公式のものではない
{
const KEY='shogi-log',RANKS=['10級','9級','8級','7級','6級','5級','4級','3級','2級','1級','初段','二段','三段','四段','五段','六段','七段'];
const LOW=340,STEP=110,FALL=60,HMAX=1000; // 10級の下限、1つ上がるのに要る点、下限をこれだけ割ると1つ下がる
const LVR=[400,750,1100,1400,1700,1950,575,925,1250,1550,1825],HCR={'香落ち':80,'角落ち':250,'飛車落ち':300,'二枚落ち':500,'四枚落ち':700}; // 相手の点の目安。6〜10 は間の強さ（入門＋〜強豪＋）
const floor=k=>LOW+STEP*k,rank=r=>Math.max(0,Math.min(RANKS.length-1,Math.floor((r-LOW)/STEP)));
const num=(v,d=0)=>Number.isFinite(v)?v:d,tri=o=>{const r={};for(const k in o&&typeof o==='object'?o:{})if(Array.isArray(o[k]))r[k]=[0,1,2].map(i=>num(o[k][i]));return r};
// 相手の点：駒落ちの下手（me=0）なら低く、上手なら高く見る
const foe=g=>LVR[g.lv]+(HCR[g.hc]||0)*(g.me?1:-1);
// 1局のあとの点と段級位。n はそれまでの局数
function next(r,k,n,g){const e=1/(1+10**((foe(g)-r)/400));r=Math.max(LOW,Math.round((r+(n<10?80:32)*([1,0,.5][g.w]-e))*10)/10);const x=rank(r);return[r,x>k||r<floor(k)-FALL?x:k]}
// 推移 h=[[日付, 点, 段級位]…]。前の版の記録には無いので、対局の一覧から計算し直す。いまの点と合わないとき（一覧が古い方から消えているなど）は、いまの1点だけにする
const day=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)?d:'';
function past(L){if(!L.n)return[];const a=L.g.filter(g=>!g.ast&&[0,1,2].includes(g.w)&&LVR[g.lv]),h=[];let r=LOW,k=0;if(a.length===L.n)a.forEach((g,i)=>{[r,k]=next(r,k,i,g);h.push([day(g.d),r,k])});
 return h.length&&Math.abs(r-L.r)<.05&&k===L.k?h:[[day(a.at(-1)?.d),L.r,L.k]]}
// どんな中身でも、読めるところだけ拾って正しい形にする
function fix(o){o=o&&typeof o==='object'?o:{};const r=Math.max(LOW,num(o.r,LOW)),k=Number.isInteger(o.k)&&RANKS[o.k]?o.k:rank(r);
 const L={v:1,r,k,best:Math.max(k,Number.isInteger(o.best)&&RANKS[o.best]?o.best:0),n:num(o.n),run:num(o.run),top:num(o.top),lv:tri(o.lv),sty:tri(o.sty),end:tri(o.end),as:tri({a:o.as}).a||[0,0,0],g:Array.isArray(o.g)?o.g.filter(x=>x&&typeof x==='object').slice(-100):[]};
 L.h=Array.isArray(o.h)?o.h.filter(x=>Array.isArray(x)&&Number.isFinite(x[1])&&RANKS[x[2]]).map(x=>[day(x[0]),x[1],x[2]]).slice(-HMAX):past(L);return L}
function load(){let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}return fix(o)}
function store(L){try{localStorage.setItem(KEY,JSON.stringify(L))}catch{}}
const inc=(o,k,w)=>(o[k]||=[0,0,0])[w]++;
// おまかせ：点がいちばん近い相手を選ぶ（駒落ちの分も見る。同じ近さなら弱い方）
const pick=(r,hc,me)=>LVR.map((v,lv)=>[Math.abs(foe({lv,hc,me})-r),v,lv]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0][2];
// 1局を加える。g={w:0勝 1負 2分, lv, hc, me, sty, tm, ply, md, ln, ast, d}
function add(L,g){
 if(g.md){if(!g.ast)inc(L.end,g.ln,g.w);return null}
 const x={ast:!!g.ast,k0:L.k,k1:L.k,r0:L.r,r1:L.r};
 L.g.push({d:g.d,w:g.w,lv:g.lv,hc:g.hc,me:g.me,sty:g.sty,tm:g.tm,ply:g.ply,ast:g.ast?1:0});L.g=L.g.slice(-100);
 if(g.ast){L.as[g.w]++;return x}
 inc(L.lv,g.lv,g.w);if(g.sty)inc(L.sty,g.sty,g.w);
 L.run=g.w===0?L.run+1:g.w===1?0:L.run;L.top=Math.max(L.top,L.run);
 [L.r,L.k]=next(L.r,L.k,L.n,g);L.n++;L.best=Math.max(L.best,L.k);L.h.push([day(g.d),L.r,L.k]);L.h=L.h.slice(-HMAX);
 x.k1=L.k;x.r1=L.r;return x}
// いまの段級位の中での進み具合
function prog(r,k){const last=k===RANKS.length-1;return{pct:last?100:Math.max(0,Math.min(99,Math.floor((r-floor(k))/STEP*100))),left:last?0:Math.max(1,Math.ceil(floor(k+1)-r)),next:RANKS[k+1]||null}}
self.RECORD={RANKS,floor,LVR,rank,fix,load,store,add,prog,foe,pick};
}
