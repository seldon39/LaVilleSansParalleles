// Appuis au hasard dans l'envers, puis dans tout le jeu (pause, titre, choix des nuits) ; quelques écrans pour relecture
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static bool dedans(V p){for(int v=0;v<4;v++){V r=rot(p,-v);if(dot(r,FN)>.004f&&dot(mir(r),FN)>.004f)return true;}return false;}
static void des(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);}
static void ecran(){des();fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
static void t(u8 k){J.image(k);J.image(0);for(int i=0;i<30;i++)J.image(0);}
int main(int a,char**v){int gr=atoi(v[1]),N=atoi(v[2]);F=fopen(v[3],"wb");srand(gr);Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.son=4;d.lum=2;d.nuit=10;d.langue=gr&1;for(int i=0;i<11;i++)d.et[i]=1+i%3;Sy.init();J.boot(&Sy,&d,gr*77);
  t(0);ecran();t(K_BAS);t(K_A);ecran();t(K_A);ecran();t(K_MENU);t(0);t(K_A);ecran();               // titre, choix (12e nuit choisie d'office), carton, titre, jouer
  assert(J.nuit==10&&J.e==E_CARTON);t(K_A);assert(J.e==E_JEU&&!ENV);J.image(K_A);for(int i=0;i<190;i++){J.image(0);des();}assert(ENV&&!J.pli);
  int env=0,pc=0;u8 k=0;for(int i=0;i<N;i++){if(rand()%14==0)k=(rand()&31)|(rand()%3?K_HAUT:0)|(rand()%60?0:K_MENU)|(rand()%20?0:K_B);J.image(k);for(int j=0;j<480;j++)Sy.echant();
    if(J.e==E_TITRE&&i<N*2/3){J.lance(10);J.e=E_JEU;J.te=0;J.entreEnvers();}
    if(ENV){env++;assert(!dedans(J.q.p));assert(fabsf(dot(J.q.p,J.q.p)-1)<2e-3f);if(J.lui.on)assert(!dedans(J.lui.q.p));}else assert(fabsf(dot(J.q.p,J.q.p)+1)<2e-3f);
    if(i%7==0)des();if(J.pris>pc)pc=J.pris;}
  J.lance(10);J.entreEnvers();J.gagne();for(int i=0;i<40;i++)J.image(0);ecran();t(K_A);assert(J.e==E_GENERIQUE&&!ENV&&J.sv.nuit==11&&J.sv.et[10]);for(int i=0;i<50;i++)J.image(0);ecran();
  for(int i=0;i<100;i++)J.image(0);t(K_A);assert(J.e==E_TITRE);t(K_BAS);t(K_A);ecran();
  printf("ok, %d images dans l'envers, pris %d\n",env,pc);}
