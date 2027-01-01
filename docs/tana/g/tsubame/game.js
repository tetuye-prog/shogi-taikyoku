'use strict';
// 銀翼ツバメ：空は「機銃」（自動）、地上は「投下」。5つの空、それぞれ最後に空中砦
{
const KEY='tsubame-v1',W=216,H=288,R=Math.random;let sv=RT.load(KEY,{hi:0,lv:1,open:1,mute:false,cl:0,best:{}});const keep=()=>RT.save(KEY,sv);
const AREA=[
 {n:'川ぞいの森',len:2300,sea:.33,c:['#1858a8','#2878c8','#e0c878','#58a838','#388028','#205818'],boss:0},
 {n:'珊瑚の島々',len:2500,sea:.55,c:['#0878a0','#18a8c0','#f8e8a0','#78c048','#489838','#286828'],boss:1},
 {n:'赤い岩の谷',len:2700,sea:.22,c:['#a04820','#b86030','#d88848','#c07038','#904828','#602818'],boss:2},
 {n:'氷の原',len:2900,sea:.4,c:['#3068a0','#5090c0','#a8d8f0','#e8f4f8','#c0d8e8','#88a8c8'],boss:3},
 {n:'夜の大空港',len:3100,sea:.3,c:['#101038','#181850','#484878','#282858','#383868','#585890'],boss:4}];
const LV=[{n:'のんびり',s:.72,f:.55,l:5},{n:'ふつう',s:1,f:1,l:3},{n:'手ごわい',s:1.25,f:1.5,l:3}];
// ---- 絵（左半分だけ）
const P={w:'#f8f8f8',g:'#b0b8c8',d:'#606880',k:'#202838',r:'#e83828',o:'#f89830',y:'#f8e038',b:'#3868e8',c:'#58d8f8',n:'#38a848',p:'#c850c8',t:'#a87038'};
const S={me:['.......w','.......w','......wg','......wg','......rw','.....wwc','.....wgc','.....wgb','..w.wwgg','.wwwwwgg','wwgggwgd','wgd..wgd','gd...wgd','.....wwd','....wdgr','....d..o'],
 bee:['......yk','.....yyk','..cc.yrr','.cccckyy','cccwckkk','.ccwckyy','..cc.kkk','.....kyy','......kk','.......y'],
 kite:['.......r','......rr','.....rrw','....rrww','...rrwwb','..rrwwbb','.rrrwwbb','...rrwwb','....orww','.....orr','......or','.......o'],
 top:['.....ggg','...ggwww','..gwwddd','.gwdrrrd','.gwdryyr','gwddryyr','.gwdrrrd','..gwwddd','...ggwww','.....ggg'],
 big:['......ddgg','....ddgggg','...dggwwww','..dggwrrrr','.dggwwryyy','dgggwwryyy','dkggwwrrrr','dkkgggwwww','.kkkgggggg','..kddkkggg','...oo.kkdd','......k.oo'],
 gun:['....dddd','..ddgggg','.dggwwww','.dgwkkkk','dggwkrrr','dggwkrry','dggwkrrr','.dgwkkkk','.dggwwww','..ddgggg','....dddd'],
 car:['..kkkkkk','.kttttty','.ktwwwwt','.kkttttt','..kttkkk','..kttkrr','..kttkkk','.kkttttt','.ktttttt','..kkkkkk'],
 dome:['....wwww','..wwcccc','.wcccwww','wcccwwcc','wccccccc','wbcccccc','wbbccccc','.dbbbbbb','..dddddd'],
 box:['..kkkkkk','.kyyyyyy','kyoooooo','kyowwwww','kyowrrrr','kyowrrww','kyowrrww','kyowrrrr','kyoowwww','kyyooooo','.kkyyyyy','...kkkkk']};
const I={};for(const k in S)I[k]=RT.spr(S[k],P,1);I.meL=document.createElement('canvas');
const white={};for(const k in I)if(I[k].width>0)white[k]=RT.tint(I[k],'#fff');
const TY={bee:{hp:1,v:30},kite:{hp:1,v:50},top:{hp:2,v:80},big:{hp:7,v:300},gun:{g:1,hp:1,v:100},car:{g:1,hp:1,v:150},dome:{g:1,hp:1,v:200},box:{g:1,hp:1,v:100}};
let G=null,demo=0;
// ---- 地面。2点きざみの行を、上から1行ずつ作る
const tc=document.createElement('canvas');tc.width=W;tc.height=H+16;const tx=tc.getContext('2d'),col=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
let rowTop=null,pal=null,sd=0,an=0;
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(sd,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296},sm=t=>t*t*(3-2*t);
const vn=(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=sm(x-a),v=sm(y-b);return(h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-v)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*v};
const height=(x,y)=>{let h=vn(x/46,y/52)*.62+vn(x/17+9,y/19)*.27+vn(x/6,y/6+50)*.11;if(an===0||an===2){const rv=54+Math.sin(y/38)*22+Math.sin(y/90+1)*16;h=Math.min(h+.06,.12+Math.abs(x-rv)/26)}return h};
function row(ry){const im=tx.createImageData(W,2),d=im.data,A=AREA[an],s=A.sea;for(let x=0;x<W/2;x++){const h=height(x,ry),f=(x+ry)%2*.025,q=h+f;let c=q<s-.1?0:q<s?1:q<s+.05?2:q<s+.22?3:q<s+.34?4:5;
  if(an===4&&c>=3){if(x%27<2||ry%34<2)c=2;if((x%27===0&&ry%5===0)||(ry%34===0&&x%5===0))c=9}
  if(an===0&&c===3){const u=(x+ry*2)%40;if(vn(x/20+70,ry/20)>.66&&ry%4<2)c=8}
  const p=c===9?[248,216,88]:c===8?[200,176,72]:pal[c];for(let j=0;j<2;j++)for(let i=0;i<2;i++){const k=(j*W+x*2+i)*4;d[k]=p[0];d[k+1]=p[1];d[k+2]=p[2];d[k+3]=255}}
 tx.putImageData(im,0,(((-ry*2)%tc.height)+tc.height)%tc.height)}
function ground(y){const t=Math.floor((y+H)/2)+2;if(rowTop===null||t-rowTop>160)rowTop=t-Math.ceil(H/2)-6;while(rowTop<t){rowTop++;row(rowTop)}}
const landAt=(x,sy)=>height(x/2,(G.y+H-sy)/2)>AREA[an].sea+.02;
function area(i){an=i;sd=i*37+5;pal=AREA[i].c.map(col);rowTop=null}
// ---- 出てくる順番。y（進んだ長さ）で決まる
function plan(i){const r=RT.rng(i*91+7),L=[],len=AREA[i].len;let y=120;const wave=(t,n,o={})=>L.push({y,t,n,...o});
 const air=[['bee','bee','kite'],['bee','kite','top'],['kite','top','bee','big'],['top','kite','big','bee'],['big','top','kite','bee']][i];
 let k=0;while(y<len-170){const t=air[k%air.length];wave(t,t==='big'?1+(i>3?1:0):t==='top'?4:5+Math.min(3,i),{x:30+r()*(W-60),s:r()<.5?-1:1});y+=70+r()*40-i*4;
  const n=1+Math.floor(r()*2.2+i*.25);for(let j=0;j<n;j++)L.push({y:y+r()*50,t:r()<.5+i*.05?'gun':r()<.5?'car':'dome',n:1,x:20+r()*(W-40),g:1});k++;if(k%4===1)L.push({y:y+20,t:'box',n:1,x:40+r()*(W-80),g:1})}
 return L.sort((a,b)=>a.y-b.y)}
function start(i,keepS){area(i);const l=LV[sv.lv];G={i,y:0,x:W/2,py:H-70,pl:plan(i),pi:0,e:[],b:[],s:[],q:[],ex:[],it:[],bomb:null,inv:120,cd:0,life:keepS?G.life:l.l,sc:keepS?G.sc:0,next:keepS?G.next:20000,rf:keepS?G.rf:0,sp:keepS?G.sp:0,sh:keepS?G.sh:0,boss:null,msg:120,dead:0,clr:0,ch:0,cont:keepS?G.cont:0};demo=0;ground(0);RT.hide();RT.bgm(BG[i%2]);hud()}
const BG=[{d:.13,p:['e4 - b4 - a4 g4 a4 - e4 - g4 - a4 b4 d5 - e4 - b4 - a4 g4 e4 - d4 - e4 - g4 - - -','e2 e2 e3 e2 e2 e2 e3 e2 c2 c2 c3 c2 d2 d2 d3 d2']},{d:.12,p:['a4 - c5 - e5 - d5 c5 b4 - g4 - b4 - - - a4 - c5 - f5 - e5 d5 e5 - - - b4 - - -','a2 a3 a2 a3 f2 f3 f2 f3 g2 g3 g2 g3 e2 e3 e2 e3']}],BOSS={d:.11,p:['a3 a3 - c4 a3 - d4 - a3 a3 - c4 a3 - d#4 d4 a3 a3 - c4 a3 - e4 - d#4 - d4 - c4 - g#3 -','a2 - a2 a2 - a2 - a2 f2 - f2 f2 e2 - e2 e2']};
function hud(){$('sc').textContent=G?G.sc:sv.hi;$('lf').textContent=G?'▲'.repeat(Math.max(0,Math.min(6,G.life-1)))||'0':'';$('ar').textContent=G?G.i+1:'-'}
function add(n){G.sc+=n;if(G.sc>=G.next){G.life++;G.next+=40000;RT.sfx([['',0],[880,.08],[1108,.08],[1318,.08],[1760,.2]].slice(1));G.say='一機ふえた';G.sayT=90}hud()}
function boom(x,y,n=10,c='#f89830'){for(let i=0;i<n;i++){const a=R()*6.3,v=.4+R()*1.8;G.ex.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:18+R()*16,c:i%3?c:'#fff'})}G.ex.push({x,y,r:3,t:14,ring:1})}
function shoot(x,y,a,v){if(y>G.py-26&&Math.abs(x-G.x)<40)return;G.b.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v})}
const aim=e=>Math.atan2(G.py-e.y,G.x-e.x);
function spawn(w){const l=LV[sv.lv],t=TY[w.t];for(let j=0;j<w.n;j++){const e={t:w.t,hp:t.hp+(w.t==='big'?G.i:0),a:0,d:j*13,s:w.s||1,g:t.g,x:w.x,y:-14,bx:w.x};if(t.g){let x=w.x;if(w.t!=='box')for(let k=0;k<12&&!landAt(x,-14);k++)x=(x+29)%(W-30)+12;e.x=x;e.cd=50+R()*80}
 else if(w.t==='top'){e.bx=(w.s>0?0:W);e.y=30+j*18;e.x=w.s>0?-14-j*18:W+14+j*18;e.d=0}else if(w.t==='big'){e.bx=w.n>1?(j?W*.7:W*.3):w.x;e.x=e.bx;e.d=j*60}G.e.push(e)}}
