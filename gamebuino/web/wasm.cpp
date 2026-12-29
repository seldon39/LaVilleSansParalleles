#include <string.h>
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
static P::Jeu J;static P::Synth S;static unsigned char px[160*128*4];static unsigned short im[160*128];
extern "C"{
__attribute__((no_builtin("memset")))void*memset(void*d,int c,size_t n){unsigned char*p=(unsigned char*)d;while(n--)*p++=c;return d;}
__attribute__((no_builtin("memcpy")))void*memcpy(void*d,const void*s,size_t n){unsigned char*p=(unsigned char*)d;const unsigned char*q=(const unsigned char*)s;while(n--)*p++=*q++;return d;}
#define X(n) __attribute__((export_name(#n)))
X(boot)void boot(unsigned g,int garde,int en){S.init();P::Sauve d=J.sv;J.boot(&S,garde?&d:0,g);if(!garde)J.sv.langue=en;}
X(step)int step(int k){J.image(k);int r=J.aSauver;J.aSauver=false;return r;}
X(save)void*save(){return &J.sv;}
X(saveSize)int saveSize(){return sizeof J.sv;}
X(lang)int lang(){return J.sv.langue;}
X(son)int son(){int r=S.dem|S.dv<<8;S.dem=0;return r;}                 // bruitage demandé (1 + numéro) et sa force
X(mode)int mode(){return S.mode;}
X(peur)int peur(){return S.peur;}
X(volume)int volume(){return S.volume;}
X(led)unsigned led(int d){unsigned char*q=J.led+d*3;return q[0]|q[1]<<8|q[2]<<16;}
X(nuit)int nuit(){return J.e*100+J.nuit;}
X(pixels)unsigned char*pixels(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*128);for(int y=0;y<128;y++)for(int x=0;x<160;x++){unsigned c=P::rev(im[x*128+y]);unsigned char*o=px+(y*160+x)*4;o[0]=(c>>11)*255/31;o[1]=(c>>5&63)*255/63;o[2]=(c&31)*255/31;o[3]=255;}return px;}
}
