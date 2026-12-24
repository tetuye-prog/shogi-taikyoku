// 詰将棋の早解きの問題を作る: 玉のまわりに駒をでたらめに置き、「攻め方の正解が毎手1つだけ・最後に駒が余らない」ものを拾い、いらない駒を取り除く
//   gcc -O3 -march=native -o /tmp/t tests/make_tsume.c && /tmp/t 秒数 乱数の種 [最短の手数] > 出力（手数 局面 手順）
//   /tmp/t 秒数 乱数の種 1 出力 > 出力2    できた問題から2手長い問題を作る（くり返すと5手・7手が増える）
// 局面は「駒32進1文字＋マス36進2文字」の並び、「/」のあとに攻め方の持駒（歩〜飛の枚数7桁）。受け方の持駒は残り全部
#define main main0
#include "engine_test.c"
#undef main
static const int TOT[9]={0,18,4,4,4,4,2,2,1};
static int pos[81],hd[8],line[16];
static int load(){int n[9]={0},pw[2][9]={{0}};memset(posbuf,0,sizeof posbuf);
 for(int i=0;i<81;i++){int p=pos[i],t=TY(p);posbuf[i]=p;if(!p)continue;int k=t==8?8:t&7,c=CO(p),r=c?8-i/9:i/9;n[k]++;if((t<=L&&r==0)||(t==N&&r<2))return 0;if(t==P&&pw[c][i%9]++)return 0;}
 for(int t=1;t<8;t++){posbuf[81+t]=hd[t];n[t]+=hd[t];if(n[t]>TOT[t])return 0;posbuf[89+t]=TOT[t]-n[t];}
 if(n[8]!=1)return 0;posbuf[97]=0;setpos();return !inchk(1);}
static u32 LIM=20000;
static void lim(){xn=0;xl=LIM;tend=now()+1e9;stop=0;}
// 攻め方の番で、あと d 手以内に詰む手の数。ほかの王手がもっと長い手数でも詰まないこと（余詰）も確かめる
static int cook(int m){mk(m);tend=now()+1e9;mnodes=0;mlim=5000;stop=0;mgen=rnd();
 // 受け方の番から詰みを調べる
 mm(0,PI,PI,1);u32 p,d;mget(st[gp].h,&p,&d);int bad=stop||p==0;stop=0;um();return bad;}
static int solve(int d,int k){int l[MAXM],n=gen(l,1,0),good=0,g=0;
 for(int i=0;i<n;i++){mk(l[i]);lim();int r=0;if(inchk(1)){r=xd(d-1);if(r&&d>1&&FR(l[i])==200+P&&!hasev())r=0;}um();if(r<0)return 0;if(r){if(good++){if(d>1||TO(l[i])!=TO(g)||FR(l[i])!=FR(g))return 0;if(!PRO(g))g=l[i];}else g=l[i];}}
 if(!good)return 0;
 line[k]=g;mk(g);int ok=0;
 if(d==1){ok=1;for(int t=1;t<8;t++)ok&=!hand[0][t];}
 else{int q[MAXM],z=gen(q,0,1);
  for(int i=0;i<z&&!ok;i++){if(DROP(q[i]))continue;mk(q[i]);if(!inchk(1)){lim();int s=d>3?xa(d-4):0;if(s==0){line[k+1]=q[i];ok=solve(d-2,k+2);}}um();}}
 um();if(ok&&d>1)for(int i=0;i<n;i++)if(l[i]!=g){mk(l[i]);int c=inchk(1);um();if(c&&cook(l[i]))return 0;}
 return ok;}
static int cap=7;
static int len(){for(int d=1;d<=cap;d+=2){lim();int r=xa(d);if(r<0)return 0;if(r)return d;}return 0;}
static int good(int n){cap=7;return load()&&len()==n&&solve(n,0);}
static int wt(const int*w,int n){int s=0;for(int i=0;i<n;i++)s+=w[i];s=rand()%s;for(int i=0;;i++)if((s-=w[i])<0)return i;}
static void emit(int n){int k=0;const char*D="0123456789abcdefghijklmnopqrstuvwxyz";good(n);printf("%d ",n);
 for(int i=0;i<81;i++)if(pos[i])printf("%c%c%c",D[pos[i]],D[i/36],D[i%36]);printf("/");for(int t=1;t<8;t++)printf("%d",hd[t]);printf(" ");
 for(;k<n;k++)printf("%s%d",k?",":"",line[k]);puts("");fflush(stdout);}
static void small(int n){ // なくても成り立つ駒を取り除く
 int o[81];for(int i=0;i<81;i++)o[i]=i;for(int i=80;i;i--){int j=rand()%(i+1),t=o[i];o[i]=o[j];o[j]=t;}
 for(int j=0;j<81;j++){int i=o[j],p=pos[i];if(!p||TY(p)==K)continue;pos[i]=0;if(!good(n))pos[i]=p;}}
