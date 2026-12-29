// Un marcheur qui ne suit que l'indice (B) doit tout trouver et sortir. indice graines [film]
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void ecran(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){int N=atoi(v[1]);if(a>2)F=fopen(v[2],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;Sy.init();const int L[3]={4,7,8};
  for(int k=0;k<3;k++){int ok=0,bloc=0,tot=0;float hausse=0;for(int g=1;g<=N;g++){J.boot(&Sy,&d,g*771+k);J.lance(L[k]);J.e=E_JEU;J.te=0;J.porte(J.dest,J.q.c,0,0,3);if(k==2)J.m=ANCIEN;J.entreCouloirs();int i=0,av=-1;float mn=0;
      for(;i<25000&&J.e==E_JEU;i++){J.luiT=100;J.image(K_B);if(J.e!=E_JEU)break;if(J.invite){J.image(K_A);continue;}
        {int cl=J.fait*8+J.ami.et;if(cl!=av||J.invite||J.m.genre==M_ANCIEN&&!J.ami.et){av=cl;mn=J.indD;}if(J.indD<mn)mn=J.indD;if(J.indD-mn>hausse)hausse=J.indD-mn;}u8 t=K_B;if(J.indA>.07f)t|=K_D;if(J.indA<-.07f)t|=K_G;if(fabsf(J.indA)<.8f)t|=K_HAUT;J.image(t);if(F&&g==1&&(k==2?i%30==5:i%55==20)&&i<500)ecran();}
      if(J.e==E_FIN){ok++;tot+=2*i;}else{bloc++;if(bloc<4)printf("  nuit %d graine %d : bloque en %d, fait %d, invite %d\n",L[k]+1,g,J.q.c.lo,J.fait,J.invite);}}
    printf("nuit %d : %d sorties, %d bloquees, %d s en moyenne, remontee max de la distance %.0f m\n",L[k]+1,ok,bloc,ok?tot/ok/25:0,hausse*28);}}
