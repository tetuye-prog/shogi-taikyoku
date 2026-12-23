#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include "../engine/engine.c"
void*memset(void*,int,size_t);
double now(){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1e3+t.tv_nsec/1e6;}
static const char*PC=" PLNSGBRK";
void sfen(const char*s){memset(posbuf,0,sizeof posbuf);int i=0,pr=0;for(;*s!=' ';s++){if(*s=='/')continue;if(*s=='+'){pr=8;continue;}if(*s>='1'&&*s<='9'){i+=*s-'0';continue;}int lo=*s>='a';char u=lo?*s-32:*s;posbuf[i++]=(strchr(PC,u)-PC)+pr+(lo?16:0);pr=0;}
 s++;posbuf[97]=*s=='w';s+=2;int n=0;for(;*s&&*s!=' ';s++){if(*s=='-')break;if(*s>='0'&&*s<='9'){n=n*10+*s-'0';continue;}int lo=*s>='a';char u=lo?*s-32:*s;posbuf[81+lo*8+(strchr(PC,u)-PC)]=n?n:1;n=0;}setpos();}
long perft(int d){int l[MAXM],n=legal(l);if(d==1)return n;long s=0;for(int i=0;i<n;i++){mk(l[i]);s+=perft(d-1);um();}return s;}
void us(int m,char*o){int t=TO(m),f=FR(m);if(f>=200)o+=sprintf(o,"%c*",PC[f-200]);else o+=sprintf(o,"%d%c",9-col[f],'a'+row[f]);sprintf(o,"%d%c%s",9-col[t],'a'+row[t],PRO(m)?"+":"");}
#define START "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1"
typedef struct{int ms,d,nz,mate;}Lv;
Lv LV[]={{0},{500,1,500,0},{500,2,220,0},{800,4,90,1},{1500,6,25,1},{250,40,6,1},{1000,40,6,1},
 // 7〜11 は間の強さ（1＋〜5＋）
 {500,2,400,0},{500,3,150,1},{1000,5,50,1},{250,8,14,1},{500,40,6,1}};
int main(int c,char**v){init();
 if(!strcmp(v[1],"perft")){sfen(START);for(int d=1;d<5;d++)printf("%ld ",perft(d));puts("want 30 900 25470 719731");
  sfen("l6nl/5+P1gk/2np1S3/p1p4Pp/3P2Sp1/1PPb2P1P/P5GS1/R8/LN4bKL w RGgsn5p 1");for(int d=1;d<4;d++)printf("%ld ",perft(d));puts("want 207 28684 4809015");
  sfen("R8/2K1S1SSk/4B4/9/9/9/9/9/1L1L1L3 b RBGSNLP3g3n17p 1");for(int d=1;d<3;d++)printf("%ld ",perft(d));puts("want 593 105677");
  clear(1);sfen(START);char o[9];for(int i=0;i<40;i++){think(1000,40,6,i&1?2:1,1);us(outbuf[0],o);printf("%s(%d,d%d,%dk) ",o,outbuf[1],outbuf[2],outbuf[3]);play(outbuf[0]);}puts("");
  // mate tests
  const char*M[]={"4k4/9/4G4/9/9/9/9/9/4K4 b G 1","7nl/7k1/9/7P1/9/9/9/9/K8 b GSr 1","6snl/6gk1/6ppp/9/6N2/9/9/9/K8 b RBG 1"};
  for(int i=0;i<3;i++){sfen(M[i]);clear(1);double t=now();think(3000,40,0,0,1);printf("mate:");for(int k=0;k<outbuf[4];k++){us(outbuf[5+k],o);printf("%s ",o);}printf("%d %.0fms\n",outbuf[1],now()-t);}
 }else{int a=atoi(v[2]),b=atoi(v[3]),G=atoi(v[4]);int w=0,dr=0;long pl=0;srand(atoi(v[5]));
  for(int g=0;g<G;g++){sfen(START);int sd=rand(),r=0,i;for(i=0;i<300;i++){int q[MAXM];if(!legal(q)){r=stm?1:-1;break;}int x=repeat();if(x){r=x==1?0:(x==2)^stm?-1:1;break;}Lv*l=&LV[(stm^(g&1))?b:a];clear(sd); // 読みの記憶を毎手消す（残すと弱い側が相手の読みを使えてしまう）
     think(l->ms,l->d,l->nz,1+rand()%4*0+(g/2)%4*stm,l->mate);play(outbuf[0]);}
   if(g&1)r=-r;w+=r>0;dr+=r==0;pl+=i;}
  printf("L%d vs L%d: %d-%d-%d avg %ld plies\n",a,b,w,dr,G-w-dr,pl/G);}
}
