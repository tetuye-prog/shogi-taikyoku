// Shogi engine: alpha-beta + df-pn mate solver. Same source builds native (tests) and wasm.
typedef unsigned char u8; typedef unsigned int u32; typedef unsigned long long u64; typedef short i16;
#ifdef __wasm__
#define EX(n) __attribute__((export_name(#n)))
__attribute__((import_module("env"),import_name("now"))) double now(void);
#else
#define EX(n)
double now(void);
#endif
enum{P=1,L,N,S,G,B,R,K,PP,PL,PN,PS,HO=14,DR=15};
#define WALL 64
#define MATE 30000
#define INF 32000
#define MAXPLY 64
#define MAXM 600
#define MAXG 2048
#define TY(p) ((p)&15)
#define CO(p) ((p)>>4)
#define TO(m) ((m)&255)
#define FR(m) (((m)>>8)&255)
#define PRO(m) ((m)>>16&1)
#define DROP(m) (FR(m)>=200)
typedef struct{u64 h;int m;u8 cap,chk;int mat;}St;
static u8 bd[143]; static int hand[2][8],ks[2],stm,gp,mat; static St st[MAXG+200];
static u64 zp[32][143],zh[2][8][20],zs;
static const int VAL[16]={0,90,315,405,495,540,855,990,15000,540,540,540,540,0,945,1395};
static const int D8[8]={-12,-11,-10,-1,1,10,11,12};
static const int STEP[16][9]={{0},{-11},{0},{-23,-21},{-12,-11,-10,10,12},{-12,-11,-10,-1,1,11},{0},{0},{-12,-11,-10,-1,1,10,11,12},
 {-12,-11,-10,-1,1,11},{-12,-11,-10,-1,1,11},{-12,-11,-10,-1,1,11},{-12,-11,-10,-1,1,11},{0},{-11,-1,1,11},{-12,-10,10,12}};
static const int SLIDE[16][5]={{0},{0},{-11},{0},{0},{0},{-12,-10,10,12},{-11,-1,1,11},{0},{0},{0},{0},{0},{0},{-12,-10,10,12},{-11,-1,1,11}};
static u8 smask[32],lmask[32]; // bit i: piece attacks along D8[i] one step / sliding
static u8 row[143],col[143]; static int sqs[81];
static int WO[143][143],WT[143][143]; static u8 DI[143][143];
static int tmpl[6][16][143]; static int style[2],tscale; static u32 seed=1; static int noise;
static u64 rs=88172645463325252ULL; static u64 rnd(){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return rs;}
static int inited; int posbuf[128]; int stybuf[16*81]; int outbuf[MAXM+8];
static int SQ(int file,int rank){return (rank+1)*11+(9-file)+1;}
static void T(int s,int t,int file,int rank,int v){tmpl[s][t][SQ(file,rank)]=v;}
static void init(){ if(inited)return; inited=1;
 for(int i=0;i<32;i++)for(int j=0;j<143;j++)zp[i][j]=rnd()*0x9E3779B97F4A7C15ULL;
 for(int c=0;c<2;c++)for(int i=0;i<8;i++)for(int j=0;j<20;j++)zh[c][i][j]=j?rnd()*0x9E3779B97F4A7C15ULL:0; zs=rnd();
 for(int i=0;i<143;i++){row[i]=99;col[i]=99;}
 for(int i=0;i<81;i++){int s=(i/9+2)*11+i%9+1;sqs[i]=s;row[s]=i/9;col[s]=i%9;}
 for(int t=1;t<16;t++)for(int c=0;c<2;c++){int g=c?-1:1;
  for(int i=0;STEP[t][i];i++)for(int d=0;d<8;d++)if(STEP[t][i]*g==D8[d])smask[t|c<<4]|=1<<d;
  for(int i=0;SLIDE[t][i];i++)for(int d=0;d<8;d++)if(SLIDE[t][i]*g==D8[d])lmask[t|c<<4]|=1<<d;}
 for(int i=0;i<81;i++)for(int j=0;j<81;j++){int a=sqs[i],b=sqs[j],x=col[a]-col[b],y=row[a]-row[b];if(x<0)x=-x;if(y<0)y=-y;int d=x>y?x:y;DI[a][b]=d;WO[a][b]=83/(d+1);WT[a][b]=92/(d+1);}
 // opening shapes, Sente's view: 1 static rook, 2 fourth-file, 3 third-file, 4 central rook
 T(1,R,2,8,60);T(1,K,6,8,30);T(1,K,6,9,20);T(1,K,7,8,75);T(1,K,7,9,65);T(1,K,8,8,80);T(1,G,7,8,40);T(1,G,5,8,25);T(1,G,6,7,30);T(1,S,7,7,35);T(1,S,6,8,18);T(1,S,4,8,15);T(1,S,4,7,18);
 T(1,P,2,6,20);T(1,P,2,5,35);T(1,P,7,6,30);T(1,P,5,6,8);T(1,P,4,6,8);T(1,N,3,7,12);
 int rf[5]={0,0,6,7,5};
 for(int s=2;s<5;s++){T(s,R,rf[s],8,150);T(s,K,4,8,25);T(s,K,3,8,50);T(s,K,2,8,95);T(s,S,3,8,50);T(s,G,4,9,15);T(s,G,5,8,s==4?0:30);T(s,G,4,7,20);
  T(s,B,7,7,25);T(s,P,7,6,30);T(s,P,1,6,10);T(s,P,6,6,s==4?0:22);T(s,S,6,7,s==4?0:25);T(s,S,7,8,10);T(s,P,4,6,6);}
 T(4,P,5,6,25);T(4,P,5,5,35);T(4,S,5,7,20);T(4,G,7,8,25);T(3,P,7,5,25);T(3,S,6,8,12);T(3,G,6,9,8);
}
static inline int attacked(int s,int by){int c=by<<4;
 for(int d=0;d<8;d++){int o=D8[d],t=s+o,p=bd[t];
  if(p&&p<WALL){if((p&16)==c&&((smask[p]|lmask[p])>>(7-d)&1))return 1;continue;}
  if(p)continue; do{t+=o;p=bd[t];}while(!p); if(p<WALL&&(p&16)==c&&(lmask[p]>>(7-d)&1))return 1;}
 int g=by?-1:1; return bd[s+23*g]==(N|c)||bd[s+21*g]==(N|c);}
