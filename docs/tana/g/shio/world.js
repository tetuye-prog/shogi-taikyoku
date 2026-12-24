// 汐鳴シティの地形・道路・建物。1ます80m、12×12ます。x=東、z=南、y=上。道は x=i*80 と z=j*80
{
const T=THREE,N=12,P=80,CITY=N*P;
const MAP=["HHSSHHMMHHBB","HHSSHMMMMHBB","OOHHMMMDMMBF","OOOMMDDDDMMB","OOOMDDDDDMMB","OOMMDPPDDMMB","OOMMDPPDDMMB","OOMMDDTDDMMB","MOMMMDDDMMMB","WMMMMMMMMMBB","WWWMMMMMLWWB","WWWWWWWWWWWW"];
const dist=(i,j)=>MAP[Math.max(0,Math.min(11,j))][Math.max(0,Math.min(11,i))];
// 乱数（毎回おなじ街になる）
let sd=20261224;const rnd=()=>{sd=sd*1664525+1013904223>>>0;return sd/4294967296},rr=(a,b)=>a+(b-a)*rnd(),pick=a=>a[rnd()*a.length|0];
// ---- 道のつながり。V(i,j)=たて道 (i,j)-(i,j+1)　H(i,j)=よこ道 (i,j)-(i+1,j)
const NOV=new Set(['3,0','3,1','6,5','6,6','10,6','2,10']),NOH=new Set(['2,1','3,1','5,6','6,6','0,4','9,1']);
const V=(i,j)=>i>=0&&i<=N&&j>=0&&j<N&&!NOV.has(i+','+j),Hh=(i,j)=>i>=0&&i<N&&j>=0&&j<=N&&!NOH.has(i+','+j);
const nb=(i,j)=>{const r=[];if(V(i,j-1))r.push([i,j-1]);if(V(i,j))r.push([i,j+1]);if(Hh(i-1,j))r.push([i-1,j]);if(Hh(i,j))r.push([i+1,j]);return r};
// ---- 高さ
const ISL={x:1130,z:1040},cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)};
function H0(x,z){const dx=Math.max(-24-x,x-(CITY+24),0),dz=Math.max(-24-z,z-(CITY+24),0),d=Math.hypot(dx,dz);let h=3+32*Math.exp(-((x-240)**2+(z-80)**2)/(2*125**2))+11*Math.exp(-((x-700)**2+(z-90)**2)/(2*95**2))+7*Math.exp(-((x-80)**2+(z-440)**2)/(2*80**2));if(d>0)h=h+(-9-h)*sm(0,z>CITY?14:46,d);const r=Math.hypot(x-ISL.x,z-ISL.z);h=Math.max(h,-9+15*(1-sm(20,66,r)));return h}
const line=(a,b)=>{const l=[-110,-92,-76,-62,-50,-40,-32,-24,-10];for(let i=0;i<=N;i++)for(const o of i<N?[-7,0,7,10,25,40,55,70]:[-7,0,7])l.push(i*P+o);l.push(CITY+10,CITY+24,CITY+32,CITY+40,CITY+50,CITY+62);for(let v=CITY+76;v<=b;v+=13)l.push(v);return l};
const GX=line(0,1210),GZ=line(0,1120),ix=l=>{const m=l[0],t=new Int16Array(l[l.length-1]-m+1);let k=0;for(let v=0;v<t.length;v++){while(k<l.length-2&&l[k+1]<=v+m)k++;t[v]=k}return{m,t}},IX=ix(GX),IZ=ix(GZ),HT=GX.map(x=>GZ.map(z=>H0(x,z)));
function terrain(x,z){if(x<=GX[0]||z<=GZ[0]||x>=GX[GX.length-1]||z>=GZ[GZ.length-1])return-9;const i=IX.t[Math.floor(x-IX.m)],k=IZ.t[Math.floor(z-IZ.m)],a=(x-GX[i])/(GX[i+1]-GX[i]),b=(z-GZ[k])/(GZ[k+1]-GZ[k]),h=HT[i][k],q=HT[i+1][k+1];return a>b?h+a*(HT[i+1][k]-h)+b*(q-HT[i+1][k]):h+b*(HT[i][k+1]-h)+a*(q-HT[i][k+1])}
// 地面の種類: 0道 1歩道 2その他
function kind(x,z){const i=Math.round(x/P),j=Math.round(z/P),ax=Math.abs(x-i*P),az=Math.abs(z-j*P),io=i>=0&&i<=N,jo=j>=0&&j<=N,vi=Math.floor(z/P),hi=Math.floor(x/P);
 if(ax<7&&az<7&&io&&jo&&nb(i,j).length)return 0;if(ax<7&&io&&V(i,vi))return 0;if(az<7&&jo&&Hh(hi,j))return 0;
 if(ax<10&&io&&V(i,vi)||az<10&&jo&&Hh(hi,j)||ax<10&&az<10&&io&&jo&&nb(i,j).length)return 1;return 2}
