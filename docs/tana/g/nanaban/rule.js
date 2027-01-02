'use strict';
// 七番坑の寝息：きまりの部分（画面なし）。坑道づくり、歩く、順番札の戦い、村の買いもの
{
const N=13,DX=[0,1,0,-1],DY=[-1,0,1,0],rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// ---- 仲間。h体力 a力 d守り s速さ（はじめ, 段ごと）。k わざ [名, 覚える段, 気力, 重さ, 種類, 強さ, おくらせ, 説明]
const J={
gen:{n:'ゲン',j:'鉱夫',h:[46,9],a:[9,2.1],d:[6,1.3],s:9,k:[['岩くだき',1,3,150,'hit',1.75,35,'重い一撃。相手の番を、おくらせる'],['かばう',3,2,70,'cover',0,0,'つぎの番まで、仲間への攻めを引き受けて、傷は半分'],['大つるはし',7,6,190,'hit',2.9,30,'ためて、ふりおろす']],q:'「図面にない坑道なんて、掘ったやつの気がしれん。……ちょっと見てくるか」'},
saki:{n:'サキ',j:'測量士',h:[34,6.5],a:[7,1.8],d:[4,1],s:14,k:[['急所つき',1,2,90,'crit',.95,10,'ためている相手には、2倍以上きく'],['足どめ',2,3,80,'hit',.5,70,'相手の番を、大きくおくらせる'],['図面を読む',5,5,60,'haste',30,0,'仲間みんなの番を早める'],['三段突き',8,6,150,'multi',.85,12,'三度つづけて突く']],q:'「わたしの図面に、知らない線があるの。気持ちわるいでしょ、そういうの」'},
roku:{n:'ロク',j:'火薬師',h:[38,7.2],a:[8,2],d:[4,1],s:8,k:[['火薬玉',1,4,140,'all',.85,8,'相手ぜんぶに'],['くすぶり',3,3,90,'burn',.6,0,'火がのこり、番がくるたびに傷つく'],['けむり玉',5,4,90,'alldelay',0,38,'相手みんなの番を、おくらせる'],['大発破',9,9,220,'all',2.1,20,'坑道がゆれる。相手ぜんぶに大きな傷']],q:'「静かにしろって？　おれの商売を、なんだと思ってるんだ」'},
mio:{n:'ミオ',j:'歌い手',h:[32,6.2],a:[5,1.5],d:[4,1],s:11,k:[['子守うた',1,3,90,'heal',1,0,'ひとりの傷をいやす'],['こだま',3,6,140,'healall',.62,0,'みんなの傷をいやす'],['はげまし',5,3,70,'buff',0,0,'ひとりの力を、しばらく上げる'],['目ざめ',8,8,150,'revive',0,0,'たおれた仲間を起こす']],q:'「下から聞こえるの、あれ、歌だと思う。……ちょっと、音程がわるいけど」'},
kuro:{n:'クロ',j:'坑道犬',h:[30,6.2],a:[7,1.95],d:[3,.9],s:17,k:[['とびつき',1,2,70,'hit',.95,14,'すばやい。すぐ次の番がくる'],['ほえる',3,3,80,'fear',0,14,'相手みんなの力を、しばらく下げる'],['ひらり',6,2,50,'dodge',0,0,'つぎの攻めを、かならずよける'],['月の牙',8,5,120,'hit',2.3,20,'渾身のひとかみ']],q:'「わん」（宝箱のにおいが、わかる）'}};
const JK=Object.keys(J);
// ---- 石のけもの。動き [名, 重さ, 強さ, 種類, 出やすさ]　種類：hit all chg(ためてから大技) drain油 call仲間 heal guard slow
const E={
koro:{n:'コロ石',h:16,a:8,d:2,s:9,x:5,g:6,m:[['ころがる',100,1,'hit',3],['のしかかる',130,1.35,'hit',1]]},
komo:{n:'鉄コウモリ',h:13,a:8,d:1,s:16,x:6,g:7,m:[['かみつく',80,.8,'hit',3],['耳ざわりな声',90,0,'slow',1]]},
abura:{n:'油なめ',h:20,a:8,d:2,s:11,x:7,g:12,m:[['ランプをなめる',90,.5,'drain',2],['はたく',100,1,'hit',2]]},
ago:{n:'大アゴ',h:34,a:13,d:4,s:8,x:12,g:14,m:[['かじる',110,1,'hit',2],['口をあける',60,2.4,'chg',2]]},
toge:{n:'トゲ水晶',h:28,a:12,d:9,s:8,x:13,g:18,m:[['とげ',100,1,'hit',2],['かたまる',70,0,'guard',1],['はじける',130,.7,'all',1]]},
naki:{n:'泣き石',h:30,a:10,d:5,s:10,x:14,g:12,m:[['しくしく',90,.8,'hit',2],['なかまを呼ぶ',100,0,'call',2]]},
koke:{n:'ひかり苔',h:32,a:12,d:3,s:12,x:15,g:16,m:[['胞子',100,.6,'all',1],['いやしの光',90,0,'heal',2],['からみつく',100,.7,'slow',1]]},
namari:{n:'ナマリ坊',h:62,a:18,d:12,s:6,x:24,g:26,m:[['ずしん',140,1.1,'hit',2],['重くなる',80,0,'guard',1],['うでをふりあげる',70,2.3,'chg',2]]},
hebi:{n:'鎖ヘビ',h:44,a:17,d:6,s:15,x:24,g:24,m:[['しめつける',90,.8,'slow',2],['かみつく',100,1.1,'hit',2]]},
kage:{n:'掘る影',h:52,a:20,d:7,s:12,x:30,g:30,m:[['つるはし',110,1.1,'hit',3],['落盤',90,1.5,'chgall',1]]},
// 主
b1:{n:'トロッコ大将',h:120,a:12,d:5,s:9,x:60,g:90,b:1,m:[['ガタゴト体当たり',110,1.1,'hit',2],['石炭をまく',110,.65,'all',1],['助走をつける',70,2.5,'chg',2]]},
b2:{n:'水ぐるま女王',h:210,a:15,d:6,s:11,x:120,g:160,b:1,m:[['水しぶき',110,.75,'all',2],['巻きこむ',100,1.1,'slow',1],['さび落とし',90,0,'heal',1],['ごうごう回る',70,1.6,'chgall',1]]},
b3:{n:'双子の番石',h:190,a:19,d:10,s:10,x:110,g:140,b:1,m:[['右の門',110,1.1,'hit',2],['かたまる',70,0,'guard',1],['とびらを閉じる',80,2.5,'chg',2]]},
b4:{n:'百年ランプ',h:400,a:22,d:9,s:12,x:330,g:380,b:1,m:[['油をよこせ',90,.9,'drain',2],['かげろう',110,.75,'all',2],['なかまを呼ぶ',90,0,'call',1],['もえあがる',70,1.75,'chgall',2]]},
b5:{n:'山のねごと',h:760,a:25,d:10,s:11,x:0,g:0,b:1,m:[['むにゃむにゃ',110,1.1,'hit',2],['寝がえり',120,.85,'all',2],['いびき',90,.6,'slow',1],['大きく息をすう',70,1.9,'chgall',2],['はぎしり',90,0,'guard',1]]}};
// ---- 坑道の階。組 の並びは出てくる顔ぶれ
const F=[
{n:'一の段　ふるい切羽',sd:5,pal:0,lv:1,g:[['koro','koro'],['komo'],['koro','komo'],['koro','koro','koro'],['abura']],boss:['b1']},
{n:'二の段　水のとおり道',sd:22,pal:1,lv:4,g:[['komo','komo'],['ago'],['abura','abura'],['koke','koro'],['komo','ago'],['koro','koro','abura']],boss:['b2']},
{n:'三の段　水晶の間',sd:31,pal:2,lv:7,g:[['toge'],['naki'],['toge','komo','komo'],['ago','ago'],['koke','toge'],['naki','koro','koro']],boss:['b3','b3']},
{n:'四の段　百年前の村',sd:47,pal:3,lv:10,g:[['namari'],['hebi','hebi'],['kage'],['naki','hebi'],['koke','namari'],['kage','abura']],boss:['b4']},
{n:'五の段　山の耳もと',sd:58,pal:4,lv:13,g:[['kage','kage'],['namari','hebi'],['toge','toge','koke'],['namari','namari'],['hebi','hebi','kage']],boss:['b5']}];
// 階をつくる。o は通れる向きの印（1北 2東 4南 8西）、th は床のもの
function dig(f,sd){const R=rng(sd),o=new Uint8Array(N*N),id=(x,y)=>y*N+x,open=(c,d)=>{o[c]|=1<<d;o[c+DX[d]+DY[d]*N]|=1<<(d+2)%4};const sx=N>>1,sy=N-1,st=id(sx,sy),seen=new Uint8Array(N*N),S=[[sx,sy]];seen[st]=1;let ld=0;
 while(S.length){const i=R()<.75?S.length-1:R()*S.length|0,[x,y]=S[i],l=[0,1,2,3].filter(d=>{const a=x+DX[d],b=y+DY[d];return a>=0&&b>=0&&a<N&&b<N&&!seen[id(a,b)]});if(!l.length){S.splice(i,1);continue}const d=l.includes(ld)&&R()<.55?ld:l[R()*l.length|0];ld=d;open(id(x,y),d);seen[id(x+DX[d],y+DY[d])]=1;S.push([x+DX[d],y+DY[d]])}
 for(let k=0;k<20;k++){const x=R()*N|0,y=R()*N|0,d=R()*4|0,a=x+DX[d],b=y+DY[d];if(a>=0&&b>=0&&a<N&&b<N)open(id(x,y),d)}
 for(let k=0;k<3;k++){const x=1+R()*(N-4)|0,y=1+R()*(N-5)|0;for(let a=0;a<2;a++)for(let b=0;b<2;b++){if(a<1)open(id(x+a,y+b),1);if(b<1)open(id(x+a,y+b),2)}}
 const ds=(s,ban)=>{const D=new Int16Array(N*N).fill(-1);D[s]=0;const q=[s];for(let i=0;i<q.length;i++)for(let d=0;d<4;d++)if(o[q[i]]>>d&1){const c=q[i]+DX[d]+DY[d]*N;if(ban&&(ban[0]===q[i]&&ban[1]===c||ban[1]===q[i]&&ban[0]===c))continue;if(D[c]<0){D[c]=D[q[i]]+1;q.push(c)}}return D};
 const D=ds(st),ends=[];for(let c=0;c<N*N;c++)if(c!==st&&[1,2,4,8].includes(o[c]))ends.push(c);ends.sort((a,b)=>D[b]-D[a]);const boss=ends[0],th={};th[boss]='boss';th[st]='st';
 // 主の前に、錠のかかる扉。鍵は、そこを通らずに行ける所
 let door=null;{let c=boss;const path=[c];while(c!==st){for(let d=0;d<4;d++)if(o[c]>>d&1){const e=c+DX[d]+DY[d]*N;if(D[e]===D[c]-1){c=e;break}}path.push(c)}for(let i=0;i<path.length-1;i++){const A=ds(st,[path[i],path[i+1]]);const n=A.reduce((a,v)=>a+(v>=0),0);if(A[path[i]]<0&&n>N*N*.5){door=[path[i],path[i+1]];var reach=A;if(i>3)break}}}
 const free=ends.filter(c=>!th[c]),put=(k,l)=>{for(const c of l)if(!th[c]){th[c]=k;return c}return-1};if(door)put('key',free.filter(c=>reach[c]>6).sort((a,b)=>reach[b]-reach[a]));
 const all=[...free,...Array.from({length:N*N},(_,i)=>i).filter(c=>D[c]>4).sort(()=>R()-.5)];put('page',all.filter(c=>D[c]>7));for(let k=0;k<5;k++)put('box',all);put('oil',all.filter(c=>D[c]>5&&!ends.includes(c)));put('ev0',all.slice().reverse().filter(c=>D[c]>3));put('ev1',all.slice().reverse().filter(c=>D[c]>8));
 return{f,o,th,st,boss,door,D}}
const maps={},map=(f,sd)=>maps[f+':'+(sd??'')]??=dig(f,sd??F[f].sd);
// ---- 記録
const fresh=()=>({v:1,party:['gen','saki','mio'],u:Object.fromEntries(JK.map(k=>[k,{lv:1,ex:0,hp:0,mp:0,w:0,p:0}])),gold:60,ore:0,it:{yaku:3,kitsuke:1,abura:1,nawa:1},f:0,c:0,d:0,oil:120,din:0,deep:1,key:{},done:{},seen:{},pg:{},bk:{},bd:{},fl:{},town:1,tm:0,win:0,best:0,pk:{},dr:null,nb:0,df:1});
const st=(G,k)=>{const j=J[k],u=G.u[k],L=u.lv-1;return{hp:Math.round(j.h[0]+j.h[1]*L),mp:12+2*L,a:(j.a[0]+j.a[1]*L)*(1+u.w*.11),d:(j.d[0]+j.d[1]*L)*(1+u.p*.13),s:j.s+L*.25}},need=l=>Math.round(14*l**1.62);
const heal=G=>{for(const k of JK){const s=st(G,k);G.u[k].hp=s.hp;G.u[k].mp=s.mp}},skills=(G,k)=>J[k].k.filter(s=>s[1]<=G.u[k].lv),OIL=150,DF=[[.72,.85],[1,1],[1.28,1.15]];
const M=G=>G.dr?map('夢'+G.dr.n,G.dr.sd):map(G.f);
// ---- 歩く。m：f 前 b 後ろ l r。返り値は起きたこと
const face0=(G,o)=>{G.d=[0,1,3,2].find(d=>o>>d&1)??0};
function enter(G,f){G.f=f;G.c=map(f).st;face0(G,map(f).o[G.c]);G.town=0;G.oil=OIL;G.din=0;G.dr=null;G.pk={};see(G);return G}
function see(G){const m=M(G),k=(G.dr?'d':'')+G.f;const s=G.seen[k]??=[];const add=c=>{if(!s[c])s[c]=1};add(G.c);if(G.oil>0){let c=G.c;for(let i=0;i<2;i++){if(!(m.o[c]>>G.d&1)||shut(G,c,G.d))break;c+=DX[G.d]+DY[G.d]*N;add(c)}}}
const shut=(G,c,d)=>{const m=M(G);if(!m.door||G.key[dk(G)]===2)return false;const e=c+DX[d]+DY[d]*N;return m.door[0]===c&&m.door[1]===e||m.door[1]===c&&m.door[0]===e},dk=G=>G.dr?'d'+G.dr.n:G.f;
function walk(G,m,R=Math.random){if(m==='l'||m==='r'){G.d=(G.d+(m==='r'?1:3))%4;see(G);return{t:'turn'}}const d=m==='b'?(G.d+2)%4:G.d,mp=M(G);if(!(mp.o[G.c]>>d&1))return{t:'wall'};if(shut(G,G.c,d)){if(G.key[dk(G)]===1){G.key[dk(G)]=2;return{t:'unlock'}}return{t:'lock'}}
 G.c+=DX[d]+DY[d]*N;G.tm++;if(G.oil>0)G.oil--;see(G);const th=mp.th[G.c],id=dk(G)+':'+G.c;if(th==='boss'&&!G.bd[dk(G)])return{t:'boss',e:G.dr?G.dr.b:F[G.f].boss};if(th&&th!=='st'&&!(th==='oil'?G.pk[id]:G.done[id])){G.din=Math.max(0,G.din-20);return{t:th,id}}
 G.din+=(G.oil>0?3.3:7)+R()*5.6;if(G.din>100){G.din=-10;const g=G.dr?G.dr.g:F[G.f].g;return{t:'foe',e:g[R()*g.length|0]}}return{t:'go',th}}
// ---- 戦い。t は順番までの残り。大きいほど後
function fight(G,es,R=Math.random){const lv=G.dr?0:F[G.f].lv,mul=G.dr?G.dr.m:1,cnt={};const B={us:G.party.filter(k=>G.u[k].hp>0||1).map((k,i)=>{const s=st(G,k);return{k,n:J[k].n,me:1,hp:G.u[k].hp,mh:s.hp,mp:G.u[k].mp,mm:s.mp,a:s.a,d:s.d,s:s.s,t:20+R()*40-s.s+i,i}}),es:[],log:[],over:0,R,turn:0,boss:es.some(k=>E[k].b)};B.df=DF[G.df??1];es.forEach(k=>addE(B,k,mul,R));if(G.dark)B.dark=1;for(const e of B.es)e.t+=18;return B}
function addE(B,k,mul=1,R=B.R){const e=E[k],same=B.es.filter(x=>x.k===k).length,u={k,n:e.n+(same?'ＢＣＤＥ'[same-1]||'':''),hp:Math.round(e.h*mul*(e.b?BH:EH)*(B.df?.[1]||1)*(.93+R()*.14)),a:e.a*(e.b?BA:EA)*(B.df?.[0]||1)*mul**.8,d:e.d*mul**.7,s:e.s,t:40+R()*40,x:e.x*mul*XP,g:e.g*mul,b:e.b,mul};u.mh=u.hp;pickMove(B,u);B.es.push(u);if(same===1){const f=B.es.find(x=>x.k===k);if(!/[Ａ-Ｚ]$/.test(f.n))f.n+='Ａ'}return u}
function pickMove(B,u){const l=E[u.k].m.filter(m=>!(m[3]==='call'&&B.es.filter(e=>e.hp>0).length>2)&&!(m[3]==='heal'&&B.es.every(e=>e.hp>e.mh*.75))&&!(m[3]==='guard'&&u.gd>0));let r=B.R()*l.reduce((a,m)=>a+m[4],0);u.nx=l[l.length-1];for(const m of l){r-=m[4];if(r<=0){u.nx=m;break}}}
const EH=1.4,EA=2.5,BH=2.3,BA=2.4,XP=1.6;
const live=l=>l.filter(u=>u.hp>0),all=B=>[...live(B.us),...live(B.es)],cost=(u,w)=>w*10/(u.s*(u.sl>0?.7:1));
// つぎの番の人。時間をすすめる
function next(B){if(B.over)return null;const l=all(B);let u=l[0];for(const v of l)if(v.t<u.t)u=v;const t=Math.max(0,u.t);for(const v of l)v.t-=t;B.turn++;return u}
// 順番札：n 枚先までの見通し
function order(B,n=8){const q=all(B).map(u=>({u,t:u.t})),r=[];while(r.length<n&&q.length){q.sort((a,b)=>a.t-b.t);r.push(q[0].u);q[0].t+=cost(q[0].u,q[0].u.me?105:E[q[0].u.k].m[0][1])}return r}
const push=(B,u,d)=>{if(d){u.t+=d*(u.b?.6:1);B.log.push({k:'push',u,d})}};
function hit(B,a,v,pw,o={}){if(v.hp<=0)return 0;if(v.dg){v.dg=0;B.log.push({k:'miss',u:v});return 0}let p=a.a*pw*(a.up>0?1.4:1)*(a.wk>0?.72:1)*(.92+B.R()*.16);if(o.crit&&v.ch){p*=2.3;o.cr=1}else if(B.R()<(a.k==='saki'?.12:.05)){p*=1.6;o.cr=1}let d=p*(40/(40+v.d*2.2*(v.gd>0&&!v.me?2.1:1)));if(v.df)d*=.5;if(v.cv)d*=.55;d=Math.max(1,Math.round(d));v.hp=Math.max(0,v.hp-d);B.log.push({k:'dmg',u:v,d,cr:o.cr});
 if(v.ch){v.cd=(v.cd||0)+d;if(v.cd>v.mh*(v.b?.09:.3)&&v.hp>0){v.ch=null;v.t+=45;B.log.push({k:'break',u:v});pickMove(B,v)}}if(v.hp<=0){v.ch=null;B.log.push({k:'down',u:v})}return d}
const cover=(B,v)=>B.us.find(u=>u.cv&&u.hp>0&&u!==v)||v;
function start(B,u){u.df=0;u.cv=0;for(const k of['up','wk','sl','gd'])if(u[k]>0)u[k]--;if(u.bn>0){u.bn--;const d=Math.max(1,Math.round(u.bd));u.hp=Math.max(0,u.hp-d);B.log.push({k:'dmg',u,d,fire:1});if(u.hp<=0)B.log.push({k:'down',u})}return u.hp>0}
function foe(G,B,u){B.log=[];if(!start(B,u)){fin(G,B);return B.log}const R=B.R,me=live(B.us),aim=()=>{const w=me.map(v=>v.k==='gen'?1.5:1);let r=R()*w.reduce((a,b)=>a+b,0),i=0;while((r-=w[i])>0&&i<me.length-1)i++;return me[i]};
 if(u.ch){const m=u.ch;u.ch=null;B.log.push({k:'act',u,n:m[3]==='chgall'?'ぜんぶ、はきだした':'大きな一撃',big:1});if(m[3]==='chgall')for(const v of me)hit(B,u,v,m[2]);else hit(B,u,cover(B,aim()),m[2]);u.t=cost(u,110);pickMove(B,u);fin(G,B);return B.log}
 const m=u.nx,t=m[3];B.log.push({k:'act',u,n:m[0]});if(t==='hit')hit(B,u,cover(B,aim()),m[2]);else if(t==='all')for(const v of me)hit(B,u,v,m[2]);else if(t==='chg'||t==='chgall'){u.ch=m;u.cd=0;B.log.push({k:'chg',u})}else if(t==='drain'){const v=cover(B,aim());hit(B,u,v,m[2]);const q=Math.min(G.oil,12);G.oil-=q;if(q)B.log.push({k:'oil',d:q})}else if(t==='slow'){const v=cover(B,aim());if(m[2])hit(B,u,v,m[2]);if(v.hp>0){v.sl=3;push(B,v,25)}}else if(t==='guard'){u.gd=3;B.log.push({k:'up',u,n:'かたくなった'})}else if(t==='heal'){const v=live(B.es).sort((a,b)=>a.hp/a.mh-b.hp/b.mh)[0],q=Math.round(v.mh*(v.b?.07:.28));v.hp=Math.min(v.mh,v.hp+q);B.log.push({k:'heal',u:v,d:q})}else if(t==='call'){const v=addE(B,u.k==='b4'?'abura':'koro',u.mul*(u.k==='b4'?1.6:1.3));v.t+=40;B.log.push({k:'call',u:v})}
 u.t=cost(u,m[1]);if(!u.ch)pickMove(B,u);fin(G,B);return B.log}
// 仲間の番。c：atk たたく / def まもる / 0〜3 わざ / yaku kitsuke どうぐ / run にげる。v は相手
function act(G,B,u,c,v){B.log=[];let w=100;const es=live(B.es),j=J[u.k];if(c==='atk'){v=v&&v.hp>0?v:es[0];B.log.push({k:'act',u,n:u.k==='kuro'?'かみつく':u.k==='mio'?'鈴でたたく':'たたく'});hit(B,u,v,1);u.mp=Math.min(u.mm,u.mp+1);push(B,v,6)}
 else if(c==='def'){u.df=1;u.mp=Math.min(u.mm,u.mp+2);w=65;B.log.push({k:'act',u,n:'みをまもる'})}
 else if(c==='yaku'){if(G.it.yaku<1)return null;v=v||u;if(v.hp<=0)return null;G.it.yaku--;const q=Math.round(30+v.mh*.35);v.hp=Math.min(v.mh,v.hp+q);w=70;B.log.push({k:'act',u,n:'薬をつかう'},{k:'heal',u:v,d:q})}
 else if(c==='kitsuke'){if(G.it.kitsuke<1)return null;v=B.us.find(x=>x.hp<=0);if(!v)return null;G.it.kitsuke--;v.hp=Math.round(v.mh*.4);v.t=u.t+60;w=80;B.log.push({k:'act',u,n:'気つけをつかう'},{k:'heal',u:v,d:v.hp})}
 else if(c==='run'){if(B.boss)return null;B.log.push({k:'act',u,n:'にげる'});if(B.R()<.55+(B.rn||0)*.25){B.over=3;B.log.push({k:'ran'});back(G,B);return B.log}B.rn=(B.rn||0)+1;B.log.push({k:'up',u,n:'まわりこまれた'})}
 else{const s=j.k[c];if(!s||s[1]>G.u[u.k].lv||u.mp<s[2])return null;const t=s[4];if((t==='heal'||t==='buff')&&(!v||!v.me||v.hp<=0))v=u;if(t==='revive'&&!B.us.some(x=>x.hp<=0))return null;if(['hit','crit','multi','burn'].includes(t)&&!(v&&v.hp>0&&!v.me))v=es[0];u.mp-=s[2];w=s[3];B.log.push({k:'act',u,n:s[0],sk:1});const L=G.u[u.k].lv;
  if(t==='hit'){hit(B,u,v,s[5]);if(v.hp>0)push(B,v,s[6])}else if(t==='crit'){hit(B,u,v,s[5],{crit:1});if(v.hp>0)push(B,v,s[6])}else if(t==='multi'){for(let i=0;i<3;i++){const q=v.hp>0?v:live(B.es)[0];if(q){hit(B,u,q,s[5]);if(q.hp>0)push(B,q,s[6])}}}
  else if(t==='all')for(const q of es){hit(B,u,q,s[5]);if(q.hp>0)push(B,q,s[6])}else if(t==='burn'){hit(B,u,v,s[5]);if(v.hp>0){v.bn=3;v.bd=u.a*.62*(v.b?1.1:1)}}else if(t==='alldelay')for(const q of es)push(B,q,s[6]);else if(t==='haste'){for(const q of live(B.us))if(q!==u)q.t=Math.max(1,q.t-s[5]);B.log.push({k:'up',u,n:'みんなの番が早まった'})}
  else if(t==='heal'){const q=Math.round((18+L*6.2)*(1+G.u[u.k].w*.11));v.hp=Math.min(v.mh,v.hp+q);B.log.push({k:'heal',u:v,d:q})}else if(t==='healall'){for(const x of live(B.us)){const q=Math.round((18+L*6.2)*(1+G.u[u.k].w*.11)*s[5]);x.hp=Math.min(x.mh,x.hp+q);B.log.push({k:'heal',u:x,d:q})}}
  else if(t==='buff'){v.up=4;B.log.push({k:'up',u:v,n:'力がわいた'})}else if(t==='revive'){const x=B.us.find(x=>x.hp<=0);x.hp=Math.round(x.mh*.6);x.t=70;B.log.push({k:'heal',u:x,d:x.hp})}else if(t==='cover'){u.cv=1;B.log.push({k:'up',u,n:'みんなの前に立った'})}else if(t==='fear')for(const q of es){q.wk=3;push(B,q,s[6]);B.log.push({k:'up',u:q,n:'ひるんだ'})}else if(t==='dodge'){u.dg=1;B.log.push({k:'up',u,n:'身をひくくした'})}}
 u.t=cost(u,w);fin(G,B);return B.log}
const back=(G,B)=>{for(const u of B.us){G.u[u.k].hp=Math.max(0,u.hp);G.u[u.k].mp=u.mp}};
function fin(G,B){if(B.over)return;if(!live(B.es).length){B.over=1;let x=0,g=0;for(const e of B.es){x+=e.x;g+=e.g;G.bk[e.k]=(G.bk[e.k]||0)+1}for(const u of B.us)if(u.hp<=0)u.hp=1;back(G,B);if(G.party.includes('kuro'))g*=1.25;B.win={x:Math.round(x),g:Math.round(g),ore:B.boss?4:B.R()<.38?1:0,up:[]};G.gold+=B.win.g;G.ore+=B.win.ore;for(const k of JK)gainX(G,k,G.party.includes(k)?B.win.x:B.win.x*.7,B.win.up)}else if(!live(B.us).length){B.over=2;back(G,B)}}
function gainX(G,k,x,up=[]){const u=G.u[k];u.ex+=x;while(u.lv<40&&u.ex>=need(u.lv)){u.ex-=need(u.lv);const a=st(G,k);u.lv++;const b=st(G,k);u.hp+=b.hp-a.hp;u.mp+=b.mp-a.mp;const s=J[k].k.find(s=>s[1]===u.lv);up.push([k,u.lv,s?s[0]:''])}return up}
// たおれたとき：村へもどる。お金は2割おいてくる
function lose(G){const g=Math.floor(G.gold*.2);G.gold-=g;G.town=1;G.dr=null;heal(G);return g}
const home=G=>{G.town=1;G.dr=null},price={yaku:18,kitsuke:60,abura:25,nawa:40},inn=G=>6+Math.round(G.party.reduce((a,k)=>a+G.u[k].lv,0)*1.3),forge=l=>[Math.round(45*(l+1)**1.55),1+(l>>1)];
// 宝箱
function box(G,R=Math.random){const f=G.dr?Math.min(4,1+G.dr.n/3|0):G.f,r=R();if(r<.3){const g=Math.round((30+f*34)*(.8+R()*.5));G.gold+=g;return`${g}文`}if(r<.55){const n=2+(f>1)+(f>3);G.ore+=n;return`黒い鉄 ${n}つ`}const k=r<.8?'yaku':r<.9?'kitsuke':r<.96?'abura':'nawa',n=k==='yaku'?2:1;G.it[k]+=n;return`${IT[k][0]} ${n}つ`}
const IT={yaku:['薬','ひとりの傷をいやす'],kitsuke:['気つけ','たおれた仲間を起こす'],abura:['ランプ油','あかりを60歩ぶん足す'],nawa:['帰りの縄','坑道から、村へもどる']};
// 夢の坑道：おわりのない階
function dream(G,n){const R=Math.random,m=1+n*.16+n*n*.006,k=['koro','komo','abura','ago','toge','naki','koke','namari','hebi','kage'],base={koro:3.4,komo:3.4,abura:3,ago:2,toge:1.9,naki:1.9,koke:1.9,namari:1.15,hebi:1.25,kage:1.1};const g=Array.from({length:5},()=>{const a=k[R()*k.length|0];return n>2&&R()<.6?[a,k[R()*k.length|0]]:[a]});const b=['b1','b2','b3','b4'][(n-1)%4];G.dr={n,sd:1+R()*1e6|0,g,b:[b],m:m*1.9};G.f=(n-1)%5;{const m=map('夢'+n,G.dr.sd);G.c=m.st;face0(G,m.o[m.st])}G.town=0;G.oil=n===1?OIL:Math.min(OIL,G.oil+70);G.din=0;G.seen['d'+G.f]=[];G.pk={};delete G.key['d'+n];delete G.bd['d'+n];for(const q in G.done)if(q.startsWith('d'))delete G.done[q];see(G);return G}
self.R7={N,DX,DY,J,JK,E,F,IT,OIL,dig,map,M,fresh,st,need,heal,skills,enter,see,shut,dk,walk,fight,next,order,foe,act,start,live,lose,home,price,inn,forge,box,dream,gainX,rng};
}
