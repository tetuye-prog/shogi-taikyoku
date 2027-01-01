'use strict';
// アルカの灯火：8色、画面きりかえ式の体当たりアクションRPG
{
const KEY='aruka-v1',NW=15,NH=13,Z=16,C={k:'#000000',b:'#0000ff',r:'#ff0000',m:'#ff00ff',g:'#00ff00',c:'#00ffff',y:'#ffff00',w:'#ffffff'};
const NEWS={lv:1,ex:0,hp:28,gold:10,pot:2,sw:0,ar:0,it:{},li:[0,0,0],got:{},boss:{},seen:{},m:'w',sx:2,sy:2,x:120,y:150,t:0};
let opt=RT.load(KEY+'-o',{mute:false,clear:0}),sv=RT.load(KEY,{}),P=null;const has=()=>sv&&sv.lv;
const D4=[[0,1],[-1,0],[0,-1],[1,0]]; // 下 左 上 右
// ---- 世界。文字は土地の種類
const WORLD=['MMXMM','FFRLL','FGVGL','DGGGB'],AR={F:{n:'ささやきの森',s:'T'},G:{n:'草の海',s:'t'},V:{n:'アルカ村',s:'T'},L:{n:'鏡の湖',s:'~'},B:{n:'貝の浜',s:'~'},D:{n:'石の荒れ野',s:'O'},M:{n:'白い峰',s:'N'},R:{n:'影の坂道',s:'O'},X:{n:'影の城の門',s:'O'}};
const DG={f:{n:'根っこの洞くつ',out:[0,1],wall:'%',lv:0,key:[0,0],tr:[2,0],item:'shoes'},l:{n:'鏡の水宮',out:[4,1],wall:'&',lv:1,key:[2,0],tr:[0,0],item:'cloak'},i:{n:'青い氷窟',out:[0,0],wall:'$',lv:2,key:[0,0],tr:[2,1],item:'shield'},x:{n:'影の城',out:[2,0],wall:'@',lv:3,key:[2,0],tr:[0,0],item:'blade'}};
const ITEM={shoes:['浮き靴','浅い水の上を歩ける。湖の点々の水をわたれ。'],cloak:['毛皮の外套','吹雪の中を歩ける。北の白い峰へ。'],shield:['銀の盾','前から来る弾をはじく。守りも上がる。'],blade:['光の剣','影を切る剣。攻めの力が大きく上がる。']};
const SW=[['木の棒',0],['鉄の剣',5,60],['鋼の剣',11,420]],AM=[['旅の服',0],['革のよろい',4,90],['鎖のよろい',9,520]];
const HID={'1,3':['gold',60],'4,3':['pot',2],'3,0':['hpup',12],'4,0':['gold',300],'0,2':['hpup',12],'3,1':['gold',120],'0,3':['hpup',12]};
const SIGN={'2,1':'北、影の城。三つの灯火なき者、通るべからず。','1,2':'西は、ささやきの森。木の根の下に、洞くつが口をあけている。','3,2':'北は、鏡の湖。点々の浅い水は、浮き靴でわたれる。','1,1':'北、白い峰。吹雪のため、毛皮の外套なしでは進めない。','2,3':'魔物には、横か後ろから当たれ。正面どうしは、いたみ分け。'};
const E={slime:{n:'ぷるぷる',hp:8,a:5,d:0,x:3,g:2,s:.35},bat:{n:'夜はね',hp:7,a:6,d:0,x:4,g:2,s:.95,fly:1},wolf:{n:'森おおかみ',hp:17,a:9,d:2,x:8,g:5,s:.8,ch:1},crab:{n:'よろいがに',hp:20,a:11,d:5,x:10,g:8,s:.55},rock:{n:'石ころ人',hp:34,a:15,d:7,x:17,g:11,s:.45,ch:1},wisp:{n:'水のともしび',hp:30,a:17,d:6,x:21,g:12,s:.6,sh:1},yuki:{n:'雪おおかみ',hp:44,a:23,d:9,x:31,g:16,s:1,ch:1},oni:{n:'つらら鬼',hp:62,a:28,d:13,x:44,g:24,s:.6,ch:1,sh:1},kage:{n:'影の兵',hp:84,a:36,d:18,x:72,g:34,s:.85,ch:1},mage:{n:'影の術師',hp:64,a:38,d:14,x:86,g:42,s:.6,sh:1}};
const POOL={F:['slime','wolf','bat'],G:['slime','slime','bat'],L:['crab','wisp'],B:['crab','slime'],D:['rock','wolf'],M:['yuki','yuki','oni'],R:['rock','wolf'],X:['kage','bat'],f:['bat','slime','wolf'],l:['crab','wisp','wisp'],i:['yuki','oni','oni'],x:['kage','mage','kage']};
const BOSS={f:{n:'苔むしたヌシ亀',hp:95,a:13,d:3,s:.5,c:'g',x:60,g:80},l:{n:'鏡の大うなぎ',hp:210,a:24,d:8,s:.7,c:'c',x:180,g:200},i:{n:'氷の王',hp:400,a:34,d:14,s:.7,c:'w',x:420,g:350},x:{n:'影の王',hp:900,a:46,d:20,s:.85,c:'m',x:0,g:0}};
const next=l=>Math.round(13*l**1.75),mhp=()=>20+8*P.lv+(P.up||0),atk=()=>4+2*P.lv+(P.it.blade?20:SW[P.sw][1]),def=()=>P.lv+AM[P.ar][1]+(P.it.shield?6:0);
// ---- 場面を作る。通り道は必ずあける
function gen(m,sx,sy){const g=Array.from({length:NH},()=>Array(NW).fill('.')),ob={e:[]},set=(x,y,c)=>{if(g[y]?.[x])g[y][x]=c};let seed=sx*17+sy*131+m.charCodeAt(0)*977,r=RT.rng(seed),sol,ex=[0,0,0,0];
 if(m==='w'){const a=WORLD[sy][sx];sol=AR[a].s;ob.a=a;ex=[sy<3,sx>0,sy>0,sx<4];if(sy===0){ex[1]=sx===1||sx===4;ex[3]=sx===0||sx===3;ex[2]=0}if(sy===1)ex[2]=1}
 else{sol=DG[m].wall;ob.a=m;ex=[sy<2||(sx===1),sx>0,sy>0,sx<2];if(sy===0){ex[1]=ex[3]=0;if(sx!==1)ex[2]=0}if(sy===1){ex[2]=1}if(sy===2&&sx!==1)ex[0]=0}
 const den={F:.34,G:.13,V:0,L:.3,B:.3,D:.24,M:.22,R:.2,X:.1}[ob.a]??.1;
 for(let y=0;y<NH;y++)for(let x=0;x<NW;x++)if(x===0||y===0||x===NW-1||y===NH-1)g[y][x]=sol;else if(r()<den)g[y][x]=r()<.25&&ob.a==='G'?'f':sol;
 if(m!=='w'){const k=(sx*3+sy*5+m.charCodeAt(0))%5;for(const[x,y]of[[[3,3],[3,9],[11,3],[11,9]],[[4,3],[4,4],[10,3],[10,4],[4,8],[4,9],[10,8],[10,9]],[[3,3],[4,3],[10,3],[11,3],[3,9],[4,9],[10,9],[11,9]],[[2,2],[12,2],[2,10],[12,10],[5,3],[9,3],[5,9],[9,9]],[[3,4],[11,4],[3,8],[11,8],[7,3]]][k])set(x,y,sol)}
 for(let y=4;y<9;y++)for(let x=5;x<10;x++)g[y][x]='.';
 if(ex[0])for(let y=8;y<NH;y++)for(let x=6;x<9;x++)g[y][x]='.';if(ex[2])for(let y=0;y<5;y++)for(let x=6;x<9;x++)g[y][x]='.';if(ex[1])for(let x=0;x<6;x++)for(let y=5;y<8;y++)g[y][x]='.';if(ex[3])for(let x=9;x<NW;x++)for(let y=5;y<8;y++)g[y][x]='.';
 const row=(y,c)=>{for(let x=6;x<9;x++)g[y][x]=c},colm=(x,c)=>{for(let y=5;y<8;y++)g[y][x]=c},box=(x,y,c)=>{for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)if(y+j>0&&y+j<NH-1&&x+i>0&&x+i<NW-1&&g[y+j][x+i]===sol)g[y+j][x+i]='.';g[y][x]=c};
 const k=sx+','+sy;
 if(m==='w'){
  if(k==='1,1'||k==='0,1'||k==='3,1'||k==='4,1')row(0,'*');if(k==='2,1')row(0,'.');
  if(k==='2,0'){for(let x=1;x<14;x++)for(let y=1;y<5;y++)g[y][x]='@';for(let y=3;y<5;y++)g[y][7]='.';g[2][7]='e';g[4][7]='Q'}
  if(k==='3,1')colm(13,'w');if(k==='4,1'){for(let x=1;x<4;x++)colm(x,'w');for(const x of[6,7,8])g[3][x]='.';for(let x=5;x<10;x++){g[1][x]='&'}g[2][5]=g[2][6]=g[2][8]=g[2][9]='&';g[2][7]='e';row(0,'&');for(let x=5;x<10;x++)g[9][x]='w';row(12,'w')}
  if(k==='4,2')row(0,'w');
  if(k==='0,1'){box(3,3,'e');for(let x=3;x<6;x++)if(g[4][x]===sol)g[4][x]='.'}
  if(k==='0,0'){box(7,3,'e');g[2][7]=g[2][6]=g[2][8]='N'}
  if(k==='2,2'){for(const[x,y,n]of[[2,2,0],[10,2,1],[2,8,2],[10,8,3]]){for(let i=0;i<3;i++){g[y][x+i]='h';g[y+1][x+i]='H'}g[y+1][x+1]='I'}ob.npc=[{x:3,y:4,k:'chief'},{x:11,y:4,k:'smith'},{x:3,y:10,k:'shop'},{x:11,y:10,k:'girl'},{x:5,y:7,k:'old'}];for(const n of ob.npc)box(n.x,n.y,'.')}
  if(SIGN[k]){g[4][5]='.';ob.sign=[9,4];g[4][9]='K'}
 }else{const d=DG[m];if(sx===1&&sy===2)row(12,'_');if(sx===1&&sy===1&&!P?.got[m+'D'])row(0,'D');if(sx===1&&sy===0){ob.boss=1;for(let y=1;y<12;y++)for(let x=1;x<14;x++)g[y][x]='.';row(12,'.')}}
 // 宝箱は、歩いて行ける、いちばん遠い場所に
 const reach=()=>{const D=Array.from({length:NH},()=>Array(NW).fill(-1)),q=[[7,6]];D[6][7]=0;while(q.length){const[x,y]=q.shift();for(const[i,j]of D4){const c=g[y+j]?.[x+i];if(c!==undefined&&D[y+j][x+i]<0&&!solid(c,1)){D[y+j][x+i]=D[y][x]+1;q.push([x+i,y+j])}}}return D},put=(id,w)=>{const D=reach();let b=null,e=-1;for(let y=1;y<NH-1;y++)for(let x=1;x<NW-1;x++)if(g[y][x]==='.'&&D[y][x]>e&&!(x>5&&x<9&&(y<4||y>8))&&!(y>4&&y<8&&(x<4||x>10))){e=D[y][x];b=[x,y]}g[b[1]][b[0]]=P?.got[id]?'c':'C';ob.ch=ob.ch||[];ob.ch.push({x:b[0],y:b[1],id,w})};
 if(m==='w'&&HID[k])put('w'+k,HID[k]);if(m!=='w'){const d=DG[m];if(d.key+''===k)put(m+'K',['key',0]);if(d.tr+''===k)put(m+'T',['item',d.item]);if(sx===(d.key[0]===0?2:0)&&sy===2)put(m+'G',['gold',50+d.lv*90])}
 return{g,ob}}
