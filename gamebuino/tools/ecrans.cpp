#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sy.init();J.boot(&Sy,0,9);img();for(int l=0;l<2;l++){J.sv.langue=l;J.sv.nuit=l?6:11;for(int i=0;i<11;i++)J.sv.et[i]=i%4;J.titre();img();J.e=E_NUITS;J.sel=l?2:9;img();J.lance(l?10:4);J.e=E_CARTON;J.te=52;img();J.e=E_PAUSE;J.sel=1;img();J.rate(X_TARD);J.te=52;img();J.nuit=9;J.etoiles=2;J.e=E_FIN;J.te=52;img();J.lance(11);J.e=E_CARTON;J.te=52;img();J.titre();J.e=E_GENERIQUE;J.te=100;img();}J.titre();J.e=9;img();J.e=E_TITRE;fclose(F);}
