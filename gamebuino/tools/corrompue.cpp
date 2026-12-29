// Sauvegardes corrompues au hasard : corrompue nombre
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(int a,char**v){Sy.init();int N=atoi(v[1]),acc=0;for(int s=0;s<N;s++){srand(s);Sauve d;for(unsigned i=0;i<sizeof d;i++)((u8*)&d)[i]=(u8)rand();d.magie=0x56494C31;if(s&1){d.nuit%=14;d.langue%=2;d.son%=7;d.lum%=4;}if(s&2)d.vers=rand()%3;
  memset(&J,0,sizeof J);J.boot(&Sy,&d,s);if(J.sv.nuit==d.nuit)acc++;if(J.sv.nuit>11||J.sv.lum>3||J.sv.son>6||J.sv.langue>1)printf("graine %d : nuit %d lum %d son %d langue %d vers %d\n",s,J.sv.nuit,J.sv.lum,J.sv.son,J.sv.langue,J.sv.vers);
  u8 k=0;for(int i=0;i<260;i++){if(i%3==0)k=(u8)(rand()&rand());J.image(k);for(int e=0;e<40;e++)Sy.echant();if(i%20==0){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);}}}
  printf("%d sauvegardes au hasard, %d acceptees\n",N,acc);}
