// びいどろ弾き：きまりと玉の動き（画面なし）。同じ色がふれあうと鳴って消える。続けて鳴るほど点が大きい
self.BI=(()=>{
const W=340,H=440,DT=1/120,CN=['赤','青','緑','黄','紫'];
// 細工（お盆を1つ終えるごとに、3つから1つえらぶ）
const SA={omo:['鉛入りの親玉','親玉が重くなり、当たった玉をぐいと押す'],oo:['大きな親玉','親玉が大きくなり、当てやすい'],hi:['はじける音','鳴ったとき、まわりの玉を強くはじく'],niji:['虹の玉','お盆ごとに、どの色とも鳴る玉が2つ出る'],hashi:['ばねの縁','縁に当たると、玉が速くなってはね返る'],sube:['すべり粉','玉がよくすべり、長く転がる'],hana:['夕焼け好き','赤と黄が鳴ると、点が2倍'],sora:['空と葉っぱ好き','青と緑が鳴ると、点が2倍'],go:['五つ目の鐘','ひと弾きで5回鳴るごとに、100点'],mou:['おまけの一打','4回つづけて鳴ると、弾く回数が1つもどる（お盆ごとに1回）'],wake:['分かれ玉','親玉が最初に玉へ当たると、小さな分身が2つとび出す'],hiki:['引きあう色','転がる玉が、同じ色の玉へ少し引き寄せられる'],iki:['もうひと押し','転がっている間に画面を押すと、親玉がその方へもう一度走る（1打に1回）'],te:['もう一つの手','お盆ごとの弾く回数が1つふえる'],oka:['気前のいい袋','1打ごとに足される玉が、2つ多くなる'],haj:['朝いちばん','お盆の最初の1打は、点が2倍'],sai:['おなごり','お盆の最後の1打は、点が2.5倍'],mura:['紫の夜','紫が鳴ると、点が3倍']};
// お盆。g：しかけ pin 木の釘 / mizu 水たまり / ishi 石 / ana 落とし穴 / kaze 風車 / kabe 仕切り
const BN=[{n:'縁側のお盆',g:[]},{n:'釘うちのお盆',g:['pin3']},{n:'水たまりのお盆',g:['mizu']},{n:'石ころのお盆',g:['ishi3']},{n:'仕切りのお盆',g:['kabe']},{n:'落とし穴のお盆',g:['ana']},{n:'風車のお盆',g:['kaze']},{n:'釘と石のお盆',g:['pin4','ishi2']},{n:'池のお盆',g:['mizu','ana']},{n:'月夜のお盆',g:['kaze','pin3','ishi2']}];
const NEED=[50,70,95,125,160,205,260,330,420,540];
const rnd=r=>{let t=r.rs=r.rs+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},ri=(r,n)=>rnd(r)*n|0,has=(r,k)=>r.sa.includes(k),sq=Math.sqrt;
const dist=(a,b)=>sq((a.x-b.x)**2+(a.y-b.y)**2);
function newRun(o={}){const r={v:1,seed:o.seed??(Math.random()*2**31|0),day:o.day||0,sa:[],n:0,tot:0,ph:'play',st:{ch:0,pop:0,shot:0,big:0}};r.rs=r.seed*7919+17|0;tray(r);return r}
const free=(r,x,y,q,gap=5)=>{const s=r.s;for(const b of s.b)if(dist(b,{x,y})<b.r+q+gap)return 0;for(const p of s.pin)if(dist(p,{x,y})<p.r+q+gap)return 0;for(const p of s.hole)if(dist(p,{x,y})<p.r+q+8)return 0;for(const k of s.wall)if(x>k.x-q-gap&&x<k.x+k.w+q+gap&&y>k.y-q-gap&&y<k.y+k.h+q+gap)return 0;if(s.fan&&dist(s.fan,{x,y})<s.fan.r+q+4)return 0;return 1};
function add(r,c,o={}){const s=r.s,q=o.r||15;for(let t=0;t<400;t++){const x=q+8+rnd(r)*(W-2*q-16),y=q+8+rnd(r)*(H-2*q-16);if(!free(r,x,y,q,t<250?5:1))continue;if(t<300&&s.b.some(b=>b.c===c&&c>=0&&dist(b,{x,y})<52))continue;const b={x,y,vx:0,vy:0,r:q,m:o.m||1,c,k:o.k||0,id:s.id++,nw:1};s.b.push(b);return b}return null}
function tray(r){const i=r.n%10,over=r.n/10|0,B=BN[i];r.s={b:[],pin:[],hole:[],wall:[],mizu:null,fan:null,id:1,t:0,cue:0};const s=r.s;r.need=over?Math.round(540*1.36**(r.n-9)/10)*10:NEED[r.n];r.pt=0;r.shots=r.max=5+has(r,'te');r.no=0;r.back=0;r.ph='play';
 for(const g of B.g){const k=g.replace(/\d/,''),n=+g.slice(k.length)||1;if(k==='pin')for(let j=0;j<n;j++){for(let t=0;t<99;t++){const x=50+rnd(r)*(W-100),y=60+rnd(r)*(H-190);if(s.pin.every(p=>dist(p,{x,y})>80)){s.pin.push({x,y,r:9});break}}}
  if(k==='mizu')s.mizu={x:90+rnd(r)*160,y:120+rnd(r)*150,r:62};if(k==='ana')for(const x of[70+rnd(r)*50,W-70-rnd(r)*50]){const y=90+rnd(r)*190;s.hole.push({x,y,r:19})}if(k==='kabe'){const f=rnd(r)<.5;s.wall.push({x:f?0:W-120,y:150,w:120,h:14},{x:f?W-120:0,y:262,w:120,h:14})}if(k==='kaze')s.fan={x:W/2,y:190,r:40};if(k==='ishi')for(let j=0;j<n;j++)add(r,-2,{k:3,r:19,m:4})}
 const c={x:W/2,y:H-52,vx:0,vy:0,r:has(r,'oo')?22:17,m:has(r,'omo')?2.6:1.25,c:-1,k:1,id:s.id++};s.b.unshift(c);s.cue=c.id;const nc=r.n<2?4:5,N=18;for(let j=0;j<N;j++)add(r,j<nc*2?j%nc:ri(r,nc));if(has(r,'niji'))for(let j=0;j<2;j++)add(r,9,{k:2});r.nc=nc}
// ひと弾き。dx,dy は引いた向きの反対（−1〜1の範囲。長さが強さ）
function shoot(r,dx,dy){const l=sq(dx*dx+dy*dy);if(l<.08||r.shots<1||r.ph!=='play')return 0;const k=Math.min(1,l)/l*VM,c=cue(r.s);c.vx=dx*k;c.vy=dy*k;r.shots--;r.no++;r.st.shot++;r.ch=0;r.got=0;r.s.t=0;r.split=has(r,'wake');r.push=has(r,'iki');r.ph='roll';r.ev=[];return 1}
const VM=880,cue=s=>s.b.find(b=>b.k===1);
function nudge(r,x,y){if(r.ph!=='roll'||!r.push)return 0;const c=cue(r.s);if(!c)return 0;const l=sq((x-c.x)**2+(y-c.y)**2)||1;c.vx=(x-c.x)/l*560;c.vy=(y-c.y)/l*560;r.push=false;r.ev.push(['push',c.x,c.y]);return 1}
const mate=(a,b)=>a.k!==1&&b.k!==1&&a.k!==3&&b.k!==3&&!a.dead&&!b.dead&&(a.c===b.c||a.k===2||b.k===2)&&!(a.k===4||b.k===4);
function step(r){const s=r.s,B=s.b,fr=has(r,'sube')?.62:1,e=has(r,'hashi')?1.1:.88,ev=r.ev;s.t+=DT;let mv=0;
 for(const b of B){const v2=b.vx*b.vx+b.vy*b.vy;if(v2===0)continue;const v=sq(v2),wet=s.mizu&&dist(s.mizu,b)<s.mizu.r?3.4:1,d=(105*fr*wet+v*.34*fr*wet)*DT*(b.k===3?1.6:1);if(v<=d){b.vx=b.vy=0;continue}const q=(v-d)/v;b.vx*=q;b.vy*=q;
  if(has(r,'hiki')&&b.k!==1&&b.k<3&&v>40)for(const o of B)if(o!==b&&mate(o,b)){const l=dist(o,b);if(l<120){b.vx+=(o.x-b.x)/l*330*DT;b.vy+=(o.y-b.y)/l*330*DT}}
  b.x+=b.vx*DT;b.y+=b.vy*DT;mv=1;
  if(b.x<b.r){b.x=b.r;b.vx=-b.vx*e;wall(b)}if(b.x>W-b.r){b.x=W-b.r;b.vx=-b.vx*e;wall(b)}if(b.y<b.r){b.y=b.r;b.vy=-b.vy*e;wall(b)}if(b.y>H-b.r){b.y=H-b.r;b.vy=-b.vy*e;wall(b)}
  for(const p of s.pin)bump(b,p.x,p.y,p.r,.95);
  for(const k of s.wall){const x=Math.max(k.x,Math.min(k.x+k.w,b.x)),y=Math.max(k.y,Math.min(k.y+k.h,b.y));if(x!==b.x||y!==b.y)bump(b,x,y,0,.9);else b.y=b.vy>0?k.y-b.r:k.y+k.h+b.r}
  if(s.fan&&bump(b,s.fan.x,s.fan.y,s.fan.r-12,1)){const dx=(b.x-s.fan.x),dy=(b.y-s.fan.y),l=sq(dx*dx+dy*dy)||1;b.vx+=-dy/l*230+dx/l*90;b.vy+=dx/l*230+dy/l*90;ev.push(['fan',b.x,b.y])}
  for(const h of s.hole)if(dist(h,b)<h.r-3){b.dead=1;ev.push(['fall',h.x,h.y,b.k,b.c])}}
 function wall(b){const v=b.vx*b.vx+b.vy*b.vy;if(v>900000){const q=sq(900000/v);b.vx*=q;b.vy*=q}if(v>2500)ev.push(['wall',b.x,b.y,sq(v)])}
 function bump(b,x,y,q,k){const dx=b.x-x,dy=b.y-y,l=sq(dx*dx+dy*dy)||.01,g=b.r+q-l;if(g<=0)return 0;const nx=dx/l,ny=dy/l,vn=b.vx*nx+b.vy*ny;b.x+=nx*g;b.y+=ny*g;if(vn<0){b.vx-=nx*vn*(1+k);b.vy-=ny*vn*(1+k);if(vn<-40)ev.push(['pin',x,y,-vn])}return 1}
 if(mv)for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j];if(a.dead||b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r;if(dx>R||dx<-R||dy>R||dy<-R)continue;const d2=dx*dx+dy*dy;if(d2>=R*R)continue;const l=sq(d2)||.01,nx=dx/l,ny=dy/l,M=a.m+b.m,g=R-l;a.x-=nx*g*b.m/M;a.y-=ny*g*b.m/M;b.x+=nx*g*a.m/M;b.y+=ny*g*a.m/M;const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){const J=-1.94*vn/(1/a.m+1/b.m);a.vx-=J*nx/a.m;a.vy-=J*ny/a.m;b.vx+=J*nx/b.m;b.vy+=J*ny/b.m;if(vn<-25)ev.push(['hit',(a.x+b.x)/2,(a.y+b.y)/2,-vn])}
   if(r.split&&(a.k===1||b.k===1)){r.split=false;const c=a.k===1?a:b,v=sq(c.vx*c.vx+c.vy*c.vy);const ux=v>1?c.vx/v:0,uy=v>1?c.vy/v:-1,V=Math.max(260,v*.8);for(const q of[1,-1])B.push({x:c.x+uy*q*4,y:c.y-ux*q*4,vx:(ux*.5+uy*q*.87)*V,vy:(uy*.5-ux*q*.87)*V,r:9,m:.6,c:-1,k:4,id:s.id++});ev.push(['split',c.x,c.y])}
   if(mate(a,b))ring(r,a,b)}
 for(let i=B.length-1;i>=0;i--)if(B[i].dead){if(B[i].k===1){r.fell=1}else if(!r.ev.some(e=>e[0]==='ring'&&(e[6]===B[i].x||e[8]===B[i].x)))r.sunk=1;B.splice(i,1)}
 if(!mv||s.t>14)settle(r);return mv}