static inline int inchk(int c){return ks[c]&&attacked(ks[c],c^1);} // 詰将棋では攻める側の玉がない（ks=0）
static void hadd(int c,int t,int n){st[gp].h^=zh[c][t][hand[c][t]];hand[c][t]+=n;st[gp].h^=zh[c][t][hand[c][t]];}
static void mk(int m){int to=TO(m),f=FR(m),c=stm,g=c?-1:1;St*o=&st[gp],*n=&st[++gp];n->h=o->h^zs;n->m=m;n->mat=mat;n->cap=0;
 if(f>=200){int t=f-200;hadd(c,t,-1);bd[to]=t|c<<4;n->h^=zp[bd[to]][to];}
 else{int p=bd[f],q=bd[to];if(q){n->cap=q;n->h^=zp[q][to];mat+=g*(VAL[TY(q)]+VAL[TY(q)&7]);hadd(c,TY(q)&7,1);}
  bd[f]=0;n->h^=zp[p][f];if(PRO(m)){mat+=g*(VAL[TY(p)+8]-VAL[TY(p)]);p+=8;}bd[to]=p;n->h^=zp[p][to];if(TY(p)==K)ks[c]=to;}
 stm^=1;}
static void um(){St*n=&st[gp];int m=n->m,to=TO(m),f=FR(m);stm^=1;int c=stm;
 if(f>=200){hand[c][f-200]++;bd[to]=0;}
 else{int p=bd[to];if(PRO(m))p-=8;bd[f]=p;bd[to]=n->cap;if(n->cap)hand[c][TY(n->cap)&7]--;if(TY(p)==K)ks[c]=f;}
 mat=n->mat;gp--;}
static inline int zone(int s,int c){return c?row[s]>=6:row[s]<=2;}
static inline int*addm(int*l,int p,int f,int t,int all){int ty=TY(p),c=CO(p),b=f<<8|t;
 if(ty<8&&ty!=G&&(zone(f,c)||zone(t,c))){*l++=b|1<<16;
  int r=c?8-row[t]:row[t]; if((ty<=L&&r==0)||(ty==N&&r<2))return l;
  if(!all&&(ty==P||ty==B||ty==R||(ty==L&&r==1)))return l;}
 *l++=b;return l;}