function boss(){const i=G.i,B={x:W/2,y:-60,hp:22+i*7,core:0,a:0,g:[]};const pos=[[[-38,8],[38,8],[-20,-20],[20,-20]],[[-52,0],[52,0],[-28,18],[28,18]],[[-46,-14],[46,-14],[-46,18],[46,18],[0,-26]],[[-60,6],[60,6],[-34,-18],[34,-18],[0,26]],[[-62,-8],[62,-8],[-40,22],[40,22],[-20,-26],[20,-26]]][i];B.g=pos.map(([x,y],k)=>({x,y,hp:1,cd:40+k*23}));B.max=B.hp;G.boss=B;RT.bgm(BOSS);G.say='空中砦だ！ 砲台を投下でこわせ';G.sayT=150}
function hurt(){if(G.inv>0||G.dead)return;if(G.sh){G.sh=0;G.inv=90;RT.noise(.2);boom(G.x,G.py,6,'#58d8f8');return}G.dead=70;G.life--;G.rf=Math.max(0,G.rf-1);G.sp=0;G.bomb=null;boom(G.x,G.py,26);RT.noise(.7,.3,900);RT.sfx([[400,.5,60]],'sawtooth');hud();if(navigator.vibrate)try{navigator.vibrate(60)}catch{}}
function kill(e){boom(e.x,e.y,e.t==='big'?22:9,e.g?'#f8e038':'#f89830');e.hp=0;G.ch++;add(TY[e.t].v*(1+G.i*.2)*10/10|0);RT.noise(e.g?.3:.15,.2,e.g?700:1800);if(e.t==='box'){const k=G.rf<2?'r':!G.sp?'s':!G.sh?'g':'p';G.it.push({x:e.x,y:e.y,k})}if(e.t==='big'&&R()<.4)G.it.push({x:e.x,y:e.y,k:'p'})}
const inp={dx:0,dy:0};
function step(){const g=G,l=LV[sv.lv],K=RT.keys;if(!g)return;
 if(g.msg>0)g.msg--;if(g.sayT>0)g.sayT--;if(!g.boss)g.y+=.62+g.i*.03;else g.y+=.22;ground(g.y);const sc=g.boss?.22:.62+g.i*.03;
 if(g.dead){if(--g.dead===0){if(g.life<=0)return over();g.x=W/2;g.py=H-60;g.inv=150;g.b=[]}}
 else if(!g.clr){const v=2.1;g.x+=((K.r||0)-(K.l||0))*v+inp.dx;g.py+=((K.d||0)-(K.u||0))*v+inp.dy;g.x=Math.max(9,Math.min(W-9,g.x));g.py=Math.max(96,Math.min(H-14,g.py));if(g.inv>0)g.inv--;
  if(--g.cd<=0){g.cd=[11,8,6][g.rf];g.s.push({x:g.x-3,y:g.py-9,vx:0},{x:g.x+3,y:g.py-9,vx:0});if(g.sp)g.s.push({x:g.x-6,y:g.py-4,vx:-1.1},{x:g.x+6,y:g.py-4,vx:1.1});if(RT.t%3===0)RT.sfx([[1200,.04,500]],'square',.02)}
  if((K.a||K.b||RT.hit.a)&&!g.bomb){g.bomb={x:g.x,y:g.py-82,t:26,sx:g.x,sy:g.py};RT.sfx([[900,.35,200]],'triangle',.1)}}
 inp.dx=inp.dy=0;
 if(g.bomb){const b=g.bomb;if(!g.boss)b.y+=sc;if(--b.t<=0){const r=15;boom(b.x,b.y,7,'#e0c878');RT.noise(.22,.2,600);let n=0;for(const e of g.e)if(e.g&&e.hp>0&&Math.hypot(e.x-b.x,e.y-b.y)<r+5){kill(e);n++}if(n>1){add(n*200);g.say=`まとめて ${n}つ！`;g.sayT=60}
   if(g.boss)for(const q of g.boss.g)if(q.hp>0&&Math.hypot(g.boss.x+q.x-b.x,g.boss.y+q.y-b.y)<r+5){q.hp=0;boom(b.x,b.y,16);add(500);if(g.boss.g.every(z=>z.hp<=0)){g.say='心臓がひらいた！ 機銃でうて';g.sayT=130;RT.sfx([[300,.1],[450,.1],[600,.25]])}}g.bomb=null}}
 while(g.pi<g.pl.length&&g.pl[g.pi].y<=g.y)spawn(g.pl[g.pi++]);
 if(!g.boss&&g.y>AREA[g.i].len-150&&!g.clr&&!g.e.some(e=>!e.g))boss();
 const fs=l.f*(1+g.i*.12);
 for(const e of g.e){if(e.d>0&&!e.g){e.d--;continue}e.a++;const a=e.a,s=l.s*(1+g.i*.05);
  if(e.g){e.y+=sc;if(e.t==='car'){const n=e.x+e.s*.35;if(n<12||n>W-12||!landAt(n,e.y))e.s*=-1;else e.x=n}if(e.t!=='dome'&&e.t!=='box'&&--e.cd<=0&&e.y>0&&e.y<H-90){e.cd=(150-g.i*10)/fs;shoot(e.x,e.y,aim(e),1.15*s)}}
  else if(e.t==='bee'){e.y+=1.35*s;e.x=e.bx+Math.sin(a/22)*38*e.s;if(a===50&&R()<.35*fs)shoot(e.x,e.y,aim(e),1.3*s)}
  else if(e.t==='kite'){if(a<48/s){e.y+=2*s;e.x+=Math.sign(g.x-e.x)*.5}else{if(a<50/s+2&&!e.f){e.f=1;if(R()<.6*fs)shoot(e.x,e.y,aim(e),1.45*s)}e.y-=.3;e.x+=(e.x<g.x?-1:1)*Math.min(2.6,(a-48/s)*.07)}}
  else if(e.t==='top'){e.x+=e.s*1.15*s;e.y+=Math.sin(a/16)*1.1+.25;if(a%80===40&&R()<.5*fs)shoot(e.x,e.y,aim(e),1.3*s)}
  else if(e.t==='big'){e.y+=e.y<54?.8:a>420?1.2:.05;e.x=e.bx+Math.sin(a/50)*26;if(a%Math.round(95/fs)===0&&e.y>10)for(let k=-1;k<2;k++)shoot(e.x,e.y+6,aim(e)+k*.33,1.15*s)}
  if(!e.g&&e.hp>0&&!g.dead&&Math.abs(e.x-g.x)<(e.t==='big'?14:10)&&Math.abs(e.y-g.py)<9){if(e.t!=='big')kill(e);hurt()}
  if(e.y>H+20||e.x<-90||e.x>W+90||e.y<-40&&a>20)e.hp=-1}
 const B=g.boss;if(B&&!B.end){B.a++;B.y+=(66-B.y)*.02;B.x=W/2+Math.sin(B.a/80)*(18+g.i*4);const open=B.g.every(q=>q.hp<=0),s=l.s;B.core=Math.min(20,B.core+(open?1:0));
  for(const q of B.g)if(q.hp>0&&--q.cd<=0&&B.y>20){q.cd=(125-g.i*9)/fs;shoot(B.x+q.x,B.y+q.y,Math.atan2(g.py-B.y-q.y,g.x-B.x-q.x),1.2*s)}
  if(open){const a=B.a,m=g.i%3;if(m===0&&a%Math.round(70/fs)===0)for(let k=-2;k<3;k++)shoot(B.x,B.y+8,Math.PI/2+k*.34,1.2*s);if(m===1&&a%Math.round(13/fs)===0)shoot(B.x,B.y+8,Math.PI/2+Math.sin(a/26)*1.1,1.25*s);if(m===2&&a%Math.round(95/fs)===0)for(let k=0;k<10;k++)shoot(B.x,B.y,k*.628+a*.01,1.05*s);if(g.i===4&&a%110===50)shoot(B.x,B.y+8,Math.atan2(g.py-B.y,g.x-B.x),1.8*s)}
  if(Math.abs(g.x-B.x)<30&&Math.abs(g.py-B.y)<18)hurt()}
 for(const s of g.s){s.y-=5.2;s.x+=s.vx;if(B&&!B.end&&Math.abs(s.x-B.x)<12&&Math.abs(s.y-B.y)<12){s.y=-99;if(B.core>=20){B.hp--;B.fl=4;add(10);if(B.hp<=0){B.end=110;g.b=[];add(3000+g.i*1000);g.clr=1}}else if(RT.t%4===0)RT.sfx([[2000,.02]],'square',.02)}
  for(const e of g.e)if(!e.g&&e.hp>0&&e.d<=0&&Math.abs(s.x-e.x)<(e.t==='big'?14:10)&&Math.abs(s.y-e.y)<9){s.y=-99;e.hp--;e.fl=3;if(e.hp<=0)kill(e);break}}
 if(B?.end){B.end--;if(B.end%8===0){boom(B.x+R()*90-45,B.y+R()*50-25,12);RT.noise(.3,.25,600)}if(B.end===1)return clear()}
 for(const b of g.b){b.x+=b.vx;b.y+=b.vy;if(!g.dead&&Math.abs(b.x-g.x)<4&&Math.abs(b.y-g.py)<5){b.y=999;hurt()}}
 for(const t of g.it){t.y+=.7;if(!g.dead&&Math.hypot(t.x-g.x,t.y-g.py)<16){t.y=999;RT.sfx([[660,.06],[880,.06],[1320,.12]]);if(t.k==='r'&&g.rf<2)g.rf++;else if(t.k==='s')g.sp=1;else if(t.k==='g')g.sh=1;else add(1000);g.say={r:'連射',s:'扇うち',g:'盾',p:'1000点'}[t.k];g.sayT=70}}
 for(const p of g.ex){p.t--;if(p.ring)p.r+=1.2;else{p.x+=p.vx;p.y+=p.vy}}
 g.e=g.e.filter(e=>e.hp>0);g.s=g.s.filter(s=>s.y>-10);g.b=g.b.filter(b=>b.y<H+6&&b.y>-6&&b.x>-6&&b.x<W+6);g.it=g.it.filter(t=>t.y<H+10);g.ex=g.ex.filter(p=>p.t>0)}
