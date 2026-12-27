// リバーシの思考。盤は10×10（外周は壁）。1=黒 2=白 3=庭石（だれも置けず、はさむ列もそこで切れる）。マスは (行+1)*10+列+1。画面と裏方（Worker）の両方で使う
self.RV=function(){
const D=[-11,-10,-9,-1,1,9,10,11],SQ=[];for(let r=0;r<8;r++)for(let c=0;c<8;c++)SQ.push(r*10+c+11);
const CORNER=[11,18,81,88],NEAR={11:[12,21,22],18:[17,28,27],81:[82,71,72],88:[87,78,77]};
const PV=new Int32Array(100);[[100,-25,10,5],[-25,-45,1,1],[10,1,3,2],[5,1,2,1]].forEach((w,r)=>w.forEach((v,c)=>{for(const a of[r,7-r])for(const b of[c,7-c])PV[a*10+b+11]=v}));
const ORD=SQ.slice().sort((a,b)=>PV[b]-PV[a]);
let x=88172645;const rn=()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return x|0};const Z=[0,1,2].map(()=>Int32Array.from({length:100},rn)),Z2=[0,1,2].map(()=>Int32Array.from({length:100},rn));
const N=1<<19,tk=new Int32Array(N),tv=new Int16Array(N),ti=new Int32Array(N); // ti: 深さ|種類|手
const b=new Int8Array(100);let h1=0,h2=0,empt=0,nodes=0,stop=0,late=false;const st=new Int32Array(2000);let sp=0;
function set(a){b.fill(3);h1=h2=empt=0;SQ.forEach((s,i)=>{b[s]=a[i];if(a[i]===3)return;if(a[i]){h1^=Z[a[i]][s];h2^=Z2[a[i]][s]}else empt++});sp=0}
const get=()=>SQ.map(s=>b[s]);
function can(s,p){if(b[s])return false;const o=3-p;for(let k=0;k<8;k++){const d=D[k];let q=s+d;if(b[q]!==o)continue;do q+=d;while(b[q]===o);if(b[q]===p)return true}return false}
function play(s,p){const o=3-p,t=sp;for(let k=0;k<8;k++){const d=D[k];let q=s+d;if(b[q]!==o)continue;do q+=d;while(b[q]===o);if(b[q]===p){q-=d;while(q!==s){b[q]=p;h1^=Z[1][q]^Z[2][q];h2^=Z2[1][q]^Z2[2][q];st[sp++]=q;q-=d}}}const n=sp-t;if(!n)return 0;b[s]=p;h1^=Z[p][s];h2^=Z2[p][s];empt--;st[sp++]=n;st[sp++]=s;return n}
function undo(p){const s=st[--sp],n=st[--sp],o=3-p;b[s]=0;h1^=Z[p][s];h2^=Z2[p][s];empt++;for(let i=0;i<n;i++){const q=st[--sp];b[q]=o;h1^=Z[1][q]^Z[2][q];h2^=Z2[1][q]^Z2[2][q]}}
const moves=p=>SQ.filter(s=>can(s,p)),mob=p=>{let n=0;for(let i=0;i<64;i++)if(!b[ORD[i]]&&can(ORD[i],p))n++;return n},diff=p=>{let n=0;for(let i=0;i<64;i++){const v=b[SQ[i]];if(v&&v<3)n+=v===p?1:-1}return n};
// 評価：角、角のとなり、置ける場所の数、外にさらした石、角から続く安全な辺
function evalu(p){const o=3-p;let v=0,f=0;for(const c of CORNER){const w=b[c];if(w===3)continue;if(w){const g=w===p?1:-1;v+=g*110;const dx=c%10===1?1:-1,dy=c<20?10:-10;for(const d of[dx,dy]){let q=c+d;for(let i=0;i<6&&b[q]===w;i++,q+=d)v+=g*16}}else{const n=NEAR[c];for(let i=0;i<3;i++){const w2=b[n[i]];if(w2&&w2<3)v+=(w2===p?-1:1)*(i===2?48:22)}}}
 for(let i=0;i<64;i++){const s=SQ[i],w=b[s];if(!w||w===3)continue;for(let k=0;k<8;k++)if(!b[s+D[k]]){f+=w===p?-1:1;break}}const a=mob(p),c=mob(o);if(!a&&!c){const d=diff(p);return d>0?10000+d*10:d<0?-10000+d*10:0}v+=(a-c)*11+(a?0:-45)+(c?0:45)+f*5;if(empt<20)v+=diff(p)*(20-empt)*.25;return v|0}
