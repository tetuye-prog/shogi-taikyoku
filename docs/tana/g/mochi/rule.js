// ぷくり餅屋：きまり（画面なし）。node でも動く。時間は秒。step(r,dt) で進み、place / flip / move / serve / fan / scrape で手を入れる
(()=>{
// 餅。v 値段、br 焼き色のつく速さ、co しんの温まる速さ、pu ふくらむ速さ、b はじける大きさの幅
const MO=[{t:'白もち',d:'すなおに焼ける',v:20,br:1,co:1,pu:1,b:[.85,1.25]},
{t:'草もち',d:'こげやすい。早めに返す',v:28,br:1.45,co:1.05,pu:1,b:[.85,1.2]},
{t:'豆もち',d:'しんが温まるまで長い',v:34,br:.72,co:.72,pu:.9,b:[.7,1.1]},
{t:'えびもち',d:'ふくらむのが速く、大きい',v:40,br:1.05,co:.95,pu:1.55,b:[1.2,1.75]}];
// 注文のくせ。ok(m) がかなえば気に入る
const WI={puku:{t:'ぷっくり',ok:m=>m.p>=.6},kon:{t:'こんがり',ok:m=>Math.min(...m.a)>=1.05},shiro:{t:'うす焼き',ok:m=>Math.max(...m.a)<=1},peta:{t:'ぺたんこ',ok:m=>m.p<.35},'':{t:'',ok:()=>true}};
const EN=1.62,BR=.14,CO=.072,PU=.165;// EN をこえると、こげ
// 十日の商い。s 長さ、iv 客の来る間、k 出る餅、g めあて、wx 天気
const DAY=[{t:'一日',n:'門前の、はじめての火',s:75,iv:5.2,k:[0],w:['','puku'],g:380},
{t:'二日',n:'草もちの日',s:80,iv:4.8,k:[0,0,1],w:['','','puku'],g:620},
{t:'三日',n:'風が、炭をあおる',s:80,iv:4.6,k:[0,1],w:['','puku','kon'],g:720,wx:'kaze'},
{t:'四日',n:'豆もちの日',s:85,iv:4.4,k:[0,1,2],w:['','puku','shiro'],g:860},
{t:'五日',n:'子どもたちが、走ってくる',s:85,iv:3.4,k:[0,1,2],w:['','','peta','puku'],g:1150,wx:'kodo'},
{t:'六日',n:'えびもちの日',s:90,iv:4,k:[0,1,2,3],w:['','puku','kon'],g:1250},
{t:'七日',n:'雪。火が、すぐ弱くなる',s:90,iv:4,k:[0,1,2,3],w:['','puku','shiro','peta'],g:1330,wx:'yuki'},
{t:'八日',n:'行列の日',s:95,iv:2.8,k:[0,1,2,3],w:['','puku','kon','shiro'],g:1470},
{t:'九日',n:'日ぐれまえの、からっ風',s:95,iv:3.2,k:[1,2,3],w:['puku','kon','shiro','peta'],g:1800,wx:'kaze'},
{t:'十一日',n:'鏡開き。町じゅうが、餅の日',s:110,iv:2.5,k:[0,1,2,3],w:['puku','kon','puku','shiro'],g:2100}];
// 店の道具。m いくつまで重なるか
const UP={ami:{t:'大きな網',d:'網が一段ふえて、3つ多く焼ける',m:1},sara:{t:'ぬくい皿',d:'焼けた餅を、そのまま置いておける皿',m:2},sumi:{t:'かたい炭',d:'火が、なかなか弱くならない',m:2},uchi:{t:'大うちわ',d:'ひとあおぎで、火が長く強くなる',m:1},isu:{t:'日なたの長いす',d:'お客さんが、のんびり待ってくれる',m:2},hera:{t:'竹のへら',d:'こびりついた餅が、ひとなでで取れる',m:1},shoyu:{t:'焦がしじょうゆ',d:'両面きつね色なら、値が2割ふえる',m:2},nori:{t:'あぶりのり',d:'ぷっくりふくらんだ餅の値が、2割ふえる',m:2},mimi:{t:'よい耳',d:'はじけるまえの、ふるえが早くわかる',m:1},mizu:{t:'霧ふき',d:'こげるのが、おそくなる',m:2},kata:{t:'木の型',d:'餅のはじけるまでが、すこし長くなる',m:2},hata:{t:'赤いのぼり',d:'お客さんが、つぎつぎに来る',m:1},kane:{t:'福の鈴',d:'つづけて喜ばれたときの、お礼が倍',m:1}};
// 手ごたえ。g めあて、w 客の待つ長さ
const LV=[{t:'のんびり',d:'お客さんが長く待つ。めあても低い',g:.4,w:1.5},{t:'ふつう',d:'ちょうどよい忙しさ',g:1,w:1},{t:'大入り',d:'気の短い客と、高いめあて',g:1.18,w:.8}];
const mk=s=>{let x=s%2147483646+1;return()=>(x=x*16807%2147483647)/2147483647};
const dayOf=(d,n)=>d<n.length?n[d]:{t:`${d+2}日`,n:['火のきげんのよい日','風の強い日','雪の日','行列の日'][d%4],s:95,iv:Math.max(1.9,2.7-(d-9)*.08),k:[0,1,2,3],w:['puku','kon','shiro','peta'],g:2100+(d-9)*140,wx:['','kaze','yuki',''][d%4]};
// d 何日め（0から）、up 道具、lv 手ごたえ、day 今日の網（日付の数）
function start({d=0,up={},lv=1,seed=1,day=0}={}){const D=day?{t:'今日の網',n:'一日にひとつ、同じ客、同じ炭',s:100,iv:3,k:[0,1,2,3],w:['','puku','kon','shiro','peta'],g:0,wx:['','kaze','yuki'][day%3]}:dayOf(d,DAY),L=LV[lv],rn=mk((day||seed*131+d*977+7)%99999989+3);
 const rows=up.ami?4:3,n=rows*3,r={d,D,up,lv,day,rn,n,t:0,left:D.s,coin:0,goal:Math.round(D.g*L.g/10)*10,ce:Array(n).fill(null),st:Array(n).fill(0),he:[],fire:1,fan:0,cu:[null,null,null],nx:1.2,cb:0,mx:0,sv:0,lost:0,pop:0,burn:0,best:0,hap:0,ev:[],sa:Array(up.sara||0).fill(null),over:0,last:-1,uid:0};
 for(let i=0;i<n;i++){const c=i%3,y=i/3|0,e=(c===1?1:0)+(y>0&&y<rows-1?1:0);r.he.push([.72,.98,1.24][e]+(rn()-.5)*.14)}r.wob=up.mimi?.4:.25;return r}
const heat=(r,i)=>{let h=r.he[i]*r.fire*(r.fan>0?1.35:1);if(r.D.wx==='kaze')h*=1+.42*Math.sin(r.t*.7+(i%3)*1.9+(i/3|0)*.8);return h};
const place=(r,i,k)=>{if(r.over||r.ce[i]||r.st[i]>0||!r.D.k.includes(k))return false;const M=MO[k];r.ce[i]={k,a:[0,0],s:0,c:0,p:0,b:M.b[0]+(M.b[1]-M.b[0])*r.rn()+(r.up.kata||0)*.13,id:++r.uid};r.ev.push(['put',i]);return true};
// 返す。ふくらんだ餅を返すと、しぼむ
const flip=(r,i)=>{const m=r.ce[i];if(!m||r.over)return false;m.s^=1;if(m.p>.12)r.ev.push(['shibo',i]);m.p*=.3;r.ev.push(['flip',i]);return true};
const scrape=(r,i)=>{if(!(r.st[i]>0))return false;r.st[i]-=r.up.hera?9:1;if(r.st[i]<=0)r.st[i]=0;r.ev.push(['scr',i]);return true};
const at=(r,a)=>a>=100?r.sa[a-100]:r.ce[a],set=(r,a,v)=>{if(a>=100)r.sa[a-100]=v;else r.ce[a]=v};// 100 からは、ぬくい皿
const move=(r,a,b)=>{if(r.over||a===b||!at(r,a)||b<100&&r.st[b]>0||b>=100&&b-100>=r.sa.length)return false;const m=at(r,a),o=at(r,b);set(r,b,m);set(r,a,o||null);r.ev.push(['mv',b]);return true};
const toss=(r,a)=>{if(!at(r,a)||r.over)return false;set(r,a,null);r.ev.push(['toss',a]);return true};
const fan=r=>{if(r.over)return;r.fire=Math.min(1.12,r.fire+(r.up.uchi?.3:.17));r.fan=r.up.uchi?1.6:.7;r.ev.push(['fan'])};
// 焼きぐあい 0〜1
const side=a=>a<.35?.05:a<.75?.05+(a-.35)/.4*.95:a<=1.35?1:a<EN?1-(a-1.35)/(EN-1.35)*.6:.1,brown=m=>(side(m.a[0])+side(m.a[1]))/2,raw=m=>Math.min(...m.a)<.35||m.c<.8,burnt=m=>Math.max(...m.a)>=EN,shake=(r,m)=>m.p>m.b-r.wob;
// 値段と、喜びぐあい（0 がっかり 1 ふつう 2 ほくほく）
function worth(r,m,c){const M=MO[m.k],ok=WI[c?.w||''].ok(m),bad=raw(m)||burnt(m),pale=c?.w==='shiro'&&ok&&Math.min(...m.a)>=.45,q=pale?1:brown(m);let v=M.v*(.35+.65*q)*(1+1.5*(c?.w==='peta'?.6:m.p));if(r.up.shoyu&&Math.min(...m.a)>=.9&&!burnt(m))v*=1+.2*r.up.shoyu;if(r.up.nori&&m.p>=.6)v*=1+.2*r.up.nori;if(c?.w)v*=ok?1.3:.6;if(bad)v*=.35;const h=bad?0:ok&&q>.8&&(m.p>=.45||c?.w==='peta'||c?.w==='shiro')?2:1;return{v,h,ok}}
function serve(r,a,j){const m=at(r,a),c=r.cu[j];if(r.over||!m||!c||c.k!==m.k||c.out)return false;const w=worth(r,m,c);if(w.h===2){r.cb++;r.hap++}else if(w.h===0)r.cb=0;r.mx=Math.max(r.mx,r.cb);const tip=1+Math.min(10,Math.max(0,r.cb-1))*(r.up.kane?.1:.05),v=Math.round(w.v*tip);r.coin+=v;r.sv++;r.best=Math.max(r.best,m.p);set(r,a,null);c.out=1.1;c.h=w.h;r.ev.push(['sv',j,v,w.h,m,c.who,w.ok]);return true}
function step(r,dt){if(r.over)return;r.t+=dt;r.left-=dt;const cold=(r.D.wx==='yuki'?.034:.021)*[1,.55,.3][r.up.sumi||0];r.fire=Math.max(.5,r.fire-cold*dt);if(r.fan>0)r.fan-=dt;
 for(let i=0;i<r.n;i++){const m=r.ce[i];if(!m)continue;const M=MO[m.k],h=heat(r,i),hot=m.c>=1&&Math.min(...m.a)>=.5,was=m.a[m.s];let b=BR*M.br*h*(hot?.42:1);if(m.a[m.s]>1.1)b*=[1,.62,.4][r.up.mizu||0];m.a[m.s]+=b*dt;m.c=Math.min(1.2,m.c+CO*M.co*h*dt);if(hot)m.p+=PU*M.pu*h*dt;
  if(was<EN&&m.a[m.s]>=EN){r.burn++;r.ev.push(['burn',i])}
  if(m.p>=m.b){r.ce[i]=null;r.st[i]=3;r.pop++;r.cb=0;r.ev.push(['pop',i,m])}}
 r.cu.forEach((c,j)=>{if(!c)return;if(c.out){c.out-=dt;if(c.out<=0)r.cu[j]=null;return}c.w8-=dt;if(c.w8<=0){c.out=1.1;c.h=-1;r.lost++;r.cb=0;r.ev.push(['lost',j,c.who])}});
 r.nx-=dt;if(r.nx<=0&&r.left>8){const j=r.cu.map((c,i)=>c?-1:i).filter(i=>i>=0);if(j.length){const P=l=>l[r.rn()*l.length|0];let who;do who=r.rn()*WHO.length|0;while(who===r.last||r.cu.some(c=>c&&c.who===who));r.last=who;const T=(r.D.wx==='kodo'?24:31)*LV[r.lv].w*(1+.25*(r.up.isu||0));const q=P(j);r.cu[q]={who,k:P(r.D.k),w:P(r.D.w),w8:T,T,out:0,h:0};r.ev.push(['in',q]);r.nx=r.D.iv*(.75+r.rn()*.5)*(r.up.hata?.7:1)}else r.nx=.3}
 if(r.left<=0){r.left=0;r.over=1;r.win=r.day?1:r.coin>=r.goal?1:0;r.ev.push(['end'])}}
const stars=r=>r.coin>=r.goal*1.45?3:r.coin>=r.goal*1.2?2:r.coin>=r.goal?1:0;
// つぎにえらべる道具を3つ
function offer(up,seed){const r=mk(seed*37+11),l=Object.keys(UP).filter(k=>(up[k]||0)<UP[k].m),o=[];while(l.length&&o.length<3)o.push(l.splice(r()*l.length|0,1)[0]);return o}
// お客さん。話は、喜んでもらった回数が 3・8・15 でひとつずつ
const WHO=[{t:'石段のばあさま',c:['#7d5a8c','#e9e6e4'],l:['この石段、二百と八つ。餅があると思えば、のぼれます。','わかいころは、ここで笛を吹いていたのよ。へたでねえ。','孫が、来年は帰ってくるって。餅は二つに増やさないと。']},
{t:'郵便の人',c:['#c8452f','#2b2b35'],l:['年賀状は配りおわりました。じぶんのは、これから書きます。','坂のいちばん上の家、犬が三びきになっていました。','今年は、いちばんに、ここへ葉書をくばりました。見ました?']},
{t:'大工の棟りょう',c:['#2f5f8a','#3a2f2a'],l:['焼き色ってのは、木目とおんなじで、ごまかせねえな。','その屋台、右のあしが三ミリひくい。気になって食えねえ。','あし、直しといたぞ。ことわらずに、すまん。']},
{t:'おさげの子',c:['#e08a3c','#4a2f22'],l:['ふくらむの、見てていい? まばたき、しないから。','さっき、まばたきした。いちばん大きいとこ、見のがした。','大きくなったら、餅になる。まちがえた、餅やさん。']},
{t:'朝の走り屋',c:['#3f9a7a','#20303a'],l:['走ったぶんだけ、食べる。そういう計算になってます。','計算が合わなくなってきました。でも、うまいので。','となり町まで走って、また来ました。餅のために走ってます。']},
{t:'写真屋さん',c:['#54606f','#6b4a33'],l:['ふくらんだ瞬間を撮りたいんです。いつも、一秒おそい。','今日のは、よく撮れた。湯気で、まっ白だったけど。','店に飾りました。餅の写真の前だけ、人が笑うんです。']},
{t:'夜勤あけの先生',c:['#5f8fc0','#2a2430'],l:['おはようございます。わたしは、おやすみなさいですが。','ゆうべ、三人うまれました。みんな、餅みたいで。','四人めは、うちの子でした。名前は、まだ考え中です。']},
{t:'旅のおじさん',c:['#8a7a3f','#8d8a86'],l:['南から来ました。雪、さわってもいいんですかね。','三日で帰るつもりが、もう一週間。餅がいけません。','帰ります。いや、鏡開きが終わったら、帰ります。']},
{t:'本屋の店番',c:['#a34f6b','#33261f'],l:['手がよごれない食べ方、ないですか。本をさわるので。','しおり代わりに、のりをはさんで怒られました。','餅の本、一冊も売れません。みんな、こっちへ来るから。']},
{t:'双子の、どっちか',c:['#4f6fb8','#3b2a22'],l:['兄です。弟も、あとで来ます。同じのをください。','弟です。兄は、もう来ました? 三回も?','じつは、ひとりです。だまっていて、ごめんなさい。']}];
const API={MO,WI,DAY,UP,LV,WHO,EN,start,step,place,flip,move,serve,toss,fan,scrape,heat,worth,brown,raw,burnt,shake,stars,offer,at,dayOf};
if(typeof module!=='undefined')module.exports=API;else self.MC=API;
})();
