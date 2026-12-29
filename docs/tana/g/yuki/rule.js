// 夜あけの雪かき号：きまり（画面なし）。町は 9×10 ます、時間は step(r,秒) で進む
{
const W=9,H=10,T=100;
// # 道　= 橋（雪を捨てられる）　D 雪捨て場　/ 坂　w 吹きだまり　h 家　^ 木　~ 水
const MAP=[
{n:'かわばた町',g:['h#hhhh#hh','#########','#hh#hh#h#','#hh#hh#h#','####h####','~=~~~~=~~','#########','#h#hh#hh#','#h#hh#hh#','#########'],
 p:{eki:[1,0,'駅'],maki:[6,0,'牧場'],shin:[0,2,'新聞店'],gaku:[8,3,'学校'],pan:[3,3,'パン屋'],tofu:[2,8,'豆腐屋'],isha:[5,8,'診療所'],yu:[8,8,'銭湯'],jin:[0,8,'神社']},s:[4,6]},
{n:'さかのうえ町',g:['^h#####h^','^h#hhh#h^','D##hhh##D','h/hhhhh/h','h/hh#hh/h','#########','/hh/hhh/h','/hh/hhh/h','#########','^h#hhh#^D'],
 p:{jin:[4,0,'神社'],gaku:[2,1,'学校'],isha:[6,1,'診療所'],shin:[0,5,'新聞店'],yu:[4,4,'銭湯'],pan:[5,5,'パン屋'],tofu:[3,7,'豆腐屋'],eki:[2,9,'駅'],maki:[6,9,'牧場']},s:[4,8]},
{n:'みなと町',g:['hh#hhh#hh','####w####','#hh#h#hh#','#hh#h#hh#','##w#h#w##','h#hh#hh#h','#########','#h#hhh#h#','D~D~~~D~D','~~~~~~~~~'],
 p:{eki:[2,0,'駅'],jin:[6,0,'神社'],shin:[0,3,'新聞店'],gaku:[3,2,'学校'],isha:[8,2,'診療所'],pan:[5,3,'パン屋'],yu:[4,5,'銭湯'],tofu:[0,7,'豆腐屋'],maki:[8,7,'牧場']},s:[4,6]}];
// 朝の人たち。v 歩く速さ、leg この深さまでなら歩ける
const TY={shin:{n:'新聞配達',s:'新',v:1.5,leg:1.5,c:'#ff8fa3',th:'「一面が、しめらずにすんだよ」'},gyu:{n:'牛乳の荷車',s:'乳',v:1.1,leg:.9,c:'#7fd8ff',th:'「びんが一本も鳴らなかった」'},tofu:{n:'豆腐売り',s:'豆',v:1.1,leg:1.4,c:'#ffd95a',th:'「かどが、ちゃんと四つある」'},gaku:{n:'早起きの子',s:'子',v:1.05,leg:1,c:'#9be37a',th:'「いちばんのりだ！」'},pan:{n:'パン屋の配達',s:'パ',v:1.35,leg:1.4,c:'#ffb066',th:'「まだ、あったかいよ」'},isha:{n:'お医者さん',s:'医',v:1.7,leg:1.7,c:'#ffffff',th:'「間に合いました。ありがとう」'},inu:{n:'犬の散歩',s:'犬',v:1.4,leg:1,c:'#d7a6ff',th:'「わん」'},yu:{n:'郵便屋',s:'〒',v:1.4,leg:1.4,c:'#ff7a5a',th:'「今日は、いい知らせが多いんだ」'},eki:{n:'駅長さん',s:'駅',v:1.25,leg:1.4,c:'#8fb4ff',th:'「一番列車、定刻です」'},bus:{n:'一番バス',s:'バ',v:2.1,leg:.9,c:'#ffe27a',th:'「発車します。おつかまりください」'},hana:{n:'花嫁さん',s:'嫁',v:.95,leg:.8,c:'#ffc4e1',th:'「すそが、ぬれませんでした」'}};
// 夜：m 町、d はじめの雪、ra 降りかた、b どか雪[始め,終わり,倍]、cs [人,出る所,行き先,時刻]
const NIGHT=[
{t:'はじめての出動',m:0,d:2.4,ra:.006,cs:[['shin','shin','pan',16],['gyu','maki','gaku',38],['tofu','tofu','jin',60]],s:'「雪は押せば重くなる。重くなったら、橋から川へ捨てる。それだけ覚えとけば、朝は来る」'},
{t:'パンの焼ける時刻',m:0,d:2.8,ra:.008,cs:[['shin','shin','eki',14],['pan','pan','isha',32],['gyu','maki','yu',50],['gaku','jin','gaku',62]],s:'「人は、自分の道しか歩かん。色のついた線が、その人の道だ。先まわりしてやれ」'},
{t:'医者を呼びに',m:0,d:3.1,ra:.01,b:[40,58,4],cs:[['shin','shin','isha',12],['tofu','tofu','maki',26],['isha','isha','eki',44],['gyu','maki','jin',56],['inu','yu','gaku',68]],s:'「五時すぎに、どっと来るぞ。釜の湯は、いちばん困ったときに使え」'},
{t:'坂の上の新しい町',m:1,d:2.7,ra:.008,cs:[['shin','shin','isha',16],['pan','pan','eki',30],['gyu','maki','yu',46],['tofu','tofu','gaku',58]],s:'「上り坂は、荷が重いと進まん。上から下へ押す。雪も人も、下りのほうが楽だ」'},
{t:'郵便屋の近道',m:1,d:3,ra:.011,cs:[['shin','shin','jin',12],['yu','eki','gaku',26],['gyu','maki','isha',40],['pan','pan','tofu',52],['inu','yu','shin',66]],s:'「郵便屋は、近道をする人だ。その近道が、いちばん雪が深いんだがね」'},
{t:'花嫁の朝',m:1,d:3.2,ra:.011,b:[30,50,4],cs:[['yu','eki','yu',12],['shin','shin','gaku',24],['tofu','tofu','isha',38],['hana','eki','jin',52],['eki','isha','eki',66]],s:'「今朝は嫁入りがある。すその長い人が通る。うっすらでも、残すなよ」'},
{t:'風の強い港',m:2,d:2.8,ra:.011,cs:[['shin','shin','yu',14],['pan','pan','jin',28],['gyu','maki','eki',42],['gaku','tofu','gaku',58],['tofu','tofu','pan',68]],s:'「港は風が雪を寄せる。渦のしるしの所は、掃いても、すぐ積もる」'},
{t:'一番バス',m:2,d:3.1,ra:.013,b:[52,66,4],cs:[['shin','shin','isha',12],['yu','eki','maki',26],['bus','eki','tofu',44],['pan','pan','yu',56],['inu','jin','gaku',66],['eki','isha','eki',72]],s:'「バスは待ってくれん。道がぜんぶあいてから、走りだすと思え」'},
{t:'いちばん長い夜',m:2,d:3.4,ra:.016,b:[34,54,4],cs:[['shin','shin','jin',10],['isha','isha','tofu',24],['pan','pan','maki',36],['gyu','maki','gaku',48],['bus','tofu','eki',58],['hana','yu','jin',68],['gaku','isha','pan',72]],s:'「この冬、いちばんの大雪だ。町じゅうが、起きる時刻を決めて寝た。おまえを当てにしてな」'}];
const LV=[{n:'こな雪',d:'かるくて、少ない。はじめての人に',a:.8,b:.6},{n:'ぼた雪',d:'ふつうの冬',a:1,b:1},{n:'どか雪',d:'重くて、降りつづく。部品のそろった人に',a:1.3,b:1.7}];
// 部品：[名前, 説明, 値段の並び]
const UP={ha:['大きな刃','積める雪が6ふえる',[30,60,100]],ki:['力の機関','走る速さが12％上がる',[30,60,100]],ab:['すべる油','雪を押しても、おそくなりにくい',[40,80]],si:['塩まき','掃いた道に、しばらく積もらない（12秒ずつ）',[40,80]],ha2:['横のはね','刃がいっぱいでも、1ますごとに雪をはねる',[50,90]],yu:['湯の釜','まわりの雪をとかす湯が、1回ふえる',[40,80]],na:['長ぐつ配り','町の人が、少し深い雪でも歩ける',[50,90]]};
const id=(x,y)=>y*W+x,rng=s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const road=(m,i)=>i>=0&&i<W*H&&'#=D/w'.includes(MAP[m].g[i/W|0][i%W]),at=(m,i)=>MAP[m].g[i/W|0][i%W],dump=(m,i)=>'=D'.includes(at(m,i));
const nb=(m,i)=>{const o=[],x=i%W;if(x>0)o.push(i-1);if(x<W-1)o.push(i+1);if(i>=W)o.push(i-W);if(i<W*(H-1))o.push(i+W);return o.filter(j=>road(m,j))};
// いちばん近い道（a は入れない）。cost があれば、ますごとの重さで
function way(m,a,b,cost){const D={[a]:0},F={},Q=[a],done=new Set;while(Q.length){let k=0;for(let i=1;i<Q.length;i++)if(D[Q[i]]<D[Q[k]])k=i;const i=Q.splice(k,1)[0];if(done.has(i))continue;done.add(i);if(i===b)break;for(const j of nb(m,i)){const d=D[i]+1+(cost?cost(j):0);if(D[j]===undefined||d<D[j]-1e-9){D[j]=d;F[j]=i;Q.push(j)}}}
 if(D[b]===undefined)return null;const p=[];for(let i=b;i!==a;i=F[i])p.unshift(i);return p}
const place=(m,k)=>id(MAP[m].p[k][0],MAP[m].p[k][1]);
function daily(seed){const R=rng(seed),m=R()*3|0,ks=Object.keys(MAP[m].p),ty=Object.keys(TY),n=5+(R()*3|0),cs=[];let t=10;while(cs.length<n){const a=ks[R()*ks.length|0],b=ks[R()*ks.length|0],k=ty[R()*ty.length|0];if(a===b||cs.some(c=>c[0]===k))continue;const l=way(m,place(m,a),place(m,b)).length;if(l<5||l>13)continue;cs.push([k,a,b,t]);t+=8+R()*(62/n)|0}const h=20+R()*30|0;return{t:'今日の雪',m,d:2.7+R()*.7,ra:.009+R()*.005,b:R()<.6?[h,h+16,4]:0,cs,s:'「今日の雪は、今日しか降らん」'}}
function start(o){const q=o.day?daily(o.day):NIGHT[o.n],u=k=>(o.up&&o.up[k])||0,L=LV[o.lv??1],R=rng((o.day||o.n*77+5)+(o.lv??1)*1000),m=q.m,r={q,m,n:o.n,day:o.day||0,lv:o.lv??1,t:0,dep:[],gu:[],cs:[],pos:id(...MAP[m].s),nx:-1,f:0,path:[],load:0,cap:20+6*u('ha'),v:3.5*(1+.12*u('ki')),ab:[.13,.085,.05][u('ab')],si:12*u('si'),hane:[0,1.4,2.8][u('ha2')],hot:1+u('yu'),leg:.5*u('na'),ra:q.ra*L.b,ev:[],zeni:0,full:0,cl:0,over:0,dir:1};
 for(let i=0;i<W*H;i++){r.dep[i]=road(m,i)?Math.max(.6,(q.d+(R()-.5)*1.5)*L.a*(at(m,i)==='w'?1.35:1)):0;r.gu[i]=0}r.dep[r.pos]=0;
 for(const[k,a,b,t]of q.cs){const p=[place(m,a),...way(m,place(m,a),place(m,b),j=>dump(m,j)?.3:0)];r.cs.push({k,a,b,t0:t,p,i:0,f:0,w:0,s:0,h:0})}return r}
// 行き先を足す。新しい道（ますの並び）を返す
function plan(r,to,add){const from=add&&r.path.length?r.path[r.path.length-1]:r.nx>=0?r.nx:r.pos,p=way(r.m,from,to);if(!p)return;r.path=add?[...r.path,...p]:p}
const spd=(r,b)=>{const take=Math.min(r.dep[b],r.cap-r.load),rest=r.dep[b]-take;let v=r.v/(1+take*r.ab*2+r.load/r.cap*r.ab*2);if(rest>.8+r.hane)v*=.45;if(at(r.m,b)==='/'){const dy=(b/W|0)-(r.pos/W|0);v*=dy<0?1-.45*r.load/r.cap:dy>0?1.2:1}return v};
function step(r,dt){if(r.over)return;r.t+=dt;const b=r.q.b,big=b&&r.t>b[0]&&r.t<b[1]?b[2]:1;r.big=big>1;
 for(let i=0;i<W*H;i++)if(r.gu[i]>0)r.gu[i]-=dt;else if(road(r.m,i)&&r.dep[i]<9)r.dep[i]+=r.ra*big*dt*(at(r.m,i)==='w'?4:1);
 // 雪かき車
 let left=dt;while(left>1e-6){if(r.nx<0){if(!r.path.length)break;r.nx=r.path.shift();r.f=0;const d=r.nx-r.pos;r.dir=d}const v=spd(r,r.nx),need=(1-r.f)/v;if(need>left){r.f+=v*left;break}left-=need;const i=r.nx;r.pos=i;r.nx=-1;r.f=0;let k=Math.min(r.dep[i],r.cap-r.load);r.load+=k;r.dep[i]-=k;r.cl+=k;if(r.dep[i]>0&&r.hane){const h=Math.min(r.hane,r.dep[i]);r.dep[i]-=h;r.cl+=h}if(r.dep[i]<.02)r.dep[i]=0;if(k>.3)r.ev.push(['sc',i,k]);if(r.si&&r.dep[i]<.5)r.gu[i]=r.si;
  if(dump(r.m,i)&&r.load>1.5){const f=r.load>=r.cap*.92;if(f)r.full++;r.zeni+=Math.round(r.load*.15)+(f?3:0);r.ev.push(['du',i,r.load,f]);r.load=0}}
 // 町の人
 let all=1;for(const c of r.cs){if(c.s===2)continue;all=0;if(r.t<c.t0)continue;if(!c.s){c.s=1;r.ev.push(['go',c.p[0],c])}const y=TY[c.k],n=c.p[c.i+1];if(r.dep[n]>y.leg+r.leg||c.i===0&&c.f===0&&r.dep[c.p[0]]>y.leg+r.leg){c.w+=dt;if(!c.st){c.st=1;r.ev.push(['st',c.p[c.i],c])}continue}c.st=0;c.f+=y.v*dt;if(c.f>=1){c.f-=1;c.i++;if(c.i>=c.p.length-1){c.s=2;c.f=0;c.h=c.w<=4?3:c.w<=14?2:1;r.zeni+=c.h*4;r.ev.push(['ok',c.p[c.i],c])}}}
 if(all||r.t>=T)finish(r)}
function finish(r){r.over=1;r.he=r.cs.reduce((a,c)=>a+c.h,0);r.mx=r.cs.length*3;const q=r.he/r.mx;r.star=q>=.85?3:q>=.62?2:q>=.38?1:0;r.early=r.cs.every(c=>c.s===2)?Math.max(0,T-r.t|0):0;r.zeni+=r.early/4|0;r.sc=r.he*100+r.early*3+r.full*20}
function melt(r){if(r.hot<1||r.over)return 0;r.hot--;const x=r.pos%W,y=r.pos/W|0;for(let i=0;i<W*H;i++){const a=i%W-x,b=(i/W|0)-y;if(a*a+b*b<=5.2&&road(r.m,i)){r.dep[i]=0;r.gu[i]=Math.max(r.gu[i],10)}}r.ev.push(['me',r.pos]);return 1}
const clock=t=>{const m=240+t*1.8|0;return(m/60|0)+':'+String(m%60).padStart(2,'0')};
self.YK={W,H,T,MAP,TY,NIGHT,LV,UP,road,at,dump,nb,way,start,plan,step,melt,clock,spd,place};
}