// key部屋と宝部屋は上の段。そこへは下の段から上がる（上の段どうしはつながらない）
function solid(c,item){if('TtONh HI%&$@#K'.includes(c)&&c!==' ')return 1;if(c==='~')return 1;if(c==='w')return item?0:!P.it.shoes;if(c==='*')return item?0:!P.it.cloak;if(c==='D')return item?0:!P.got[P.m+'K'];if(c==='Q')return item?0:!P.li.every(Boolean);if(c==='C'||c==='c')return 1;return 0}
let M=null,S=null; // M いまの場面、S 動いているもの
function enter(nx,ny){M=gen(P.m,P.sx,P.sy);S={e:[],b:[],fx:[],bump:0,st:100,dash:0,inv:30,still:0,dir:S?.dir||0,an:0,kx:0,ky:0,kt:0};if(nx!==undefined){P.x=nx;P.y=ny}if(P.m==='w')P.seen[P.sx+','+P.sy]=1;
 const a=M.ob.a;if(M.ob.boss){if(!P.boss[P.m]){const b=BOSS[P.m];S.boss={...b,mx:b.hp,x:120,y:60,dir:0,st:'walk',t:70,cd:0,big:1};say(b.n+'があらわれた！');RT.bgm(B3)}else if(P.m!=='x')S.lamp=1}
 else if(POOL[a]){const n=a==='G'?4:5,T=RT.rng(P.t+P.sx*9+P.sy*77),far=[];for(let y=1;y<NH-1;y++)for(let x=1;x<NW-1;x++)if(M.g[y][x]==='.'&&Math.hypot(x*16+8-P.x,y*16+8-P.y)>70)far.push([x,y]);for(let i=0;i<n&&far.length;i++){const[x,y]=far.splice(T()*far.length|0,1)[0],k=POOL[a][T()*POOL[a].length|0];add(k,x*16+8,y*16+8)}}
 const t=a==='V'?B1:M.ob.boss&&S.boss?B3:P.m==='w'?B2:B4;if(RT.cur!==t)RT.bgm(t);save();hud()}
