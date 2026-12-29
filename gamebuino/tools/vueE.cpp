#define PAVAGE_ICI
#include "../Ville/Moteur.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Moteur M;
int main(int a,char**v){FILE*f=fopen(v[1],"wb");int n=atoi(v[2]);geometrie(true);M.monde=0;M.noir=0;M.A.vide(0,1);M.hor=58;
  Pose q={{0,0},{1,0,0},{0,1,0},{0,0,-1}};int mv=0;
  // contrôle : marche fermée, tout droit
  {Pose z=q;for(int i=0;i<400;i++){z.va(6.2831853f/400,0);z.range(M.A);z.fixe();}printf("un tour complet : carrefour %d, ecart %.5f %.5f\n",(int)z.c.lo,z.p.x,z.p.y);}
  q.va(-.3f,0);
  for(int i=0;i<n;i++){M.nob=0;M.npo=0;M.nic=M.ntx=M.nvo=0;M.peur=0;M.debut(q);if(M.nv>mv)mv=M.nv;for(int k=0;k<M.nv;k++){bool deja=false;for(int j=0;j<k;j++)if(M.vis[j].noeud==M.vis[k].noeud)deja=true;if(!deja)for(int w=0;w<4;w++){V l={ELT,ELX,ELX};l=rot(l,w);int x;u32 g;if(M.projette(M.vis[k],l,x,g))M.objet(x,g,S_LAMPE,0);}}
    for(int k=0;k<M.nv;k++){int x;u32 g;V o={.985f,.12f,.12f};if(M.vis[k].noeud>=0&&M.A.t[M.vis[k].noeud].c.lo==(u32)(i/3%6)){o=V{1,0,0};if(M.projette(M.vis[k],o,x,g)){M.objet(x,g,i&1?S_DEST:S_ANCIEN,0);break;}}}
    static u16 im[SW*SH];for(int k=0;k<20;k++)M.bande(k,im+k*8*SH);
    fprintf(f,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,f);}
    if(i%8<5)q.va(.157f,0);else q.tourne(1.5708f/3);q.range(M.A);q.fixe();}
  fclose(f);printf("visites max %d\n",mv);}
