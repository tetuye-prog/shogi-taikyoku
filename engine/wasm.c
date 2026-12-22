#include "engine.c"
void*memset(void*d,int c,__SIZE_TYPE__ n){unsigned char*p=d;while(n--)*p++=c;return d;}
void*memcpy(void*d,const void*s,__SIZE_TYPE__ n){unsigned char*p=d;const unsigned char*q=s;while(n--)*p++=*q++;return d;}
