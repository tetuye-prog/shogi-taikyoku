#define main main0
#include "engine_test.c"
#undef main
int main(int c,char**v){srand(c>1?atoi(v[1]):5);init();int found=0,bad=0,maxp=0;
 for(int g=0;g<60;g++){sfen(START);clear(rand());
  for(int i=0;i<220;i++){int q[MAXM];if(!legal(q)||repeat())break;think(30,5,60,1+rand()%4,0);int nx=outbuf[0];
   think(200,1,0,0,1);if(outbuf[1]>=MATE-99){found++;int n=0,ok=0;for(;n<80;n++){
      think(400,1,0,0,1);if(outbuf[1]<MATE-99){int sc=outbuf[1];think(6000,1,0,0,1);printf("  手番 %d 手目: 400ms=%d 6000ms=%d 王手=%d 既出局面=%d\n",n,sc,outbuf[1],inchk(stm),repeat());break;}play(outbuf[0]);int l[MAXM],k=legal(l);if(!k){ok=1;break;}play(l[rand()%k]);}
     if(!ok){bad++;}if(n>maxp)maxp=n;break;}
   play(nx);}}
 printf("mates claimed %d, not delivered %d, longest %d attacker moves\n",found,bad,maxp);}