function ring(r,a,b){a.dead=b.dead=1;r.ch++;r.st.pop++;const c=a.k===2?b.c:a.c;let p=10*r.ch;if(has(r,'hana')&&(c===0||c===3))p*=2;if(has(r,'sora')&&(c===1||c===2))p*=2;if(has(r,'mura')&&c===4)p*=3;if(has(r,'haj')&&r.no===1)p*=2;if(has(r,'sai')&&r.shots===0)p=Math.round(p*2.5);if(has(r,'go')&&r.ch%5===0)p+=100;r.got+=p;const x=(a.x+b.x)/2,y=(a.y+b.y)/2,f=has(r,'hi')?430:260,R=has(r,'hi')?105:84;for(const o of r.s.b)if(!o.dead){const l=dist(o,{x,y});if(l<R+o.r&&l>.1){const q=f*(1-l/(R+o.r))/sq(o.m);o.vx+=(o.x-x)/l*q;o.vy+=(o.y-y)/l*q}}r.ev.push(['ring',x,y,c,r.ch,p,a.x,a.y,b.x,b.y])}
// 止まったあと：点を入れ、玉を足し、次へ
function settle(r){const s=r.s;s.b=s.b.filter(b=>b.k!==4);for(const b of s.b)b.vx=b.vy=0;r.pt+=r.got;r.tot+=r.got;r.st.ch=Math.max(r.st.ch,r.ch);r.st.big=Math.max(r.st.big,r.got);if(r.qz){r.ph=s.b.some(b=>b.k===0)||r.sunk?'miss':'clear';return}
 if(r.vs){turn(r);return}
 if(has(r,'mou')&&r.ch>=4&&!r.back){r.back=1;r.shots++;r.ev.push(['back'])}
 back(r);
 for(const b of s.b)b.nw=0;if(r.pt>=r.need){r.ph='win';r.left=r.shots;const p=r.shots*20;r.tot+=p;r.n++;offer(r);return}
 if(r.shots<1){r.ph='end';return}
 fill(r,4+(has(r,'oka')?2:0));r.ph='play'}
