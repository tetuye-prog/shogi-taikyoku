// 紙ひこうき、海まで：きまり（画面なし）。node でも動く。長さは m、時間は秒
// 指をおくと機首が上がる（揚力が増えて、速さが落ちる）。はなすと機首が下がって速くなる。step(f,dt,hold)
(()=>{
const G=5,GOALY=1;
// 折りかた。cl 指をおいたときの揚力、c0 はなしたとき、cd 抵抗、st 失速する速さ、tr 向きの変わる速さ、v 投げる速さ、sl 着地してからすべる長さ、w 風の受けやすさ。n は要るわた毛の数
const FO=[{t:'へら折り',d:'だれでも飛ばせる、きほんの形',cl:2.5,c0:.32,cd:.05,st:4.8,tr:6,v:14,sl:0,w:1,n:0},
{t:'やり折り',d:'細くて速い。向かい風に強いが、ふわりとは浮かない',cl:2.0,c0:.2,cd:.036,st:5.8,tr:5,v:16,sl:3,w:.65,n:4},
{t:'ひろ折り',d:'羽が広い。上へ吹く風をよくつかむが、追い風も向かい風も大きく受ける',cl:2.9,c0:.45,cd:.058,st:4.1,tr:5,v:12.6,sl:0,w:1.35,n:9},
{t:'すべり折り',d:'腹が平ら。地面や屋根におりてから、つるりとすべる',cl:2.4,c0:.32,cd:.052,st:4.8,tr:6,v:14,sl:15,w:1,n:15},
{t:'つばめ折り',d:'機首の動きがすばやく、失速しにくい',cl:2.8,c0:.22,cd:.052,st:3.5,tr:12,v:14,sl:0,w:1,n:21},
{t:'かさね折り',d:'二枚がさね。重いぶん、投げる力がよくのる',cl:2.5,c0:.26,cd:.042,st:5.2,tr:6,v:16.5,sl:4,w:.8,n:27}];
// 道のり。len 長さ、par めあて、gr 地面の高さ [x,y]…、ob の材料、wd 風の出やすさ、th 絵の色
const CO=[{t:'朝の町',s:'学校の屋上から、川の手前の赤い門まで。',len:470,par:3,sd:11,gr:[[0,0],[470,0]],mix:'hhhbhhyhhb',gap:[4,14],st:16,wd:[0,1,1,2,-1],th:0},
{t:'川と煙突',s:'川をいくつもこえる工場の道。水に落ちると、一投ぶん遅れます。',len:560,par:4,sd:29,gr:[[0,2],[180,0],[560,3]],mix:'bcwbhcwbcwy',gap:[5,16],st:14,wd:[0,1,-1,-1,2],th:1},
{t:'茶畑の坂',s:'のぼり坂。上へ吹く風をつかまえないと、すぐに地面がやってきます。',len:560,par:3,sd:47,gr:[[0,0],[90,4],[180,14],[290,20],[380,34],[470,38],[560,46]],mix:'tfhtftfht',gap:[8,20],st:12,wd:[1,0,-1,2,1],th:2},
{t:'風車の丘',s:'風車の前は、強い追い風。丘と谷がくりかえします。',len:680,par:5,sd:63,gr:[[0,10],[90,2],[170,18],[260,4],[350,24],[450,6],[540,26],[680,8]],mix:'mtthmtmhtm',gap:[10,22],st:9,wd:[-1,-2,0,1,-1],th:3},
{t:'夕ぐれの港',s:'倉庫とクレーン、広い海の入り江。どこにおりるかが、勝負です。',len:760,par:6,sd:87,gr:[[0,3],[760,1]],mix:'bkwwbckwbkwwck',gap:[4,12],st:18,wd:[0,-1,-2,1,1],th:4},
{t:'夜の岬',s:'灯台のむこうは、もう海です。いちばん長い、さいごの道。',len:900,par:7,sd:101,gr:[[0,2],[120,10],[240,6],[330,28],[430,12],[560,36],[640,30],[760,52],[900,58]],mix:'htwmbtchwmtfbtm',gap:[8,20],st:14,wd:[-1,0,1,-2,2],th:5}];
const mk=s=>{let x=s%2147483646+1;return()=>(x=x*16807%2147483647)/2147483647};
const gy=(c,x)=>{const g=c.gr;if(x<=g[0][0])return g[0][1];for(let i=1;i<g.length;i++)if(x<=g[i][0]){const[a,b]=g[i-1],[d,e]=g[i],t=(x-a)/(d-a);return b+(e-b)*(t*t*(3-2*t))}return g.at(-1)[1]};
// 物の形：h 家 b ビル y 銭湯（煙突つき） c 煙突 w 川 t 木 f 茶畑のたき火 m 風車 k クレーン
const KD={h:{w:[9,14],h:[6,8]},b:{w:[12,20],h:[13,26]},y:{w:[16,18],h:[7,8]},c:{w:[12,14],h:[8,10]},w:{w:[22,46],h:[0,0]},t:{w:[6,9],h:[7,12]},f:{w:[7,7],h:[1,1]},m:{w:[3,3],h:[17,21]},k:{w:[5,5],h:[20,26]}};
function build(i,day=0){const o=day?dayCo(day):CO[i],r=mk(o.sd*7919),R=(a,b)=>a+(b-a)*r(),c={...o,ob:[],wi:[],wa:[],bo:[]};let x=26,k=0;const y0=gy(c,0);c.ob.push({k:'s',x:-14,w:22,h:o.st,g:y0});
 while(x<o.len-34){const t=o.mix[k++%o.mix.length],d=KD[t];let w=R(...d.w),h=R(...d.h);if(t==='b'&&x<70)h=Math.min(h,o.st*.8);if(x+w>o.len-22)break;const g=Math.min(gy(c,x),gy(c,x+w)),q={k:t,x,w,h,g};
  if(t==='w'){const a=gy(c,x),b=gy(c,x+w);q.g=Math.min(a,b)-1.2;q.a=a;q.b=b}else q.g=gy(c,x+w/2)-.4;c.ob.push(q);
  // 上へ吹く風
  if('ycf'.includes(t)){const top=q.g+(t==='f'?2:t==='y'?20:24);c.wi.push({x:x+w*(t==='y'?.8:.5)+3,w:t==='f'?20:17,y0:top-(t==='f'?2:4),y1:top+R(22,32),u:R(3.4,4.4),v:0,k:'up'})}
  if(t==='m')c.wi.push({x:x+19,w:34,y0:q.g+h-10,y1:q.g+h+9,u:.6,v:5.5,k:'fan'});x+=w+R(...o.gap)}
 // わた毛5つと、つむじ
 const n=5;for(let j=0;j<n;j++){const X=(j+.75)*o.len/(n+.4),up=c.wi.filter(a=>a.k==='up').sort((a,b)=>Math.abs(a.x-X)-Math.abs(b.x-X))[0];let p;if(up&&Math.abs(up.x-X)<o.len/13&&!c.wa.some(a=>Math.abs(a.x-up.x)<12))p={x:up.x+2,y:up.y0+R(5,11)};else{p={x:X,y:Math.max(top(c,X-3,X+3),top(c,X-20,X+8)-5)+R(5,j%2?16:9)}}if(X<110)p.y=Math.min(p.y,y0+o.st+5);c.wa.push({x:p.x,y:p.y})}
 for(let X=o.len*.16;X<o.len-40;X+=o.len/R(5,7))c.bo.push({x:X+R(-9,9),y:top(c,X-12,X+12)+R(5,13)});return c}
function dayCo(d){const r=mk(d%99991+7),P=(l)=>l[r()*l.length|0],T=r()*6|0,b=CO[T],len=560+(r()*200|0),gr=[[0,P([2,6,10])]];for(let x=110;x<len;x+=80+r()*60)gr.push([Math.round(x),Math.max(0,Math.round(gr.at(-1)[1]+(r()-.45)*26))]);gr.push([len,gr.at(-1)[1]]);const m=[...b.mix+P(['hbt','ywb','mcf','kwh'])];for(let i=m.length;i-->1;){const j=r()*(i+1)|0;[m[i],m[j]]=[m[j],m[i]]}
 return{t:'今日の風',s:'一日にひとつ、だれにでも同じ道と同じ風が吹きます。',len,par:Math.round(len/155),sd:d%99991+3,gr,mix:m.join(''),gap:[6,18],st:P([10,14,18]),wd:b.wd,th:T}}
const prof=(o,x)=>{const t=(x-o.x)/o.w;if(o.k==='h')return o.g+o.h*(.62+.38*(1-Math.abs(2*t-1)));if(o.k==='t')return o.g+o.h*(.75+.25*Math.sqrt(Math.max(0,1-(2*t-1)**2)));return o.g+o.h};
const on=(c,x)=>c.ob.find(o=>x>=o.x&&x<=o.x+o.w&&o.k!=='f');
function top(c,a,b){let m=-99;for(let x=a;x<=b;x+=1){const o=on(c,x);m=Math.max(m,gy(c,x),o&&o.k!=='w'?prof(o,x):-99)}return m}
const surf=(c,x)=>{const o=on(c,x);return o&&o.k!=='w'?Math.max(prof(o,x),gy(c,x)):gy(c,x)};
// ---- ひと旅
function start({n=0,fo=0,day=0,seed=1,lv=0}={}){const c=build(n,day),r={n,fo,day,lv,c,x:0,y:gy(c,0)+c.ob[0].h,pos:null,th:0,pen:0,wait:3,got:[],bo:[],over:0,rn:mk(day||seed),w:0,log:[],far:0};wind(r);return r}
function wind(r){const b=r.c.wd[r.rn()*r.c.wd.length|0];r.w=Math.round((b*1.15+(r.rn()-.5)*.9)*10)/10}
const waitW=r=>{if(r.wait<=0||r.f)return false;r.wait--;const o=r.w;do wind(r);while(Math.abs(r.w-o)<.5);return true};
// 投げる。a 角度（ラジアン）、p 強さ 0〜1
function toss(r,a,p){const q=FO[r.fo],v=q.v*(.55+.45*Math.max(0,Math.min(1,p)));r.th++;r.f={x:r.x+.6,y:r.y+1.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v,cl:.75,t:0,ev:[],mx:r.y,x0:r.x,sl:0,end:null,ba:0};return r.f}
function air(r,x,y){const q=FO[r.fo];let u=r.w*q.w*Math.min(1,.45+Math.max(0,y-gy(r.c,x))/26),v=0;for(const z of r.c.wi){const d=Math.abs(x-z.x)/(z.w/2);if(d<1&&y>z.y0-2&&y<z.y1+4){const e=(1-d*d)*Math.min(1,(z.y1+4-y)/6,(y-z.y0+2)/2);if(z.k==='up')v+=z.u*e*(q.cl>1.8?1.12:1);else{u+=z.v*e;v+=z.u*e}}}return[u,v]}
function step(r,dt,hold){const f=r.f,q=FO[r.fo];if(!f||f.end)return;if(f.sl>0){const d=Math.min(f.sl,Math.max(2.5,f.sl)*dt*1.6+.01);f.sl-=d;const o=on(r.c,f.x),n=on(r.c,f.x+d);if(o!==n&&(!n||n.k==='w'?!!o:surf(r.c,f.x+d)>f.y+.6)||n?.k==='w'){f.sl=0;return done(r,f.k)}f.x+=d;f.y=surf(r.c,f.x);if(f.sl<=.02)done(r,f.k);return}
 f.t+=dt;const[wx,wy]=air(r,f.x,f.y);f.wx=wx;f.wy=wy;const ux=f.vx-wx,uy=f.vy-wy,s=Math.hypot(ux,uy)||.01;f.s=s;// 失速：遅くなりすぎると、ことんと機首が落ちて、しばらく言うことをきかない
 if(f.sk>0)f.sk-=dt;else if(s<q.st&&f.t>.5&&f.cl>.9){f.sk=.9;f.ev.push(['stall'])}const no=f.sk>0;f.cl+=((no?q.c0*.6:hold?q.cl:q.c0)-f.cl)*Math.min(1,(no?14:q.tr)*dt);const stall=s<q.st?Math.max(.2,(s/q.st)**2):1;f.st=no?0:1;const k=.062,L=k*s*s*f.cl*stall*(uy>.62*s?Math.max(0,(.92-uy/s)/.3):1),D=k*s*s*(q.cd+.05*f.cl*f.cl+(no?.1:0));
 let ax=(-uy*L-ux*D)/s,ay=(ux*L-uy*D)/s-G;if(ux<0)ax+=2;f.vx+=ax*dt;f.vy+=ay*dt;const px=f.x,py=f.y;f.x+=f.vx*dt;f.y+=f.vy*dt;f.mx=Math.max(f.mx,f.y);
 r.c.wa.forEach((a,i)=>{if(!r.got.includes(i)&&(a.x-f.x)**2+(a.y-f.y)**2<9){r.got.push(i);f.ev.push(['wa',i])}});r.c.bo.forEach((a,i)=>{if(!f['b'+i]&&(a.x-f.x)**2+(a.y-f.y)**2<9){f['b'+i]=1;const v=Math.hypot(f.vx,f.vy)||1,m=Math.min(19,v+4.5)/v;f.vx*=m;f.vy*=m;f.ev.push(['bo',i])}});
 if(f.x>=r.c.len){f.end='goal';r.over=1;r.far=f;f.ev.push(['end','goal']);r.last={k:'goal',d:f.x-f.x0};return}
 if(f.x<-13||f.t>90){f.x=Math.max(-12,f.x);f.y=surf(r.c,f.x);return done(r,'land')}
 const o=on(r.c,f.x),gr=gy(r.c,f.x);if(o&&o.k!=='w'){const h=prof(o,f.x);if(f.y<=h){const side=!(px>=o.x&&px<=o.x+o.w)&&py<prof(o,Math.max(o.x,Math.min(o.x+o.w,px)))-.8;if(o.k==='t'){f.y=Math.min(f.y,h);return done(r,'tree',o)}if(o.k==='m'||o.k==='k')return done(r,'pole',o);if(side){f.x=px;return done(r,'wall',o)}f.y=h;f.k='roof';if(q.sl&&o.k==='b'||q.sl&&o.k==='s'){f.sl=q.sl*.6;return}return done(r,'roof',o)}}
 else if(f.y<=(o?o.g+.2:gr)){if(o){f.y=o.g+.2;return done(r,'wet',o)}f.y=gr;f.k='land';if(q.sl){f.sl=q.sl;return}done(r,'land')}}
// 着いたあと。壁や木や風車は、そのてっぺんから投げなおせる（人や風が助けてくれる）
function done(r,k,o){const f=r.f;f.end=k;let x=f.x,y;if(!o)o=on(r.c,x);if(k==='wet'){r.pen++;x=o.x-2.5;while(on(r.c,x))x-=1;y=gy(r.c,x)}else if(k==='wall'||k==='tree'||k==='pole'){x=o.x+o.w/2;y=prof(o,x)}else y=surf(r.c,x);
 r.last={k,d:Math.max(0,f.x-f.x0),o:o&&o.k};f.nx=x;f.ny=y;f.ev.push(['end',k])}
function ready(r){const f=r.f;if(!f||!f.end||r.over)return;r.log.push(Math.round(f.x));r.x=f.nx;r.y=f.ny;r.f=null;wind(r)}
const score=r=>r.th+r.pen,stars=r=>{const s=score(r),p=r.c.par;return s<=p?3:s<=p+2?2:1};
const API={G,FO,CO,build,start,toss,step,air,waitW,ready,score,stars,gy,surf,prof,on,top,dayCo};
if(typeof module!=='undefined')module.exports=API;else self.KH=API;
})();