const add=(k,x,y)=>S.e.push({k,...E[k],mx:E[k].hp,x,y,dir:Math.random()*4|0,t:Math.random()*60|0,cd:0,sc:90});
const save=()=>{sv=P;RT.save(KEY,P)};
function hud(){if(!P)return;$('lv').textContent=P.lv;$('go').textContent=P.gold;$('po').textContent=P.pot;const h=Math.max(0,P.hp/mhp());$('hp').querySelector('b').style.cssText=`width:${h*100}%;background:${h<.3?'#f00':h<.6?'#ff0':'#0f0'}`;$('xp').style.width=Math.min(100,P.ex/next(P.lv)*100)+'%'}
let mt=0;function say(s,t=150){$('msg').innerHTML=s?`<span>${s}</span>`:'';mt=t}
// ---- 動く
const free=(x,y,r=5)=>{for(const[i,j]of[[-r,-r],[r,-r],[-r,r],[r,r]]){const c=M.g[Math.floor((y+j)/16)]?.[Math.floor((x+i)/16)];if(c!==undefined&&solid(c))return 0}return 1};
function move(o,dx,dy,r){if(dx&&free(o.x+dx,o.y,r))o.x+=dx;else if(dx&&!dy){if(free(o.x+dx,o.y-7,r))o.y-=1;else if(free(o.x+dx,o.y+7,r))o.y+=1;else return 0}if(dy&&free(o.x,o.y+dy,r))o.y+=dy;else if(dy&&!dx){if(free(o.x-7,o.y+dy,r))o.x-=1;else if(free(o.x+7,o.y+dy,r))o.x+=1;else return 0}return 1}
const num=(x,y,n,c)=>S.fx.push({x,y,n,c,t:34});
function pain(n,sx,sy){if(S.inv>0)return;n=Math.max(1,Math.round(n*(.85+Math.random()*.3)));P.hp-=n;num(P.x,P.y-10,n,C.r);S.inv=26;const a=Math.atan2(P.y-sy,P.x-sx);S.kx=Math.cos(a)*2.6;S.ky=Math.sin(a)*2.6;S.kt=7;RT.sfx([[200,.08,90]],'sawtooth',.1);hud();if(P.hp<=0)dead()}
function slain(e){RT.sfx([[500,.05],[700,.05],[300,.1,100]]);for(let i=0;i<8;i++)S.fx.push({x:e.x,y:e.y,vx:Math.cos(i*.78)*1.5,vy:Math.sin(i*.78)*1.5,c:i%2?C.y:C.w,t:16});P.gold+=e.g;P.ex+=e.x0||0;gain(e.xp);num(e.x,e.y,'+'+e.g,C.y);hud()}
function gain(x){P.ex+=x;let up=0;while(P.ex>=next(P.lv)&&P.lv<30){P.ex-=next(P.lv);P.lv++;up=1}if(up){P.hp=mhp();say(`レベル${P.lv}に上がった！ 体力も満ちた`,170);RT.sfx([[523,.08],[659,.08],[784,.08],[1046,.08],[784,.08],[1046,.25]])}}
function clash(e,R){if(S.bump>0||e.cd>0)return;const dx=e.x-P.x,dy=e.y-P.y,d=D4[S.dir],front=Math.abs(dx)>Math.abs(dy)?(dx>0?3:1):(dy>0?0:2),off=Math.abs(dx)>Math.abs(dy)?Math.abs(dy):Math.abs(dx);S.bump=11;
 if(S.mv&&front===S.dir||S.dash>0){const face=(e.dir+2)%4===S.dir,stun=e.st==='stun';let n=Math.max(1,(atk()*1.35-e.d)*(S.dash>0?1.7:1)*(face?1:1.4)*(stun?1.5:1)*(.88+Math.random()*.24));n=Math.round(n);e.hp-=n;e.cd=10;e.fl=6;num(e.x,e.y-8,n,C.w);RT.sfx([[face?300:520,.05,160]],'square',.1);if(!e.big){e.kx=d[0]*2.4;e.ky=d[1]*2.4;e.kt=6}
  if(face&&S.dash<=0&&off<R*.45&&!stun)pain(Math.max(1,e.a-def()),e.x,e.y);else{S.kx=-d[0]*1.6;S.ky=-d[1]*1.6;S.kt=4}if(e.hp<=0){if(e.big)bossDead(e);else{e.xp=e.x1;slain(e)}}}
 else if(!(e.st==='stun'))pain(Math.max(1,e.a-def()),e.x,e.y)}