// mode 0 engine moves, 1 all moves, 2 captures and big promotions
static int gen(int*l0,int mode,int chk){int*l=l0,c=stm,g=c?-1:1,all=mode==1;
 for(int i=0;i<81;i++){int f=sqs[i],p=bd[f];if(!p||CO(p)!=c)continue;int ty=TY(p);
  for(const int*s=STEP[ty];*s;s++){int t=f+*s*g,q=bd[t];if(q&&(q==WALL||CO(q)==c))continue;
   if(mode==2&&!q&&!(ty==P&&zone(t,c)))continue; l=addm(l,p,f,t,all);}
  for(const int*s=SLIDE[ty];*s;s++){int o=*s*g;for(int t=f+o;;t+=o){int q=bd[t];if(q&&(q==WALL||CO(q)==c))break;
   if(mode!=2||q||(ty>=B&&ty<=R&&zone(t,c)&&!zone(f,c)))l=addm(l,p,f,t,all); if(q)break;}}}
 if(mode==2)return l-l0;
 int blk[9],nb=-1,k=ks[c];
 if(chk){int n=0,co=(c^1)<<4;nb=0;
  for(int d=0;d<8;d++){int o=D8[d],t=k+o;if(bd[t]){int p=bd[t];if(p<WALL&&(p&16)==co&&((smask[p]|lmask[p])>>(7-d)&1))return l-l0;continue;}
   int t0=t;while(!bd[t])t+=o;int p=bd[t];if(p<WALL&&(p&16)==co&&(lmask[p]>>(7-d)&1)){if(n++)return l-l0;nb=0;for(int x=t0;x!=t;x+=o)blk[nb++]=x;}}
  if(!n)return l-l0;}
 int fp[9]={0};if(hand[c][P])for(int i=0;i<81;i++)if(bd[sqs[i]]==(P|c<<4))fp[i%9]=1;
 for(int i=0;i<(nb<0?81:nb);i++){int t=nb<0?sqs[i]:blk[i];if(bd[t])continue;int r=c?8-row[t]:row[t];
  for(int h=P;h<=R;h++)if(hand[c][h]){if(h<=L&&r==0)continue;if(h==N&&r<2)continue;if(h==P&&fp[col[t]])continue;*l++=(200+h)<<8|t;}}
 return l-l0;}
static int hasev(){int l[MAXM],n=gen(l,1,1),c=stm;for(int i=0;i<n;i++){mk(l[i]);int ok=!inchk(c);um();if(ok)return 1;}return 0;}
static int legal(int*l){int t[MAXM],n=gen(t,1,inchk(stm)),k=0,c=stm;for(int i=0;i<n;i++){mk(t[i]);int ok=!inchk(c);if(ok&&FR(t[i])==200+P&&inchk(c^1)&&!hasev())ok=0;um();if(ok)l[k++]=t[i];}return k;}
// ---- evaluation: material + square control weighted by distance to both kings
static int tapply[2][32][143];
static int ev(){int s=mat*1,z[2]={0,0};int a[2]={0,0};
 for(int c=0;c<2;c++){}
 const int*w[2][2]={{WO[ks[0]],WT[ks[1]]},{WO[ks[1]],WT[ks[0]]}};const u8*dk[2]={DI[ks[1]],DI[ks[0]]};
 for(int i=0;i<81;i++){int f=sqs[i],p=bd[f];if(!p)continue;int c=CO(p),ty=TY(p),g=c?-1:1;const int*o=w[c][0],*t=w[c][1];const u8*d=dk[c];int v=0;
  for(const int*q=STEP[ty];*q;q++){int x=f+*q*g;if(bd[x]==WALL)continue;v+=o[x]+t[x];z[c]+=d[x]<=1;}
  for(const int*q=SLIDE[ty];*q;q++){int e=*q*g;for(int x=f+e;bd[x]!=WALL;x+=e){v+=o[x]+t[x];z[c]+=d[x]<=1;if(bd[x])break;}}
  a[c]+=v; if(tscale)a[c]+=tmpl[style[c]][ty][c?142-f:f]*tscale/64;}
 for(int c=0;c<2;c++){int n=z[c]>10?10:z[c],h=0;for(int i=L;i<=R;i++)h+=hand[c][i]>2?2:hand[c][i];if(h>5)h=5;a[c]+=n*n*(1+h);}
 s+=a[0]-a[1]; if(stm)s=-s; s+=20;
 if(noise){u32 x=(u32)(st[gp].h>>20)*2654435761u^seed;x^=x>>15;x*=2246822519u;x^=x>>13;s+=(int)(x%(2*noise+1))-noise;}
 return s;}
