// La taille à l'écran suit-elle la même loi pour tout ? Mesure sur le moteur : façades (pixels de haut au-dessus du sol / hauteur vraie), réverbères, passants
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(){Sy.init();const char*N[3]={"ville","couloirs","envers"};
  for(int w=0;w<3;w++){J.boot(&Sy,0,5);J.balade(w);srand(4);double ef=0,eo=0;long nf=0,no=0,loin=0,tot=0,lampes=0,lampL=0;float dmax=0,lmax=0;u8 k=0;
    for(int i=0;i<12000;i++){if(i%15==0)k=(rand()&6)|K_HAUT;J.image(k);if(i%3)continue;J.M.nob=0;J.M.debut(J.q);
      if(w!=2)for(int x=0;x<160;x++){s32 z;u32 g;if(J.M.fini   /* les façades de l'envers : voir inception.cpp */ (x,z,g)==0xFFFF)continue;const float s=(x-79.5f)/92,r=sqrtf(1+s*s),Z=(ENV?J.M.colZ[x]>>4:z)/65536.f;   // z = cotangente (ou 1/tanh) de la distance, fois r
        float d=ENV?atan2f(r,Z):(Z>r?atanhf(r/Z):9);tot++;if(ENV&&d>1.5708f)loin++;if(d>8)continue;if(d>dmax)dmax=d;u32 G=ENV?hauteurE(J.M.colZ[x]>>4,RX[x<80?79-x:x-80]):g;float vrai=r/(ENV?sinf(d):sinhf(d));ef+=fabsf(G/1024.f/vrai-1);nf++;}
      if(w!=1)for(int n=0;n<J.M.nv;n++)for(int v=0;v<4;v++){V l={ENV?ELT:LAMPT,ENV?ELX:LAMPX,ENV?ELX:LAMPX};l=rot(l,v);int x;u32 g;if(!J.M.projette(J.M.vis[n],l,x,g)||x<0||x>159)continue;V o=vers(J.q.c,J.M.A.t[J.M.vis[n].noeud].c,l);float d=Jeu::dist(o,J.q.p),s=(x-79.5f)/92,r=sqrtf(1+s*s),vrai=r/(ENV?sinf(d):sinhf(d));if(J.M.gcol,0)continue;if(d<.05f||d>3.05f||(!ENV&&d>4))continue;eo+=fabsf(g/1024.f/vrai-1);no++;lampes++;if(ENV&&d>1.5708f){lampL++;if(d>lmax)lmax=d;}}}
    printf("%-9s facades : ecart moyen a la loi %.2f %% sur %ld colonnes, distance max %.2f, au-dela du quart de tour %.3f %% ; reverberes : ecart %.2f %% sur %ld, au-dela du quart de tour %ld\n",N[w],nf?100*ef/nf:0,nf,dmax,tot?100.*loin/tot:0,no?100*eo/no:0,no,lampL);}}
