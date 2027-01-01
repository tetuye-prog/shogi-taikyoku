'use strict';
// どんぶら筏：丸太をつないで川をくだる、縦スクロールのアクション。うしろの丸太は縄でつながり、しなる
// 座標：x は画面の横、d は川をくだった道のり。画面の縦は Y(d)=HY+s-d（先の方が上）
{
const KEY='ikada-v1',W=216,H=288,HY=150,LN=9,MAX=16;
const LV=[{n:'やさしい',v:.85,h:5},{n:'ふつう',v:1,h:3},{n:'手ごわい',v:1.18,h:3}];
// 川。c は[深い水,浅い水,岸,草,草の影,木]。a 曲がりの大きさ、w 川の半分の幅、rk 岩、gt くいの列、kp かっぱ、uz うず
const RV=[
 {n:'ささら川',t:'春',len:3700,a:22,w:54,rk:.75,gt:.12,kp:0,uz:0,c:['#3878c8','#58a8e0','#e0d098','#78b848','#609838','#e898b0'],m:[2000,5000,9000],p:'橋のくい'},
 {n:'青葉谷',t:'初夏',len:4500,a:34,w:50,rk:.95,gt:.3,kp:.35,uz:0,c:['#2068a0','#40a0c0','#b8b078','#489840','#307830','#287028'],m:[2500,6500,12000],p:'橋のはしら'},
 {n:'なまず淵',t:'夏',len:4000,a:30,w:56,rk:.95,gt:.28,kp:.4,uz:.35,c:['#186878','#308890','#a09868','#388848','#286838','#184828'],m:[5000,10000,17000],boss:1,p:'橋のけた'},
 {n:'もみじ峡',t:'秋',len:5000,a:46,w:46,rk:1.15,gt:.45,kp:.5,uz:.3,c:['#305890','#5888b8','#d0a870','#b87030','#985020','#d84020'],m:[2200,5000,9500],p:'橋の板'},
 {n:'ほたる川',t:'夏の夜',len:5000,a:40,w:48,rk:1.05,gt:.42,kp:.6,uz:.4,dark:1,c:['#182858','#284880','#485068','#204038','#183028','#102820'],m:[2800,6500,12000],p:'橋の灯り'},
 {n:'雪どけ大川',t:'早春',len:5000,a:44,w:52,rk:1.25,gt:.48,kp:.65,uz:.5,c:['#2850a0','#68a0d8','#c8d0d8','#e8f0f8','#b8c8e0','#486878'],m:[6000,12000,19000],boss:2,p:'橋のらんかん'}];
// 川ごとの旅の客3人。岸の小さな桟橋で待っている（番号で記録する）
const PS=[['ござを持ったお花見ダヌキ','「満開のうちに、つきたいんだ」',0],['はじめて旅をする子ザル','「ゆれるの、たのしい！」',1],['朝寝坊の郵便バト','「飛ぶより、らくだねえ」',2],['笛の上手なキツネ','「川の音に、あわせるよ」',3],['茶つみ帰りのウサギ','「新茶、のむ？」',1],['カサを直すサル','「雨がふる前に、村へ」',2],['なまずの絵をかくタヌキ','「本物を見たかったんだ」',0],['スイカを運ぶキツネ','「われないように、たのむよ」',3],['ねむたいウサギ','「ついたら、おこして」',1],['落ち葉をあつめるタヌキ','「赤いのを百枚、あと三枚」',0],['栗をひろいすぎたサル','「重くて、歩けなくて」',2],['月見だんごのウサギ','「ひとつ、どうぞ」',1],['星をかぞえるキツネ','「四百十二、四百十三」',3],['夜まわりのタヌキ','「火の用心、水の用心」',0],['灯りをくばるサル','「くらい家が、一けんあるんだ」',2],['手ぶくろをあむウサギ','「あと、右手の親ゆびだけ」',1],['橋の大工のキツネ','「あんたの丸太、待ってたよ」',3],['むかしの筏師のタヌキ','「うまくなったなあ、いち」',0]];
const sv=RT.load(KEY,{lv:1,open:1,st:{},hi:{},ps:{},mute:false,inf:0,end:0}),keep=()=>RT.save(KEY,sv);
let G=null,demo=0;const inp={dx:0};
// ---- 川の形（d だけで決まる）
function shape(r,sd){const q=RT.rng(sd),P=[q()*7,q()*7,q()*7];return{cx:d=>{const k=Math.min(1,d/260);return W/2+k*r.a*(Math.sin(d/190+P[0])*.62+Math.sin(d/103+P[1])*.38)},hw:d=>Math.min(88,r.w+Math.sin(d/270+P[2])*9+Math.max(0,Math.min(26,(240-d)*.22)))}}
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
// ---- 流れてくる物の並び。u は川幅の中の位置（-1〜1）
function plan(r,i,len,from=0,hard=1){const q=RT.rng(77+i*131+from),o=[];let d=from+260,side=q()<.5?-1:1,n=0;const end=from+len-170;const sta=[.34,.67].map(k=>from+Math.round(len*k));
 const log=(d,u,k)=>o.push({k:'log',d,u,v:k||(q()<.16+i*.02?1:0)});
 while(d<end){n++;if(sta.some(a=>Math.abs(d-a)<80)){d+=60;continue}const z=q(),hz=Math.min(1,.35+(d-from)/len)*hard;
  if(r.gt*hz>z){const g=(q()*1.3-.65);o.push({k:'pile',d:d+20,u:g,w:Math.max(21,27-i)});for(let j=0;j<3;j++)log(d+2+j*18,g);d+=150}
  else if(r.gt*hz+r.kp*.42>z&&n>3){log(d,q()*1.4-.7);log(d+26,q()*1.4-.7);o.push({k:'kappa',d:d+40,u:q()<.5?-1:1});d+=105}
  else if(r.uz*.3+r.gt*hz+r.kp*.42>z&&n>3){const u=q()*.9-.45;o.push({k:'uzu',d:d+30,u});for(let j=0;j<4;j++){const a=j*1.57;log(d+30+Math.sin(a)*22,u+Math.cos(a)*.5)}d+=130}
  else{const a=q()*1.5-.75,b=lim(a+(q()-.5)*1.5,-.8,.8),c=3+(q()*2|0);for(let j=0;j<c;j++)log(d+j*22,a+(b-a)*j/(c-1));if(q()<r.rk*hz+.1){const ro=[a>0?-1:1][0]*(.25+q()*.55);o.push({k:'rock',d:d+20+q()*40,u:ro,r:6+(q()*3|0)})}if(q()<r.rk*hz*.5)o.push({k:'rock',d:d+c*22+30,u:q()*.5-.25,r:6+(q()*3|0)});else if(q()<r.rk*hz*.7)o.push({k:'rock',d:d+c*22+14,u:lim(b+(q()<.5?-.42:.42),-.85,.85),r:5+(q()*3|0)});d+=c*22+44}
  if(n%6===3)o.push({k:'log',d:d-18,u:(side*=-1)*.86,v:2});if(n%11===7)o.push({k:'rice',d:d-10,u:q()*1.2-.6})}
 sta.forEach(d=>o.push({k:'sta',d,u:q()<.5?-1:1}));if(i<6&&!from)for(let j=0;j<3;j++)o.push({k:'pas',d:Math.round(len*[.2,.52,.86][j]),u:j%2?-1:1,id:i*3+j});
 // 桟橋と木場のまわりの岩は、どける
 const st=o.filter(a=>a.k==='sta'||a.k==='pas');return o.filter(a=>!((a.k==='rock'||a.k==='uzu'||a.k==='pile')&&st.some(b=>Math.abs(a.d-b.d)<54))).sort((a,b)=>a.d-b.d)}
// ---- 絵
const P={k:'#181018',b:'#603818',B:'#a06830',y:'#e0a858',Y:'#f8d8a0',r:'#d83828',w:'#f8f8f0',s:'#f0b888',n:'#2850a8',g:'#48a048',G:'#287830',l:'#a8e070',e:'#585868',E:'#8890a0',H:'#c0c8d0',o:'#f08030',p:'#f0a0b0',c:'#78d8e8'};
const S0={boat:['kkkkkkkkkkkk.kkk','kYyyBkYyyBkYyyBk','kyyyBkyyyBkyyyBk','kyyBBkyyBBkyyBBk','rrrrrrrrrrrrrrrr','kyyyBkyyyBkyyyBk','kyyyBkyyyBkyyyBk','kyyBBkyyBBkyyBBk','kyyyBkyyyBkyyyBk','kyyyBkyyyBkyyyBk','rrrrrrrrrrrrrrrr','kyyyBkyyyBkyyyBk','kyBBBkyBBBkyBBBk','kkkkkkkkkkkkkkkk'],
 man:['....kkkk....','..kkYYYYkk..','.kYYYyyYYYk.','kYYyyyyyyYYk','kkkkkkkkkkkk','..kskssksk..','..ksssssssk.'.slice(0,12),'.knnwwwwnnk.','ksnnnrrnnnsk','kskrrrrrrksk','..knnnnnnk..','..kkk..kkk..'],
 kappa:['...kllllk...','..kwwwwwwk..','.kGkwwwwkGk.','.kGGkkkkGGk.','.kgwkggwkgk.','.kgkkggkkgk.','..kgyyyygk..','.kggyyyyggk.','kgkggggggkgk','kk.kGkkGk.kk'],
 rice:['.....kk.....','....kwwk....','...kwwwwk...','...kwwwwk...','..kwwwwwwk..','..kwwkkwwk..','.kwwwkkwwwk.','.kwwkkkkwwk.','.kwwkkkkwwk.','..kkkkkkkk..'],
 tree:['.....TTTT.....','...TTTTTTTT...','..TTttTTTTTT..','.TTttTTTTTTTT.','.TttTTTTTTTTT.','TTTTTTTTTTTTTT','TTTTTTTTTTTTSS','TTTTTTTTTTTSSS','.TTTTTTTTTSSS.','.TTTTTTTSSSSS.','..SSTTSSSSSS..','...SSSSSSSS...','.....kBBk.....','.....kBBk.....']};
const I={};for(const k of['boat','man','kappa','rice'])I[k]=RT.spr(S0[k].map(r=>r.padEnd(S0[k][0].length,'.')),P);
// 丸太3種。横に寝かせて、縄でしばる
const LG=[['#a06830','#e0a858','#f8d8a0'],['#b06858','#f0a890','#f8e0d0'],['#b08818','#f8d838','#fff8b0']];
I.log=LG.map(c=>{const o=document.createElement('canvas');o.width=17;o.height=8;const x=o.getContext('2d'),f=(c,...a)=>{x.fillStyle=c;x.fillRect(...a)};f('#181018',1,0,15,8);f('#181018',0,1,17,6);f(c[1],1,1,15,6);f(c[2],2,1,12,2);f(c[0],1,5,15,2);f(c[2],1,2,2,4);f(c[0],2,3,1,2);f('#d83828',5,0,2,8);f('#d83828',11,0,2,8);return o});
const rock=(r,c='#8890a0',l='#c0c8d0',s='#585868')=>{const o=document.createElement('canvas');o.width=o.height=r*2+6;const x=o.getContext('2d'),q=RT.rng(r*7),m=r+3;for(let y=0;y<o.height;y++)for(let a=0;a<o.width;a++){const dx=a-m+.5,dy=(y-m+.5)*1.1,g=Math.hypot(dx,dy)+(Math.sin(Math.atan2(dy,dx)*3+r)*1.2);if(g<r+2.4){x.fillStyle=g>r+1?(dy>0?'#f8f8f0':'#a8e0f0'):g>r?'#181018':dx+dy<-r*.55?l:dx+dy>r*.5?s:c;x.fillRect(a,y,1,1)}}return o};for(let r=5;r<10;r++)I['rk'+r]=rock(r);
// 客の顔（4種）
const AN=[['#806040','#403028'],['#f0e8e0','#f0a0b0'],['#c08050','#f0c8a0'],['#e08838','#f8f0e0']];I.pas=AN.map((c,i)=>{const o=document.createElement('canvas');o.width=12;o.height=13;const x=o.getContext('2d'),f=(k,...a)=>{x.fillStyle=k;x.fillRect(...a)};if(i===1){f('#181018',2,0,3,6);f('#181018',7,0,3,6);f(c[0],3,1,1,5);f(c[0],8,1,1,5)}else{f('#181018',1,2,4,4);f('#181018',7,2,4,4);f(c[0],2,3,2,3);f(c[0],8,3,2,3)}f('#181018',1,5,10,8);f(c[0],2,6,8,6);if(i===0){f(c[1],2,7,3,2);f(c[1],7,7,3,2)}if(i>1)f(c[1],3,8,6,4);f('#fff',3,7,2,2);f('#fff',7,7,2,2);f('#181018',4,7,1,2);f('#181018',7,7,1,2);f('#181018',5,10,2,1);return o});
// なまず
I.nam=(()=>{const o=document.createElement('canvas');o.width=46;o.height=40;const x=o.getContext('2d');const L=(a,...p)=>{x.strokeStyle=a;x.lineWidth=2;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[2],p[3]);x.lineTo(p[4],p[5]);x.stroke()};const E=(c,a,b,r,s)=>{x.fillStyle=c;for(let y=-s;y<=s;y++){const w=Math.round(r*Math.sqrt(Math.max(0,1-y*y/s/s)));x.fillRect(a-w,b+y,w*2,1)}};E('#181018',23,20,21,18);E('#404860',23,20,19,16);E('#687090',23,14,14,8);E('#181018',23,28,13,8);E('#d84848',23,28,11,6);E('#f0a0a0',23,31,7,3);E('#f8f8f0',13,13,4,4);E('#f8f8f0',33,13,4,4);x.fillStyle='#181018';x.fillRect(13,12,3,4);x.fillRect(31,12,3,4);L('#181018',8,22,2,26,0,36);L('#181018',38,22,44,26,45,36);return o})();
I.namw=RT.tint(I.nam,'#fff');I.kw=RT.tint(I.kappa,'#fff');
const trees={};const tree=c=>trees[c]||(trees[c]=RT.spr(S0.tree,{...P,T:c,t:'#ffffff55',S:'#00000066'},0));
// ---- 地面を1行ずつ作って、ためておく
const TH=320,tc=document.createElement('canvas');tc.width=W;tc.height=TH;const tx=tc.getContext('2d');let top=-1;
const hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));let CC=null,row=null,deco=[];
const noi=(a,b)=>{let t=Math.imul(a*374761+b*668265,1274126177);t^=t>>>13;t=Math.imul(t,1103515245);return((t^t>>>16)>>>0)/4294967296};
function paint(d){const e=d>>1,c=G.sh.cx(e*2),h=G.sh.hw(e*2),q=row.data;for(let i=0;i<W/2;i++){const x=i*2,a=Math.abs(x+1-c)-h,k=(i+e)%2;let m;if(a<-13)m=CC[0];else if(a<-8)m=k&&e%2?CC[1]:CC[0];else if(a<-4)m=k?CC[1]:CC[0];else if(a<-1)m=CC[1];else if(a<1)m=CC[6];else if(a<7)m=CC[2];else if(a<9)m=k?CC[2]:CC[3];else{const n=noi(i>>3,e>>3)*.6+noi(i>>2,e>>2)*.4;m=n>.62?CC[4]:n>.5?(k?CC[4]:CC[3]):CC[3]}for(let j=0;j<2;j++){const p=(x+j)*4;q[p]=m[0];q[p+1]=m[1];q[p+2]=m[2];q[p+3]=255}}
 tx.putImageData(row,0,((-d%TH)+TH)%TH);
 if(d%17===0)for(const s of[-1,1]){const t=noi(d,s+5);if(t<.72){const x=c+s*(h+17+t*50);if(x>-6&&x<W+6)deco.push({d,x})}}}