static int see(int s,int by,int occ){ // best gain for `by` capturing the piece worth occ on s
 int c=by<<4,bf=0,bv=1<<30;
 for(int d=0;d<8;d++){int o=D8[d],t=s+o,p=bd[t],m;if(p){m=1;}else{m=0;do{t+=o;p=bd[t];}while(!p);}
  if(p>=WALL||(p&16)!=c)continue;if(((m?smask[p]|lmask[p]:lmask[p])>>(7-d)&1)&&VAL[TY(p)]<bv){bv=VAL[TY(p)];bf=t;}}
 int g=by?-1:1;for(int i=0;i<2;i++){int t=s+(i?21:23)*g;if(bd[t]==(N|c)&&405<bv){bv=405;bf=t;}}
 if(!bf)return 0;int p=bd[bf];bd[bf]=0;int v=occ-see(s,by^1,bv+VAL[TY(p)&7]);bd[bf]=p;return v>0?v:0;}
static int seem(int m){int to=TO(m),f=FR(m);
 if(f>=200)return -see(to,stm^1,2*VAL[f-200]);
 int p=bd[f],q=bd[to],t=TY(p)+(PRO(m)?8:0),g=q?VAL[TY(q)]+VAL[TY(q)&7]:0;if(PRO(m))g+=VAL[t]-VAL[TY(p)];
 bd[f]=0;int v=g-see(to,stm^1,VAL[t]+VAL[t&7]);bd[f]=p;return v;}
// ---- search
typedef struct{u32 key;int m;i16 s;signed char d;u8 b;}TT; 
#define TTN (1<<20)
static TT tt[TTN]; static int hist[2][208][143],kill[MAXPLY+4][2],cm[32][143];
static u32 nodes,nlim; static double tend; static int stop,rootgp,rbest;
static int red[64][64];
static int skipm; // root move to leave out (used to find the second-best move)
static int rep(int ply){u64 h=st[gp].h;int cs=1,co=1; // cs: side to move always in check
 for(int i=gp-1;i>=0;i--){if((gp-i)&1)co&=st[i].chk;else{cs&=st[i].chk; if(st[i].h==h){ if(st[gp].chk&&cs)return MATE-ply-1; if(co)return -(MATE-ply-1); return -5;}}
  if(st[i+1].cap)return INF;} return INF;}
static void tick(){if((++nodes&1023)==0&&(now()>=tend||(nlim&&nodes>=nlim)))stop=1;}
static int qs(int al,int be,int ply,int qd){tick();if(stop)return 0;int chk=st[gp].chk=inchk(stm);int l[MAXM],sc[MAXM],n,best=-INF,c=stm;
 if(ply>=MAXPLY-1)return ev();
 if(chk&&qd<6){n=gen(l,0,1);best=-(MATE-ply);}
 else{best=ev();if(best>=be)return best;if(best>al)al=best;if(qd>10)return best;n=gen(l,2,0);chk=0;}
 int sp=best;
 for(int i=0;i<n;i++){int m=l[i],q=DROP(m)?0:bd[TO(m)];sc[i]=q?VAL[TY(q)]*8-(VAL[TY(bd[FR(m)])]>>3):hist[c][FR(m)][TO(m)]/64-2000;if(PRO(m))sc[i]+=400;}
 int any=0;
 for(int i=0;i<n;i++){int b=i;for(int j=i+1;j<n;j++)if(sc[j]>sc[b])b=j;int m=l[b];l[b]=l[i];sc[b]=sc[i];
  if(!chk){int q=bd[TO(m)];int g=(q?VAL[TY(q)]+VAL[TY(q)&7]:0)+(PRO(m)?450:0);if(sp+g+200<=al)continue;if(qd>5&&TO(m)!=TO(st[gp].m))continue;if(seem(m)<0)continue;}
  mk(m);if(inchk(c)){um();continue;}any=1;int s=-qs(-be,-al,ply+1,qd+1);um();if(stop)return 0;
  if(s>best){best=s;if(s>al){al=s;if(s>=be)break;}}}
 if(chk&&!any&&FR(st[gp].m)==200+P)return MATE-ply;
 return best;}
