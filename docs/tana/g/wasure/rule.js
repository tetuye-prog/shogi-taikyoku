// 森の駅の忘れもの係：きまりと問題づくり（画面なし）。node でも動く
(()=>{
// 物。t 名前、c なかま（身につける、入る、ひらく、雨、ひと組）
const KI=[{t:'傘',c:['ko','am']},{t:'帽子',c:['mi']},{t:'手袋',c:['mi','ku']},{t:'マフラー',c:['mi']},{t:'長ぐつ',c:['mi','ku','am']},{t:'かばん',c:['ha']},{t:'水筒',c:['ha']},{t:'弁当箱',c:['ha','ko']},{t:'手帳',c:['ko']},{t:'巾着',c:['ha']},{t:'せんす',c:['ko']},{t:'ぬいぐるみ',c:[]}];
const CA={mi:'身につける物',ha:'中に物を入れる物',ko:'ひらく物',am:'雨の日に使う物',ku:'ふたつでひと組の物'},CO=['赤','青','黄色','緑','白'],PA=['無地','しま','水玉','星'],PL=['電車','ホーム','待合室'];
// 客。p 0 正直 1 にわとり（ひとつだけ思いちがい） 2 たぬき（ぜんぶ逆）
const WHO=[{t:'ねこ',p:0},{t:'いぬ',p:0},{t:'うさぎ',p:0},{t:'しか',p:0},{t:'りす',p:0},{t:'あひる',p:0},{t:'ねずみ',p:0},{t:'きつね',p:0},{t:'にわとり',p:1},{t:'たぬき',p:2},{t:'ひよこ',p:1},{t:'こだぬき',p:2}];
const mk=s=>{let x=s%2147483646+1;return()=>(x=x*16807%2147483647)/2147483647};
// 証言 {a 種類, v 値, n 打ち消し}。a: c 色 p 柄 l 場所 g なかま k 物の名 r おそろい（v 相手の番号, f 何が）
const raw=(q,it,as)=>{let b;if(q.a==='g')b=KI[it.k].c.includes(q.v);else if(q.a==='r'){const o=as[q.v];if(o==null||o<0)return null;b=as.I[o][q.f]===it[q.f]}else b=it[q.a]===q.v;return q.n?!b:b};
// 物 it が、客 c の話に合うか。相手がわからないおそろいは「どちらもありえる」
const fits=(c,it,as)=>{let t=0,f=0,u=0;for(const q of c.q){const b=raw(q,it,as);b===null?u++:b?t++:f++}return c.p===0?f===0:c.p===1?f<=1&&f+u>=1:t===0};
// 答えの数を数える（2つ見つけたら止める）。got は、もう返した物
function solve(P,got=[],lim=2){const n=P.C.length,as=Array(n).fill(null),I=P.I;as.I=I;const used=new Set;got.forEach((v,i)=>{if(v!=null){as[i]=v;if(v>=0)used.add(v)}});const out=[];const base=P.C.map((c,i)=>as[i]!=null?null:I.map((_,j)=>j).filter(j=>!used.has(j)&&fits(c,I[j],as)));
 const go=()=>{if(out.length>=lim)return;let b=-1,bl=null;for(let i=0;i<n;i++){if(as[i]!=null)continue;const l=P.C[i].x?[-1]:base[i].filter(j=>!used.has(j)&&fits(P.C[i],I[j],as));if(!l.length)return;if(!bl||l.length<bl.length){b=i;bl=l}}if(b<0){if(P.C.every((c,i)=>as[i]<0||fits(c,I[as[i]],as)))out.push([...as]);return}for(const j of bl){as[b]=j;if(j>=0)used.add(j);go();as[b]=null;if(j>=0)used.delete(j)}};go();return out}
// いま、その客に合う物（返した物をのぞく。相手がわからないおそろいは残す）
const cand=(P,i,got)=>{const as=P.C.map((_,j)=>got[j]??null);as.I=P.I;const used=new Set(got.filter(v=>v!=null&&v>=0));return P.I.map((_,j)=>j).filter(j=>!used.has(j)&&fits(P.C[i],P.I[j],as))};
// はじめから棚にない人は、話に合う物が（返した物をふくめて）ひとつもない
const none=(P,i,got)=>{const as=P.C.map((_,j)=>got[j]??null);as.I=P.I;return!P.I.some(it=>fits(P.C[i],it,as))};
// すなおに考えて（候補がひとつの客から返す）、どう進むか。w は、同時に返せる客の数の列
function walk(P){const got=P.C.map(()=>null),w=[];let left=P.C.length;while(left){const l=P.C.map((c,i)=>got[i]!=null?-1:none(P,i,got)?i:cand(P,i,got).length===1?i:-1).filter(i=>i>=0);if(!l.length)return{ok:false,w,left};w.push(l.length);const i=l[0];got[i]=none(P,i,got)?-1:cand(P,i,got)[0];left--}return{ok:true,w,left:0,got}}
// 駅。n 物の数、c 客の数、x 棚にない客、t にわとり、u たぬき、r おそろい、ng 打ち消しの出やすさ、w さいしょに返せる客の上限、hd すなおでは解けない問題もまぜる
const ST=[{t:'あさつゆ駅',d:'みんな正直。話に合う物をさがす',n:[6,8],c:[4,5],x:0,h:0,u:0,r:0,ng:.12,w:[4,2]},
{t:'くるみ坂',d:'まだ届いていない物も、たずねてくる',n:[8,9],c:[5,6],x:1,h:0,u:0,r:0,ng:.35,w:[3,2]},
{t:'さざなみ駅',d:'にわとりは、ひとつだけ思いちがい',n:[8,10],c:[5,7],x:.5,h:[1,2],u:0,r:0,ng:.3,w:[3,1]},
{t:'星見とうげ',d:'たぬきの話は、ぜんぶ逆さま',n:[9,11],c:[6,7],x:.6,h:[0,1],u:[1,2],r:0,ng:.3,w:[3,1]},
{t:'しゅうてん',d:'おそろいの話も出る、いちばん長い窓口',n:[10,12],c:[7,8],x:.7,h:[1,1],u:[1,2],r:[1,1],ng:.3,w:[3,1]}];
// 問題をつくる。seed ごとに、いつも同じ
function gen(seed,s,k=.5){const S=ST[s],r=mk(seed*7919+s*104729+13),R=n=>r()*n|0,P=l=>l[R(l.length)],ip=(a)=>Array.isArray(a)?Math.round(a[0]+(a[1]-a[0])*k):a,sh=l=>{l=[...l];for(let i=l.length;i-->1;){const j=R(i+1);[l[i],l[j]]=[l[j],l[i]]}return l};
 const n=ip(S.n),nc=ip(S.c);for(let T=0;T<2000;T++){
  const ks=sh([...Array(12).keys()]).slice(0,Math.min(12,Math.round(n*.62)+1)),cs=sh([0,1,2,3,4]).slice(0,n<8?3:4),I=[],se=new Set;while(I.length<n){const o={k:P(ks),c:P(cs),p:R(4),l:R(3)},y=o.k*100+o.c*10+o.p;if(se.has(y)||I.filter(q=>q.k===o.k).length>=3)continue;se.add(y);I.push(o)}
  const nx=r()<S.x?1:0,nh=ip(S.h),nu=ip(S.u);let who=[...sh([0,1,2,3,4,5,6,7]).slice(0,nc-nh-nu),...[8,10].slice(0,nh),...[9,11].slice(0,nu)];who=sh(who);const own=sh([...Array(n).keys()]).slice(0,nc),C=[],bad=[];
  const xi=nx?who.findIndex(w=>WHO[w].p===0):-1;let gh=null;if(nx){let z=0;do gh={k:P(ks),c:P(cs),p:R(4),l:R(3)};while(I.some(o=>o.k===gh.k&&o.c===gh.c)&&z++<50)}
  const as=own.map((v,i)=>i===xi?-1:v);as.I=I;let rl=ip(S.r);
  for(let i=0;i<nc;i++){const p=WHO[who[i]].p,it=i===xi?gh:I[own[i]],q=[],ty=sh(['c','p','l','g','c','p','k']),cnt=p===1?3:p===2?2+(r()<.5?1:0):r()<.3+k*.15?(r()<.35?1:2):r()<.5?2:3,li=p===1?R(3):-1,us=new Set;
   for(const a of ty){if(q.length>=cnt)break;if(us.has(a)||(a==='k'&&(us.has('g')||r()>.3))||(a==='g'&&us.has('k')))continue;us.add(a);const lie=p===2||p===1&&q.length===li;let o;
    if(rl>0&&p===0&&i!==xi&&q.length&&r()<.85){const m=[...Array(nc).keys()].filter(j=>j!==i&&j!==xi);const v=P(m),f=P(['c','p','l']);if(I[own[v]][f]===it[f]&&!C[v]?.q.some(z=>z.a==='r'&&z.v===i)){q.push({a:'r',v,f});rl--;continue}}
    if(a==='g'){const cl=Object.keys(CA),yes=cl.filter(c=>KI[it.k].c.includes(c)),no=cl.filter(c=>!yes.includes(c));o=!lie&&yes.length&&r()>S.ng||lie&&!yes.length?{a,v:P(lie?no:yes)}:lie?(r()<.5?{a,v:P(no)}:{a,v:P(yes),n:1}):{a,v:P(no),n:1}}
    else{const N={c:5,p:4,l:3,k:12}[a],dom=a==='c'?cs:a==='k'?ks:[...Array(N).keys()],ot=dom.filter(v=>v!==it[a]);const neg=r()<S.ng&&a!=='k';o=lie?(r()<.35&&a!=='k'?{a,v:it[a],n:1}:{a,v:P(ot)}):neg?{a,v:P(ot),n:1}:{a,v:it[a]}}
    q.push(o)}
   C.push({w:who[i],p,q,...(i===xi?{x:1}:{})})}
  if(rl>0&&S.r)continue;const Q={I,C,s,seed,as:own.map((v,i)=>i===xi?-1:v)};
  // 棚にない客は、どの物にも合わない。ほかの客は、自分の物に合う
  if(xi>=0&&I.some(it=>fits(C[xi],it,as)))continue;if(C.some((c,i)=>i!==xi&&!fits(c,I[own[i]],as)))continue;
  const a=solve(Q);if(a.length!==1)continue;const w=walk(Q);if(!w.ok)continue;const cap=S.w[0]+(S.w[1]-S.w[0])*k;if(w.w[0]>Math.round(cap))continue;
  const sc=w.w.reduce((x,y,i)=>x+(y===1&&i<nc-1?1:0),0);Q.hard=sc;Q.T=T;return Q}return null}
// 証言の文
const say=(q,P)=>{const n=q.n;if(q.a==='c')return n?`${CO[q.v]}では、ありません`:`色は、${CO[q.v]}です`;if(q.a==='p')return n?(q.v===0?'無地では、ありません':`${PA[q.v]}の柄では、ありません`):q.v===0?'柄はなくて、無地です':`${PA[q.v]}の柄です`;if(q.a==='l')return n?`${PL[q.v]}では、ないはずです`:`${PL[q.v]}で、なくしました`;if(q.a==='g')return n?`${CA[q.v]}では、ありません`:`${CA[q.v]}です`;if(q.a==='k')return`${KI[q.v].t}なんです`;return`${WHO[P.C[q.v].w].t}さんのと、${{c:'同じ色',p:'同じ柄',l:'なくした場所が同じ'}[q.f]}です`};
// ひと窓口。got 客ごとの返した物（-1 は届いていない）
function start(P){return{P,got:P.C.map(()=>null),miss:0,ask:0,hint:0,hp:3,kn:P.C.map(()=>({})),no:P.C.map(()=>[]),over:0}}
function give(r,i,j){if(r.over||r.got[i]!=null)return null;if(j>=0&&r.got.includes(j))return null;if(r.P.as[i]===j){r.got[i]=j;if(r.got.every(v=>v!=null))r.over=1;return true}r.miss++;r.hp--;if(!r.no[i].includes(j))r.no[i].push(j);if(r.hp<=0)r.over=2;return false}
const ASK=2;// 「よく思い出して」は、ひと窓口に2回まで
function ask(r,i,f){if(r.over||r.ask>=ASK||r.got[i]!=null||r.P.as[i]<0&&false)return null;r.ask++;const j=r.P.as[i];r.kn[i][f]=j<0?-1:r.P.I[j][f];return r.kn[i][f]}
const stars=r=>{const b=r.miss+r.ask+r.hint;return b===0?3:b<=2?2:1};
// ヒント：いま決められる客をひとり
function hint(r){const l=r.P.C.map((_,i)=>i).filter(i=>r.got[i]==null);let b=null;for(const i of l){if(none(r.P,i,r.got)){b=b||{i,j:-1};continue}const c=cand(r.P,i,r.got);if(c.length===1)return{i,j:c[0],n:1}}if(b)return b;const i=l[0];return{i,j:r.P.as[i],n:9}}
const API={KI,CA,CO,PA,PL,WHO,ST,gen,solve,walk,cand,none,fits,say,start,give,ask,ASK,stars,hint,mk};
if(typeof module!=='undefined')module.exports=API;else self.WS=API;
})();
