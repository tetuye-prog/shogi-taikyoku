// 氷あかりの釣り小屋：きまり（画面なし）。step(s,dt,hold) だけで進む
{
const {LK,F,UP,BT}=KD,ID=Object.keys(F),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=s=>{s.sd=(s.sd*48271+11)%2147483647;return s.sd/2147483647},rr=(s,a,b)=>a+(b-a)*rng(s);
const inLake=l=>ID.filter(k=>F[k][1]===l),HW=170; // 水の幅は左右170
function spawn(s,k,first){const f=F[k],D=s.D,y=(f[3]+(f[4]-f[3])*rng(s))*(D-60)+40,u=Math.pow(rng(s),s.sky===3?.6:1.35),cm=f[5]+(f[6]-f[5])*u,dir=rng(s)<.5?-1:1;
 return{k,cl:f[2],cm:Math.round(cm*10)/10,p:f[7]*(.86+.28*u),x:first?rr(s,-HW,HW):-dir*(HW+40),y,hy:y,dir,v:rr(s,14,30)*(s.sky===1?1.3:1)*(f[2]>2?.8:1),st:0,in:0,cd:rr(s,0,1),ph:rng(s)*7}}
function newNight(l,up,seed,sky=0,en=0,bt=0){const s={l,bt,B:BT[bt]||BT[0],fl:0,D:LK[l].d,up:{...up},sd:(seed*7919+13)%2147483600+1,sky,t:0,en,T:en?50+6*(up.abura||0):90+12*(up.abura||0),y:70,vy:0,hold:0,sw:[],hs:0,fs:0,bs:0,hk:null,ten:0,slk:0,re:0,fish:[],got:[],ev:[],yen:0,snap:0,end:0,nt:0};
 const pool=inLake(l),n=11+l+(sky===1?4:0);s.pool=pool;for(let i=0;i<n;i++)s.fish.push(spawn(s,want(s),1));s.fish.push(spawn(s,pool.find(k=>F[k][2]===4),1));return s}
// 小さい魚ほど多い。大きな影の夜は3段目がふえる
function want(s){const w=s.pool.filter(k=>F[k][2]<4),q=w.map(k=>[0,3,2.3,s.sky===3?2.4:1.1][F[k][2]]);let x=rng(s)*q.reduce((a,b)=>a+b),i=0;while(x>=q[i]){x-=q[i];i++}return w[i]}
const LS=s=>1+.42*(s.up.ito||0),RS=s=>112*(1+.17*(s.up.maki||0)),SEE=s=>(s.sky===2?1.25:1)*(120+22*(s.up.hi||0)),WIN=s=>.75+.22*(s.up.hari||0);
const mult=(n,b)=>1+(b?.8:.6)*n;
function price(s,f,ch){const q=F[f.k],mid=(q[5]+q[6])/2;return Math.round(q[9]*Math.pow(f.cm/mid,1.3)*mult(ch,s.B.big)*(s.sky===4?1.2:1)/5)*5}
// いまのえさの動き
function mood(s){const jig=s.sw.filter(t=>s.t-t<1.5).length;if(s.y>=s.D-26&&s.bs>.5)return'bot';if(jig>=3)return'jig';if(s.hold&&s.hs>.45)return'up';if(!s.hold&&s.fs>.35)return'fall';return''}
function hook(s,f,ch){s.fish=s.fish.filter(q=>q!==f);s.hk={...f,ch,sta:1,run:0,tm:rr(s,.5,.9),st:9};s.ten=Math.max(.32,ch?.42:.32);s.slk=0;s.bite=null}
function step(s,dt,hold){if(s.end)return;s.t+=dt;if(hold&&!s.hold)s.sw.push(s.t);const press=hold&&!s.hold;s.hold=hold?1:0;if(hold){s.hs+=dt;s.fs=0}else{s.fs+=dt;s.hs=0}if(s.sw.length>8)s.sw.shift();
 if(s.t>=s.T&&!s.hk||s.t>=s.T+(s.hk?.cl===4?45:20)){s.end=1;s.ev.push({k:'end'});return}
 const D=s.D-20;s.fl=s.l===4?34*Math.sin(s.t*.32+s.sd%7):0; // 雪どけ川の流れ
 if(s.re>0){s.re-=dt;if(s.re<=0){s.y=40;s.vy=0;s.ev.push({k:'ready'})}} // 糸を結び直す
 else if(!s.hk){const to=hold?-RS(s)*1.05*s.B.w:s.B.f;s.vy+=(to-s.vy)*Math.min(1,dt*7);s.y=clamp(s.y+s.vy*dt,30,D);s.bs=s.y>=D-6&&!hold?s.bs+dt:0;
  if(s.bite){const b=s.bite;b.w-=dt;if(press||hold&&b.f.like==='up'){hook(s,b.f,0);s.ev.push({k:'hook',f:s.hk})}else if(b.w<=0){b.f.st=3;b.f.cd=2.5;b.f.dir=b.f.x<0?-1:1;s.bite=null;s.ev.push({k:'miss'})}}}
 else fight(s,dt,hold,D);
 swim(s,dt);
 if(s.fish.length<12+s.l+(s.sky===1?4:0)){s.nt+=dt;if(s.nt>1.6){s.nt=0;const nu=s.pool.find(k=>F[k][2]===4);s.fish.push(spawn(s,s.fish.some(f=>f.k===nu)||s.hk?.k===nu||s.got.some(g=>g.k===nu)?want(s):nu))}}}
function fight(s,dt,hold,D){const h=s.hk,ls=LS(s),p=h.p/ls*(s.en?1+s.t/260:1);h.tm-=dt;if(h.tm<=0){h.run=h.run||h.sta<=0?0:1;h.tm=h.run?rr(s,.75,1.45):rr(s,1.1,2.1)+(1-h.sta)*.9;if(h.run)s.ev.push({k:'run'})}
 if(hold){s.ten+=(h.run?.62+p*.5:.08+p*.31)*dt;s.y-=RS(s)*(h.run?.12:clamp(1.12-p*.3,.45,1))*dt}else{s.ten-=(h.run?.55:1.25)*dt;s.y+=(h.run?46+26*h.p:5)*dt}
 h.sta=Math.max(0,h.sta-(h.run?(s.ten>.3?.3:.17):.035)*dt/Math.sqrt(h.p));s.y=clamp(s.y,0,D);
 h.tell=!h.run&&h.sta>0&&h.tm<.4;if(s.ten<=0){s.ten=0;s.slk+=dt}else s.slk=Math.max(0,s.slk-dt*2);
 if(s.ten>=1){s.snap++;s.re=2.2;s.ev.push({k:'snap',f:h});s.hk=null;return}
 if(s.slk>1.5+.5*(s.up.hari||0)){s.ev.push({k:'off',f:h});s.hk=null;s.slk=0;s.y=Math.max(40,s.y);return}
 if(s.y<=6){const v=price(s,h,h.ch);s.got.push({k:h.k,cm:h.cm,ch:h.ch,v});s.yen+=v;s.ev.push({k:'land',f:h,v,ch:h.ch});s.hk=null;s.y=34;s.vy=60;if(s.en)s.T+=[0,4,7,12,20][h.cl]+3*h.ch}}
function swim(s,dt){const m=mood(s),see=SEE(s),live=s.hk;for(const f of s.fish){const q=F[f.k],like=f.like??=q[8],_=s.fl&&!(s.bite&&s.bite.f===f)?f.x=clamp(f.x+s.fl*dt,-HW-60,HW+60):0,dx=-f.x,dy=s.y-f.y,d=Math.hypot(dx,dy*1.15);f.cd-=dt;
  // 大きな魚は、糸にかかった魚を見つけると食いつきに来る
  if(live&&(f.cl===live.cl+1||f.cl===4&&live.cl>=2)&&s.y>50){const R=see*(f.cl===4?2.3:1.35);if(f.st!==5&&d<R&&f.cd<=0){f.in+=dt*(live.run?1.5:1);if(f.in>(f.cl===4?1.1:.8)){f.st=5;f.in=0;f.cs=0;s.ev.push({k:'chase',f})}}
   if(f.st===5){f.cs+=dt;const v=(f.cl===4?98:112)+18*s.l,a=Math.max(1,Math.hypot(dx,dy));f.x+=dx/a*v*dt;f.y+=dy/a*v*dt;f.dir=dx>0?1:-1;if(a<20){const ch=live.ch+1,o=live;hook(s,f,ch);s.hk.bait=o.k;s.ev.push({k:'eat',f:s.hk,o,ch});return}if(f.cs>5.5||d>R*1.7){f.st=0;f.cd=2.5;f.in=0;s.ev.push({k:'gave'})}continue}}
  else if(f.st===5){f.st=0;f.cd=2;f.in=0}
  if(s.bite&&s.bite.f===f){f.x+=(dx-(f.dir>0?16:-16))*Math.min(1,dt*9);f.y+=dy*Math.min(1,dt*9);continue}
  if(!live&&s.re<=0&&like!=='live'&&!(s.B.big&&f.cl===1)&&f.st!==3&&f.cd<=0&&d<see&&!s.bite){const ok=m===like;f.st=1;f.in=clamp(f.in+dt*(ok?(like==='bot'?.75:1.05)*(s.B.r[like]||1):m?-.22:-.08),0,1);const gap=26+(1-f.in)*46,a=Math.max(1,Math.hypot(dx,dy)),sp=ok?Math.max(64,Math.abs(s.vy)*.98):22;if(a>gap){f.x+=dx/a*sp*dt;f.y+=dy/a*sp*dt}f.dir=dx>0?1:-1;
   if(f.in>=1&&a<62){f.st=2;f.in=0;s.bite={f,w:WIN(s)};s.ev.push({k:'bite',f})}continue}
  if(f.st===1){f.st=0;f.in*=.5}if(f.st===3&&f.cd<=0)f.st=0;
  f.x+=f.dir*f.v*(f.st===3?3.4:1)*dt;f.y+=(f.hy-f.y)*dt*.4+Math.sin(s.t*1.3+f.ph)*4*dt;f.in=Math.max(0,f.in-dt*.2);if(f.x>HW+46){f.dir=-1}else if(f.x<-HW-46){f.dir=1}}}
self.KR={newNight,step,mood,price,inLake,LS,RS,SEE,WIN,mult,HW,rng};
}