static int ab(int al,int be,int d,int ply,int nul){
 int chk=inchk(stm);st[gp].chk=chk; if(ply){int r=rep(ply);if(r!=INF)return r;}
 if(d<=0&&!chk)return qs(al,be,ply,0); if(d<1)d=1;
 tick();if(stop)return 0;if(ply>=MAXPLY-2)return ev();
 if(ply){int a=-(MATE-ply),b=MATE-ply-1;if(al<a)al=a;if(be>b)be=b;if(al>=be)return al;}
 int pv=be-al>1,c=stm,a0=al;u64 h=st[gp].h;TT*e=&tt[h&(TTN-1)];int tm=0,ts=0,hit=0;
 if(e->key==(u32)(h>>32)&&e->b){hit=1;tm=e->m;ts=e->s;if(ts>MATE-200)ts-=ply;else if(ts<-MATE+200)ts+=ply;
  if(!pv&&e->d>=d&&(e->b==3||(e->b==1&&ts>=be)||(e->b==2&&ts<=al)))return ts;}
 int se=chk?-INF:ev();
 if(hit&&!chk&&((e->b==1&&ts>se)||(e->b==2&&ts<se)||e->b==3))se=ts;
 if(!pv&&!chk&&be<MATE-200&&be>-MATE+200){
  if(d<=5&&se-130*d>=be)return se;
  if(nul&&d>=3&&se>=be){St*n=&st[gp+1];n->h=h^zs;n->m=0;n->mat=mat;n->cap=1;gp++;stm^=1;int s=-ab(-be,-be+1,d-3-d/4-(se-be>300),ply+1,0);stm^=1;gp--;if(stop)return 0;if(s>=be&&s<MATE-200)return s;}
 }
 if(!tm&&d>=5)d--;
 int l[MAXM],sc[MAXM],n=gen(l,0,chk),best=-INF,bm=0,cnt=0,qn=0,ql[64];int pm=st[gp].m,cmv=pm?cm[bd[TO(pm)]&31][TO(pm)]:0;
 for(int i=0;i<n;i++){int m=l[i],q=DROP(m)?0:bd[TO(m)];int x;
  if(m==tm)x=1<<30;else if(q||(PRO(m)&&TY(bd[FR(m)])!=S&&TY(bd[FR(m)])!=N&&TY(bd[FR(m)])!=L)){int v=d>1?seem(m):0;x=(v>=0?1<<26:-(1<<22))+(q?VAL[TY(q)]*8:0)-(VAL[TY(bd[FR(m)])]>>3)+(PRO(m)?500:0);}
  else if(m==kill[ply][0])x=(1<<25)+2;else if(m==kill[ply][1])x=(1<<25)+1;else if(m==cmv)x=1<<25;else x=hist[c][FR(m)][TO(m)]+(PRO(m)?3000:0);
  sc[i]=x;}
 for(int i=0;i<n;i++){int b=i;for(int j=i+1;j<n;j++)if(sc[j]>sc[b])b=j;int m=l[b],x=sc[b];l[b]=l[i];sc[b]=sc[i];
  if(!ply&&m==skipm)continue;
  int cap=!DROP(m)&&bd[TO(m)],quiet=!cap&&!PRO(m);
  int sv=0;if(quiet&&d<=6&&cnt&&!chk)sv=seem(m);
  mk(m);if(inchk(c)){um();continue;}int gc=inchk(c^1);
  if(cnt&&!gc&&quiet&&!chk&&best>-MATE+200&&ply){
   if((d<=5&&se+140+130*d<=al)||(d<=5&&cnt>6+4*d*d)||(d<=6&&sv<-60*d)){um();continue;}}
  cnt++;int nd=d-1,s;if(gc&&ply<MAXPLY-10&&(d<4||ply<2*16)&&(!quiet||sv>=-100||d>6||chk))nd++;
  if(cnt==1)s=-ab(-be,-al,nd,ply+1,1);
  else{int r=0;if(d>=3&&quiet&&!gc){r=red[d>63?63:d][cnt>63?63:cnt];if(pv)r--;if(x>(1<<24))r--;if(chk)r--;r-=x/8000>2?2:x<(1<<24)?x/8000:0;if(sv<0)r++;if(r<0)r=0;if(r>nd-1)r=nd-1;}
   s=-ab(-al-1,-al,nd-r,ply+1,1);if(s>al&&r)s=-ab(-al-1,-al,nd,ply+1,1);if(s>al&&s<be)s=-ab(-be,-al,nd,ply+1,1);}
  um();if(stop)return 0;
  if(s>best){best=s;bm=m;if(!ply&&(s>al||!rbest))rbest=m;if(s>al){al=s;if(s>=be){
    if(quiet){if(kill[ply][0]!=m){kill[ply][1]=kill[ply][0];kill[ply][0]=m;}if(pm)cm[bd[TO(pm)]&31][TO(pm)]=m;int bo=d*d*8;if(bo>1600)bo=1600;int*q=&hist[c][FR(m)][TO(m)];*q+=bo-*q*bo/16384;
     for(int j=0;j<qn;j++){q=&hist[c][FR(ql[j])][TO(ql[j])];*q-=bo+*q*bo/16384;}}break;}}}
  if(quiet&&qn<64)ql[qn++]=m;}
 if(!cnt){return chk&&ply&&FR(st[gp].m)==200+P?MATE-ply:-(MATE-ply);}
 int ss=best;if(ss>MATE-200)ss+=ply;else if(ss<-MATE+200)ss-=ply;
 e->key=h>>32;e->m=bm;e->s=ss;e->d=d;e->b=best>=be?1:best>a0?3:2;return best;}