function step(){const K=RT.keys;P.t++;if(mt>0&&--mt===0)say('',0);if(S.bump>0)S.bump--;if(S.inv>0)S.inv--;S.st=Math.min(100,S.st+.55);
 if(RT.hit.b)potion();if(RT.hit.a&&S.st>=34&&S.dash<=0){if(talk())return;S.st-=34;S.dash=13;RT.sfx([[300,.12,900]],'sawtooth',.05)}else if(RT.hit.a&&talk())return;
 let dx=(K.r?1:0)-(K.l?1:0),dy=(K.d?1:0)-(K.u?1:0);S.mv=0;
 if(S.kt>0){S.kt--;move(P,S.kx,0,5);move(P,0,S.ky,5)}
 else if(S.dash>0){S.dash--;S.mv=1;move(P,D4[S.dir][0]*3.3,D4[S.dir][1]*3.3,5);S.fx.push({x:P.x,y:P.y+4,vx:0,vy:0,c:C.c,t:8})}
 else if(dx||dy){if(dx&&dy){if(S.dir===1||S.dir===3)S.dir=dx<0?1:3;else S.dir=dy<0?2:0}else S.dir=dx?(dx<0?1:3):(dy<0?2:0);const v=dx&&dy?1.06:1.45;S.mv=1;S.an++;move(P,dx*v,0,5);move(P,0,dy*v,5)}
 S.still=S.mv?0:S.still+1;if(P.m==='w'&&S.still>60&&S.still%14===0&&P.hp<mhp()){P.hp++;hud()}
 // 場面のはし
 if(P.x<4||P.x>236||P.y<4||P.y>204){if(P.y>204&&M.g[12][7]==='_'){const o=DG[P.m].out,m=P.m;P.m='w';[P.sx,P.sy]=o;M=gen('w',...o);let q=[7,4];M.g.forEach((r,y)=>r.forEach((c,x)=>{if(c==='e')q=[x,y]}));S.dir=0;return enter(q[0]*16+8,(q[1]+1)*16+8)}
  let x=P.x,y=P.y;if(x<4){P.sx--;x=230}else if(x>236){P.sx++;x=10}else if(y<4){P.sy--;y=198}else{P.sy++;y=10}return enter(x,y)}
 const tx=Math.floor(P.x/16),ty=Math.floor(P.y/16),c=M.g[ty][tx];
 if(c==='e'){const m={'0,1':'f','4,1':'l','0,0':'i','2,0':'x'}[P.sx+','+P.sy];P.m=m;P.sx=1;P.sy=2;S.dir=2;enter(120,180);say(DG[m].n);return}
 if(c==='D'&&!P.got[P.m+'D']){P.got[P.m+'D']=1;for(let x=6;x<9;x++)M.g[0][x]='.';say('かぎで、大とびらをあけた');RT.sfx([[200,.1],[150,.2]])}
 // ぶつかったものの説明
 if(S.mv&&P.t%40===0){const d=D4[S.dir],q=M.g[Math.floor((P.y+d[1]*10)/16)]?.[Math.floor((P.x+d[0]*10)/16)];if(q==='w'&&!P.it.shoes)say('浅い水だ。浮き靴があれば……');else if(q==='*'&&!P.it.cloak)say('ひどい吹雪だ。毛皮の外套があれば……');else if(q==='D'&&!P.got[P.m+'K'])say('大とびら。どこかにかぎがある');else if(q==='Q'&&solid(q))say(`影の門。灯火があと${P.li.filter(v=>!v).length}ついる`);else if(q==='C'||q==='K')talk()}
 for(const e of S.e){if(e.hp<=0)continue;e.t++;if(e.cd>0)e.cd--;const px=P.x-e.x,py=P.y-e.y,l=Math.hypot(px,py);
  if(e.kt>0){e.kt--;move(e,e.kx,0,6);move(e,0,e.ky,6)}else{if(e.t%(e.fly?28:46)===0||e.turn){e.turn=0;if((e.ch&&l<92||e.fly&&Math.random()<.5)&&Math.random()<.85)e.dir=Math.abs(px)>Math.abs(py)?(px>0?3:1):(py>0?0:2);else e.dir=Math.random()*4|0}const d=D4[e.dir],ox=e.x,oy=e.y;move(e,d[0]*e.s,d[1]*e.s,6);if(e.x===ox&&e.y===oy)e.turn=1;e.x=Math.max(10,Math.min(230,e.x));e.y=Math.max(10,Math.min(198,e.y));
   if(e.sh&&--e.sc<=0&&l<130){e.sc=130;const a=Math.atan2(py,px);S.b.push({x:e.x,y:e.y,vx:Math.cos(a)*1.25,vy:Math.sin(a)*1.25,a:e.a*.8})}}
  if(Math.abs(px)<12&&Math.abs(py)<12)clash(e,13)}
 const B=S.boss;if(B&&B.hp>0){if(B.cd>0)B.cd--;B.t--;const px=P.x-B.x,py=P.y-B.y,l=Math.hypot(px,py)||1,half=B.hp<B.mx/2,lim=()=>{const x=B.x,y=B.y;B.x=Math.max(33,Math.min(207,B.x));B.y=Math.max(33,Math.min(175,B.y));return x!==B.x||y!==B.y},face=()=>{B.dir=Math.abs(px)>Math.abs(py)?(px>0?3:1):(py>0?0:2)};
  if(B.st==='walk'){if(B.t%24===0)face();B.x+=px/l*B.s*(half?1.3:1);B.y+=py/l*B.s*(half?1.3:1);lim();if(B.t<=0){B.st='aim';B.t=half?30:42;face()}}
  else if(B.st==='aim'){if(B.t<=0){B.st=B.alt?'shot':'rush';B.alt=!B.alt;B.t=B.st==='rush'?80:half?66:40;B.vx=px/l*3.1;B.vy=py/l*3.1;if(B.st==='rush')RT.sfx([[120,.3,60]],'sawtooth',.12)}}
  else if(B.st==='rush'){B.x+=B.vx;B.y+=B.vy;if(lim()||B.t<=0){B.st='stun';B.t=half?75:100;RT.noise(.3,.2,500)}}
  else if(B.st==='shot'){if(B.t%22===0){const n={f:6,l:8,i:9,x:11}[P.m],o=B.t*.05;for(let i=0;i<n;i++)S.b.push({x:B.x,y:B.y,vx:Math.cos(i/n*6.283+o)*1.2,vy:Math.sin(i/n*6.283+o)*1.2,a:B.a*.75});RT.sfx([[700,.08,300]])}if(B.t<=0){B.st='walk';B.t=90}}
  else if(B.t<=0){B.st='walk';B.t=half?60:90}
  if(Math.abs(P.x-B.x)<20&&Math.abs(P.y-B.y)<20){if(B.st==='rush')pain(B.a*1.15-def(),B.x,B.y);else clash(B,22);if(S.kt<=0&&l<19){move(P,px/l*2,0,5);move(P,0,py/l*2,5)}}}
 for(const b of S.b){b.x+=b.vx;b.y+=b.vy;if(!free(b.x,b.y,1)||b.x<0||b.x>240||b.y<0||b.y>208)b.d=1;if(Math.abs(b.x-P.x)<7&&Math.abs(b.y-P.y)<7){b.d=1;const f=Math.abs(b.vx)>Math.abs(b.vy)?(b.vx>0?1:3):(b.vy>0?2:0);if(P.it.shield&&f===S.dir){RT.sfx([[1500,.05]]);num(P.x,P.y-10,'盾',C.c)}else pain(Math.max(1,b.a-def()*.8),b.x,b.y)}}
 if(S.lamp&&Math.hypot(P.x-120,P.y-88)<16&&DG[P.m]){const i=DG[P.m].lv;if(i<3&&!P.li[i]){P.li[i]=1;P.hp=mhp();save();hud();RT.sfx([[392,.15],[523,.15],[659,.15],[784,.15],[1046,.5]],'triangle',.2);const n=P.li.filter(Boolean).length;RT.show(`<div class="p"><h2>灯火がともった</h2><p>小さな火が、胸のランタンにうつった。あと${3-n}つ。</p><p>${n===3?'三つの灯火がそろった。村の北、影の城の門がひらく。':['根っこの洞くつの宝「浮き靴」があれば、東の湖へ行ける。','湖の宝「毛皮の外套」があれば、北の白い峰へ行ける。','のこりの灯火をさがそう。'][i]}</p><button class="g" data-g="x">すすむ</button></div>`,()=>RT.hide())}}
 for(const f of S.fx){f.t--;if(f.vx!==undefined){f.x+=f.vx;f.y+=f.vy}else f.y-=.4}
 S.e=S.e.filter(e=>e.hp>0);S.b=S.b.filter(b=>!b.d);S.fx=S.fx.filter(f=>f.t>0)}
for(const k in E){E[k].x1=E[k].x}
function bossDead(b){P.boss[P.m]=1;RT.bgm(null);RT.noise(.9,.3,500);for(let i=0;i<40;i++)S.fx.push({x:b.x,y:b.y,vx:Math.cos(i)*(.5+i/20),vy:Math.sin(i)*(.5+i/20),c:[C.y,C.w,C[b.c]][i%3],t:50});S.b=[];P.gold+=b.g;gain(BOSS[P.m].x);hud();if(P.m==='x')return setTimeout(ending,RT.paused?0:900);S.lamp=1;save();say('まんなかに、灯火の台があらわれた',240);setTimeout(()=>{if(P&&M.ob.boss)RT.bgm(B4)},1200)}
function potion(){if(!P.pot)return say('薬がない');if(P.hp>=mhp())return say('体力は、いっぱいだ');P.pot--;P.hp=Math.min(mhp(),P.hp+Math.ceil(mhp()*.55));RT.sfx([[500,.06],[700,.06],[900,.1]],'triangle',.15);num(P.x,P.y-10,'薬',C.g);hud()}
function talk(){const d=D4[S.dir],x=P.x+d[0]*13,y=P.y+d[1]*13,tx=Math.floor(x/16),ty=Math.floor(y/16),c=M.g[ty]?.[tx];
 if(c==='C'){const h=M.ob.ch.find(h=>h.x===tx&&h.y===ty);M.g[ty][tx]='c';P.got[h.id]=1;RT.sfx([[440,.08],[554,.08],[659,.08],[880,.2]]);const[k,v]=h.w;let t='';if(k==='gold'){P.gold+=v;t=`金貨が${v}まい！`}else if(k==='pot'){P.pot=Math.min(9,P.pot+v);t=`薬が${v}つ！`}else if(k==='hpup'){P.up=(P.up||0)+v;P.hp=mhp();t='命の実！ 体力の上限がのびた'}else if(k==='key')t='大とびらのかぎを見つけた！';else{P.it[v]=1;save();hud();RT.show(`<div class="p"><h2>${ITEM[v][0]}を手に入れた！</h2><p>${ITEM[v][1]}</p><button class="g" data-g="x">すすむ</button></div>`,()=>RT.hide());return 1}say(t,190);save();hud();return 1}
 if(c==='K'){RT.show(`<div class="p"><h2>立て札</h2><p>${SIGN[P.sx+','+P.sy]}</p><button class="g" data-g="x">とじる</button></div>`,()=>RT.hide());return 1}
 const n=M.ob.npc?.find(n=>Math.hypot(n.x*16+8-x,n.y*16+8-y)<14);if(n){npc(n.k);return 1}return 0}