// ---- あたり判定の箱とジャンプ台
const BX=[],HS=new Map(),CS=24,key=(a,b)=>a*4096+b;
function solid(x0,z0,x1,z1,top,o={}){const b={x0,z0,x1,z1,top,...o};BX.push(b);for(let a=Math.floor(x0/CS);a<=Math.floor(x1/CS);a++)for(let c=Math.floor(z0/CS);c<=Math.floor(z1/CS);c++){const k=key(a+99,c+99);let l=HS.get(k);if(!l)HS.set(k,l=[]);l.push(b)}return b}
const none=[],near=(x,z)=>HS.get(key(Math.floor(x/CS)+99,Math.floor(z/CS)+99))||none;
const RAMPS=[];
function ramp(x,z,yaw,h=3.2,len=13,w=7){RAMPS.push({x,z,yaw,h,len,w,s:Math.sin(yaw),c:Math.cos(yaw),b:terrain(x,z),id:RAMPS.length})}
function floorAt(x,z,y=1e9){let f=terrain(x,z);for(const b of near(x,z))if(b.top>f&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y>=b.top-.9)f=b.top;for(const r of RAMPS){const dx=x-r.x,dz=z-r.z;if(dx*dx+dz*dz>120)continue;const u=dx*r.s+dz*r.c,w=dx*r.c-dz*r.s;if(Math.abs(w)<r.w/2&&Math.abs(u)<r.len/2)f=Math.max(f,r.b+r.h*(u/r.len+.5))}return f}
// 円を箱から押し出す。ぶつかった向きを返す
const HIT={x:0,z:0,nx:0,nz:0,d:0};
function push(x,z,r,y){let hit=0;HIT.x=x;HIT.z=z;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(a&&Math.floor((x+a*r)/CS)===Math.floor(x/CS)||c&&Math.floor((z+c*r)/CS)===Math.floor(z/CS))continue;
 for(const b of near(x+a*r,z+c*r)){if(y>=b.top-.6)continue;const px=cl(HIT.x,b.x0,b.x1),pz=cl(HIT.z,b.z0,b.z1);let dx=HIT.x-px,dz=HIT.z-pz,d2=dx*dx+dz*dz;if(d2>=r*r)continue;
  if(d2>1e-6){const d=Math.sqrt(d2);HIT.nx=dx/d;HIT.nz=dz/d;HIT.d=r-d;HIT.x+=HIT.nx*(r-d);HIT.z+=HIT.nz*(r-d)}else{const l=[HIT.x-b.x0,b.x1-HIT.x,HIT.z-b.z0,b.z1-HIT.z],m=Math.min(...l),k=l.indexOf(m);HIT.nx=k===0?-1:k===1?1:0;HIT.nz=k===2?-1:k===3?1:0;HIT.d=m+r;HIT.x+=HIT.nx*(m+r);HIT.z+=HIT.nz*(m+r)}hit=1}}return hit}
const inside=(x,z,m=0)=>near(x,z).some(b=>x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m&&b.top>terrain(x,z)+1);
// ---- 形を集める入れ物
const C=new T.Color(),col=h=>{C.set(h);return[C.r,C.g,C.b]};
class Geo{constructor(){this.p=[];this.n=[];this.c=[];this.u=[]}
 tri(a,b,c,k,ua,ub,uc){const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],X=c[0]-a[0],Y=c[1]-a[1],Z=c[2]-a[2];let nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;const l=Math.hypot(nx,ny,nz)||1;for(const v of[a,b,c]){this.p.push(v[0],v[1],v[2]);this.n.push(nx/l,ny/l,nz/l);this.c.push(k[0],k[1],k[2])}this.u.push(...(ua||[0,0]),...(ub||[0,0]),...(uc||[0,0]))}
 q(a,b,c,d,k,u){u=u||[[0,0],[1,0],[1,1],[0,1]];this.tri(a,b,c,k,u[0],u[1],u[2]);this.tri(a,c,d,k,u[0],u[2],u[3])}
 box(x0,y0,z0,x1,y1,z1,k,s=0,top=1){const f=(a,b,c,d,w)=>this.q(a,b,c,d,k,s?[[0,y0/s],[w/s,y0/s],[w/s,y1/s],[0,y1/s]]:0);f([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],x1-x0);f([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],x1-x0);f([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],z1-z0);f([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],z1-z0);if(top)this.q([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],k)}
 gable(x0,z0,x1,z1,y,h,k,ax){const o=.7;x0-=o;x1+=o;z0-=o;z1+=o;const K=k.map(v=>v*.8);if(ax){const m=(z0+z1)/2;this.q([x0,y,z1],[x1,y,z1],[x1,y+h,m],[x0,y+h,m],k);this.q([x1,y,z0],[x0,y,z0],[x0,y+h,m],[x1,y+h,m],k);this.tri([x0,y,z0],[x0,y,z1],[x0,y+h,m],K);this.tri([x1,y,z1],[x1,y,z0],[x1,y+h,m],K)}else{const m=(x0+x1)/2;this.q([x1,y,z1],[x1,y,z0],[m,y+h,z0],[m,y+h,z1],k);this.q([x0,y,z0],[x0,y,z1],[m,y+h,z1],[m,y+h,z0],k);this.tri([x0,y,z1],[x1,y,z1],[m,y+h,z1],K);this.tri([x1,y,z0],[x0,y,z0],[m,y+h,z0],K)}}
 cyl(x,y0,z,r0,r1,h,k,n=10,cap=1){for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,p=(r,t,y)=>[x+Math.sin(t)*r,y,z+Math.cos(t)*r];this.q(p(r0,a,y0),p(r0,b,y0),p(r1,b,y0+h),p(r1,a,y0+h),k,[[i/n,0],[(i+1)/n,0],[(i+1)/n,1],[i/n,1]]);if(cap)this.tri(p(r1,a,y0+h),p(r1,b,y0+h),[x,y0+h,z],k)}}
 ball(x,y,z,r,k,sy=1){const n=7,m=4,p=(i,j)=>{const a=i/n*6.2832,b=(j/m-.5)*3.1416;return[x+Math.sin(a)*Math.cos(b)*r,y+Math.sin(b)*r*sy,z+Math.cos(a)*Math.cos(b)*r]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)this.q(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),k)}
 get ok(){return this.p.length>0}
 geo(){const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.BufferAttribute(new Float32Array(a),s));A('position',this.p,3);A('normal',this.n,3);A('color',this.c,3);A('uv',this.u,2);g.computeBoundingSphere();return g}}
