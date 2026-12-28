// かえる輪唱会：きまり（画面なし）。輪を回して、どの拍もちょうどよい数の声にする
{
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 池：b 拍の数、n 回せる輪の数、x 動かない輪、q しずかな拍、m 月の拍（二声）、w 手をつないだ組、o 逆まわりの組、f うらがえせる輪
const P=[{n:'田んぼのみなくち',t:'苗がのびるころ、水の口に、声のちいさな蛙があつまる',c:0,s:[[6,2,1],[8,2,1],[8,3,1],[8,3,1],[10,3,1],[10,3,1],[12,3,1],[12,3,1]]},
{n:'雨の蓮池',t:'さぎがいる。さぎの拍では、だれも鳴いてはいけない',c:1,s:[[8,3,0,2],[10,3,0,2],[10,3,1,2],[12,3,0,3],[12,4,0,2],[12,4,1,2],[12,4,0,3],[14,4,0,3]]},
{n:'月のため池',t:'月がうつる拍では、ふたりの声をかさねよう',c:2,s:[[8,3,0,0,1],[8,3,0,0,2],[10,3,0,1,1],[10,4,0,0,2],[12,4,0,1,2],[12,4,0,0,3],[12,4,1,2,2],[14,4,0,2,3]]},
{n:'山の沢',t:'手をつないで離れない蛙がいる。ひとりを回すと、もうひとりも回る',c:3,s:[[8,3,0,1,0,1],[10,3,0,2,0,1],[10,4,0,1,1,1],[12,4,0,2,0,1],[10,4,0,2,0,0,1],[12,4,0,1,1,0,1],[12,5,0,2,0,1],[14,5,0,2,1,1]]},
{n:'蛍の淵',t:'ひっくりかえって鳴くのが好きな蛙がいる。回すだけでは、うまらない',c:4,s:[[8,3,0,1,0,0,0,1],[10,3,0,2,0,0,0,1],[10,4,0,1,1,0,0,1],[12,4,0,2,0,0,0,2],[12,4,0,1,2,1,0,1],[14,4,0,3,0,0,0,2],[12,5,0,2,1,0,1,1],[16,5,0,3,2,1,0,1]]}];
const NM=['こまめ','ごんた','すず','もくべえ','ちよ','ひょうた','おこめ','くろまる','げんさん','つゆ'];
function gen(seed,sp){const[B,n,x=0,q=0,m=0,w=0,o=0,f=0]=sp;for(let a=0;a<400;a++){const R=rng(seed*7919+a*104729),ri=k=>Math.floor(R()*k),mix=l=>{for(let i=l.length;i>1;){const j=ri(i--);[l[i],l[j]]=[l[j],l[i]]}return l};
 const t=Array(B).fill(1),bs=mix([...Array(B).keys()]);for(let i=0;i<q;i++)t[bs[i]]=0;for(let i=0;i<m;i++)t[bs[q+i]]=2;
 const N=n+x,rg=Array.from({length:N},()=>[]),sl=[];t.forEach((c,b)=>{for(let i=0;i<c;i++)sl.push(b)});mix(sl);if(sl.length<N*2)continue;let bad=0;
 sl.forEach((b,i)=>{const c=rg.map((r,j)=>[i<N*2&&r.length<2?-9+j*.01:r.length*.55+R()*2.2,j]).filter(([,j])=>!rg[j].includes(b)).sort((p,q)=>p[0]-q[0]);if(!c.length)bad=1;else rg[c[0][1]].push(b)});if(bad||rg.some(r=>r.length<2))continue;
 rg.forEach(r=>r.sort((a,b)=>a-b));const per=r=>{for(let k=1;k<B;k++)if(r.every(b=>r.includes((b+k)%B)))return k;return B};if(rg.some(r=>per(r)<B&&B>8))continue;
 // 動かない輪は外がわ。組は、回せる輪の中から
 rg.sort((a,b)=>b.length-a.length);const fx=mix([...rg.keys()]).slice(0,x),mv=mix([...rg.keys()].filter(i=>!fx.includes(i))),G=[];let k=0;for(let i=0;i<w+o;i++)G.push({r:[mv[k++],mv[k++]],d:[1,i<w?1:-1],f:0,fl:0,o:0});while(k<n)G.push({r:[mv[k++]],d:[1],f:0,fl:0,o:0});
 let c=0;for(const g of G)if(g.r.length===1&&c<f){const r=rg[g.r[0]];if(!sym(r,B)){g.f=1;c++}}if(c<f)continue;
 const p={B,t,rg,G,fx,seed};const S=solve(p,5);if(!S.length||S.length>(B<9?6:4))continue;
 for(let z=0;z<60;z++){for(const g of G){g.o=ri(B);g.fl=g.f?ri(2):0}const e=err(p),d=S.reduce((d,s)=>Math.min(d,G.filter((g,i)=>g.o!==s[i][0]||g.fl!==s[i][1]).length),9);if(d>=Math.min(n-w-o,G.length)&&e>=Math.min(4,B/3))return p}}
 throw new Error('作れない '+sp)}
const refl=(r,B)=>r.map(b=>(2*r[0]-b+B*2)%B).sort((a,b)=>a-b);
function sym(r,B){const q=refl(r,B);for(let k=0;k<B;k++)if(q.every(b=>r.includes((b+k)%B)))return 1;return 0}
// 輪 i が、いま鳴く拍
function beats(p,i){for(const g of p.G){const j=g.r.indexOf(i);if(j>=0){const r=g.fl?refl(p.rg[i],p.B):p.rg[i];return r.map(b=>((b+g.o*g.d[j])%p.B+p.B)%p.B)}}return p.rg[i]}
function count(p){const c=Array(p.B).fill(0);p.rg.forEach((_,i)=>beats(p,i).forEach(b=>c[b]++));return c}
const err=p=>{const c=count(p);return c.reduce((e,x,b)=>e+Math.abs(x-p.t[b]),0)},ok=p=>err(p)===0;
// 答えをさがす（多くても mx 個）。答えは [まわし方, うら] の並び
function solve(p,mx=1){const B=p.B,c=Array(B).fill(0);p.fx.forEach(i=>p.rg[i].forEach(b=>c[b]++));if(c.some((x,b)=>x>p.t[b]))return[];const L=p.G.map((g,k)=>({g,k,n:g.r.reduce((a,i)=>a+p.rg[i].length,0)})).sort((a,b)=>b.n-a.n),out=[],A=[];
 const go=d=>{if(out.length>=mx)return;if(d===L.length){if(c.every((x,b)=>x===p.t[b]))out.push(p.G.map((_,k)=>A[k]));return}const{g,k}=L[d];for(let f=0;f<=g.f;f++)for(let o=0;o<B;o++){const u=[];g.r.forEach((i,j)=>(f?refl(p.rg[i],B):p.rg[i]).forEach(b=>u.push(((b+o*g.d[j])%B+B)%B)));u.forEach(b=>c[b]++);if(u.every(b=>c[b]<=p.t[b])){A[k]=[o,f];go(d+1)}u.forEach(b=>c[b]--)}};go(0);return out}
// てつだい：いちばん近い答えに向けて、ひとつの組を正しい所へ
function hint(p){const S=solve(p,30);let bs=null;for(const s of S){const d=p.G.filter((g,i)=>g.o!==s[i][0]||g.fl!==s[i][1]).length;if(!bs||d<bs[0])bs=[d,s]}if(!bs||!bs[0])return -1;const i=p.G.findIndex((g,i)=>g.o!==bs[1][i][0]||g.fl!==bs[1][i][1]);[p.G[i].o,p.G[i].fl]=bs[1][i];return i}
// 問題の番号。難しさがなだらかに上がるように選んだもの（きまりを変えたら選び直す）
const SD=[17,7048,5079,22110,17141,11172,8203,234,4265,14296,1327,4358,23389,16420,19451,2482,5513,3544,7575,20606,7637,13668,2699,3730,3761,12792,9823,16854,2885,15916,21947,19978,8009,14040,20071,1102,9133,13164,24195,3226];
const stage=i=>gen(SD[i],P[i/8|0].s[i%8]);
// 朝まで：n 問目
const endless=(seed,n)=>gen(seed+n*13,[[6,2,1],[8,2,1],[8,3,0,1],[8,3,1],[8,3,0,0,1],[10,3,0,2],[10,3,1],[10,3,0,1,1],[10,3,0,1,0,1],[12,3,0,3],[10,3,0,1,0,0,0,1],[12,4,0,2],[12,4,0,1,1]][Math.min(12,n)]);
const daily=d=>gen(d,[[12,4,0,2,1],[12,4,0,3],[14,4,0,2,1],[12,4,0,2,0,1],[12,4,0,2,0,0,0,1],[14,5,0,2,0,1],[12,5,0,1,2]][d%7]);
// ふし：拍ごとの音の高さ。輪がそろうと、ひとつの歌になる
const SCL=[[0,2,4,7,9],[0,3,5,7,10],[0,2,5,7,9],[0,2,3,7,9],[0,2,4,6,9]];
function tune(seed,B,c){const R=rng(seed*331+7),s=SCL[c],a=[];let d=4+Math.floor(R()*3);const h=B>>1;for(let b=0;b<B;b++){if(b>=h&&b<B-2&&R()<.72)d=a[b-h]+(R()<.3?1:0);else d+=[-2,-1,-1,1,1,2,0][Math.floor(R()*7)];d=Math.max(1,Math.min(10,d));if(b===B-1)d=5;a.push(d)}return a.map(d=>s[d%5]+12*(d/5|0))}
self.KW={P,NM,gen,stage,endless,daily,beats,count,err,ok,solve,hint,tune,N:P.length*8};
}
