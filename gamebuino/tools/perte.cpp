// Pris dans les couloirs : les lettres ou le facteur sont perdus, puis tout se retrouve et la nuit se finit
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void ecran(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=10;Sy.init();
  for(int k=0;k<2;k++)for(int g=1;g<=40;g++){J.boot(&Sy,&d,g*771+k);J.lance(k?8:7);J.e=E_JEU;J.te=0;J.porte(J.dest,J.q.c,0,0,3);if(k)J.m=ANCIEN;J.entreCouloirs();int n=0,cible=k?1:1+g%3;
      for(int i=0;i<9000&&J.e==E_JEU;i++){J.luiT=100;J.image(K_B);if(J.e!=E_JEU)break;if(J.invite){J.image(K_A);if(g==1&&!n&&J.fait==1){for(int z=0;z<3;z++)J.image(0);ecran();}}
        if(!n&&J.fait==cible){for(int z=0;z<140;z++)J.image(0);n=1;Cell av=J.ami.q.c;J.attrape();assert(J.fait==0&&!J.lui.on&&J.luiT>=700);if(k)assert(J.ami.et==0);else for(int z=0;z<3;z++)assert(J.pt[z].k==3);for(int z=0;z<20;z++)J.image(0);if(g==1)ecran();continue;}
        u8 t=K_B;if(J.indA>.07f)t|=K_D;if(J.indA<-.07f)t|=K_G;if(fabsf(J.indA)<.8f)t|=K_HAUT;J.image(t);}
      assert(n&&J.e==E_FIN&&J.pris==1&&J.etoiles==2);}
  puts("80 parties : tout perdu une fois, tout retrouve, nuit finie");}