function draw(x){if(!G||demo){if(!G){area(0);G={i:0,y:0};demo=1}G.y+=.5;ground(G.y)}
 const o=(((-rowTop*2)%tc.height)+tc.height)%tc.height,sh=(rowTop*2-(G.y+H)),y0=-Math.round(sh);x.drawImage(tc,0,o,W,tc.height-o,0,y0,W,tc.height-o);if(o)x.drawImage(tc,0,0,W,o,0,y0+tc.height-o,W,o);if(demo)return;
 const g=G,d=(im,a,b)=>x.drawImage(im,Math.round(a-im.width/2),Math.round(b-im.height/2)),t=RT.t;
 for(const e of g.e)if(e.g){d(I[e.t],e.x,e.y);if(e.t==='box'&&t%40<8)d(white.box,e.x,e.y)}
 // 砦
 const B=g.boss;if(B&&(!B.end||B.end%4<2)){const X=Math.round(B.x),Y=Math.round(B.y),w=56+g.i*5;x.fillStyle='#0006';x.fillRect(X-w+10,Y-22,w*2,60);for(const[m,c]of[[0,'#303848'],[3,'#8890a8'],[6,'#586078']]){x.fillStyle=c;x.beginPath();x.moveTo(X-w+m,Y-10+m/2);x.lineTo(X-26,Y-36+m);x.lineTo(X+26,Y-36+m);x.lineTo(X+w-m,Y-10+m/2);x.lineTo(X+w-m,Y+20-m/2);x.lineTo(X+22,Y+36-m);x.lineTo(X-22,Y+36-m);x.lineTo(X-w+m,Y+20-m/2);x.fill()}x.fillStyle='#8890a8';for(let k=-w+12;k<w-8;k+=9)x.fillRect(X+k,Y-1,6,2);x.fillStyle=AREA[g.i].c[2];x.fillRect(X-22,Y-26,44,3);x.fillRect(X-16,Y+25,32,3);
  x.fillStyle='#202838';x.fillRect(X-12,Y-12,24,24);const c=Math.round(B.core*.5);x.fillStyle=B.fl>0?'#fff':t%20<10?'#e83828':'#f89830';x.fillRect(X-c,Y-9,c*2,18);if(c<10){x.fillStyle='#b0b8c8';x.fillRect(X-10,Y-10,10-c,20);x.fillRect(X+c,Y-10,10-c,20)}if(B.fl>0)B.fl--;
  for(const q of B.g){if(q.hp>0)d(I.gun,X+q.x,Y+q.y);else{x.fillStyle='#202838';x.fillRect(X+q.x-5,Y+q.y-5,10,10);x.fillStyle='#f89830';if(t%16<8)x.fillRect(X+q.x-2,Y+q.y-3,4,4)}}}
 for(const e of g.e)if(!e.g&&!(e.d>0)){x.globalAlpha=.3;d(RT.sh?.[e.t]||(RT.sh=RT.sh||{},RT.sh[e.t]=RT.tint(I[e.t],'#000')),e.x+9,e.y+12);x.globalAlpha=1;d(e.fl>0?white[e.t]:I[e.t],e.x,e.y);if(e.fl>0)e.fl--}
 for(const q of g.it){x.fillStyle='#fff';x.fillRect(q.x-7|0,q.y-7|0,14,14);x.fillStyle={r:'#e83828',s:'#3868e8',g:'#38a848',p:'#f89830'}[q.k];x.fillRect(q.x-6|0,q.y-6|0,12,12);x.fillStyle='#fff';x.font='10px DotGothic16,sans-serif';x.textAlign='center';x.fillText({r:'連',s:'扇',g:'盾',p:'金'}[q.k],q.x|0,(q.y|0)+4)}
 x.fillStyle='#f8f8a0';for(const s of g.s)x.fillRect(s.x-1|0,s.y-4|0,2,7);
 if(!g.dead){const near=g.e.some(e=>e.g&&Math.hypot(e.x-g.x,e.y-g.py+82)<17)||B&&B.g.some(q=>q.hp>0&&Math.hypot(B.x+q.x-g.x,B.y+q.y-g.py+82)<17),sx=Math.round(g.x),sy=Math.round(g.py-82);x.fillStyle=near?'#f83838':'#58d8f8';for(const[a,b,w,h]of[[-8,-8,5,2],[-8,-8,2,5],[4,-8,5,2],[7,-8,2,5],[-8,7,5,2],[-8,4,2,5],[4,7,5,2],[7,4,2,5]])x.fillRect(sx+a,sy+b,w,h);if(near)x.fillRect(sx-1,sy-1,3,3);
  if(g.clr)g.py-=.8;if(!(g.inv%8>3)){x.globalAlpha=.3;d(RT.sh?.me||(RT.sh=RT.sh||{},RT.sh.me=RT.tint(I.me,'#000')),g.x+11,g.py+15);x.globalAlpha=1;d(I.me,g.x,g.py);if(t%6<3){x.fillStyle='#f89830';x.fillRect(g.x-1|0,g.py+8|0,2,4)}if(g.sh){x.strokeStyle=t%10<5?'#58d8f8':'#fff';x.beginPath();x.arc(g.x,g.py,13,0,7);x.stroke()}}}
 if(g.bomb){const b=g.bomb,k=1-b.t/26,a=b.sx+(b.x-b.sx)*k,c=b.sy+(b.y-b.sy)*k,r=b.t>13?3:2;x.fillStyle='#fff';x.fillRect(a-r|0,c-r|0,r*2,r*2);x.fillStyle='#e83828';x.fillRect(b.x-1|0,b.y-1|0,3,3)}
 for(const b of g.b){const c=t%8<4;x.fillStyle=c?'#f83838':'#fff';x.fillRect(b.x-3|0,b.y-3|0,6,6);x.fillStyle=c?'#fff':'#f83838';x.fillRect(b.x-1|0,b.y-1|0,3,3)}
 for(const p of g.ex){if(p.ring){x.strokeStyle='#fff';x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.stroke()}else{x.fillStyle=p.c;x.fillRect(p.x|0,p.y|0,2,2)}}
 const tx2=(s,y,z=14)=>{x.font=z+'px DotGothic16,sans-serif';x.textAlign='center';x.fillStyle='#000';x.fillText(s,W/2+1,y+1);x.fillStyle='#fff';x.fillText(s,W/2,y)};
 if(g.msg>0){tx2(`第${g.i+1}の空`,110,12);tx2(AREA[g.i].n,130,18)}else if(g.sayT>0)tx2(g.say,150,12)}