function land(r){CC=r.c.slice(0,5).map(hx);CC.push(hx(r.c[5]),[248,248,240]);row=tx.createImageData(W,1);top=-1;deco=[]}
function scroll(){const t=Math.floor(G.s)+HY+8;if(top<0)top=t-TH+1;while(top<t)paint(++top);deco=deco.filter(a=>Y(a.d)<H+20)}
const Y=d=>HY+G.s-d;
// ---- はじめる
const TUNE=[{d:.14,p:['d5 - e5 g5 - - a5 - g5 - e5 - d5 - - - e5 - g5 a5 - - b5 - a5 - g5 - e5 - - -','g2 - d3 - g2 - d3 - c3 - g3 - g2 - d3 - c3 - g3 - g2 - d3 - d3 - a3 - c3 - d3 -','b4 - - - - - - - c5 - - - b4 - - - c5 - - - d5 - - - d5 - - - c5 - - -']},
 {d:.13,p:['a4 - c5 d5 - e5 - - g5 e5 d5 - c5 - a4 - c5 - d5 e5 - g5 - - a5 - g5 e5 d5 - - -','a2 - e3 a2 - e3 a2 - f2 - c3 f2 - c3 f2 - g2 - d3 g2 - d3 g2 - a2 - e3 a2 - e3 a2 -','']},
 {d:.11,p:['e4 - e4 g4 - e4 - a#4 a4 - g4 - e4 - - - e4 - e4 g4 - a4 - b4 a#4 - a4 - g4 - - -','e2 e2 - e2 e2 - e2 - g2 g2 - g2 a2 - b2 - e2 e2 - e2 e2 - e2 - c3 c3 - c3 b2 - b2 -','']}];