const win=(t,b,f)=>RT.show(`<div class="p"><h2>${t}</h2>${b}<button class="n" data-g="x">とじる</button></div>`,k=>k==='x'?RT.hide():f(k));
function npc(k){const n=P.li.filter(Boolean).length;if(k==='chief'){P.hp=mhp();save();hud();win('長老ハシラ',`<p>「${['よう来た、灯守りの子よ。大灯台の火が三つに割れ、影の城が夜をひろげておる。まずは西の森のはずれ、「根っこの洞くつ」へ行くのじゃ。奥のヌシには、とびらのかぎがいる」','一つ目の灯火じゃな。次は東、「鏡の水宮」。浮き靴がなければ、洞くつの東の部屋をさがしてみい」','二つそろったか。三つ目は北の白い峰、「青い氷窟」。外套は水宮の西の部屋にあるはずじゃ」','三つの灯火がそろった！ 村の北の坂をのぼれば影の城。城のどこかに光の剣がねむっておる」'][n]}</p><p>長老の火にあたり、体力が満ちた。</p>`)}
 else if(k==='girl')win('ミオ',`<p>「${['ぶつかるときはね、横か後ろから！ 正面どうしだと、こっちも痛いよ」','「突進」は正面からでも痛くないんだって。つかれるから、続けては出せないけど」','大きいのが走って壁にぶつかったら、目を回してる間がチャンスだよ」','ぜんぶ終わったら、灯台の上で星を見ようね」'][n]}</p>`);
 else if(k==='old')win('旅の老人',`<p>「${['野原や荒れ野のすみに、宝箱が七つ。見のがすでないぞ」','外でじっと立っておれば、体力はもどるものじゃ」','銀の盾は、飛んでくる弾の方を向けば、はじいてくれる」','影の王は、手負いになると足がはやい。薬は多めにな」'][n]}</p>`);
 else if(k==='shop'){const s=()=>win('道具屋ポンタ',`<p>「いらっしゃい！」　金貨 ${P.gold}　薬 ${P.pot}/9</p><button class="g" data-g="p" ${P.gold<15||P.pot>8?'disabled':''}>薬を買う（15）</button>`,()=>{P.gold-=15;P.pot++;save();hud();RT.sfx([[900,.05],[1200,.1]]);s()});s()}
 else{const s=()=>{const a=SW[P.sw+1],b=AM[P.ar+1];win('かじ屋トメ',`<p>「いい鉄がはいったよ」　金貨 ${P.gold}</p>${a?`<button class="g" data-g="s" ${P.gold<a[2]?'disabled':''}>${a[0]}　攻め+${a[1]-SW[P.sw][1]}（${a[2]}）</button>`:''}${b?`<button class="g" data-g="a" ${P.gold<b[2]?'disabled':''}>${b[0]}　守り+${b[1]-AM[P.ar][1]}（${b[2]}）</button>`:''}${!a&&!b?'<p>「もう売るものがない。たいしたもんだ！」</p>':''}`,k=>{if(k==='s'){P.gold-=a[2];P.sw++}else{P.gold-=b[2];P.ar++}save();hud();RT.sfx([[300,.05],[900,.15]]);s()})};s()}}
