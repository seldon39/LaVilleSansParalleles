// La carte à chaque nuit de ville : le bon symbole
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void ecran(){fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;Sy.init();const int L[6]={1,4,5,6,7,8};
  for(int k=0;k<6;k++){J.boot(&Sy,&d,5+k);J.lance(L[k]);J.e=E_JEU;J.te=0;if(L[k]==8){J.vise(J.dest.c[0],Jeu::devant(J.dest,.03f));}J.luiT=30000;for(int i=0;i<135||(J.t&15)>10;i++){J.image(K_B);J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);}ecran();printf("nuit %d : %d symboles\n",L[k]+1,J.M.nic);}}