function begin(i,inf){const l=LV[sv.lv];demo=0;const r=inf?{...RV[0],n:'はてなし川',t:'',len:1800,boss:0}:RV[i];
 G={i,inf:inf?1:0,r,s:0,x:W/2,tx:W/2,vx:0,c:[],life:l.h,mh:l.h,inv:0,o:[],pl:plan(r,i,r.len),pi:0,sc:0,got:0,lost:0,best:0,tg:0,cd:0,say:'',sayT:0,msg:110,ex:[],fl:[],pas:[],nam:null,wh:0,sp:1,leg:0,done:0,shk:0,whips:0};
 G.sh=shape(r,31+i*17);land(r);RT.bgm(TUNE[i%2]);hud();RT.hide()}
const say=(t,n=70)=>{G.say=t;G.sayT=n},boom=(x,y,n,c)=>{for(let k=0;k<n;k++){const a=Math.random()*7,v=.5+Math.random()*1.8;G.ex.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:14+Math.random()*16|0,c:c||['#fff','#a8e0f0','#58a8e0'][k%3]})}};
const mul=n=>1+n*.1,worth=()=>Math.round(G.c.reduce((a,b)=>a+[100,200,500][b.v],0)*mul(G.c.length)/10)*10;
function bank(w){const n=G.c.length;if(!n)return 0;const p=worth();G.sc+=p;G.got+=n;G.best=Math.max(G.best,n);G.fl.push(...G.c.map((c,k)=>({x:c.x,y:Y(c.d),v:c.v,t:20+k*3,w})));G.c=[];say(`${n}本で ${p}点！（×${mul(n).toFixed(1)}）`,100);RT.sfx([[523,.07],[659,.07],[784,.07],[1046,.2]]);return p}
function cutAt(k){const n=G.c.length-k;if(n<=0)return;for(const c of G.c.slice(k))G.fl.push({x:c.x,y:Y(c.d),v:c.v,t:80,dr:1,vx:c.vx*.6});G.c.length=k;G.lost+=n;say(n>1?`${n}本、ちぎれた！`:'1本、ちぎれた',60);RT.sfx([[300,.08,120],[180,.15,60]],'sawtooth',.12);G.shk=8}
function hurt(t){if(G.inv>0||G.done)return;G.life--;G.inv=100;G.shk=14;cutAt(Math.ceil(G.c.length/2));boom(G.x,HY,16);RT.noise(.35,.28,700);if(G.pas.length){const p=G.pas.pop();say('お客が、岸へにげた',70)}else say(t||'いたた！',60);if(G.life<=0)G.done=-1,G.end=70}
// ---- 1/60秒
function step(){const g=G;if(!g||demo)return;const l=LV[sv.lv],r=g.r,K=RT.keys;if(g.msg>0)g.msg--;if(g.sayT>0)g.sayT--;if(g.inv>0)g.inv--;if(g.shk>0)g.shk--;
 if(g.done){g.s+=g.done>0?.7:.3;scroll();for(const f of g.ex){f.t--;f.x+=f.vx;f.y+=f.vy}g.ex=g.ex.filter(f=>f.t>0);fly();chain(0);if(--g.end<=0)g.done>0?clear():over();return}
 const far=g.inf?g.leg*.09:0,v=(1.25+g.i*.06+far)*l.v*g.sp;g.sp+=((g.slow>0?.55:1)-g.sp)*.08;if(g.slow>0)g.slow--;g.s+=v;scroll();
 // 先頭。指の行きたい所へ、速さにかぎりをつけて寄る
 if(K.l)g.tx=Math.min(g.tx,g.x)-7;if(K.r)g.tx=Math.max(g.tx,g.x)+7;if(!K.l&&!K.r&&(g.kl||g.kr))g.tx=g.x;g.kl=K.l;g.kr=K.r;g.tx+=inp.dx;inp.dx=0;
 const c=g.sh.cx(g.s),h=g.sh.hw(g.s)-9;g.tx=lim(g.tx,c-h-8,c+h+8);const ox=g.x;g.vx+=(lim((g.tx-g.x)*.24,-2.5,2.5)-g.vx)*.45;g.x+=g.vx;if(g.x<c-h||g.x>c+h){g.x=lim(g.x,c-h,c+h);if(RT.t%5===0)g.ex.push({x:g.x+(g.x<c?-8:8),y:HY+4,vx:0,vy:1,t:12,c:'#fff'});g.sp=Math.max(.8,g.sp-.01)}
 // しめる
 if(g.cd>0)g.cd--;if((RT.hit.a||K.a)&&g.cd<=0&&g.tg<=0){g.tg=62;g.cd=150;RT.sfx([[200,.05,420],[420,.08,700]],'square',.07)}if(g.tg>0)g.tg--;
 chain(v);
 while(g.pi<g.pl.length&&g.pl[g.pi].d<g.s+HY+24){const a=g.pl[g.pi++];g.o.push({...a,x:g.sh.cx(a.d)+a.u*(g.sh.hw(a.d)-(a.k==='rock'?a.r+3:10)),t:0,hp:1})}
 if(g.inf&&g.pl[g.pl.length-1].d-g.s<500){g.leg++;const b=Math.ceil(g.pl[g.pl.length-1].d/100)*100;g.pl.push(...plan({...r,rk:Math.min(1.1,.5+g.leg*.09),gt:Math.min(.7,.1+g.leg*.09),kp:Math.min(.8,g.leg*.12),uz:Math.min(.5,g.leg*.08)},Math.min(5,g.leg),1500,b,1))}
 things();whip();if(r.boss&&g.s>r.len-60)boss();
 else if(!g.inf&&g.s>r.len){g.end=110;g.done=1;g.fin=g.c.length;bank(1);return}
 fly();for(const f of g.ex){f.t--;f.x+=f.vx;f.y+=f.vy}g.ex=g.ex.filter(f=>f.t>0);if(RT.t%10===0)hud()}