// ---- df-pn mate search
#define PI 100000000u
typedef struct{u32 key,pn,dn,k2;}MT; 
#define MTN (1<<17)
static MT mt[MTN]; static u32 mnodes,mlim; static u64 mgen;
static void mget(u64 h,u32*p,u32*d){h^=mgen;MT*e=&mt[h&(MTN-1)];if(e->key==(u32)(h>>32)&&e->k2==(u32)h){*p=e->pn;*d=e->dn;}else*p=*d=1;}
static void mput(u64 h,u32 p,u32 d){h^=mgen;MT*e=&mt[h&(MTN-1)];e->key=h>>32;e->k2=(u32)h;e->pn=p;e->dn=d;}
static int mm(int or,u32 tp,u32 td,int ply){ // returns best move at the root
 u64 h=st[gp].h;if((++mnodes&255)==0&&(now()>=tend||mnodes>=mlim))stop=1;if(stop)return 0;
 int l[MAXM],n,c=stm,k=0;u64 ch[MAXM];
 n=gen(l,0,inchk(c));
 for(int i=0;i<n;i++){int m=l[i];mk(m);if(!inchk(c)&&(!or||inchk(c^1))){l[k]=m;ch[k++]=st[gp].h;}um();}
 if(!k){if(or||(ply&&FR(st[gp].m)==200+P))mput(h,PI,0);else mput(h,0,PI);return 0;}
 if(ply>=40){mput(h,PI,0);return 0;}
 u8 lp[MAXM];for(int i=0;i<k;i++){lp[i]=0;for(int j=gp;j>=0;j--)if(st[j].h==ch[i]){lp[i]=1;break;}}
 for(;;){u32 mn=PI,m2=PI,sum=0;int b=0;u32 bs=0;int mx=0;
  for(int i=0;i<k;i++){u32 p,d;if(lp[i]){p=PI;d=0;}else mget(ch[i],&p,&d);u32 x=or?p:d,y=or?d:p;sum+=y;if(sum>PI)sum=PI;
   if(x<mn){m2=mn;mn=x;b=i;bs=y;}else if(x<m2)m2=x;if(y>(u32)mx)mx=y;}
  if(!or&&mn>=PI)sum=0; if(or&&mn>=PI)sum=0; if(mn==0)sum=PI;
  u32 p=or?mn:sum,d=or?sum:mn; 
  if(p>=tp||d>=td||p==0||d==0){mput(h,p,d);return p==0&&or?l[b]:0;}
  u32 t1=or?tp:td,t2=or?td:tp;u32 a=m2+1<t1?m2+1:t1,bb=t2-(sum-bs);if(bb>PI)bb=PI;
  mk(l[b]);mm(!or,or?a:bb,or?bb:a,ply+1);um();if(stop)return 0;}}
