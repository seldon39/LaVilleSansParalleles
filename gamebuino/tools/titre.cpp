// L'écran titre et le générique pendant une heure : la marche reste sur l'axe de la rue
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];static FILE*F;
static void ecran(){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;Sy.init();
  for(int g=0;g<2;g++){J.boot(&Sy,&d,7);if(g){J.titre();J.e=E_GENERIQUE;J.te=0;}J.sel=2*(1-g);float e=0,w=0;int ret=0,mn=99,mx=0;u32 av=0;
    for(int i=0;i<90000;i++){int n=J.q.c.n();J.image(0);if((int)J.q.c.n()<n-1)ret++;if(J.q.c.n()>mx)mx=J.q.c.n();float l=fminf(fabsf(J.q.p.x),fabsf(J.q.p.y));if(l>e)e=l;l=fminf(fabsf(J.q.f.x),fabsf(J.q.f.y));if(l>w)w=l;if(fabsf(dot(J.q.p,J.q.p)+1)>1e-3f||fabsf(dot(J.q.g,J.q.g)-1)>1e-3f||fabsf(dot(J.q.f,J.q.g))>1e-3f){printf("repere faux image %d\n",i);break;}if(i<6000&&i%500==400)ecran();}
    printf("%s : ecart max a l'axe %.6f, cap %.6f, retours au debut %d, carrefours %d, menu %d, etat %d\n",g?"generique":"titre",e,w,ret,mx,J.sel,J.e);}}