function dead(){P.hp=1;RT.bgm(null);RT.sfx([[440,.2],[330,.2],[262,.2],[196,.5]],'triangle',.18);RT.show(`<div class="p"><h2>力つきた……</h2><p>気がつくと、長老の家だった。金貨を少し落としたが、経験と道具は、そのままだ。</p><button class="g" data-g="x">立ちあがる</button></div>`,()=>{P.gold=Math.floor(P.gold*.7);P.hp=mhp();P.m='w';P.sx=P.sy=2;S.dir=0;enter(120,104);RT.hide()})}
function ending(){opt.clear++;RT.save(KEY+'-o',opt);P.m='w';P.sx=P.sy=2;P.x=120;P.y=104;P.hp=mhp();save();const m=Math.round(P.t/3600);RT.bgm({...B1,always:1});RT.show(`<div class="p"><h2>夜が明ける</h2><p>影の王はほどけて、ただの夜になった。</p><p>三つの灯火は、ひとつの火にもどり、大灯台の光が、森と湖と峰を、ゆっくりとなでていく。</p><p>「おかえり、灯守り」　ミオが、熱いお茶をさし出した。</p><p>レベル${P.lv}　かかった時間 ${m}分<br>宝箱 ${Object.keys(HID).filter(k=>P.got['w'+k]).length}/7</p><button class="g" data-g="x">題名へ</button></div>`,title)}
// ---- 絵
const tiles={},mk=(f)=>{const c=document.createElement('canvas');c.width=c.height=16;f(c.getContext('2d'));return c},di=(x,a,b,n)=>{const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];for(let j=0;j<16;j++)for(let i=0;i<16;i++){x.fillStyle=B[(j%4)*4+i%4]<n?b:a;x.fillRect(i,j,1,1)}},fr=(x,c,...r)=>{x.fillStyle=c;for(const q of r)x.fillRect(...q)};
const FL={F:['k','g',4],G:['k','g',6],V:['k','y',3],L:['k','g',4],B:['y','w',4],D:['k','r',3],M:['w','c',3],R:['k','m',2],X:['k','m',3],f:['k','y',1],l:['k','c',2],i:['k','c',4],x:['k','m',1]};
function tile(c,a,t){const wv=c==='~'||c==='w'||c==='*'?(t>>4)%2:0,k=c+a+wv;if(tiles[k])return tiles[k];const f=FL[a],fl=x=>di(x,C[f[0]],C[f[1]],f[2]);return tiles[k]=mk(x=>{fl(x);
 if(c==='T'){fr(x,C.k,[1,1,14,12],[6,12,4,4]);fr(x,C.r,[7,11,2,5]);x.fillStyle=C.g;x.beginPath();x.moveTo(8,0);x.lineTo(15,12);x.lineTo(1,12);x.fill();for(let j=3;j<12;j++)for(let i=7;i<15;i++)if((i+j)%2&&x.getImageData(i,j,1,1).data[1]===255)fr(x,C.k,[i,j,1,1]);fr(x,C.w,[6,4,1,2],[4,8,1,2])}
 else if(c==='t'){fr(x,C.k,[2,5,12,10]);fr(x,C.g,[3,5,10,8],[2,7,12,5]);for(let i=3;i<14;i+=2)fr(x,C.k,[i,10,1,2],[i-1,8,1,1]);fr(x,C.y,[5,6,2,1],[10,7,1,1])}
 else if(c==='f')fr(x,C.m,[3,4,3,1],[4,3,1,3],[10,10,3,1],[11,9,1,3]),fr(x,C.y,[4,4,1,1],[11,10,1,1]);
 else if(c==='~'){di(x,C.b,C.c,1);fr(x,C.c,[1+wv*3,4,5,1],[9-wv*2,11,5,1]);fr(x,C.w,[2+wv*3,3,3,1])}
 else if(c==='w'){di(x,C.b,C.c,8);fr(x,C.w,[3+wv,4,2,2],[10-wv,11,2,2])}
 else if(c==='*'){di(x,C.w,C.c,5);for(let i=0;i<7;i++)fr(x,C.b,[(i*7+wv*4)%15,(i*5+wv*3)%15,3,1])}
 else if(c==='O'){fr(x,C.k,[1,2,14,13]);di(x,C.k,C.k,0);fr(x,C.y,[3,2,9,3],[2,4,12,7]);for(let j=2;j<14;j++)for(let i=2;i<14;i++)if(j>5&&(i+j)%2)fr(x,C.r,[i,j,1,1]);fr(x,C.w,[4,3,4,1]);fr(x,C.k,[8,6,1,4],[9,9,3,1])}
 else if(c==='N'){fr(x,C.b,[0,8,16,8]);x.fillStyle=C.c;x.beginPath();x.moveTo(8,0);x.lineTo(16,16);x.lineTo(0,16);x.fill();x.fillStyle=C.w;x.beginPath();x.moveTo(8,0);x.lineTo(11,16);x.lineTo(0,16);x.fill();for(let j=6;j<16;j+=2)fr(x,C.b,[10+j/4|0,j,2,1])}
 else if('%&$@'.includes(c)){const[p,q,s]={'%':['r','y','k'],'&':['b','c','w'],$:['c','w','b'],'@':['b','m','k']}[c];di(x,C[p],C[q],5);fr(x,C.k,[0,7,16,1],[0,15,16,1],[7,0,1,7],[3,8,1,7],[11,8,1,7]);fr(x,C[q],[0,0,7,1],[8,0,8,1],[4,8,7,1],[12,8,4,1]);fr(x,C[s],[2,3,2,1])}
 else if(c==='h'){fr(x,C.r,[0,0,16,16]);for(let j=3;j<16;j+=4)fr(x,C.k,[0,j,16,1]);for(let i=0;i<16;i+=4)fr(x,C.y,[i+(i/4%2),0,2,1])}
 else if(c==='H'||c==='I'){fr(x,C.w,[0,0,16,16]);fr(x,C.k,[0,0,16,2],[0,15,16,1]);if(c==='I'){fr(x,C.r,[4,4,8,12]);fr(x,C.y,[9,10,2,2])}else{fr(x,C.b,[4,5,8,6]);fr(x,C.c,[5,6,3,4]);fr(x,C.k,[8,5,1,6])}}
 else if(c==='e'){fr(x,C.k,[1,1,14,15]);fr(x,C.y,[1,1,14,1],[1,1,2,15],[13,1,2,15]);fr(x,C.r,[4,13,8,1],[5,10,6,1]);}
 else if(c==='C'||c==='c'){fr(x,C.k,[1,3,14,12]);fr(x,C.r,[2,c==='C'?4:9,12,c==='C'?10:5]);fr(x,C.y,[2,8,12,1],[7,7,2,4],[2,4,1,10],[13,4,1,10]);if(c==='c')fr(x,C.k,[3,4,10,4])}
 else if(c==='D'){di(x,C.r,C.y,4);fr(x,C.y,[0,0,16,1],[0,15,16,1],[7,0,2,16]);fr(x,C.k,[6,6,4,5]);fr(x,C.w,[7,7,2,2])}
 else if(c==='Q'){fr(x,C.k,[0,0,16,16]);for(let i=1;i<16;i+=4)fr(x,C.m,[i,0,2,16]);fr(x,C.w,[0,7,16,1])}
 else if(c==='K'){fr(x,C.k,[1,2,14,9],[7,10,3,6]);fr(x,C.y,[2,3,12,7],[7,10,2,6]);fr(x,C.k,[4,5,8,1],[4,7,6,1])}
 else if(c==='_')fr(x,C.w,[1,3,14,2],[3,7,10,2],[5,11,6,2])})}
const PL={k:C.k,w:C.w,r:C.r,y:C.y,b:C.b,c:C.c,g:C.g,m:C.m};
const SP={hd:['....kkkk','...kyyyy','..kyyyyy','..kyrrrr','..kykwwk','..kwkwwk','..kwwwww','...kwwrr','..kkkwww','.kbbcckk','kwkbbccc','kwkbbbbb','.k.kbbbb','...krrkk','...krrk.','...kkkk.'],hu:['....kkkk','...kyyyy','..kyyyyy','..kyyyyy','..kyyyyy','..kyyyyy','..kkyyyy','...kkyyy','..kkkkkk','.kbrrrrr','kwkrrrrr','kwkrrrrr','.k.krrrr','...kkrrk','...krrk.','...kkkk.'],
 hs:['.....kkkkkk.....','....kyyyyyyk....','...kyyyyyyyyk...','...krrrrrrrrk...','...kwwkyyyyyk...','...kwwkwyyyyk...','...kwwwwwyyk....','....krwwwkk.....','.....kkkkrrk....','....kbccbrrrk...','....kwbbbrrrk...','....kwkbbrrrk...','.....kbbbbrk....','....krrkkrrk....','....krrk.krrk...','....kkkk.kkkk...']};