// ---- exact shortest mate: 1 mates within d plies, 0 does not, -1 gave up
typedef struct{u64 h;int d;signed char r;}XT;
#define XTN (1<<18)
static XT xt[XTN]; static u32 xn,xl;
static int xa(int d);
static int xd(int d){int l[MAXM],n=gen(l,0,1),c=stm,any=0;if(++xn>xl||((xn&255)==0&&now()>=tend))return -1;
 for(int i=0;i<n;i++){mk(l[i]);if(inchk(c)){um();continue;}any=1;int r=d>0?xa(d-1):0;um();if(r<=0)return r;}
 return any?1:FR(st[gp].m)!=200+P;}
static int xa(int d){XT*e=&xt[(st[gp].h^d*0x9E3779B97F4A7C15ULL)&(XTN-1)];if(e->h==st[gp].h&&e->d==d)return e->r;
 int l[MAXM],n=gen(l,0,inchk(stm)),c=stm,r=0;
 for(int i=0;i<n&&!r;i++){mk(l[i]);if(!inchk(c)&&inchk(c^1))r=xd(d-1);um();if(r<0)return -1;}
 e->h=st[gp].h;e->d=d;e->r=r;return r;}
static int shortest(int*len){int l[MAXM],n=gen(l,0,inchk(stm)),c=stm;xn=0;xl=1u<<30;
 for(int d=1;d<=13;d+=2)for(int i=0;i<n;i++){int r=0;mk(l[i]);if(!inchk(c)&&inchk(c^1))r=xd(d-1);um();if(r<0)return 0;if(r){*len=d;return l[i];}}
 return 0;}
static int lg2(int x){int r=0;while(x>1){x>>=1;r++;}return r;}
// ---- API
EX(buf) int* buf(){return posbuf;}
EX(out) int* out(){return outbuf;}
EX(sty) int* sty(){return stybuf;}
// style 5: opening shape supplied by the page (Sente's view), gain in percent
EX(setsty) void setsty(int gain){init();for(int t=0;t<16;t++)for(int i=0;i<81;i++)tmpl[5][t][sqs[i]]=stybuf[t*81+i]*gain/100;}
// posbuf: 81 pieces, 8 hand Sente, 8 hand Gote, side
EX(setpos) void setpos(){init();gp=0;for(int i=0;i<143;i++)bd[i]=WALL;u64 h=0;mat=0;ks[0]=ks[1]=0;
 for(int i=0;i<81;i++){int p=posbuf[i],s=sqs[i];bd[s]=p;if(p){h^=zp[p][s];mat+=(CO(p)?-1:1)*(TY(p)==K?0:VAL[TY(p)]);if(TY(p)==K)ks[CO(p)]=s;}}
 for(int c=0;c<2;c++)for(int t=0;t<8;t++){hand[c][t]=posbuf[81+c*8+t];h^=zh[c][t][hand[c][t]];mat+=(c?-1:1)*hand[c][t]*VAL[t];}
 stm=posbuf[97];if(stm)h^=zs;st[0].h=h;st[0].m=0;st[0].cap=0;st[0].chk=ks[stm]?inchk(stm):0;}
EX(getpos) void getpos(){for(int i=0;i<81;i++)posbuf[i]=bd[sqs[i]];for(int c=0;c<2;c++)for(int t=0;t<8;t++)posbuf[81+c*8+t]=hand[c][t];posbuf[97]=stm;}
EX(play) void play(int m){mk(m);st[gp].chk=inchk(stm);}
EX(moves) int moves(){return legal(outbuf);}
EX(skip) void skip(int m){skipm=m;}
// material balance of playing m and the exchanges on its square (pawn = 90)
EX(gain) int gain(int m){return seem(m);}
EX(check) int check(){return inchk(stm);}
// 0 none, 1 draw by fourfold repetition, 2 side to move loses (perpetual check by it), 3 side to move wins
EX(repeat) int repeat(){int n=1,f=0;for(int i=gp-2;i>=0;i-=2)if(st[i].h==st[gp].h){n++;f=i;if(n==4)break;}if(n<4)return 0;
 int me=1,op=1;for(int i=f+1;i<=gp;i++){if((gp-i)&1)me&=st[i].chk;else op&=st[i].chk;}return me?2:op?3:1;}