// ---- 模様の絵
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t};
const lit=(nx,ny,f,pr)=>{const t=cv(512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);const a=w/nx/2,b=h/ny/2;for(let i=0;i<nx*2;i++)for(let j=0;j<ny*2;j++)if(rnd()<pr){g.fillStyle=pick(['#ffd98a','#ffe9bd','#ffc46b','#cfe6ff','#ffdf9e']);g.globalAlpha=rr(.45,1);const[x,y,ww,hh]=f;g.fillRect((i+x)*a,(j+y)*b,ww*a,hh*b)}});t.repeat.set(.5,.5);return t};
const win=(nx,ny,base,f,draw)=>cv(256,256,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);const a=w/nx,b=h/ny,[x,y,ww,hh]=f;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)draw(g,(i+x)*a,(j+y)*b,ww*a,hh*b,a,b,i,j)});
const pane=(g,x,y,w,h,c1,c2)=>{const q=g.createLinearGradient(x,y,x+w*.6,y+h);q.addColorStop(0,c1);q.addColorStop(1,c2);g.fillStyle=q;g.fillRect(x,y,w,h)};
const HNAME=['うどん しおや','喫茶 なぎさ道','潮見書店','中華 きたかぜ','カレー 灯','ラーメン 波平丸','くすり かもめ','パンの こむぎ舎','理容 はさみ座','汐鳴銀座','ひもの 三代目','写真 ひなた','文具 えんぴつ堂','花 すみれ屋','時計 こちこち','自転車 くるり','居酒屋 とび魚','寿司 みなと','洋食 ゆうやけ','古着 めぐる','質屋 のれん','レコード 針音','釣具 大漁旗','金物 とんかち','歯科 しろくじら','汐鳴信用組合','電器 ぴかり','氷 ゆきのした','茶 みどり園','豆腐 朝いち','模型 ちいさな国','旅館 月の湯'],VNAME=['喫茶','麺','酒場','薬','本','寿司','会計','学習塾','旅館','焼鳥','歌声','囲碁','写真','歯科','眼鏡','占い'];
const SC=['#c8372d','#1d6f8a','#f2b632','#21594a','#f3ead6','#243a5e','#e2703a','#7a2f4f'];
const signTex=()=>cv(1024,1024,(g)=>{g.textAlign='center';g.textBaseline='middle';for(let i=0;i<32;i++){const x=i%4*256,y=(i>>2)*64,b=SC[(i*5+(i>>2))%8],li=b==='#f3ead6'||b==='#f2b632';g.fillStyle=b;g.fillRect(x,y,256,64);g.strokeStyle=li?'#5a3a20':'#fff';g.globalAlpha=.5;g.lineWidth=3;g.strokeRect(x+5,y+5,246,54);g.globalAlpha=1;g.fillStyle=li?'#33231a':'#fff';g.font='900 34px "M PLUS 1p","Hiragino Sans",sans-serif';g.fillText(HNAME[i],x+128,y+34,232)}
 for(let i=0;i<16;i++){const x=i*64,y=512,b=SC[(i*3+1)%8],li=b==='#f3ead6'||b==='#f2b632';g.fillStyle=b;g.fillRect(x,y,64,256);g.fillStyle=li?'#33231a':'#fff';const s=VNAME[i],n=s.length;g.font=`900 ${n>2?46:52}px "M PLUS 1p","Hiragino Sans",sans-serif`;[...s].forEach((c,k)=>g.fillText(c,x+32,y+128+(k-(n-1)/2)*(n>2?70:92)))}
 // 大きな看板（特別な建物）
 SPEC.forEach((s,i)=>{const x=i%4*256,y=768+(i>>2)*64;g.fillStyle=s.c;g.fillRect(x,y,256,64);g.fillStyle='#fff';g.font='900 36px "M PLUS 1p","Hiragino Sans",sans-serif';g.fillText(s.n,x+128,y+35,240)})});