const EN={slime:[['........','........','........','......gg','....gggg','...ggwgg','..gwwggg','..gwgggg','.ggkkggg','.ggkkggg','gggggggg','ggggkkkk','gggggggg','.ggggggg'],'g'],bat:[['........','m.......','mm......','mmm..mm.','mmmmmmmm','mmmmmmrm','mmmmmmrm','.m.mmmmm','....mmmw','.....mmm','......m.'],'m'],wolf:[['........','..k.....','.kyk....','.kyyk.kk','.kyyyyyy','.kyrryyy','.kyrryyy','..kyyyyy','..kyyykk','...kywww','..kkyyyy','.kyyyyyy','.kyykyyy','.kyykkyy','.kkk.kkk'],'y'],crab:[['.rr.....','rr.rk...','rr.r....','.rrr.w..','..rr.k..','...rrrrr','..rrrrrr','.rrryyrr','rrrryyrr','.rrrrrrr','r.rrrrrr','.r.rr.rr','r..r..r.'],'r'],rock:[['...wwwww','..wwyyyy','.wwyyyyy','.wykkyyy','.wykryyy','.wyyyyyy','wwyyykkk','wyyyyyyy','wykyyyyy','wykwyyyy','.k.wyykk','...wyyk.','..wyyyk.','..kkkkk.'],'y'],wisp:[['.......c','......cc','..c...cw','.....cww','....ccww','...ccwww','..ccwwww','..cwbbww','..cwbbww','..cwwwww','..ccwwbb','...ccwww','....cccc'],'c'],yuki:[['........','..b.....','.bwb....','.bwwb.bb','.bwwwwww','.bwrrwww','.bwrrwww','..bwwwww','..bwwwbb','...bwccc','..bbwwww','.bwwwwww','.bwwbwww','.bwwbbww','.bbb.bbb'],'w'],oni:[['..y.....','..yy....','..wy.ccc','...ccccc','..cccccc','..cyyccc','..cykccc','..cccccc','..ccwkwk','.ccccccc','cc.bbbbb','cc.bbwbb','.w.bbbbb','...cc.cc','...cc.c.','..ccc.cc'],'c'],kage:[['.....mmm','....mbbb','...mbbbb','...mbyyb','...mbyyb','...mbbbb','..mmmbbb','.mbbbmmm','mbbmbbbb','mbb.mbbb','wm..mbbb','w...mbbb','w...mbbm','....mbm.','...mbbm.','...mmmm.'],'b'],mage:[['.......m','......mm','.....mmm','....mmmm','...mmmmm','..mmkkkk','...mkyyk','...mkkkk','..mmmkkk','.mmmmmmm','ymmrmmmm','.mmmrmmm','..mmmmrm','..mmmmmm','.mmmmmmm'],'m']};
const IM={};for(const k in SP)IM[k]=RT.spr(SP[k],PL,k!=='hs');IM.hr=RT.flip(IM.hs);for(const k in EN)IM[k]=RT.spr(EN[k][0],PL,1);const WH={};for(const k in EN)WH[k]=RT.tint(IM[k],C.w);
const NP={chief:['w','m'],smith:['r','y'],shop:['y','g'],girl:['r','m'],old:['w','b']};for(const k in NP){const[h,b]=NP[k];IM['n'+k]=RT.spr(SP.hd,{...PL,y:C[h],b:C[b],r:C[b],c:C[b]},1)}
function bossArt(x,B,t){const X=Math.round(B.x+(B.st==='aim'?(t%4<2?-1:1):0)),Y=Math.round(B.y),c=B.fl>0?C.w:B.st==='aim'&&t%8<4?C.r:C[B.c];if(B.fl>0)B.fl--;const k=P.m,d=D4[B.dir];fr(x,C.k,[X-19,Y-17,38,36]);x.fillStyle=c;
 if(k==='f'){x.beginPath();x.ellipse(X,Y,18,15,0,0,7);x.fill();fr(x,C.k,[X-10,Y-8,7,6],[X+3,Y-8,7,6],[X-4,Y+2,8,6]);fr(x,C.y,[X-9,Y-7,5,4],[X+4,Y-7,5,4],[X-3,Y+3,6,4],[X-17,Y+10,6,6],[X+11,Y+10,6,6]);fr(x,C.y,[X+d[0]*17-5,Y+d[1]*15-5,10,10])}
 else if(k==='l'){for(let i=5;i>0;i--){x.fillStyle=i%2?C.b:c;x.beginPath();x.arc(X-d[0]*i*5+Math.sin(t/9+i)*4*(d[1]?1:0),Y-d[1]*i*5+Math.sin(t/9+i)*4*(d[0]?1:0),14-i,0,7);x.fill()}x.fillStyle=c;x.beginPath();x.arc(X,Y,14,0,7);x.fill();fr(x,C.m,[X-2,Y-19,4,8])}
 else if(k==='i'){fr(x,c,[X-12,Y-8,24,26]);fr(x,C.c,[X-17,Y-2,6,16],[X+11,Y-2,6,16],[X-8,Y+4,16,12]);fr(x,C.y,[X-10,Y-12,20,4],[X-10,Y-17,3,6],[X-2,Y-18,4,6],[X+7,Y-17,3,6])}
 else{fr(x,C.b,[X-16,Y-4,32,22]);fr(x,c,[X-10,Y-14,20,14],[X-19,Y-16,5,12],[X+14,Y-16,5,12]);for(let i=-16;i<16;i+=5)fr(x,c,[X+i,Y+12+((t>>3)+i&1)*3,3,6])}
 const ex=X+d[0]*(k==='f'?17:5),ey=Y+d[1]*(k==='f'?14:4)-(k==='i'||k==='x'?4:0);if(d[1]>=0||k==='l'){if(B.st==='stun'){fr(x,C.k,[ex-7,ey-1,5,2],[ex+2,ey-1,5,2])}else{fr(x,C.k,[ex-6,ey-3,4,5],[ex+2,ey-3,4,5]);fr(x,C.r,[ex-5,ey-2,2,3],[ex+3,ey-2,2,3])}}
 if(B.st==='stun')for(let i=0;i<3;i++)fr(x,C.y,[X+Math.cos(t/8+i*2.1)*16-1|0,Y-20+Math.sin(t/8+i*2.1)*4|0,3,3]);fr(x,C.k,[20,4,200,7]);fr(x,C.r,[21,5,Math.max(0,198*B.hp/B.mx)|0,5])}
let dm=null;
function draw(x){const t=RT.t||0;if(!P){if(!dm){const sp=P;P={...NEWS,it:{},li:[0,0,0],got:{}};dm=[gen('w',0,1),gen('w',3,1)];P=sp}const m=dm[0];m.g.forEach((r,j)=>r.forEach((c,i)=>x.drawImage(tile(c,m.ob.a,performance.now()/16|0),i*16,j*16)));x.drawImage(IM.hd,112,100);x.drawImage(IM.wolf,60,92);x.drawImage(IM.slime,160,112);return}
 const a=M.ob.a;M.g.forEach((r,j)=>r.forEach((c,i)=>x.drawImage(tile(c,a,t),i*16,j*16)));
 const put=(im,X,Y)=>x.drawImage(im,Math.round(X-8),Math.round(Y-im.height/2-(im.height-14)/4));
 if(S.lamp){fr(x,C.k,[111,84,18,14]);fr(x,C.y,[112,90,16,7],[116,86,8,4]);const i=DG[P.m].lv;if(i<3&&!P.li[i]){fr(x,t%12<6?C.r:C.y,[117,76,6,9]);fr(x,C.w,[119,80,2,4])}}
 for(const n of M.ob.npc||[])put(IM['n'+n.k],n.x*16+8,n.y*16+8);
 for(const e of S.e){const b=(t>>3)%2;put(e.fl>0?WH[e.k]:IM[e.k],e.x,e.y+(b?1:0));if(e.fl>0)e.fl--;const d=D4[e.dir];if(!e.fly)fr(x,C.k,[e.x+d[0]*9-2|0,e.y+d[1]*9-2|0,4,4]),fr(x,C.r,[e.x+d[0]*9-1|0,e.y+d[1]*9-1|0,2,2]);if(e.hp<e.mx){fr(x,C.k,[e.x-8|0,e.y-13|0,16,3]);fr(x,C.g,[e.x-7|0,e.y-12|0,14*e.hp/e.mx|0,1])}}
 if(S.boss&&S.boss.hp>0)bossArt(x,S.boss,t);
 if(!(S.inv%6>2)){const im=[IM.hd,IM.hs,IM.hu,IM.hr][S.dir],b=S.mv&&(S.an>>3)%2;put(im,P.x,P.y-(b?1:0));const d=D4[S.dir];if(P.sw||P.it.blade)fr(x,C.k,[P.x+d[0]*9-(d[0]?3:1)+(d[1]?5:0)|0,P.y+d[1]*9-(d[1]?3:1)+2|0,d[0]?7:3,d[1]?7:3]),fr(x,P.it.blade?C.y:C.w,[P.x+d[0]*9-(d[0]?3:0)+(d[1]?5:0)|0,P.y+d[1]*9-(d[1]?3:0)+2|0,d[0]?7:1,d[1]?7:1])}
 for(const b of S.b){fr(x,C.k,[b.x-4|0,b.y-4|0,8,8]);fr(x,t%8<4?C.y:C.m,[b.x-3|0,b.y-3|0,6,6]);fr(x,C.w,[b.x-1|0,b.y-1|0,2,2])}
 x.textAlign='center';x.font='12px DotGothic16,sans-serif';for(const f of S.fx)if(f.n!==undefined){for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){x.fillStyle=C.k;x.fillText(f.n,Math.round(f.x)+i,Math.round(f.y)+j)}x.fillStyle=f.c;x.fillText(f.n,Math.round(f.x),Math.round(f.y))}else fr(x,f.c,[f.x-1|0,f.y-1|0,3,3]);
 fr(x,C.k,[4,200,42,5]);fr(x,S.st>=34?C.c:C.r,[5,201,S.st*.4|0,3])}
