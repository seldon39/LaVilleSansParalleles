// L'envers : le facteur à l'encre rouge ne doit pas rester à tourner autour de l'horloge
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
using namespace P;static Jeu J;static Synth Sy;
int main(){Sy.init();int colle=0,tot=0;long chez0=0,n=0;for(int s=1;s<=60;s++){J.boot(&Sy,0,s*77);J.sv.nuit=11;J.lance(N_ENVERS);J.e=E_JEU;J.te=9;J.entreEnvers();J.phase=11;J.dest.c[0]=J.q.c;J.lettreE();J.luiT=1;int de=0,mx=0;
  for(int i=0;i<6000;i++){J.image(0);J.q.c.lo=3;J.luiVoit=J.chasse=false;J.vuT=1;if(!J.lui.on)continue;n++;bool z=J.lui.q.c.lo==0;chez0+=z;if(z){de++;if(de>mx)mx=de;}else de=0;}tot++;if(mx>1500)colle++;}printf("facteur bloque autour de l'horloge : %d parties sur %d ; temps passe a ce carrefour %.0f %% (normal : environ 17 %%)\n",colle,tot,100.*chez0/n);}