// ---- 特別な場所。ますの南の道に面して建つ
const SPEC=[{id:'office',n:'なんでも屋',b:[1,6],c:'#d9482b'},{id:'udon',n:'うどん しおや',b:[3,8],c:'#1d5c8a'},{id:'garage',n:'整備 スパナ堂',b:[4,9],c:'#3a4b58'},{id:'wash1',n:'洗車 あわあわ',b:[9,4],c:'#1598b0'},{id:'wash2',n:'洗車 あわあわ',b:[3,3],c:'#1598b0'},{id:'koban',n:'警ら隊本部',b:[7,8],c:'#24406e'},{id:'pet',n:'金魚 あかり屋',b:[1,8],c:'#c93a55'},{id:'sento',n:'銭湯 つきみ湯',b:[0,5],c:'#7a4a2a'},{id:'cafe',n:'喫茶 沖の声',b:[10,7],c:'#2d6b5a'},{id:'print',n:'汐鳴新報',b:[8,6],c:'#444a55'},{id:'gold',n:'金波開発',b:[7,4],c:'#b8860f'},{id:'clinic',n:'みさき診療所',b:[4,3],c:'#2c8f74'},{id:'taxi',n:'かもめタクシー',b:[5,8],c:'#e07b1c'},{id:'garage2',n:'整備 スパナ堂',b:[9,2],c:'#3a4b58'},{id:'theater',n:'汐鳴劇場',b:[6,3],c:'#8d2740'},{id:'station',n:'バスの駅',b:[5,4],c:'#356a3f'}];
const PL={};for(const s of SPEC){const[i,j]=s.b;PL[s.id]={x:i*P+40,z:(j+1)*P-3.6,n:s.n}}
const X=(id,x,z,n)=>PL[id]={x,z,n};X('tower',6*P+40,8*P-3.6,'汐鳴タワー');X('shrine',2*P+40,2*P-3.6,'汐見の社');X('wheel',11*P+40,3*P-3.6,'大観覧車');X('heli',8*P+40,11*P-3.6,'空の駅');X('pier',5*P+40,CITY+8,'大桟橋');X('port',2*P+40,CITY-3.6,'西港の倉庫');X('beach',CITY+16,5*P,'夕凪の浜');X('park',5*P+40,7*P-3.6,'中央公園');X('hill',4*P,P*.5,'山手の坂');X('north',7*P+40,3.6,'北の岬道');X('light',ISL.x,ISL.z+18,'沖の灯台');
const isSpec=(i,j)=>SPEC.findIndex(s=>s.b[0]===i&&s.b[1]===j);
// ---- 置き物（こわれる／灯りになる）。場所だけ決め、描くのは近くだけ
const PROPS={lamp:[],tree:[],palm:[],pine:[],vend:[],bin:[],cone:[],bench:[],post:[],signal:[],box:[]},prop=(k,x,z,ry=0,s=1,y)=>PROPS[k].push({k,x,z,y:y??terrain(x,z),ry,s});
const HOUSE=['#e9dcc3','#d8c4a0','#f0e9dc','#c9d3cf','#e3c9b0','#b9a68c','#dfe3e0'],ROOF=['#34495a','#5a3a34','#2f5a5c','#6b4a3a','#3c3f46','#8a4632'],TALL=['#ffffff','#e4ecf2','#f3e6d6','#d9e4e0','#eadfe8','#cfd9e6'],MID=['#f0e4d0','#e7c9ae','#d5dedb','#f3efe6','#d9b7a0','#c7d2d9','#efd9a8'];
let made=null;const build=()=>made||(sd=20261224,made=build0());
function build0(){
 const CH=[],NC=4,ch=(x,z)=>{const a=cl(Math.floor(x/(P*3)),0,NC-1),b=cl(Math.floor(z/(P*3)),0,NC-1);return CH[a*NC+b]};
 for(let i=0;i<NC*NC;i++)CH.push({g:new Geo(),m:new Geo(),o:new Geo(),a:new Geo(),b:new Geo(),s:new Geo(),sg:new Geo(),gl:new Geo(),pl:new Geo()});
 // 地面
 const cR=['#6b7078','#6f747c','#686d75'].map(col),cS=['#b9b3a6','#c1bbad'].map(col),cSand=['#ecd7a4','#e6cf98'].map(col),cG=['#7fae57','#76a650','#88b55f'].map(col),cD=['#a7a59f','#a09e98'].map(col),cO=['#b8a888','#b09f7e'].map(col),cW=['#8f949a','#898e95'].map(col),cRock=['#8d8b80','#7f7d73'].map(col),cSea=['#b9b083','#a9a57f'].map(col);
 for(let i=0;i<GX.length-1;i++)for(let k=0;k<GZ.length-1;k++){const h=[HT[i][k],HT[i][k+1],HT[i+1][k+1],HT[i+1][k]];if(Math.max(...h)<-7)continue;const x0=GX[i],x1=GX[i+1],z0=GZ[k],z1=GZ[k+1],mx=(x0+x1)/2,mz=(z0+z1)/2,kd=kind(mx,mz),mh=(h[0]+h[2])/2;let c;
  if(kd===0)c=pick(cR);else if(kd===1)c=pick(cS);else if(Math.hypot(mx-ISL.x,mz-ISL.z)<90)c=mh>2.5?pick(cG):pick(cRock);else if(mx<-10||mz<-10||mx>CITY+10||mz>CITY+10){const s=mz>CITY+10&&mx<CITY-60;c=mh<-.6?pick(cSea):s?pick(cW):mx>CITY?pick(cSand):mh>8?pick(cG):mx<0||mz<0?(mh>2.6?pick(cG):pick(cRock)):pick(cSand)}
  else{const d=dist(Math.floor(mx/P),Math.floor(mz/P));c=pick({H:cG,S:cG,P:cG,O:cO,M:cD,D:cD,T:cS,W:cW,B:cSand,F:cS,L:cW}[d])}
  const g=ch(mx,mz).g,a=[x0,h[0],z0],b=[x0,h[1],z1],e=[x1,h[2],z1],f=[x1,h[3],z0];g.tri(a,b,e,c);g.tri(a,e,f,c);
 }
 // 岸壁の下（南は垂直に近い）は地形にまかせる。道の線
 const cw=col('#f4f1e6'),cy=col('#f0c23c'),mk=(x0,z0,x1,z1,c)=>{const g=ch((x0+x1)/2,(z0+z1)/2).g,f=(x,z)=>[x,terrain(x,z)+.045,z];g.q(f(x0,z0),f(x0,z1),f(x1,z1),f(x1,z0),c)};
 const cells=[[7,10],[10,25],[25,40],[40,55],[55,70],[70,73]];
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const x=i*P,z=j*P;
  if(V(i,j)){for(let d=16;d<64;d+=8)mk(x-.12,z+d,x+.12,z+d+4,cw);for(const s of[-6.5,6.5])for(const[a,b]of cells)mk(x+s-.08,z+a,x+s+.08,z+b,cw);mk(x-6.4,z+13.2,x-.3,z+13.7,cw);mk(x+.3,z+66.3,x+6.4,z+66.8,cw);for(let q=-5.6;q<6;q+=1.6){mk(x+q-.4,z+8,x+q+.4,z+11.6,cw);mk(x+q-.4,z+68.4,x+q+.4,z+72,cw)}}
  if(Hh(i,j)){for(let d=16;d<64;d+=8)mk(x+d,z-.12,x+d+4,z+.12,cw);for(const s of[-6.5,6.5])for(const[a,b]of cells)mk(x+a,z+s-.08,x+b,z+s+.08,cw);mk(x+13.2,z+.3,x+13.7,z+6.4,cw);mk(x+66.3,z-6.4,x+66.8,z-.3,cw);for(let q=-5.6;q<6;q+=1.6){mk(x+8,z+q-.4,x+11.6,z+q+.4,cw);mk(x+68.4,z+q-.4,x+72,z+q+.4,cw)}}
  // 街灯・並木・小物
  const side=(k,vx)=>{for(const[t,s]of[[24,1],[54,-1]]){const px=vx?x+8.7*s:x+t,pz=vx?z+t:z+8.7*s;prop('lamp',px,pz,vx?(s>0?-Math.PI/2:Math.PI/2):(s>0?Math.PI:0));light(px-(vx?2.2*s:0),pz-(vx?0:2.2*s))}
   for(const[t,s]of[[17,1],[33,1],[41,1],[63,1],[17,-1],[33,-1],[41,-1],[63,-1]]){const px=vx?x+8.8*s:x+t,pz=vx?z+t:z+8.8*s,d=dist(Math.floor(px/P),Math.floor(pz/P)),r=rnd(),fx=vx?(s>0?-Math.PI/2:Math.PI/2):(s>0?Math.PI:0);if(!vx&&Math.abs(t-37)<6&&isSpec(i,s>0?j:j-1)>=0&&s<0)continue;
    if('MDPT'.includes(d)&&r<.42)prop('tree',px,pz,r*20,rr(.8,1.05));else if('BF'.includes(d)&&r<.6)prop('palm',px,pz,r*20,rr(.85,1.15));else if(r>.93)prop('vend',px,pz,fx);else if(r>.86)prop('bin',px,pz,fx);else if(r>.81)prop('bench',px,pz,fx);else if(r>.785)prop('post',px,pz,fx);else if(r>.77){prop('cone',px,pz);prop('cone',px+(vx?0:1.4),pz+(vx?1.4:0))}else if(d==='W'&&r>.6)prop('box',px,pz,r*9)}};
  if(V(i,j))side(0,true);if(Hh(i,j))side(0,false);
  // 信号機
  const n=nb(i,j);if(n.length>=3)for(const[a,b]of n){const dx=a-i,dz=b-j;/* 交差点へ向かう車の左前 */const fx=-dx,fz=-dz,lx=fz,lz=-fx;PROPS.signal.push({k:'signal',x:x+dx*8.6+lx*8.4,z:z+dz*8.6+lz*8.4,y:terrain(x+dx*8.6+lx*8.4,z+dz*8.6+lz*8.4),ry:Math.atan2(dx,dz),s:1,i,j,ns:dx===0?1:0})}
 }
 function light(x,z){const g=ch(x,z).pl,r=6.5,f=(a,b)=>[a,terrain(a,b)+.07,b];g.q(f(x-r,z-r),f(x-r,z+r),f(x+r,z+r),f(x+r,z-r),[1,.78,.45])}
 // 建物
 const sign=(c,x,y,z,dir,w,h,i,vert,big)=>{// dir 0:+z 1:-z 2:+x 3:-x
  let u;if(big)u=[i%4*.25,1-(768+((i>>2)+1)*64)/1024,.25,.0625];else if(vert)u=[i/16,.25,1/16,.25];else u=[i%4*.25,1-((i>>2)+1)*64/1024,.25,.0625];const U=[[u[0],u[1]],[u[0]+u[2],u[1]],[u[0]+u[2],u[1]+u[3]],[u[0],u[1]+u[3]]],a=w/2,W=[1,1,1];
  if(dir===0)c.sg.q([x-a,y,z],[x+a,y,z],[x+a,y+h,z],[x-a,y+h,z],W,U);if(dir===1)c.sg.q([x+a,y,z],[x-a,y,z],[x-a,y+h,z],[x+a,y+h,z],W,U);if(dir===2)c.sg.q([x,y,z+a],[x,y,z-a],[x,y+h,z-a],[x,y+h,z+a],W,U);if(dir===3)c.sg.q([x,y,z-a],[x,y,z+a],[x,y+h,z+a],[x,y+h,z-a],W,U)};
 const gmin=(x0,z0,x1,z1)=>Math.min(terrain(x0,z0),terrain(x1,z0),terrain(x0,z1),terrain(x1,z1),terrain((x0+x1)/2,(z0+z1)/2)),gmax=(x0,z0,x1,z1)=>Math.max(terrain(x0,z0),terrain(x1,z0),terrain(x0,z1),terrain(x1,z1),terrain((x0+x1)/2,(z0+z1)/2));
 function tower(x0,z0,x1,z1,h,ty,c,shop=1){const g=ch((x0+x1)/2,(z0+z1)/2),lo=gmin(x0,z0,x1,z1)-1,hi=gmax(x0,z0,x1,z1),k=col(c),y1=hi+(shop?4.2:0),top=hi+Math.max(4,Math.round(h/4)*4)+(shop?4.2:0);
  g.m.box(x0,lo,z0,x1,hi+.02,z1,col('#77736b'),0,0);if(shop){g.s.box(x0,hi,z0,x1,y1,z1,[1,1,1],0,0);const f=(a,b,cc,d,w)=>0;// 店の1階はUを貼り直す
   const s=g.s,n=s.u.length-24*2;[x1-x0,x1-x0,z1-z0,z1-z0].forEach((w,i)=>{const r=Math.max(1,Math.round(w/8)),b=n+i*12;[0,r,r,0,r,0].forEach((u,q)=>{s.u[b+q*2]=u;s.u[b+q*2+1]=[0,0,1,0,1,1][q]})})}
  const F=g[ty];const n0=F.u.length;F.box(x0,y1,z0,x1,top,z1,k,16,0);for(let q=n0+1;q<F.u.length;q+=2)F.u[q]-=y1/16;g.m.q([x0,top,z0],[x0,top,z1],[x1,top,z1],[x1,top,z0],col('#8f8d87'));
  const e=.35,t=top+.9,K=k.map(v=>v*.7);for(const r of[[x0,z0,x1,z0+e],[x0,z1-e,x1,z1],[x0,z0,x0+e,z1],[x1-e,z0,x1,z1]])g.m.box(r[0],top,r[1],r[2],t,r[3],K);
  solid(x0,z0,x1,z1,top);
  if(h>14&&rnd()<.7){const cx=rr(x0+3,x1-5),cz=rr(z0+3,z1-5);g.m.box(cx,top,cz,cx+3,top+2.4,cz+2.4,col('#b9bcbc'))}if(h>12&&h<34&&rnd()<.45){const cx=(x0+x1)/2+2,cz=(z0+z1)/2-2;g.m.cyl(cx,top+1.2,cz,1.5,1.5,2.4,col('#d6d2c4'));g.m.box(cx-1.2,top,cz-1.2,cx+1.2,top+1.2,cz+1.2,col('#666'))}
  if(h>60){g.m.box((x0+x1)/2-.2,top,(z0+z1)/2-.2,(x0+x1)/2+.2,top+13,(z0+z1)/2+.2,col('#c44'));BEAC.push([(x0+x1)/2,top+13.4,(z0+z1)/2])}
  if(shop){const y=y1-.2;for(let d=0;d<4;d++)if(rnd()<.85){const w=(d<2?x1-x0:z1-z0),sw=Math.min(9,w*.7),px=d<2?rr(x0+sw/2,x1-sw/2):d===2?x1+.12:x0-.12,pz=d<2?(d===0?z1+.12:z0-.12):rr(z0+sw/2,z1-sw/2);sign(g,px,y,pz,d,sw,sw/4,rnd()*32|0)}
   if(h>10&&rnd()<.8){const i=rnd()*16|0,hh=Math.min(6.4,h*.5),d=rnd()<.5?0:1,px=pick([x0+1.2,x1-1.2]),zz=d===0?z1:z0,q=d===0?1:-1;const zc=zz+q*1;g.m.box(px-.13,y1+1.5,Math.min(zz,zz+q*1.9),px+.13,y1+1.5+hh,Math.max(zz,zz+q*1.9),col('#444'));sign(g,px+.15,y1+1.6,zc,2,1.6,hh-.2,i,1);sign(g,px-.15,y1+1.6,zc,3,1.6,hh-.2,i,1)}}
  return top}
 function house(x0,z0,x1,z1,o={}){const g=ch((x0+x1)/2,(z0+z1)/2),lo=gmin(x0,z0,x1,z1)-1,hi=gmax(x0,z0,x1,z1),fl=o.f||(rnd()<.6?2:1),y=hi+fl*3.2,ax=x1-x0>z1-z0,k=col(o.c||pick(HOUSE));g.m.box(x0,lo,z0,x1,hi+.3,z1,col('#8a857b'),0,0);const n0=g.b.u.length;g.b.box(x0,hi+.3,z0,x1,y,z1,k,16,0);for(let q=n0+1;q<g.b.u.length;q+=2)g.b.u[q]-=(hi+.3)/16;g.m.gable(x0,z0,x1,z1,y,rr(1.8,3),col(o.r||pick(ROOF)),ax);solid(x0,z0,x1,z1,y+1.2);return y}
 const free=(x0,z0,x1,z1,bx)=>!(x1>bx+28&&x0<bx+52&&z1>bx);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i*P,z=j*P,d=dist(i,j),sp=isSpec(i,j),res=(a,b,c,e)=>sp>=0&&c>x+27&&a<x+53&&e>z+50;
  if(d==='D'){const f=1-Math.min(1,Math.hypot(i-6.4,j-4.6)/4.6);if(rnd()<.3&&sp<0)tower(x+15,z+15,x+65,z+65,rr(24,50)+f*50,pick(['o','a']),pick(TALL));else for(const[a,b]of[[11,11],[42,11],[11,42],[42,42]]){if(res(x+a,z+b,x+a+27,z+b+27)){tower(x+(a===11?11:54),z+b,x+(a===11?26:69),z+b+27,rr(14,30),'a',pick(MID));continue}tower(x+a+rr(0,2),z+b+rr(0,2),x+a+rr(24,27),z+b+rr(24,27),rr(18,40)+f*rr(10,75),pick(['o','o','a']),pick(TALL))}}
  else if(d==='M'){for(const[a,w]of[[11,17],[30.5,19],[52,17]])for(const[b,e]of[[11,20],[47,22]]){if(res(x+a,z+b,x+a+w,z+b+e))continue;const r=rnd();if(r<.08){for(let q=0;q<3;q++)prop('tree',x+a+rr(2,w-2),z+b+rr(2,18),q,1);continue}tower(x+a+rr(0,1),z+b+rr(0,2),x+a+w-rr(0,1),z+b+e-rr(0,2),pick([4,8,8,12,12,16,20]),pick(['a','b','b']),pick(MID),r<.75?1:0)}if(rnd()<.6)prop('vend',x+29.2,z+rr(34,44),Math.PI/2)}
  else if(d==='O'||d==='H'){const n=d==='O'?3:2,s=60/n;for(let a=0;a<n;a++)for(let b=0;b<3;b++){const x0=x+11+a*s+rr(0,1.5),z0=z+11+b*20+rr(0,1.5),x1=x0+(d==='O'?rr(12,15):rr(13,18)),z1=z0+rr(11,14);if(res(x0,z0,x1,z1)||a===1&&b===1&&d==='O'){if(!res(x0,z0,x1,z1))prop('tree',x+40,z+40,1,1.25);continue}house(x0,z0,x1,z1,d==='H'?{f:2}:{});if(d==='H'){prop('tree',x1+4,z0+4,a,1.1);if(rnd()<.5)prop('pine',x1+5,z1+1,a,1)}}}
  else if(d==='W'){if(rnd()<.62){const k=pick(['#8fa3ad','#b56a4a','#7f9a86','#c9b48a']);for(const[a,b]of[[11,11],[11,44]])if(!res(x+a,z+b,x+68,z+b+24)){const g=ch(x+40,z+b),y=terrain(x+40,z+b+12);g.m.box(x+a,y-2,z+b,x+68,y+9,z+b+23,col(k),0,0);for(let q=a+3;q<64;q+=11){g.m.box(x+q,y,z+b+23,x+q+7,y+5.5,z+b+23.15,col('#e8e4d8'));g.m.box(x+q,y,z+b-.15,x+q+7,y+5.5,z+b,col('#e8e4d8'))}g.m.gable(x+a,z+b,x+68,z+b+23,y+9,3.4,col('#5d6a72'),1);solid(x+a,z+b,x+68,z+b+23,y+10.5)}}
   else{const g=ch(x+40,z+40);for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(rnd()<.66){const x0=x+13+a*14,z0=z+13+b*15,y=terrain(x0,z0),n=1+(rnd()*2.6|0);for(let q=0;q<n;q++)g.m.box(x0,y+q*2.7,z0,x0+12,y+q*2.7+2.6,z0+2.6,col(pick(['#c44b32','#2c6f91','#d9a02c','#3f7d58','#8a8f94','#7b3b57'])));solid(x0,z0,x0+12,z0+2.6,y+n*2.7)}}}
  else if(d==='B'){if(sp>=0){}else if(rnd()<.5){const h=rr(24,44);tower(x+14,z+16,x+34,z+64,h,'a',pick(['#fff4e4','#ffe0cf','#e2f1f0']));const g=ch(x+50,z+40),y=terrain(x+52,z+40);g.m.box(x+42,y-1,z+24,x+64,y+.35,z+56,col('#efe7d6'));g.m.box(x+44,y,z+27,x+62,y+.42,z+53,col('#39b8cf'));for(let q=0;q<5;q++)prop('palm',x+40+rr(-1,1),z+20+q*10,q,1)}else for(let q=0;q<9;q++){const a=x+16+q%3*19,b=z+16+(q/3|0)*19;if(q%2)house(a,b,a+9,b+8,{f:1,c:pick(['#ffffff','#bfe3e0','#ffd9c2']),r:pick(['#e0603f','#2a8c98','#e8b23a'])});else prop('palm',a+4,b+4,q,1.1)}
  }
  else if(d==='P'||d==='S'){for(let q=0;q<15;q++){const a=x+rr(4,76),b=z+rr(4,76);if(d==='P'&&Math.hypot(a-6*P,b-6*P)<26||kind(a,b)!==2||Math.abs(a-x-40)<5||d==='S'&&a>205&&a<275)continue;prop(d==='P'?'tree':'pine',a,b,q,rr(.9,1.5))}}
  if(sp>=0){const s=SPEC[sp],x0=x+30,x1=x+50,z0=z+54,z1=z+67,g=ch(x+40,z+60),hi=gmax(x0,z0,x1,z1),k=col(s.c);const wash=s.id.startsWith('wash')||s.id.startsWith('garage'),H=s.id==='gold'?70:s.id==='theater'||s.id==='koban'?10:6;
   if(s.id==='gold')tower(x0,z0-10,x1,z1,76,'o','#ffe08a',1);else{g.m.box(x0,hi-2,z0,x1,hi+H,z1,col('#f1e9d8'));g.m.box(x0-.4,hi+H-1,z0-.4,x1+.4,hi+H+.3,z1+.4,k);g.m.box(x0+1.5,hi,z1,x1-1.5,hi+3.4,z1+.12,wash?col('#2c3338'):col('#6fa9b5'));if(!wash)g.m.box(x0+1,hi+3.4,z1,x1-1,hi+3.7,z1+1.8,k);solid(x0,z0,x1,z1,hi+H)}
   sign(g,x+40,hi+(s.id==='gold'?6:H+.4),z1+(s.id==='gold'?.3:.1),0,15,3.75,sp,0,1);if(s.id==='sento'){g.m.cyl(x+34,hi+6,z+57,1.1,.8,17,col('#b0563a'))}}
 }
 // タワー
 {const x=6*P+40,z=7*P+36,g=ch(x,z).m,y=terrain(x,z),r=col('#f05a35'),w=col('#fff3df');for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let q=0;q<6;q++){const f=t=>11-t*8.6,p0=f(q/6),p1=f((q+1)/6),y0=y+q*13,y1=y0+13,t=.9,k=q%2?w:r;const A=(p,yy)=>[[x+a*p-t,yy,z+b*p-t],[x+a*p-t,yy,z+b*p+t],[x+a*p+t,yy,z+b*p+t],[x+a*p+t,yy,z+b*p-t]],B=A(p0,y0),D=A(p1,y1);for(let e=0;e<4;e++)g.q(B[e],B[(e+1)%4],D[(e+1)%4],D[e],k)}
  for(let q=1;q<6;q++){const p=11-q/6*8.6,yy=y+q*13;g.box(x-p,yy-.5,z-p-.4,x+p,yy+.5,z-p+.4,w);g.box(x-p,yy-.5,z+p-.4,x+p,yy+.5,z+p+.4,w);g.box(x-p-.4,yy-.5,z-p,x-p+.4,yy+.5,z+p,w);g.box(x+p-.4,yy-.5,z-p,x+p+.4,yy+.5,z+p,w)}
  ch(x,z).o.cyl(x,y+78,z,6,8,6,[1,1,1],12);g.cyl(x,y+84,z,8,8,.8,r,12);g.cyl(x,y+84.8,z,1.1,.3,26,r,6);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])solid(x+a*11-1.6,z+b*11-1.6,x+a*11+1.6,z+b*11+1.6,y+14);solid(x-7.5,z-7.5,x+7.5,z+7.5,y+84.8,{deck:1});BEAC.push([x,y+111,z])}
 // 社：石段と鳥居と本殿
 {const g=ch(240,80).m,k=col('#d8432b');for(let q=0;q<4;q++){const z=142-q*22,y=terrain(240,z);g.cyl(236,y-1,z,.45,.4,7.4,k,8);g.cyl(244,y-1,z,.45,.4,7.4,k,8);g.box(233.6,y+6.2,z-.5,246.4,y+7,z+.5,k);g.box(235,y+4.9,z-.3,245,y+5.4,z+.3,k);solid(235.5,z-.5,236.5,z+.5,y+6);solid(243.5,z-.5,244.5,z+.5,y+6)}const y=terrain(240,48);g.box(226,y-3,36,254,y+1,58,col('#a9a59a'));g.box(230,y+1,40,250,y+6,54,col('#8a4a30'));g.gable(228,38,252,56,y+6,5.5,col('#3b4a52'),1);solid(226,36,254,58,y+1);solid(230,40,250,54,y+7)}
 // 公園の池と東屋
 {const g=ch(470,470).m,y=terrain(480,480);g.cyl(480,y-.3,480,19,18.6,.6,col('#cfc7b2'),20);g.cyl(480,y,480,17.6,17.6,.42,col('#3fa9bd'),20);for(const[a,b]of[[-3,-3],[3,-3],[-3,3],[3,3]])g.box(430+a-.2,y,520+b-.2,430+a+.2,y+3.4,520+b+.2,col('#7a4a30'));g.gable(426.5,516.5,433.5,523.5,y+3.4,2.2,col('#c8553a'),1)}
 // 空の駅
 {const x=8*P+40,z=10*P+30,g=ch(x,z).g,y=terrain(x,z);g.cyl(x,y,z,13,13,.06,col('#3b4148'),24);g.cyl(x,y+.07,z,11.4,11.4,.01,col('#f0c23c'),24);g.cyl(x,y+.09,z,10.6,10.6,.01,col('#3b4148'),24);const w=col('#fff');g.q([x-4,y+.13,z-5],[x-4,y+.13,z+5],[x-2.6,y+.13,z+5],[x-2.6,y+.13,z-5],w);g.q([x+2.6,y+.13,z-5],[x+2.6,y+.13,z+5],[x+4,y+.13,z+5],[x+4,y+.13,z-5],w);g.q([x-3,y+.13,z-.7],[x-3,y+.13,z+.7],[x+3,y+.13,z+.7],[x+3,y+.13,z-.7],w)}
 // 桟橋と港のクレーン
 const pier=(x0,z0,x1,z1)=>{const g=ch((x0+x1)/2,(z0+z1)/2).m;g.box(x0,1.9,z0,x1,2.6,z1,col('#a87b50'));for(let a=x0+.6;a<=x1;a+=(x1-x0-1.2)||9)for(let b=z0+3;b<z1;b+=9)g.cyl(a,-4,b,.35,.35,6.2,col('#6b4a30'),6);solid(x0,z0,x1,z1,2.6,{pier:1})};pier(436,980,446,1062);pier(836,980,844,1040);pier(1106,1070,1112,1112);pier(985,556,1046,563);
 for(const x of[150,270]){const g=ch(x,970).m,k=col('#d9542f'),y=3;for(const[a,b]of[[-7,972],[7,972],[-7,982],[7,982]]){g.box(x+a-.6,y-1,b-.6,x+a+.6,y+24,b+.6,k);solid(x+a-.7,b-.7,x+a+.7,b+.7,y+24)}g.box(x-8,y+22,970,x+8,y+24,984,k);g.box(x-1.2,y+24,950,x+1.2,y+26,1022,k);g.box(x-2,y+26,974,x+2,y+30,980,col('#eee'));g.box(x-.1,y+12,1010,x+.1,y+24,1010.2,col('#333'))}
 // 灯台
 {const g=ch(960,960).m,{x,z}=ISL,y=terrain(x,z);g.cyl(x,y-1,z,5,4.6,2.4,col('#cfc9ba'),14);for(let q=0;q<5;q++)g.cyl(x,y+1.4+q*5,z,3.4-q*.28,3.4-(q+1)*.28,5,col(q%2?'#e24a34':'#fffaf0'),14,0);g.cyl(x,y+26.4,z,3,3,.6,col('#444c55'),14);g.cyl(x,y+29.6,z,2.2,.2,1.8,col('#e24a34'),12);solid(x-3.6,z-3.6,x+3.6,z+3.6,y+27);PL.light.y=y;house(x-26,z-8,x-16,z+2,{f:1,c:'#fff',r:'#2a8c98'})}
 // ジャンプ台
 [[978,150,0],[978,690,Math.PI],[330,978,Math.PI/2],[700,978,-Math.PI/2],[-17,560,0],[150,-17,Math.PI/2],[640,-17,-Math.PI/2],[425,470,Math.PI/2],[520,535,-Math.PI/2],[262,112,0],[676,838,Math.PI/2],[1016,559.5,Math.PI/2],[441,1040,0],[-17,880,Math.PI]].forEach(a=>{const deck=a[0]===1016||a[0]===441;ramp(a[0],a[1],a[2]);const r=RAMPS[RAMPS.length-1];if(deck)r.b=2.6;const g=ch(r.x,r.z).m,h=r.h,L=r.len/2,W=r.w/2,p=(u,w,y)=>[r.x+u*r.s+w*r.c,r.b+y,r.z+u*r.c-w*r.s],k=col('#f2b632'),e=col('#d9482b');for(let q=0;q<4;q++){const u0=-L+q*L/2,u1=u0+L/2,y0=(u0/r.len+.5)*h,y1=(u1/r.len+.5)*h;g.q(p(u0,-W,y0+.03),p(u1,-W,y1+.03),p(u1,W,y1+.03),p(u0,W,y0+.03),q%2?e:k)}g.tri(p(-L,W,-.3),p(L,W,h),p(L,W,-.6),e);g.tri(p(-L,-W,-.3),p(L,-W,-.6),p(L,-W,h),e);g.q(p(L,W,-.6),p(L,W,h),p(L,-W,h),p(L,-W,-.6),e)});
 // 岸の手すり（ジャンプ台と桟橋の所はあける）
 const rail=(x0,z0,x1,z1)=>{const v=x0===x1,L=v?z1-z0:x1-x0;for(let q=0;q<L;q+=8){const ax=v?x0:x0+q,az=v?z0+q:z0,bx=v?x0:ax+7.8,bz=v?az+7.8:z0,mx=(ax+bx)/2,mz=(az+bz)/2;if(RAMPS.some(r=>{const u=(mx-r.x)*r.s+(mz-r.z)*r.c,w=(mx-r.x)*r.c-(mz-r.z)*r.s;return u>-8&&u<70&&Math.abs(w)<13&&r.b<2.9})||!v&&z0>900&&BX.some(b=>b.pier&&mx>b.x0-7&&mx<b.x1+7&&b.z0<990))continue;const g=ch(mx,mz).m,y=Math.min(terrain(ax,az),terrain(bx,bz));g.box(ax-.12,y+.55,az-.12,bx+.12,y+1.05,bz+.12,col('#f4efe2'));for(const t of[0,1])g.box((t?bx:ax)-.16,y-.6,(t?bz:az)-.16,(t?bx:ax)+.16,y+1.15,(t?bz:az)+.16,col('#8fa9b0'));solid(ax-.15,az-.15,bx+.15,bz+.15,y+1.7)}};rail(-23,-23,-23,CITY+20);rail(-23,-23,CITY+20,-23);rail(-23,CITY+22,CITY-4,CITY+22);
 // 遠くの島影は空の側で描く
 return CH}