// うしろの丸太。前の丸太に縄でつながり、いきおいでふれる。曲がり角では外へふくらむ
function chain(v){const g=G;let px=g.x,pd=g.s-9;const T=g.tg>0;for(let k=0;k<g.c.length;k++){const a=g.c[k],ox=a.x,cv=(g.sh.cx(a.d+30)-2*g.sh.cx(a.d)+g.sh.cx(a.d-30))*.012;a.vx=(a.vx-cv*(v||0))*(T?.72:.955);a.x+=a.vx;if(T)a.x+=(g.x-a.x)*.1;a.d+=(v||.7)-.42;let dx=a.x-px,dd=pd-a.d;if(dd<2.5)dd=2.5;const m=Math.hypot(dx,dd),q=LN/m;if(m>LN||m<LN*.8){a.x=px+dx*q;a.d=pd-dd*q}else a.d=pd-dd;const c=g.sh.cx(a.d),h=g.sh.hw(a.d)-7;if(a.x<c-h)a.x=c-h;if(a.x>c+h)a.x=c+h;a.vx=lim(a.x-ox,-4.5,4.5);a.sw=Math.abs(a.vx);px=a.x;pd=a.d}}
function add(v,x,d){const g=G,l=g.c[g.c.length-1];if(g.c.length>=MAX){g.sc+=150;say('いっぱい！　+150',40);return}g.c.push({x:l?l.x:g.x,d:(l?l.d:g.s-9)-LN,vx:0,v,nw:14});RT.sfx([[330+g.c.length*40,.05],[495+g.c.length*60,.09]],'triangle',.16)}
function things(){const g=G;for(const a of g.o){a.t++;const y=Y(a.d),dx=a.x-g.x,dd=a.d-g.s;
  if(a.k==='log'){a.x+=Math.sin((a.t+a.d)/20)*.12;if(Math.abs(dx)<17&&Math.abs(dd)<14){a.hp=0;add(a.v,a.x,a.d);if(a.v===2)say('金の丸太！',50)}}
  else if(a.k==='rice'){if(Math.abs(dx)<16&&Math.abs(dd)<14){a.hp=0;if(g.life<g.mh){g.life++;say('おにぎりで、元気がもどった')}else{g.sc+=200;say('おにぎり　+200')}RT.sfx([[660,.07],[880,.12]],'triangle',.16)}}
  else if(a.k==='rock'){if(Math.hypot(Math.max(0,Math.abs(dx)-4),Math.max(0,Math.abs(dd)-3))<a.r+1)hurt('岩にぶつかった！');else hitChain(a.x,a.d,a.r+2)}
  else if(a.k==='pile'){const w=a.w;if(Math.abs(dd)<8&&Math.abs(dx)>w-6)hurt('くいにぶつかった！');else if(!a.ok&&dd<-9){a.ok=1}for(let k=0;k<g.c.length;k++){const c=g.c[k];if(Math.abs(c.d-a.d)<3.2&&Math.abs(c.x-a.x)>w-2){if(!(g.inv>70)){cutAt(k);break}}}if(!a.dn&&g.s-9-LN*Math.max(1,g.c.length)>a.d){a.dn=1;if(a.n0>2&&g.c.length>=a.n0){g.sc+=a.n0*30;say(`みごとな くぐり！　+${a.n0*30}`,70);RT.sfx([[784,.06],[988,.1]])}}if(a.n0===undefined&&dd<8)a.n0=g.c.length}
  else if(a.k==='uzu'){const R=Math.hypot(dx,dd);if(R<46){g.x+=dx/Math.max(8,R)*.85;g.x+=-dd/Math.max(8,R)*.35}for(const c of g.c){const ex=a.x-c.x,ed=a.d-c.d,m=Math.hypot(ex,ed);if(m<44)c.vx+=ex/Math.max(8,m)*.16}if(R<9&&!a.bit){a.bit=1;hurt('うずに まかれた！')}}
  else if(a.k==='sta'){const y2=Math.abs(dd)<16,e=g.sh.cx(a.d)+a.u*g.sh.hw(a.d);if(y2&&!a.ok&&Math.abs(g.x-e)<27){a.ok=1;if(g.c.length){g.sta=(g.sta||0)+1;bank(0)}else say('木場：丸太がない',50)}}
  else if(a.k==='pas'){const e=g.sh.cx(a.d)+a.u*g.sh.hw(a.d);if(!a.ok&&Math.abs(dd)<15&&Math.abs(g.x-e)<25){a.ok=1;g.pas.push(a.id);g.slow=26;say(PS[a.id][0]+' をのせた',90);RT.sfx([[523,.08],[784,.08],[659,.12]],'triangle',.16)}}
  else if(a.k==='kappa'){const l=g.c[g.c.length-1];if(a.fl){a.x+=a.vx;a.d-=1.2;if(--a.fl<=0)a.hp=0;continue}
   const tx=l?l.x:g.x+30*a.u,td=l?l.d-7:g.s-46;const D=Math.hypot(tx-a.x,td-a.d),sp=.75+g.i*.05;if(a.hold){a.x+=(tx-a.x)*.5;a.d+=(td-a.d)*.5;if(!l)a.hold=0;else if(--a.hold===0){g.c.pop();g.lost++;g.fl.push({x:l.x,y:Y(l.d),v:l.v,t:70,dr:1,vx:0});say('かっぱが、縄をほどいた！',50);RT.sfx([[400,.06,200]],'square',.08);a.n=(a.n||0)+1;a.hold=a.n<4?75:0;if(a.n>=4)a.fl=40,a.vx=a.u*1.5}}
   else{if(a.d<g.s+40||a.wk){a.wk=1;const m=Math.max(1,D);a.x+=(tx-a.x)/m*sp;a.d+=(td-a.d)/m*sp+g.sp*(1.25+g.i*.06)*LV[sv.lv].v*(a.d<g.s-170?1:.9)}const e=g.sh.cx(a.d),h=g.sh.hw(a.d)-5;a.x=lim(a.x,e-h,e+h);if(l&&D<9){a.hold=75;say('かっぱだ！ 左右にふって、ふりはらえ',70);RT.sfx([[500,.05],[400,.05],[500,.05]],'square',.06)}}
   if(Math.abs(dx)<14&&Math.abs(dd)<12)knock(a,g.vx)}}
 g.o=g.o.filter(a=>a.hp>0&&Y(a.d)<H+(a.k==='kappa'?60:24)+(a.k==='pile'?130:0))}