const hiS=()=>{if(G.sc>sv.hi){sv.hi=G.sc;keep();return 1}keep();return 0};
function clear(){const i=G.i;sv.open=Math.max(sv.open,Math.min(5,i+2));const n=hiS();RT.bgm(null);RT.sfx([[523,.12],[659,.12],[784,.12],[1046,.3]]);if(i===4){sv.cl++;keep();RT.show(`<div class="p"><h2>五つの空を飛びきった！</h2><p>最後の砦が雲の下へしずみ、朝日が滑走路をてらす。銀のツバメは、ゆっくりと車輪をおろした。</p><p>${G.sc}点${n?'　最高記録！':''}</p><button class="g" data-g="t">題名へ</button></div>`,title)}
 else RT.show(`<div class="p"><h2>第${i+1}の空をぬけた</h2><p>${G.sc}点${n?'　最高記録！':''}<br>次は「${AREA[i+1].n}」</p><button class="g" data-g="n">次の空へ</button><button class="n" data-g="t">題名へもどる</button></div>`,k=>k==='n'?start(i+1,1):title())}
function over(){const n=hiS();RT.bgm(null);RT.sfx([[440,.2],[370,.2],[311,.2],[220,.5]],'triangle',.15);RT.show(`<div class="p"><h2>おつかれさま</h2><p>第${G.i+1}の空「${AREA[G.i].n}」まで<br>${G.sc}点${n?'　最高記録！':`（最高 ${sv.hi}点）`}</p><p>ヒント：${['敵の弾は、よく見ると小さい。動きまわるより、少しだけよける。','地上の敵は、照準が赤くなったら投下。','黄色い箱は地上の補給箱。投下でこわすと部品がとれる。','砦は、砲台をぜんぶ投下でこわすと、心臓がひらく。'][R()*4|0]}</p><button class="g" data-g="c">この空から、もう一度</button><button class="n" data-g="t">題名へ</button></div>`,k=>{if(k==='c')start(G.i);else title()})}
function how(){RT.show(`<div class="p"><h2>遊びかた</h2><ul><li>画面のどこでも、<b>指をすべらせると</b>ツバメ号が動く。機銃は自動</li><li>空の敵は機銃、<b>地上の敵は「投下」</b>。前に出ている照準が赤くなったら押す</li><li>黄色い箱を投下でこわすと、連射・扇うち・盾</li><li>空の終わりに空中砦。砲台をぜんぶ投下でこわすと心臓がひらく</li><li>キーボード：矢印で移動、スペースで投下、Pで休む</li></ul><button class="g" data-g="x">わかった</button></div>`,title)}
function title(){G=null;demo=0;RT.bgm(null);hud();$('tt').hidden=false;const s=()=>RT.show(`<div class="p"><div class="three">${LV.map((l,i)=>`<button class="n ${sv.lv===i?'sel':''}" data-g="l${i}">${l.n}</button>`).join('')}</div><button class="g" data-g="0">飛びたつ</button>${sv.open>1?`<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px">${AREA.slice(1).map((a,i)=>`<button class="n" data-g="${i+1}" ${i+2>sv.open?'disabled':''}>${i+2}の空</button>`).join('')}</div>`:''}<div class="two"><button class="n" data-g="h">遊びかた</button><button class="n" data-g="m">音：${sv.mute?'切':'入'}</button></div></div>`,k=>{if(k[0]==='l'){sv.lv=+k[1];keep();s()}else if(k==='h')how();else if(k==='m'){sv.mute=!sv.mute;RT.setMute(sv.mute);keep();s()}else{$('tt').hidden=true;G=null;start(+k)}},'ti');s()}
function pause(){if(!G||demo||!$('o').hidden)return;RT.show(`<div class="p"><h2>ひとやすみ</h2><button class="g" data-g="r">つづける</button><button class="n" data-g="m">音：${sv.mute?'切':'入'}</button><button class="n" data-g="t">題名へ</button></div>`,k=>{if(k==='r')RT.hide();else if(k==='t'){hiS();title()}else{sv.mute=!sv.mute;RT.setMute(sv.mute);keep();$('o').hidden=true;pause()}})}
RT.mute=sv.mute;$('pa').onclick=pause;
RT.init({w:W,h:H,btn:[['a','投下']],step,draw,onhide:pause});
// 指をすべらせて動かす（画面と、下の空いた所のどちらでも）
{let id=null,lx=0,ly=0;const A=$('a');A.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;id=e.pointerId;lx=e.clientX;ly=e.clientY;RT.wake()});addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const s=W/$('c').clientWidth*1.15;inp.dx+=(e.clientX-lx)*s;inp.dy+=(e.clientY-ly)*s;lx=e.clientX;ly=e.clientY});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(e.pointerId===id)id=null})}
title();window.T={get G(){return G},sv,start,AREA,step,W,H,setLv(n){sv.lv=n}};
}