const BEAC=[];
// 風鈴（集めもの）
function chimes(){sd=777;const r=[];let g=0;while(r.length<26&&g++<4000){const x=rr(12,CITY-12),z=rr(12,CITY-12);if(kind(x,z)!==2||inside(x,z,1.4)||r.some(q=>Math.hypot(q.x-x,q.z-z)<85))continue;r.push({x,z,y:terrain(x,z)+1.2})}const add=(x,z,y)=>r.push({x,z,y:(y??floorAt(x,z))+1.2});add(441,1057);add(840,1036);add(1042,559.5);add(ISL.x+20,ISL.z-14);add(1109,1108);add(240,57);add(6*P+40+6,7*P+36);add(978,30);add(-17,-17);add(-17,975);add(978,975);
 const roof=BX.filter(b=>b.top>16&&b.top<60&&b.x1-b.x0>12&&!b.deck);for(let i=0;i<3;i++){const b=roof[(i*37+11)%roof.length];r.push({x:b.x0+4,z:b.z0+4,y:b.top+1.2,roof:1})}return r}
self.W={T,N,P,CITY,dist,V,Hh,nb,terrain,floorAt,kind,push,HIT,near,inside,solid,BX,RAMPS,PL,SPEC,PROPS,Geo,col,cv,win,lit,pane,signTex,build,chimes,BEAC,ISL,cl,sm,MAP};
}