function fill(r,k){const s=r.s,n=s.b.filter(b=>b.k===0||b.k===2).length;k=Math.min(k+(n<8?3:0),24-n);for(let i=0;i<k;i++){const cnt=[0,0,0,0,0];s.b.forEach(b=>b.k===0&&cnt[b.c]++);const odd=cnt.map((q,i)=>i<r.nc&&q%2?i:-1).filter(q=>q>=0);add(r,odd.length&&rnd(r)<.6?odd[ri(r,odd.length)]:ri(r,r.nc))}}
// 落ちた親玉を、手前へもどす
function back(r){const s=r.s;if(!cue(s)){r.fell=0;let x=W/2,y=H-52;const q=has(r,'oo')?22:17;for(let t=0;t<200&&!free(r,x,y,q,1);t++){x=30+rnd(r)*(W-60);y=H-40-rnd(r)*120}s.b.unshift({x,y,vx:0,vy:0,r:q,m:has(r,'omo')?2.6:1.25,c:-1,k:1,id:s.cue})}}
// ---- おはじき勝負。同じお盆で、かわるがわる弾く。3連以上でもう1打（つづけては、もらえない）
const RV=[{n:'はなちゃん',d:'6さい。元気いっぱい、どこへでも飛ばす',b:0,t:1,z:7,w:['「ええーっ。もういっかい！」','「やったあ。アメちゃん、あげるね」']},{n:'豆腐屋の源さん',d:'朝が早いので、昼すぎはねむい',b:1,t:2,z:4,w:['「まいった。がんもどき、おまけだ」','「豆腐も玉も、あわてちゃいけねえ」']},{n:'文庫の静さん',d:'図書室の人。だまって、よく見ている',b:2,t:4,z:3,w:['「……おみごとです」','「……しおりを、どうぞ。また来てください」']},{n:'風車のふたご',d:'カイとリク。二人で相談して弾く',b:6,t:7,z:2.2,w:['「カイのせいだ」「リクのせいだ」','「カイのおかげ」「リクのおかげ」']},{n:'びいどろ職人の灯子さん',d:'この玉を、ぜんぶ吹いた人',b:9,t:14,z:1.2,w:['「あなたの手に、いちばん似合う玉をあげる」','「玉の声を、もう少し聞いてごらん」']}],SH=6;
function match(o={}){const r={v:1,vs:1,seed:o.seed??(Math.random()*2**31|0),sa:[],n:o.b||0,tot:0,st:{ch:0,pop:0,shot:0,big:0},who:o.first||0,sc:[0,0],lf:[SH,SH],ag:0,log:[]};r.rs=r.seed*7919+17|0;tray(r);r.need=1e9;r.shots=r.max=1;return r}
function turn(r){const w=r.who;r.sc[w]+=r.got;r.log.push([w,r.ch,r.got]);r.lf[w]--;const more=r.ch>=3&&!r.ag;if(more){r.lf[w]++;r.ag=1;r.ev.push(['back'])}else{r.ag=0;r.who=r.lf[1-w]>0?1-w:w}back(r);for(const b of r.s.b)b.nw=0;if(r.lf[0]+r.lf[1]<1){r.ph='end';return}fill(r,5);r.shots=1;r.ph='play'}
// 相手のねらい：t この候補から、読んで1つえらぶ。手もとは z 度ずれる
const trial=(r,x,y)=>{const q=structuredClone(r);q.vs=0;q.qz=1;q.ev=[];shoot(q,x,y);while(q.ph==='roll')step(q);return q.got+(q.ch>2?25:0)},cand=()=>{const a=Math.random()*6.283,p=.6+Math.random()*.4;return[Math.cos(a)*p,Math.sin(a)*p]},shake=([x,y],z)=>{let g=0;for(let i=0;i<6;i++)g+=Math.random();const e=(g-3)/1.4*z*.01745,c=Math.cos(e),s=Math.sin(e);return[x*c-y*s,x*s+y*c]};
function offer(r){const k=Object.keys(SA).filter(q=>!has(r,q));r.of=[];while(r.of.length<3&&k.length)r.of.push(k.splice(ri(r,k.length),1)[0])}
function take(r,i){if(r.ph!=='win')return;if(r.of[i])r.sa.push(r.of[i]);r.of=null;tray(r)}
// 一打の問題：ひと弾きで全部鳴らす
function quiz(q){return{v:1,qz:1,sa:[],shots:1,max:1,n:0,no:0,tot:0,pt:0,ph:'play',ev:[],rs:1,st:{ch:0,pop:0,shot:0,big:0},s:{id:99,t:0,cue:1,pin:(q.p||[]).map(([x,y])=>({x,y,r:9})),hole:(q.o||[]).map(([x,y])=>({x,y,r:19})),wall:(q.w||[]).map(([x,y,w,h])=>({x,y,w,h})),mizu:q.m?{x:q.m[0],y:q.m[1],r:62}:null,fan:q.f?{x:q.f[0],y:q.f[1],r:40}:null,b:q.b.map(([x,y,c],i)=>({x,y,vx:0,vy:0,r:i?15:17,m:i?1:1.25,c:i?c:-1,k:i?0:1,id:i+1}))}}}
// ねらいの線：最初に当たる所
function aim(r,dx,dy){const s=r.s,c=cue(s),l=sq(dx*dx+dy*dy);if(!c||l<.02)return null;const ux=dx/l,uy=dy/l;let t=1e9,hit=null;for(const b of s.b){if(b===c)continue;const ex=b.x-c.x,ey=b.y-c.y,p=ex*ux+ey*uy;if(p<=0)continue;const d=ex*ex+ey*ey-p*p,R=(b.r+c.r)**2;if(d<R){const q=p-sq(R-d);if(q<t){t=q;hit=b}}}for(const b of[...s.pin,...(s.fan?[{...s.fan,r:s.fan.r-12}]:[])]){const ex=b.x-c.x,ey=b.y-c.y,p=ex*ux+ey*uy;if(p<=0)continue;const d=ex*ex+ey*ey-p*p,R=(b.r+c.r)**2;if(d<R){const q=p-sq(R-d);if(q<t){t=q;hit=null}}}
 const w=Math.min(ux>0?(W-c.r-c.x)/ux:ux<0?(c.r-c.x)/ux:1e9,uy>0?(H-c.r-c.y)/uy:uy<0?(c.r-c.y)/uy:1e9);if(w<t){t=w;hit=null}const x=c.x+ux*t,y=c.y+uy*t;return{x,y,hit,nx:hit?(hit.x-x)/(hit.r+c.r):0,ny:hit?(hit.y-y)/(hit.r+c.r):0}}
return{RV,SH,match,trial,cand,shake,W,H,DT,CN,SA,BN,newRun,shoot,step,nudge,take,quiz,aim,cue,has}})();
