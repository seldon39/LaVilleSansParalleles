// Mêmes touches, mêmes nuits : empreinte de chaque image, pour comparer deux versions du code (le chemin du jeu est donné par -DJEU)
#define PAVAGE_ICI
#include JEU
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(){Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.son=4;d.lum=2;d.nuit=10;Sy.init();
  for(int n=0;n<12;n++){srand(n+5);J.boot(&Sy,&d,n*7919+1);J.lance(n);J.e=E_JEU;J.te=0;u32 h=2166136261u;u8 k=0;
    for(int i=0;i<2500;i++){if(rand()%14==0)k=(rand()&(rand()%25?31:63))|(rand()%3?K_HAUT:0);J.image(k);if(J.e!=E_JEU&&J.e!=E_FIN&&J.e!=E_RATE)break;if(i%3==0){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);for(int j=0;j<SW*SH;j++)h=(h^im[j])*16777619u;if(getenv("BRUT")&&n==atoi(getenv("BRUT")))fwrite(im,2,SW*SH,stderr);}}
    printf("%d %08x %d\n",n,h,J.q.c.lo);}}