// 詰むが条件を満たさない局面の駒を少しずつ動かして、条件を満たす形を探す
// n 手以内に詰む初手の数＋余りそうな持駒の数（少ないほど条件に近い）
static int many(int d){int l[MAXM],n=gen(l,1,0),k=0;for(int i=0;i<n;i++){mk(l[i]);int r=inchk(1)?xd(d-1):0;um();if(r)k++;}return k;}
static u64 seen[65536];static int mn=1; // mn: この手数より短い問題は出さない
static void tweak(int n0){int best=99,got=0,lim7=cap;int sp[81],sh[8];
 for(int t=0;t<(mn>3?500:150)+got*40;t++){cap=lim7;memcpy(sp,pos,sizeof sp);memcpy(sh,hd,sizeof sh);
  for(int k=1+rand()%2;k--;){int r=rand()%6,i=rand()%81,z=0;while(!pos[i]&&z++<200)i=rand()%81;
   if(r<2){int j=i+(rand()%3-1)*9+rand()%3-1;if(j<0||j>80||pos[j]||TY(pos[i])==K)continue;pos[j]=pos[i];pos[i]=0;}
   else if(r==2){if(TY(pos[i])!=K)pos[i]=0;}
   else if(r==3){int j=i+(rand()%5-2)*9+rand()%5-2;if(j<0||j>80||pos[j])continue;int g=rand()%2;static const int Q[12]={1,1,2,3,4,4,5,5,6,7,9,3};pos[j]=Q[rand()%12]|(g?16:0);}
   else if(r==4){int h=1+rand()%7;if(hd[h])hd[h]--;}
   else hd[1+rand()%7]++;}
  LIM=3000;int n=load()?len():0,k=n>=n0&&n>1?(lim(),many(n)):99;LIM=20000;
  if(n<3||n<n0||(n==n0&&k>best)){memcpy(pos,sp,sizeof sp);memcpy(hd,sh,sizeof sh);continue;}
  n0=n;best=k;if(n>=mn&&k<2&&solve(n,0)){memcpy(sp,pos,sizeof sp);memcpy(sh,hd,sizeof sh);small(n);load();u64 h=st[0].h,*e=&seen[h&65535];if(*e!=h){*e=h;emit(n);if(++got>7)return;t=0;lim7=7;}memcpy(pos,sp,sizeof sp);memcpy(hd,sh,sizeof sh);}}}
// できている問題の1つ前（攻め方の王手と、それに応じた玉の動き）をたどって、2手長い問題を作る。捨て駒の手筋が出やすい
static void grow(int n){int sp[81],sh[8],k=0,got=0;load();memcpy(sp,pos,sizeof sp);memcpy(sh,hd,sizeof sh);while(TY(sp[k])!=K)k++;
 for(int d=0;d<9&&got<4;d++){int x=k%9+d%3-1,y=k/9+d/3-1,q=y*9+x;if(x<0||x>8||y<0||y>8||sp[q])continue;
  for(int s=-1;s<81&&got<4;s++){if(s>=0&&(!sp[s]||CO(sp[s])))continue; // -1: 玉が取った捨て駒を打つ手
   int m=s<0?7:12;for(int j=0;j<m;j++){memcpy(pos,sp,sizeof sp);memcpy(hd,sh,sizeof sh);pos[k]=0;pos[q]=8|16;
    if(s<0)hd[j+1]++;else{int p=pos[s];if(!j){if(TY(p)>7)continue;pos[s]=0;hd[TY(p)]++;}
     else{int z=rand()%81;if(pos[z]||z==k)continue;pos[s]=0;pos[z]=TY(p)>8&&rand()%2?p-8:p;if(rand()%3==0)pos[k]=p,pos[s]=j&1?p:0;}}
    if(!load())continue;cap=n+2;LIM=6000;int r=len();LIM=20000;if(r!=n+2||!solve(n+2,0))continue;small(n+2);load();u64 h=st[0].h,*e=&seen[h&65535];if(*e!=h){*e=h;emit(n+2);got++;}}}}
 memcpy(pos,sp,sizeof sp);memcpy(hd,sh,sizeof sh);}
static int parse(char*s){memset(pos,0,sizeof pos);memset(hd,0,sizeof hd);int n=s[0]-'0';s+=2;
#define X36(c) ((c)>='a'?(c)-'a'+10:(c)-'0')
 for(;*s!='/';s+=3)pos[X36(s[1])*36+X36(s[2])]=X36(s[0]);for(int t=1;t<8;t++)hd[t]=s[t]-'0';return n;}
int main(int c,char**v){double t=now()+atoi(v[1])*1e3;srand(atoi(v[2]));if(c>3)mn=atoi(v[3]);init();rs^=atoi(v[2])*7919;
 if(c>4){static char b[60000][160];int N=0;FILE*f=fopen(v[4],"r");while(N<60000&&fgets(b[N],160,f))N++;while(now()<t){int n=parse(b[rand()%N]);if(n<7)grow(n);}return 0;}
 int one=0;
 static const int GW[16]={0,10,5,5,6,6,1,1,0,2,0,0,0,0,1,1},SW[16]={0,8,3,4,7,6,4,4,0,4,1,1,1,0,4,3},HW[8]={0,3,2,4,6,7,3,4};
 while(now()<t){memset(pos,0,sizeof pos);memset(hd,0,sizeof hd);int kc=4+rand()%5,kr=rand()%10<8?rand()%3:3;pos[kr*9+kc]=8|16;
  int a=1+rand()%5,b=1+rand()%4,h=rand()%3;
  for(int i=0;i<a+b;i++){int g=i<a,p=wt(g?GW:SW,16),w=g?2:(TY(p)&7)>=B?5:3,x=kc+rand()%(2*w+1)-w,y=kr+rand()%(2*w+1)-w;if(x<0||x>8||y<0||y>8||pos[y*9+x])continue;pos[y*9+x]=p|(g?16:0);}
  while(h--)hd[wt(HW,8)]++;
  if(!load())continue;cap=3+rand()%3*2;LIM=3000;int n=len();LIM=20000;if(!n||(n==1&&(one>300||mn>1)))continue;if(mn>3)cap=7;
  if(n>1){tweak(n);continue;}
  if(!solve(n,0))continue;if(rand()%2)small(n);one++;emit(n);}}
