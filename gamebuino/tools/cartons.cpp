// Toutes les pages de texte des onze nuits (début et fin), pour relecture
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void ecran(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;d.langue=atoi(v[2]);Sy.init();J.boot(&Sy,&d,7);
  for(int n=0;n<11;n++){J.lance(n);J.e=E_CARTON;J.te=0;for(int i=0;i<50;i++)J.image(0);ecran();J.gagne();for(int i=0;i<50;i++)J.image(0);ecran();}}
