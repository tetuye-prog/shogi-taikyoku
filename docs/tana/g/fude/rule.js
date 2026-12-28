// ひとふで草紙：きまり（画面なし）
{
const W=6,H=7,NC=W*H,PAGES=15;
// 道具：n 名前、t 説明、o 何度でも出るもの
const IT={
 ho:{n:'筆力の穂',t:'筆力が1ふえる',o:1},sumi:{n:'大きな墨つぼ',t:'墨の入れ物が6ふえ、墨も6もどる',o:1},hana:{n:'花の束',t:'花を4つもらう',o:1},mizu:{n:'すりたての墨',t:'墨が14もどる',o:1},
 kami:{n:'かえの紙',t:'紙が1枚ふえる',o:1},
 shu:{n:'朱の印泥',t:'どの絵も、勢い2から始まる'},sui:{n:'吸い取り紙',t:'墨を減らさずに化けをはらうと、墨が1もどる'},nagi:{n:'花びらの漉き紙',t:'花をひとつ取るたびに、墨が2もどる'},
 naga:{n:'長い穂先',t:'3ますごとに1ます、墨を使わずに進める'},ishi:{n:'文鎮はずし',t:'1枚に1度だけ、石の上を通れる'},nana:{n:'ななめ筆',t:'1枚に2度まで、ななめに進める'},
 ren:{n:'連ね鈴',t:'1枚で化けを6つ以上はらうと、花が3つもらえる'},sasi:{n:'水差し',t:'水をふんでも、勢いが消えない'},hake:{n:'ぼかし刷毛',t:'化けに負けて減る墨が、半分ですむ'},
 kagi:{n:'鍵のたば',t:'鍵がなくても、箱があく'},rin:{n:'大輪のおしべ',t:'花5つで筆力が上がる（ふつうは7つ）'},yoha:{n:'余白の美',t:'12ます以内で抜けると、墨が6もどる'},man:{n:'満目の絵筆',t:'26ます以上ぬると、花が4つもらえる'},
 mage:{n:'曲がりぐせ',t:'3度曲がるごとに、勢いが1ふえる'},jogi:{n:'竹の定規',t:'まっすぐ4ます進むごとに、勢いが1ふえる'},niku:{n:'つやつや朱肉',t:'朱で勢いが2ではなく4ふえる'},
 sakasa:{n:'かくし筆',t:'その絵で最初に会った化けは、どんなに強くてもはらえる'},oto:{n:'墨つぼの弟',t:'墨だまりで、墨がもう2ふえる'},neko:{n:'ねこの尾の筆',t:'勢いが8をこえると、1ます進んでも墨が減らない'}};
// 筆（はじめに選ぶ）
const BR=[{n:'すずの細筆',t:'くせのない、よい筆',ink:30,pw:2},{n:'くまの太筆',t:'筆力4から。ただし墨の入れ物は22',ink:22,pw:4},{n:'つばめの筆',t:'はじめから1枚に2度、ななめに進める',ink:28,pw:1,it:'nana'},{n:'朱ぬりの筆',t:'どの絵も勢い2から。筆力は1から',ink:30,pw:1,it:'shu'}];
const LV=[{n:'手ならい',m:.72,t:'はじめての人に'},{n:'町絵師',m:.9,t:'ほどよい手ごたえ'},{n:'旅絵師',m:1.05,t:'道具の組み合わせがものをいう'},{n:'名人',m:1.2,t:'1ますもむだにできない'},{n:'絵の神さま',m:1.36,t:'やりとげた人は、まだ少ない'}];
const VOL=['春の巻','夏の巻','冬の巻'],TT=['菜の花みち','橋のある村','雨あがり','桜の山','しみ入道の沼','朝顔の浜','帆かけ舟','蛍の川','入道雲','大蛾の森','雪のいなか','月と雁','凍った滝','灯籠みち','白絵師の間'];
const BOSS=[{n:'しみ入道',t:'紙にしみこむ大きなしみ。力くらべなら、うそをつかない'},{n:'紙くい大蛾',t:'花のにおいに弱い。この絵で花をひとつ取るたびに、力が2さがる'},{n:'白絵師',t:'色をぬすんだ本人。力は、まだぬっていないますの数で決まる'}];
const rnd=r=>{r.s=r.s+0x6D2B79F5|0;let t=Math.imul(r.s^r.s>>>15,1|r.s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=(r,a,b)=>a+Math.floor(rnd(r)*(b-a+1)),has=(r,k)=>r.it.includes(k);
const D4=[[0,-1],[1,0],[0,1],[-1,0]],xy=c=>[c%W,c/W|0],adj=(a,b)=>{const[x,y]=xy(a),[p,q]=xy(b);return Math.abs(x-p)+Math.abs(y-q)===1},dia=(a,b)=>{const[x,y]=xy(a),[p,q]=xy(b);return Math.abs(x-p)===1&&Math.abs(y-q)===1};
function newRun(o={}){const b=BR[o.br||0],r={s:(o.seed??Math.random()*2**31)|0,lv:o.lv||0,br:o.br||0,day:o.day||0,ink:b.ink,max:b.ink,pw:b.pw,fl:0,paper:3,it:b.it?[b.it]:[],pg:0,ph:'draw',log:[],kills:0,cel:0,score:0,fa:0};page(r);return r}
// 絵を1枚つくる。t は [種類, 数]：. まっさら / X 石 / i 墨 / m 化け / s 朱 / f 花 / k 鍵 / b 箱 / w 水 / v 風(向き) / o 輪
function page(r){const p=r.pg,v=p/5|0,q=p%5,boss=q===4,m=LV[r.lv].m;let g,ex,st,n=0;
 do{g=Array.from({length:NC},()=>['.',0]);st=W*(H-1)+ri(r,0,W-1);ex=ri(r,0,W-1);for(let i=ri(r,4,6);i--;){const c=ri(r,0,NC-1);if(c!==st&&c!==ex)g[c]=['X',0]}}while(!open(g,st,ex)&&n++<99);
 const free=[];g.forEach((c,i)=>c[0]==='.'&&i!==st&&i!==ex&&free.push(i));const put=(k,x)=>{if(!free.length)return -1;const i=free.splice(ri(r,0,free.length-1),1)[0];g[i]=[k,x];return i};
 const lo=1.5+p*.72,hi=5+p*1.85;for(let i=11+(p>4)+(p>9)+(r.lv>2);i--;){const u=rnd(r);put('m',Math.max(1,Math.round((lo+(hi-lo)*u*u**.35)*m+(r.lv>2?1:0))))}
 for(let i=3;i--;)put('i',ri(r,3,5)+(v>1));put('s',0);if(rnd(r)<.6)put('s',0);for(let i=ri(r,4,5);i--;)put('f',0);
 if(rnd(r)<.6&&!boss){put('k',0);put('b',0)}if(rnd(r)<.5)put('w',5+v);
 if(v>0)for(let i=ri(r,1,2);i--;){const c=put('v',0);if(c<0)continue;const[x,y]=xy(c),ds=[0,1,2,3].filter(d=>{const a=x+D4[d][0],b=y+D4[d][1];return a>=0&&b>=0&&a<W&&b<H&&g[b*W+a][0]!=='X'});g[c]=ds.length?['v',ds[ri(r,0,ds.length-1)]]:['.',0]}
 if(v>1&&!boss||p===8){const a=put('o',0),b=put('o',0);if(b<0)g[a]=['.',0];else{g[a][1]=b;g[b][1]=a}}
 r.g=g;r.st=st;r.ex=ex;r.boss=boss?[Math.round(17*m),Math.round(35*m),Math.round(22*m)][v]:0;r.ph='draw'}
function open(g,a,b){const s=[a],S=new Set(s);while(s.length){const c=s.pop();if(c===b)return 1;const[x,y]=xy(c);for(const[d,e]of D4){const p=x+d,q=y+e,k=q*W+p;if(p<0||q<0||p>=W||q>=H||S.has(k)||g[k][0]==='X')continue;S.add(k);s.push(k)}}return 0}
// 一筆のとちゅう。u は通ったますの並び
const first=r=>({u:[r.st],c:r.st,ink:r.ink,iki:has(r,'shu')?2:0,fl:0,pf:r.fl,pw:r.pw,key:0,box:0,k:0,sc:0,di:0,is:0,d:-1,tn:0,sr:1,fr:0,ev:'',loss:0});
const need=r=>has(r,'rin')?5:7;
const bossV=(r,s,n)=>{const v=r.pg/5|0;return v===0?r.boss:v===1?Math.max(1,r.boss-2*s.fl):r.boss+r.g.filter(c=>c[0]!=='X').length-n};
function flower(r,s,n){s.fl+=n;s.pf+=n;while(s.pf>=need(r)){s.pf-=need(r);s.pw++;s.up=1}}
function hit(r,s,v){const P=s.pw+s.iki;let l=0;if(P<v&&!(has(r,'sakasa')&&!s.k&&!s.bs)){l=(v-P)*2;if(has(r,'hake'))l=Math.ceil(l/2)}s.loss=l;s.ink-=l;if(!l&&has(r,'sui'))s.ink=Math.min(r.max,s.ink+1);s.k++;s.iki++;s.sc+=v;s.ev=l?'ng':'ok'}
// 次のますへ。進めないときは文字（わけ）を返す
function step(r,s0,c){const a=s0.c,g=r.g;if(a===r.ex)return'もう出口です';if(s0.u.includes(c))return'同じますは、2度ぬれません';
 let di=0;if(!adj(a,c)){if(dia(a,c)&&has(r,'nana')&&s0.di<2)di=1;else return'となりのますへ進みます'}
 const t=g[c],[x,y]=xy(a),[p,q]=xy(c);if(g[a][0]==='v'){const d=D4[g[a][1]];if(p-x!==d[0]||q-y!==d[1])return'風の向きにしか進めません'}
 let is=0;if(t[0]==='X'){if(has(r,'ishi')&&!s0.is)is=1;else return'石は通れません'}
 const s={...s0,u:[...s0.u,c],c,ev:'',loss:0,up:0};s.di+=di;s.is+=is;
 const n=s.u.length-1;if(!(has(r,'naga')&&n%3===0)&&!(has(r,'neko')&&s.iki>=8))s.ink--;
 const d=di?-2:D4.findIndex(e=>e[0]===p-x&&e[1]===q-y);if(s0.d!==-1&&d!==s0.d){s.tn++;s.sr=1;if(has(r,'mage')&&s.tn%3===0)s.iki++}else{s.sr++;if(has(r,'jogi')&&s.sr>1&&(s.sr-1)%4===0)s.iki++}s.d=d;
 if(s.ink<0)return'墨が足りません';
 const k=t[0];if(k==='i'){s.ink=Math.min(r.max,s.ink+t[1]+(has(r,'oto')?2:0));s.ev='i'}
 if(k==='s'){s.iki+=has(r,'niku')?4:2;s.ev='s'}
 if(k==='f'){flower(r,s,1);if(has(r,'nagi'))s.ink=Math.min(r.max,s.ink+2);s.ev='f'}
 if(k==='w'){s.ink=Math.min(r.max,s.ink+t[1]);if(!has(r,'sasi'))s.iki=0;s.ev='w'}
 if(k==='k'){s.key++;s.ev='k'}if(k==='b'&&(s.key||has(r,'kagi'))){s.box++;s.ev='b'}
 if(k==='m')hit(r,s,t[1]);if(k==='v')s.ev='v';
 if(k==='o'&&!s.u.includes(t[1])){s.u.push(t[1]);s.c=t[1];s.d=-1;s.ev='o'}
 if(c===r.ex){if(r.boss){s.bs=1;s.bv=bossV(r,s,s.u.length);hit(r,s,s.bv);s.bl=s.loss}s.ev=r.boss?'boss':'end';
  if(has(r,'ren')&&s.k>=6)flower(r,s,3);if(has(r,'man')&&s.u.length>=26)flower(r,s,4);if(has(r,'yoha')&&s.u.length<=13)s.ink=Math.min(r.max,s.ink+6)}
 if(s.ink<0)return k==='m'?'墨が足りません（化けの力が、筆力と勢いより大きい）':'主に負けて、墨が足りません。勢いをためましょう';
 return s}
// 書きあげる
function done(r,s){if(s.c!==r.ex)return 0;const n=s.u.length,al=r.g.filter(c=>c[0]!=='X').length;r.ink=s.ink;r.pw=s.pw;r.fl=s.pf;r.kills+=s.k;r.cel+=n;r.fa+=al;r.score+=s.sc*2+n*3+s.fl*5+(n>=al?100:0);r.log.push({u:s.u,p:r.pg,a:al});
 r.ink=Math.min(r.max,r.ink+(r.boss?12:3));next(r,1+s.box+(r.boss?1:0));return 1}
// 紙をやぶって次へ（紙が1枚減る）
function tear(r){r.paper--;r.log.push({u:[],p:r.pg,a:1});r.fa+=36;if(r.paper<=0){r.ph='end';r.win=0;return}r.ink=Math.max(r.ink,Math.round(r.max*.7));next(r,1)}
function next(r,k){if(r.pg===PAGES-1){r.ph='end';r.win=1;r.score+=r.ink*4+r.paper*60+r.lv*300;return}r.picks=k;offer(r)}
function offer(r){const A=Object.keys(IT),o=A.filter(k=>IT[k].o&&!(k==='kami'&&r.paper>3)),n=A.filter(k=>!IT[k].o&&!has(r,k)),of=[];if(n.length)of.push(n.splice(ri(r,0,n.length-1),1)[0]);if(n.length&&rnd(r)<.75)of.push(n.splice(ri(r,0,n.length-1),1)[0]);while(of.length<3)of.push(o.splice(ri(r,0,o.length-1),1)[0]);r.of=of;r.ph='pick'}
function pick(r,i){const k=r.of[i];if(k==='ho')r.pw++;else if(k==='sumi'){r.max+=6;r.ink+=6}else if(k==='mizu')r.ink=Math.min(r.max,r.ink+14);else if(k==='kami')r.paper++;else if(k==='hana'){r.fl+=4;while(r.fl>=need(r)){r.fl-=need(r);r.pw++}}else r.it.push(k);if(!IT[k].o&&k==='rin')while(r.fl>=5){r.fl-=5;r.pw++}
 if(--r.picks>0)offer(r);else{r.pg++;page(r)}return k}
const nb=(r,s)=>{const[x,y]=xy(s.c),o=[];for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)if((a||b)&&x+a>=0&&y+b>=0&&x+a<W&&y+b<H)o.push((y+b)*W+x+a);return o};
// 出口まで行ける一筆があるか（幅をしぼった探索）。W=見る数、f=点のつけかた
function find(r,w=60,f){f=f||(s=>s.ink*1.2+(s.pw-r.pw)*9+s.pf*1.6+s.box*9+s.iki*.7+s.sc*.05);let L=[first(r)],best=null,bv=-1e9;for(let n=0;n<NC&&L.length;n++){const N=[];for(const s of L)for(const c of nb(r,s)){const q=step(r,s,c);if(typeof q==='string')continue;if(q.c===r.ex){const v=f(q)-q.iki*.7;if(v>bv){bv=v;best=q}}else N.push([f(q)+Math.random()*.01,q])}N.sort((a,b)=>b[0]-a[0]);L=N.slice(0,w).map(a=>a[1])}return best}
// 出口へ出るだけなら行けるか（いちばん墨の残る道）
const can=r=>find(r,140,s=>s.ink+s.iki*.8)||find(r,140,s=>s.ink-3*(Math.abs(xy(s.c)[0]-xy(r.ex)[0])+xy(s.c)[1]));
self.FD={W,H,NC,PAGES,IT,BR,LV,VOL,TT,BOSS,D4,xy,newRun,first,step,done,tear,pick,find,can,nb,has,need,bossV,adj};
}