EX(clear) void clear(u32 s){init();seed=s*2654435761u+1;rs^=s;for(int i=0;i<TTN;i++){tt[i].b=0;tt[i].key=0;}for(int c=0;c<2;c++)for(int i=0;i<208;i++)for(int j=0;j<143;j++)hist[c][i][j]=0;}
static int autost(int c){for(int i=0;i<81;i++){int s=sqs[i];if(bd[s]==(R|c<<4)){int f=c?col[s]+1:9-col[s];return f==6?2:f==7||f==8?3:f==5?4:1;}}return 1;}
// out: [0]=move [1]=score [2]=depth [3]=knodes [4]=pv length [5..]=pv
EX(think) int think(int ms,int maxd,int nz,int sty,int mate){init();
 for(int i=1;i<64;i++)for(int j=1;j<64;j++)red[i][j]=(lg2(i*i*i*i)*lg2(j*j*j*j)+20)/38;
 double t0=now();nodes=0;nlim=0;stop=0;rbest=0;rootgp=gp;noise=nz;style[0]=autost(0);style[1]=autost(1);if(sty>0)style[stm]=sty;
 tscale=gp<30?64:gp>70?0:(70-gp)*64/40; if(sty==5)tscale=gp<40?64:gp>80?0:(80-gp)*64/40; if(sty<0)tscale=0; // -1: endgame start, no opening shapes
 int l[MAXM],n=legal(l);outbuf[0]=0;outbuf[1]=-MATE;outbuf[2]=outbuf[3]=outbuf[4]=0;if(!n)return 0;
 if(mate){tend=t0+ms*0.15;mnodes=0;mlim=400000;mgen=rnd();int m=mm(1,PI,PI,0);if(m){int k=99;tend=t0+ms*0.8;int q=shortest(&k);if(q)m=q;outbuf[0]=m;outbuf[1]=MATE-k;outbuf[4]=1;outbuf[5]=m;return m;}stop=0;}
 tend=t0+ms;for(int i=0;i<MAXPLY;i++)kill[i][0]=kill[i][1]=0;
 for(int c=0;c<2;c++)for(int i=0;i<208;i++)for(int j=0;j<143;j++)hist[c][i][j]/=4;
 if(skipm){int k=0;for(int i=0;i<n;i++)if(l[i]!=skipm)l[k++]=l[i];n=k;if(!n)return 0;}
 int best=l[0],sc=0,dd=0;
 for(int d=1;d<=maxd&&d<50;d++){int w=60,a=d>4?sc-w:-INF,b=d>4?sc+w:INF,s;
  for(;;){s=ab(a,b,d,0,0);if(stop)break;if(s<=a){a=a-w>-MATE?a-w:-INF;w*=4;}else if(s>=b){b=b+w<MATE?b+w:INF;w*=4;}else break;if(w>2000){a=-INF;b=INF;}}
  if(stop){if(rbest)best=rbest;break;}
  best=rbest?rbest:best;sc=s;dd=d;outbuf[4]=0;int k=0,g0=gp;for(;k<10;k++){int m=k?tt[st[gp].h&(TTN-1)].m:best;if(k&&tt[st[gp].h&(TTN-1)].key!=(u32)(st[gp].h>>32))break;int q[MAXM],z=legal(q),ok=0;for(int i=0;i<z;i++)ok|=q[i]==m;if(!ok)break;outbuf[5+k]=m;mk(m);}while(gp>g0)um();outbuf[4]=k;
  if((s>MATE-200||s<-MATE+200)&&d>3)break;if(n==1&&d>=4)break;if(now()-t0>ms*0.55)break;}
 int ok=0;for(int i=0;i<n;i++)ok|=l[i]==best;if(!ok)best=l[0];
 if(outbuf[4]&&outbuf[5]!=best){outbuf[4]=1;outbuf[5]=best;}
 outbuf[0]=best;outbuf[1]=sc;outbuf[2]=dd;outbuf[3]=nodes/1000;return best;}