function knock(a,v){a.fl=34;a.vx=(v>0?1:-1)*3;a.hold=0;G.sc+=300;G.whips++;say('ふっとばした！　+300',50);boom(a.x,Y(a.d),9);RT.sfx([[250,.05,700],[700,.1,200]],'square',.1)}
function hitChain(x,d,r){const g=G;for(let k=0;k<g.c.length;k++){const c=g.c[k];if(Math.hypot(Math.max(0,Math.abs(c.x-x)-4),c.d-d)<r){if(g.inv>70)return;cutAt(k);return}}}
// 尾をふって当てる
function whip(){const g=G;for(const a of g.o)if(a.k==='kappa'&&!a.fl)for(let k=0;k<g.c.length;k++){const c=g.c[k];if(c.sw>(a.hold?1.25:1.4)&&Math.abs(c.x-a.x)<14&&Math.abs(c.d-a.d)<11){knock(a,c.vx);break}}}
// ---- 大なまず。影でうしろから近づき、うかんで口をあける。尾でたたくと、もぐる
function boss(){const g=G,b=g.nam||(g.nam={hp:g.r.boss===2?7:5,mx:g.r.boss===2?7:5,st:0,t:0,x:W/2,d:g.s-160,sd:1});if(!b.in){b.in=1;say('ぬしが来た！ 尾をふって、たたけ',150);RT.bgm(TUNE[2]);g.o=g.o.filter(a=>a.k!=='rock'&&a.k!=='pile')}
 b.t++;b.fl>0&&b.fl--;const c=g.sh.cx(g.s-60),h=g.sh.hw(g.s-60)-16,l=g.c[g.c.length-1],ty=g.s-34-Math.min(90,g.c.length*7),spd=g.r.boss===2?.8:1;
 if(b.st===0){b.d=g.s-190;b.x+=((c+b.sd*h*.75)-b.x)*.08;if(b.t>70*spd){b.st=1;b.t=0}}
 else if(b.st===1){b.d+=(ty-b.d)*.07+1.3;b.d=Math.min(b.d,ty+4);b.x+=((c+b.sd*h*.72)-b.x)*.06;if(b.t>85*spd){b.st=2;b.t=0;boom(b.x,Y(b.d),12);RT.noise(.25,.2,500)}}
 else if(b.st===2){b.d=ty+Math.sin(b.t/9)*3;const gx=l?l.x:g.x;b.x+=lim(gx-b.x,-1,1)*(.34+(g.r.boss===2?.12:0));
  for(const a of g.c)if(a.sw>1.05&&Math.abs(a.x-b.x)<25&&Math.abs(a.d-b.d)<20){b.hp--;b.fl=14;g.sc+=400;g.whips++;boom((a.x+b.x)/2,Y(b.d),16);RT.sfx([[160,.08,60],[500,.12,90]],'square',.16);g.shk=8;say(b.hp>0?`あたり！　あと${b.hp}`:'まいったナマズ！',70);b.st=3;b.t=0;break}
  if(b.st===2&&b.t>125*spd){b.st=3;b.t=0;if(l&&Math.abs(l.x-b.x)<40){const n=Math.min(3,g.c.length);cutAt(g.c.length-n);say(`${n}本、のまれた！`,70)}else if(!l&&Math.abs(g.x-b.x)<30)hurt('ぬしの しっぽに、はたかれた！')}}
 else{b.d-=.6;if(b.hp<=0){if(b.t===60){say('「たいした筏師じゃ。とおれ」',150);RT.sfx([[262,.15],[330,.15],[392,.3]],'triangle',.2)}if(b.t>170){g.end=110;g.done=1;g.sc+=2000;g.fin=g.c.length;bank(1)}return}if(b.t>40){b.st=0;b.t=0;b.sd*=-1}}
 if(RT.t%(g.c.length<4?38:80)===0&&b.hp>0)g.o.push({k:'log',d:g.s+HY+10,u:0,v:Math.random()<.3?1:0,x:g.sh.cx(g.s+HY)+(Math.random()*1.4-.7)*(h-4),t:0,hp:1});
 if(g.r.boss===2&&RT.t%170===90&&b.hp>0)g.o.push({k:'rock',r:6,d:g.s+HY+10,u:0,x:g.sh.cx(g.s+HY)+(Math.random()<.5?-1:1)*h*.55,t:0,hp:1})}