// ---- 曲
const B1={d:.2,p:['c5 - e5 g5 f5 - e5 d5 e5 - c5 - d5 - - - f5 - a5 g5 f5 - e5 d5 c5 - d5 b4 c5 - - -','c3 g3 e3 g3 g2 d3 b2 d3 a2 e3 c3 e3 f2 c3 g2 d3']},B2={d:.15,p:['a4 - a4 b4 c5 - b4 a4 g4 - e4 - g4 - - - f4 - f4 g4 a4 - c5 a4 b4 - - - e5 - - -','a2 a3 e3 a3 a2 a3 e3 a3 g2 g3 d3 g3 g2 g3 d3 g3 f2 f3 c3 f3 f2 f3 c3 f3 e2 e3 b2 e3 e2 e3 b2 e3']},B3={d:.11,p:['e4 e4 - g4 - e4 a#4 - a4 - g4 - e4 - d#4 - e4 e4 - g4 - e4 c5 - b4 - a#4 - b4 - - -','e2 e2 e3 e2 e2 e3 e2 e2 c2 c2 c3 c2 b1 b1 b2 b1']},B4={d:.22,p:['a3 - - c4 - - b3 - g#3 - - b3 - - a3 - f3 - - a3 - - g#3 - e3 - - - - - - -','a2 - e3 - - - a2 - e2 - b2 - - - e2 -']};
function menu(){if(!P||!$('o').hidden)return;const row=WORLD.map((r,y)=>[...r].map((c,x)=>{const s=P.seen[x+','+y],me=P.m==='w'?x===P.sx&&y===P.sy:DG[P.m].out+''===x+','+y;return`<span style="height:34px;display:grid;place-items:center;border:1px solid #000;background:${s?{F:'#00a000',G:'#50d050',V:'#ffff00',L:'#0060ff',B:'#ffe080',D:'#b06020',M:'#e0ffff',R:'#704080',X:'#a000a0'}[c]:'#222'};color:#000;font-size:14px">${me?'●':s&&c==='V'?'村':s&&({'0,1':'洞','4,1':'宮','0,0':'窟','2,0':'城'}[x+','+y])||''}</span>`}).join('')).join('');
 RT.show(`<div class="p"><h2>${P.m==='w'?AR[M.ob.a].n:DG[P.m].n}</h2><div style="display:grid;grid-template-columns:repeat(5,1fr)">${row}</div><p>灯火 ${P.li.map(v=>v?'◆':'◇').join('')}　攻め ${atk()}　守り ${def()}<br>体力 ${Math.max(0,P.hp)}/${mhp()}　次のレベルまで ${next(P.lv)-P.ex}<br>${P.it.blade?'光の剣':SW[P.sw][0]}・${AM[P.ar][0]}${['shoes','cloak','shield'].filter(k=>P.it[k]).map(k=>'・'+ITEM[k][0]).join('')}</p><button class="g" data-g="r">つづける</button><div class="two"><button class="n" data-g="m">音：${opt.mute?'切':'入'}</button><button class="n" data-g="t">題名へ</button></div></div>`,k=>{if(k==='r')RT.hide();else if(k==='m'){opt.mute=!opt.mute;RT.setMute(opt.mute);RT.save(KEY+'-o',opt);$('o').hidden=true;menu()}else{save();title()}})}
const how=()=>RT.show(`<div class="p"><h2>遊びかた</h2><ul><li>十字で歩き、魔物に<b>体当たり</b>して戦う。武器は自動でふるう</li><li><b>横か後ろから</b>当たれば、こちらは無傷。正面どうしは、いたみ分け。赤い点が、魔物の向き</li><li><b>突進</b>は正面からでも無傷で強い。左下の線がたまると出せる</li><li>人・箱・立て札の前で突進を押すと、話す・あける・読む</li><li>外でじっとしていると体力がもどる。場面ごとに自動で記録</li><li>キーボード：矢印、スペースで突進、Xで薬、Pで地図</li></ul><button class="g" data-g="x">わかった</button></div>`,title);
function title(){P=null;RT.bgm(null);say('');$('tt').hidden=false;for(const k of['lv','go','po'])$(k).textContent='-';RT.show(`<div class="p">${has()?`<button class="g" data-g="c">つづきから（レベル${sv.lv}）</button>`:''}<button class="${has()?'n':'g'}" data-g="n">はじめから</button><div class="two"><button class="n" data-g="h">遊びかた</button><button class="n" data-g="m">音：${opt.mute?'切':'入'}</button></div></div>`,k=>{if(k==='h')how();else if(k==='m'){opt.mute=!opt.mute;RT.setMute(opt.mute);RT.save(KEY+'-o',opt);title()}else if(k==='n'&&has())RT.show('<div class="p"><h2>はじめから？</h2><p>いまの冒険の記録は、消えます。</p><button class="g" data-g="b">やめる</button><button class="n" data-g="y">はじめから遊ぶ</button></div>',q=>q==='y'?begin(1):title());else begin(k==='n')},'ti')}
function begin(nw){$('tt').hidden=true;P=JSON.parse(JSON.stringify(nw?NEWS:{...NEWS,...sv}));S={dir:0};if(nw){P.m='w';P.sx=P.sy=2;P.x=120;P.y=104;enter();RT.show('<div class="p"><h2>灯守りの子</h2><p>大灯台の火が、ある夜、三つに割れて飛びちった。</p><p>明かりをなくした島に、影の城がそびえ、朝はすこしずつ遅くなっていく。</p><p>きみは灯守りの子。ランタンをひとつ持って、村を出る。</p><button class="g" data-g="x">はじめる</button></div>',()=>{RT.hide();say('まずは左上の長老と話そう（前に立って突進）',260)})}else{if(P.hp<=0)P.hp=mhp();enter();RT.hide()}}
RT.mute=opt.mute;$('pa').textContent='地図';$('pa').onclick=menu;
RT.init({w:240,h:208,pad:'dp',btn:[['b','薬'],['a','突進']],step,draw,onhide:menu});title();
window.T={get P(){return P},set P(v){P=v},get M(){return M},get S(){return S},gen,enter,begin,solid,DG,WORLD,HID,mhp,atk,def,talk,NEWS};
}
