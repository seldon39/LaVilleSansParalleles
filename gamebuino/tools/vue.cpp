#define PAVAGE_ICI
#include "../Ville/Moteur.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Moteur M;
int main(int a,char**v){FILE*f=fopen(v[1],"wb");int n=atoi(v[2]),mo=atoi(v[3]);M.monde=mo;M.noir=a>4?atoi(v[4]):0;M.A.vide(mo?150:0,mo?77:1);M.hor=58;
  Pose q={{0,0},{1,0,0},{0,1,0},{0,0,-1}};q.va(-.25f,0);int mv=0;
  for(int i=0;i<n;i++){M.nob=0;M.npo=0;M.debut(q);if(M.nv>mv)mv=M.nv;static u16 im[SW*SH];for(int k=0;k<20;k++)M.colonnes(k*8,im+k*8*SH);
    fprintf(f,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,f);}
    if(i%8<5)q.va(.21f,0);else q.tourne(1.5708f/3);q.range(M.A);q.fixe();}
  fclose(f);printf("visites max %d, Moteur %d octets, noeud %d\n",mv,(int)sizeof M,(int)sizeof(Noeud));}