const tick=()=>{if((++nodes&1023)===0&&performance.now()>stop)late=true};
function ab(p,d,al,be,ps){tick();if(late)return 0;if(d<=0)return evalu(p);const k=(h1^(p*0x9e3779b1))|0,i=(k>>>0)%N;let tm=0;if(tk[i]===(h2^p)){const e=ti[i],dd=e&63,fl=e>>6&3;tm=e>>8;if(dd>=d&&!(e>>16&1)){const v=tv[i];if(fl===0||fl===1&&v>=be||fl===2&&v<=al)return v}tm&=127}
 let best=-32000,bm=0;const a0=al;for(let j=-1;j<64;j++){const s=j<0?tm:ORD[j];if(!s||j>=0&&s===tm||b[s]||!play(s,p))continue;const v=-ab(3-p,d-1,-be,-al,0);undo(p);if(late)return 0;if(v>best){best=v;bm=s;if(v>al)al=v;if(al>=be)break}}
 if(!bm){if(ps){const q=diff(p);return q>0?10000+q*10:q<0?-10000+q*10:0}return-ab(3-p,d,-be,-al,1)}
 tk[i]=h2^p;tv[i]=best;ti[i]=d|(best>=be?1:best<=a0?2:0)<<6|bm<<8;return best}
// 終盤：最後まで読み切って石差を返す
function solve(p,al,be,ps){tick();if(late)return 0;if(!empt)return diff(p);const deep=empt>=6;let i=0,tm=0;if(deep){i=((h1^(p*0x9e3779b1))>>>0)%N;if(tk[i]===(h2^p^0x5bd1e995)){const e=ti[i],fl=e>>6&3,v=tv[i];if(fl===0||fl===1&&v>=be||fl===2&&v<=al)return v;tm=e>>8&127}}
 let L=[];for(let j=0;j<64;j++){const s=ORD[j];if(!b[s]&&can(s,p)){let w=j;if(s===tm)w=-1e4;else if(deep){play(s,p);w+=mob(3-p)*14;undo(p)}L.push([w,s])}}if(!L.length)return ps?diff(p):-solve(3-p,-be,-al,1);if(deep)L.sort((a,c)=>a[0]-c[0]);
 let best=-99,bm=0;const a0=al;for(const[,s]of L){play(s,p);const v=-solve(3-p,-be,-al,0);undo(p);if(late)return 0;if(v>best){best=v;bm=s;if(v>al)al=v;if(al>=be)break}}
 if(deep){tk[i]=h2^p^0x5bd1e995;tv[i]=best;ti[i]=empt|(best>=be?1:best<=a0?2:0)<<6|bm<<8}return best}
// 考える。返り値 m:手 s:点（相手から見た自分の良さ） x:読み切った石差（なければ null） all:手ごとの点
function think(a,p,o){set(a);const M=moves(p).sort((c,d)=>PV[d]-PV[c]);nodes=0;late=false;const t0=performance.now();stop=t0+(o.ms||1000);if(!M.length)return{m:0,s:0,x:null,all:[],d:0};
 if(empt<=(o.end||0)){const all=[];let best=-99,bm=M[0];for(const s of M){play(s,p);const v=-solve(3-p,o.full?-64:-64,o.full?64:-best,0);undo(p);if(late)break;all.push([s,v]);if(v>best){best=v;bm=s}}if(!late)return{m:bm,s:best>0?10000+best*10:best<0?-10000+best*10:0,x:best,all,d:empt};late=false;sp=0;set(a);stop=t0+(o.ms||1000)*1.6}
 let R={m:M[0],s:0,x:null,all:M.map(s=>[s,0]),d:0},L=M.slice();for(let d=1;d<=Math.min(o.depth||30,empt);d++){const all=[];let best=-32000,bm=0;for(const s of L){play(s,p);const w=o.noise||o.full?32000:-best,v=-ab(3-p,d-1,-32000,w,0);undo(p);if(late)break;all.push([s,v]);if(v>best){best=v;bm=s}}if(late){set(a);break}R={m:bm,s:best,x:null,all,d};L=[bm,...L.filter(s=>s!==bm)]}
 if(o.noise){let q=-1e9;for(const[s,v]of R.all){const w=v+(Math.random()-.5)*2*o.noise;if(w>q){q=w;R.m=s}}}R.ms=performance.now()-t0;return R}
return{SQ,CORNER,NEAR,set,get,can,play,undo,moves,mob,diff,think,evalu,get empties(){return empt}}};