function fly(){for(const f of G.fl){f.t--;if(f.dr){f.y+=1.5;f.x+=f.vx;f.vx*=.96}else{f.y-=2.5;f.x+=(W/2-f.x)*.05}}G.fl=G.fl.filter(f=>f.t>0&&f.y<H+10)}
// ---- 描く
const txt=(x,s,y,z=14,c='#fff')=>{x.font=z+'px DotGothic16,sans-serif';x.textAlign='center';x.fillStyle='#000';for(const[a,b]of[[1,1],[-1,0],[1,0],[0,-1]])x.fillText(s,W/2+a,y+b);x.fillStyle=c;x.fillText(s,W/2,y)};
let dk=null;
function draw(x){if(!G){demo=1;const r=RV[Math.min(5,sv.open-1)];G={i:0,r,s:200,x:W/2,c:[],o:[],fl:[],ex:[],sh:shape(r,31)};land(r)}
 const g=G,t=RT.t;if(demo){g.s+=.6;scroll()}x.save();if(g.shk>0)x.translate((t%2)*2-1,0);
 const tp=Math.floor(g.s)+HY,o=((-tp%TH)+TH)%TH;x.drawImage(tc,0,o,W,TH-o,0,0,W,TH-o);if(o)x.drawImage(tc,0,0,W,o,0,TH-o,W,o);
 // 流れのすじ
 x.fillStyle=g.r.dark?'#4878b0':'#ffffff90';for(let k=0;k<26;k++){const d=Math.floor((g.s*.72+t*0+k*37)/ (26*37))*(26*37),q=((k*37-g.s*.28)%312+312)%312,y=q-12,dd=g.s+HY-y,c=g.sh.cx(dd),h=g.sh.hw(dd)-12,u=noi(k,3)*2-1;x.fillRect(Math.round(c+u*h),Math.round(y),2,5+k%5)}
 const I2=(im,a,b)=>x.drawImage(im,Math.round(a-im.width/2),Math.round(b-im.height/2));
 for(const a of g.o){const y=Y(a.d);if(a.k==='uzu'){for(let r=5;r<30;r+=6){x.strokeStyle=r%4?'#a8e0f0':'#f8f8f0';x.lineWidth=2;x.beginPath();x.arc(a.x,y,r,t*.12+r,t*.12+r+3.6);x.stroke()}}
  if(a.k==='sta'||a.k==='pas'){const e=g.sh.cx(a.d)+a.u*g.sh.hw(a.d),s=a.u;x.fillStyle='#181018';x.fillRect(Math.min(e-s*12,e+s*14)|0,y-9|0,26,19);x.fillStyle='#a06830';x.fillRect((Math.min(e-s*12,e+s*14)|0)+1,y-8|0,24,17);x.fillStyle='#603818';for(let k=0;k<4;k++)x.fillRect((Math.min(e-s*12,e+s*14)|0)+1,(y-4|0)+k*4,24,1);
   if(a.k==='sta'){const f=e+s*18;x.fillStyle='#181018';x.fillRect(f-9|0,y-25|0,18,30);x.fillStyle=a.ok?'#585868':t%30<15?'#d83828':'#f05838';x.fillRect(f-8|0,y-24|0,16,28);x.fillStyle='#fff';x.font='12px DotGothic16,sans-serif';x.textAlign='center';x.fillText('木',f|0,y-12|0);x.fillText('場',f|0,y+1|0)}else if(!a.ok){I2(I.pas[PS[a.id][2]],e+s*2,y-4+(t%40<20?0:-1));if(t%50<30){x.fillStyle='#fff';x.fillRect(e+s*2-1|0,y-20|0,3,5);x.fillRect(e+s*2-1|0,y-14|0,3,2)}}}}
 for(const a of g.o)if(a.k==='pile'){const y=Y(a.d),c=g.sh.cx(a.d),h=g.sh.hw(a.d);for(let q=c-h-2;q<c+h+4;q+=8)if(Math.abs(q-a.x)>a.w+1){x.fillStyle='#181018';x.fillRect(q-4|0,y-9|0,8,17);x.fillStyle='#806040';x.fillRect(q-3|0,y-8|0,6,15);x.fillStyle='#c8a070';x.fillRect(q-3|0,y-8|0,6,4);x.fillStyle='#f8f8f0';x.fillRect(q-4|0,y+7|0,8,2)}for(const s of[-1,1]){x.fillStyle=t%24<12?'#d83828':'#f8f8f0';x.fillRect(a.x+s*(a.w+4)-2|0,y-15|0,5,6)}}
 for(const a of g.o){const y=Y(a.d);if(a.k==='log'){x.fillStyle='#ffffff80';x.fillRect(a.x-9|0,y+4|0,18,1);I2(I.log[a.v],a.x,y);if(a.v===2&&t%20<10){x.fillStyle='#fff';x.fillRect(a.x+(t%40<20?-6:4)|0,y-5|0,2,2)}}else if(a.k==='rock')I2(I['rk'+a.r],a.x,y);else if(a.k==='rice')I2(I.rice,a.x,y+Math.sin(t/9)*1.5)}
 const b=g.nam;if(b){const y=Y(b.d);if(b.st===1||b.st===0){x.globalAlpha=.45;x.fillStyle='#081020';x.beginPath();x.ellipse(b.x,y,20,17,0,0,7);x.fill();x.globalAlpha=1}else if(b.st===2||b.t<16||b.hp<=0){I2(b.fl%4>1?I.namw:I.nam,b.x,y+(b.st===3&&b.hp>0?b.t:0));if(b.st===2&&t%16<8){x.fillStyle='#f8d838';x.fillRect(b.x-1|0,y-34|0,4,8);x.fillRect(b.x-1|0,y-24|0,4,3)}}}
 // 尾
 for(let k=g.c.length-1;k>=0;k--){const a=g.c[k],y=Y(a.d);x.fillStyle='#ffffff70';if(a.sw>1)x.fillRect(a.x-(a.vx>0?13:-9)|0,y-1|0,4,3);I2(I.log[a.v],a.x+(a.nw>0?(a.nw%4>1?1:-1):0),y);if(a.nw>0)a.nw--;if(g.tg>0&&(t+k)%4<2){x.fillStyle='#f8f8f0';x.fillRect(a.x-8|0,y-4|0,17,1)}}
 if(!demo&&!(g.inv%8>4)){x.fillStyle='#ffffffa0';x.fillRect(g.x-8|0,HY-9,2,4);x.fillRect(g.x+7|0,HY-9,2,4);I2(I.boat,g.x,HY);const a=lim(g.vx,-2,2);x.strokeStyle='#181018';x.lineWidth=3;x.beginPath();x.moveTo(g.x+5,HY-5);x.lineTo(g.x+12+a*3,HY+14);x.stroke();x.strokeStyle='#c8e070';x.lineWidth=1;x.stroke();g.pas.forEach((p,k)=>I2(I.pas[PS[p][2]],g.x-6+k*5,HY+5));I2(I.man,g.x,HY-5)}
 for(const a of g.o)if(a.k==='kappa'){const y=Y(a.d);if(!a.wk&&!a.fl){x.globalAlpha=.9;x.drawImage(I.kappa,0,0,12,6,a.x-6|0,y-3|0,12,6);x.globalAlpha=1}else I2(a.fl&&a.fl%6<3?I.kw:I.kappa,a.x+(a.hold?(t%8<4?1:-1):0),y-(a.fl?Math.sin(a.fl/34*3.1)*16:0))}
 for(const f of g.fl)I2(I.log[f.v],f.x,f.y);for(const f of g.ex){x.fillStyle=f.c;x.fillRect(f.x|0,f.y|0,2,2)}
 const tr=tree(g.r.c[5]);for(const a of deco)I2(tr,a.x,Y(a.d)-4)
 // 夜。筏のまわりだけ明るい
 if(g.r.dark){if(!dk){dk=document.createElement('canvas');dk.width=W;dk.height=H}const q=dk.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,W,H);q.fillStyle='#040818';q.globalAlpha=.8;q.fillRect(0,0,W,H);q.globalAlpha=1;q.globalCompositeOperation='destination-out';const ho=(a,b,r)=>{for(const[m,l]of[[1,.45],[.8,.6],[.6,1]]){q.globalAlpha=l;q.beginPath();q.arc(a,b,r*m,0,7);q.fill()}};ho(g.x||W/2,HY-26,86);for(const a of g.o)if(a.k!=='rock'&&a.k!=='uzu')ho(a.x,Y(a.d),a.k==='sta'||a.k==='pas'?34:17);if(b)ho(b.x,Y(b.d),30);x.drawImage(dk,0,0);for(let k=0;k<14;k++){const a=(k*53+Math.sin(t/60+k)*18+g.s*.05*k)%W,y=(k*71+g.s*.7+Math.cos(t/47+k)*12)%H;if((t/3+k*9)%40<26){x.fillStyle='#d8f868';x.fillRect(a|0,y|0,2,2)}}}
 x.restore();if(demo)return;
 if(g.msg>0){txt(x,g.inf?'どこまで行けるか':`${g.r.t}　第${g.i+1}の川`,96,12);txt(x,g.r.n,118,20)}
 const near=g.o.find(a=>a.k==='sta'&&!a.ok&&a.d>g.s-10&&a.d-g.s<150);if(near&&g.msg<=0){txt(x,near.u<0?'← 木場によると、あずけられる':'木場によると、あずけられる →',26,12,'#f8d838')}
 const w=worth();if(g.c.length){x.font='12px DotGothic16,sans-serif';x.textAlign='left';const s=`${g.c.length}本 ×${mul(g.c.length).toFixed(1)}`;x.fillStyle='#000a';x.fillRect(3,H-18,x.measureText(s).width+8,15);x.fillStyle='#f8d838';x.fillText(s,7,H-6)}
 if(!g.inf){x.fillStyle='#000a';x.fillRect(W-7,20,4,90);x.fillStyle='#f8d838';const k=Math.min(1,g.s/g.r.len);x.fillRect(W-7,110-k*90|0,4,k*90|0)}
 if(b&&b.hp>0){x.fillStyle='#000a';x.fillRect(W/2-42,6,84,9);x.fillStyle='#d83828';x.fillRect(W/2-40,8,80*b.hp/b.mx|0,5)}
 if(g.sayT>0&&g.msg<=0)txt(x,g.say,58,g.say.length>14?12:14);
 if(g.cd>0){const e=$('bt').firstElementChild;if(e)e.style.opacity=.55}else{const e=$('bt').firstElementChild;if(e)e.style.opacity=1}}
