// 終盤モードの局面を作る: 自己対局から「手番側に n 手詰、手番が逆なら相手側にも m 手詰（n,m = 5,7,9）」の局面を拾う
//   gcc -O3 -march=native -o /tmp/g tests/make_endgames.c && /tmp/g 秒数 乱数の種 > 出力（手数 手数 局面）
#define main main0
#include "engine_test.c"
#undef main
typedef struct{u64 h;int d;signed char r;}XT; static XT xt[1<<20]; static long xn,xl;
static int xa(int d); 
static int xd(int d){int l[MAXM],n=gen(l,0,1),c=stm,any=0;if(++xn>xl)return -1;
 for(int i=0;i<n;i++){mk(l[i]);if(inchk(c)){um();continue;}any=1;int r=d>0?xa(d-1):0;um();if(r<=0)return r;}
 return any?1:FR(st[gp].m)!=200+P;}
static int xa(int d){XT*e=&xt[(st[gp].h^d*0x9E3779B97F4A7C15ULL)&((1<<20)-1)];if(e->h==st[gp].h&&e->d==d)return e->r;
 int l[MAXM],n=gen(l,0,inchk(stm)),c=stm,r=0;
 for(int i=0;i<n&&!r;i++){mk(l[i]);if(!inchk(c)&&inchk(c^1))r=xd(d-1);um();if(r<0)return -1;}
 e->h=st[gp].h;e->d=d;e->r=r;return r;}
static int len(){ // 最短の詰み手数。0 = 詰みなし・10手以上・不明
 tend=now()+1e9;stop=0;mnodes=0;mlim=2500;mgen=rnd();int g=gp;st[gp].chk=inchk(stm);int m=mm(1,PI,PI,0);gp=g;stop=0;if(!m)return 0;
 xn=0;xl=1500000;for(int d=1;d<=9;d+=2){int r=xa(d);if(r<0)return 0;if(r)return d;}return 0;}
static int blen(){u64 h=st[gp].h;stm^=1;st[gp].h^=zs;int b=len();stm^=1;st[gp].h=h;return b;}
static void emit(int a,int b){getpos();int f=stm;char o[100];int k=0;const char*D="0123456789abcdefghijklmnopqrstuv";
 for(int j=0;j<81;j++){int p=posbuf[f?80-j:j];if(p&&f)p^=16;o[k++]=D[p];}
 for(int s=0;s<2;s++)for(int z=1;z<8;z++)o[k++]=D[posbuf[81+(s^f)*8+z]];o[k]=0;printf("%d %d %s\n",a,b,o);fflush(stdout);}
// 片方だけに詰みがある局面では、持ち駒を1〜3枚やりとりして、両方に詰みがある形を探す
static int seek(){int a=len(),b=blen();if(a>=5&&b>=5){emit(a,b);return 1;}if(a<5&&b<5)return 0;
 for(int t=0;t<16;t++){int mv[3],n=0,w=1+rand()%3,ok=0;for(int k=0;k<w;k++){int c=rand()%2,h=1+rand()%7;if(hand[c][h]){hadd(c,h,-1);hadd(c^1,h,1);mv[n++]=c*8+h;}}
  if(n){a=len();b=a>=5?blen():0;if(a>=5&&b>=5){emit(a,b);ok=1;}}
  while(n--){int c=mv[n]/8,h=mv[n]%8;hadd(c^1,h,-1);hadd(c,h,1);}if(ok)return 1;}
 return 0;}
int main(int c,char**v){double t=now()+atoi(v[1])*1e3;srand(atoi(v[2]));init();rs^=atoi(v[2])*7919;
 while(now()<t){sfen(START);clear(rand());int s0=1+rand()%4,s1=1+rand()%4,last=-99;
  for(int i=0;i<180;i++){int q[MAXM];if(!legal(q)||repeat())break;
   if(i>50&&i-last>20&&!inchk(stm)&&seek())last=i;
   think(60,3,70,i&1?s1:s0,0);if(outbuf[1]<-4000&&i-last<20)break;play(outbuf[0]);}}}
