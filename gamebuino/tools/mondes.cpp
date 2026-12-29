// Le plan qui se plie, le globe, la promenade dans les trois mondes et leurs cartes. mondes film graine [images au hasard]
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void des(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);}
static void ecran(){des();fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
static void n(int k,u8 t=0){for(int i=0;i<k;i++){J.image(t);des();}}static void t(u8 k){J.image(k);J.image(0);n(8);}
int main(int a,char**v){F=fopen(v[1],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=10;Sy.init();J.boot(&Sy,&d,atoi(v[2]));
  J.lance(N_ENVERS);J.e=E_CARTON;J.te=0;n(45);ecran();t(K_A);n(10);ecran();J.image(K_A);J.image(0);assert(J.pli);
  while(J.pli){n(1);if(J.pli==30||J.pli==70||J.pli==85||J.pli==100||J.pli==112||J.pli==125||J.pli==150||J.pli==172)ecran();}assert(ENV&&J.phase==10);n(3);ecran();
  n(12,K_B);ecran();n(60,K_HAUT);n(12,K_B);ecran();
  J.titre();n(5);ecran();J.sel=3;J.image(K_A);J.image(0);assert(J.e==E_MONDES);
  for(int w=0;w<3;w++){J.e=E_MONDES;J.sel=w;n(2);ecran();for(int q=0;q<3;q++){J.image(K_A);J.image(0);}assert(J.e==E_JEU&&J.m.genre==M_BALADE);n(20);ecran();for(int i=0;i<4;i++){n(55,K_HAUT);n(16,K_D);}n(12,K_B);while((J.t&15)>9)n(1,K_B);ecran();
    srand(w+5);u8 k=0;for(int i=0;i<(a>3?atoi(v[3]):0);i++){if(rand()%14==0)k=(rand()&31)|(rand()%3?K_HAUT:0)|(rand()%9?0:K_B);J.image(k);assert(J.e==E_JEU&&!J.lui.on);if(i%5==0)des();}}
  puts("ok");}