// ---- 画面
function hud(){const g=G&&!demo?G:null;$('sc').textContent=g?g.sc:sv.hi.sum||0;$('lf').textContent=g?'●'.repeat(Math.max(0,g.life))+'○'.repeat(Math.max(0,g.mh-g.life)):'';$('ar').textContent=g?(g.inf?Math.floor(g.s/10)+'m':'第'+(g.i+1)+'の川'):''}
const star=(i,lv=sv.lv)=>sv.st[lv+'-'+i]||0,stars=n=>'★'.repeat(n)+'☆'.repeat(3-n),bst=i=>Math.max(...[0,1,2].map(l=>star(i,l)));
function clear(){const g=G,i=g.i,m=g.r.m,n=g.sc>=m[2]?3:g.sc>=m[1]?2:g.sc>=m[0]?1:0,k=sv.lv+'-'+i,first=bst(i)===0;RT.bgm(null);RT.sfx(n?[[523,.12],[659,.12],[784,.12],[1046,.3]]:[[440,.2],[330,.3]]);
 const np=g.pas.filter(p=>!sv.ps[p]);if(n){for(const p of g.pas)sv.ps[p]=1;sv.st[k]=Math.max(star(i),n);sv.open=Math.max(sv.open,Math.min(6,i+2))}const hi=g.sc>(sv.hi[k]||0);if(hi)sv.hi[k]=g.sc;const end=n&&i===5&&first;if(end)sv.end=1;keep();
 const nx=n===3?null:m[n];RT.show(`<div class="p"><h2>${n?g.r.n+'をくだった！':'丸太が、たりない'}</h2><div class="st">${stars(n)}</div><p>${g.sc}点${hi?'　最高記録！':`（最高 ${sv.hi[k]}点）`}<br>とどけた丸太 ${g.got}本　ちぎれた ${g.lost}本</p>${nx?`<p>${n?'つぎの★':'橋の材料'}まで あと ${nx-g.sc}点。${g.best<8?'長くつなぐほど、1本の値が上がる。':'木場であずけるか、終点まで引くか。'}</p>`:''}${n&&first?`<p class="bl">村の橋に「${g.r.p}」がついた。</p>`:''}${n?np.map(p=>`<p class="bl">${PS[p][0]}<br>${PS[p][1]}</p>`).join(''):''}${end?'':i<5&&sv.open>i+1?`<button class="g" data-g="n">つぎの川へ</button>`:''}${end?'<button class="g" data-g="e">橋を見にいく</button>':''}<button class="${n&&i<5||end?'n':'g'}" data-g="a">この川をもう一度</button><button class="n" data-g="t">題名へ</button></div>`,q=>q==='n'?begin(i+1):q==='a'?begin(i):q==='e'?ending():title())}
function ending(){G=null;RT.show(`<div class="p">${bridge(6)}<h2>橋が、かかった</h2><p>六つの川の木が、一本の橋になった。</p><p>いちばん先にわたったのは、大工でも村長でもなく、ござを持ったタヌキだった。つづいてサル、ハト、キツネ、ウサギ。</p><p>「これでもう、筏はいらないね」とだれかが言い、みんなで、いちを見た。</p><p>いちは笑って、竿をかついだ。</p><p>「橋の下を、くぐりたいんだ」</p><p class="bl">「はてなし川」へ行けるようになりました</p><button class="g" data-g="t">題名へ</button></div>`,title);RT.bgm(TUNE[0])}
function over(){const g=G;RT.bgm(null);RT.sfx([[330,.2],[262,.2],[196,.4]],'triangle',.16);if(g.inf){const m=Math.floor(g.s/10),n=g.sc>sv.inf;if(n)sv.inf=g.sc;keep();return RT.show(`<div class="p"><h2>ざぶん！</h2><p>${m}m くだって、${g.sc}点${n?'　最高記録！':`（最高 ${sv.inf}点）`}<br>とどけた丸太 ${g.got}本</p><button class="g" data-g="a">もう一度</button><button class="n" data-g="t">題名へ</button></div>`,q=>q==='a'?begin(0,1):title())}
 RT.show(`<div class="p"><h2>筏が、ばらばらに</h2><p>いちは、笠をしぼって立ちあがった。川は、まだ流れている。</p><p>ヒント：${['岩は、早めに大きくよける。うしろの丸太は、あとから外へふくらむ。','せまい所の前で「しめる」を押すと、丸太がまっすぐになる。','丸太が多いほど、値は上がり、ふりまわすのはむずかしくなる。こわいときは、木場であずけよう。','かっぱは、左右にすばやくふると、尾でふっとばせる。'][Math.random()*4|0]}</p><button class="g" data-g="a">もう一度</button><button class="n" data-g="t">題名へ</button></div>`,q=>q==='a'?begin(g.i):title())}
// 村の橋。★をとった川の数だけ、できあがる
function bridge(n){const c='#a06830',k='#181018';let s=`<rect width="120" height="40" fill="#78b8e0"/><path d="M0 24h18v16H0zM102 24h18v16h-18z" fill="#609838"/><path d="M18 30h84v10H18z" fill="#3878c8"/>`;if(n>0)s+=[32,52,68,88].map(x=>`<path d="M${x-1} 26h3v12h-3z" fill="${k}"/>`).join('');if(n>1)s+=[32,52,68,88].map(x=>`<path d="M${x-2} 20h5v9h-5z" fill="${c}" stroke="${k}"/>`).join('');if(n>2)s+=`<path d="M16 19h88v4H16z" fill="#603818"/>`;if(n>3)s+=`<path d="M14 15h92v4H14z" fill="#e0a858" stroke="${k}"/>`;if(n>5)s+=`<path d="M14 8h92v2H14z" fill="#d83828"/>`+[14,29,44,59,74,89,104].map(x=>`<path d="M${x} 6h2v10h-2z" fill="#d83828"/>`).join('');if(n>4)s+=[22,97].map(x=>`<path d="M${x} 2h4v6h-4z" fill="#f8d838" stroke="${k}" stroke-width=".7"/>`).join('');return`<svg class="br" viewBox="0 0 120 40" shape-rendering="crispEdges" role="img" aria-label="村の橋。6つのうち${n}つできた">${s}</svg>`}
const how=()=>RT.show(`<div class="p"><h2>遊びかた</h2><ul><li><b>指を左右にすべらせる</b>と、筏が動く</li><li>流れてくる丸太にさわると、うしろに<b>つながる</b>。長いほど1本の値が上がる</li><li>うしろは、あとから外へふくらむ。岩に当たると、そこから<b>ちぎれる</b></li><li><b>「しめる」</b>で、少しのあいだまっすぐになる。くいの列をぬけるときに</li><li>とちゅうの<b>木場</b>の桟橋によると、丸太をあずけて点にできる</li><li>かっぱと大なまずは、左右にふって<b>尾でたたく</b></li><li>岸で手をふるお客は、近づくと乗ってくる</li></ul><button class="g" data-g="x">わかった</button></div>`,title);
const book=()=>RT.show(`<div class="p"><h2>お客帳　${Object.keys(sv.ps).length}/18</h2>${RV.map((r,i)=>`<h3>${r.n}</h3>${[0,1,2].map(j=>i*3+j).map(p=>`<p class="bk">${sv.ps[p]?PS[p][0]+'<br><small>'+PS[p][1]+'</small>':'？？？'}</p>`).join('')}`).join('')}<button class="g" data-g="x">とじる</button></div>`,title);
function title(){G=null;demo=0;RT.bgm(null);hud();$('tt').hidden=false;const nb=RV.filter((r,i)=>bst(i)).length,cur=Math.min(5,sv.open-1);RT.show(`<div class="p">${bridge(nb)}<p class="ct">${nb?`橋は、あと${6-nb?(6-nb)+'つで できあがる':'…もう、できている'}`.replace('あと…',''):'流された村の橋を、六つの川の木で、かけなおす'}</p><div class="three">${LV.map((l,i)=>`<button class="n ${sv.lv===i?'sel':''}" data-g="l${i}">${l.n}</button>`).join('')}</div><div class="rv">${RV.map((r,i)=>`<button class="n ${i===cur?'cu':''}" data-g="${i}" ${i<sv.open?'':'disabled'}><b>${i<sv.open?r.n:'？'}</b><small>${i<sv.open?stars(star(i)):'　'}</small></button>`).join('')}</div>${sv.end?`<button class="g" data-g="i">はてなし川（最高 ${sv.inf}点）</button>`:''}<div class="three"><button class="n" data-g="h">遊びかた</button><button class="n" data-g="b">お客帳</button><button class="n" data-g="m">音：${sv.mute?'切':'入'}</button></div></div>`,k=>{if(k[0]==='l'){sv.lv=+k[1];keep();title()}else if(k==='h')how();else if(k==='b')book();else if(k==='m'){sv.mute=!sv.mute;RT.setMute(sv.mute);keep();title()}else{$('tt').hidden=true;k==='i'?begin(0,1):begin(+k)}},'ti')}
function pause(){if(!G||demo||!$('o').hidden)return;RT.show(`<div class="p"><h2>ひとやすみ</h2><button class="g" data-g="r">つづける</button><button class="n" data-g="a">はじめから</button><button class="n" data-g="m">音：${sv.mute?'切':'入'}</button><button class="n" data-g="t">題名へ</button></div>`,k=>{if(k==='r')RT.hide();else if(k==='t')title();else if(k==='a')begin(G.i,G.inf);else{sv.mute=!sv.mute;RT.setMute(sv.mute);keep();$('o').hidden=true;pause()}})}
RT.mute=sv.mute;$('pa').onclick=pause;
RT.init({w:W,h:H,btn:[['a','しめる']],step,draw,onhide:pause});
{let id=null,lx=0;const A=$('a');A.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;id=e.pointerId;lx=e.clientX;RT.wake()});addEventListener('pointermove',e=>{if(e.pointerId!==id)return;inp.dx+=(e.clientX-lx)*W/$('c').clientWidth*1.2;lx=e.clientX});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===id)id=null})}
title();window.T={get G(){return G},sv,begin,RV,plan,shape,title,ending,book,HY,Y,setLv(n){sv.lv=n}};
}
