// Couloirs : chaque rue barrée doit se voir. On se place face à chaque passage barré, on compare ce que dit la collision et ce que montre l'image.
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(int a,char**v){FILE*F=fopen("/tmp/c.ppm","wb");Sy.init();J.boot(&Sy,0,9);int tot=0,inv=0,img=0,ouv=0,faux=0;
 const int NU[3]={4,7,8};for(int q=0;q<3;q++){int n=NU[q];J.lance(n);if(q==2)J.m=ANCIEN;if(!J.M.monde)J.entreCouloirs();J.e=E_JEU;J.msgT=0;Cell c={0,0};srand(n);
  for(int k=0;k<400;k++){Noeud N=J.M.A.get(c);for(int i=0;i<4;i++)for(int w=0;w<5;w++){Pose z={c,{1,0,0},{0,1,0},{0,0,-1}};z.tourne(-i*1.5707963f+(w-2)*.12f);z.va(w*.09f-.1f,(w-2)*.03f);z.range(J.M.A);z.fixe();if(!(z.c==c))continue;J.q=z;J.M.debut(z);
     // colonne qui regarde vers le milieu du bord i
     V m={CR,SR,0};m=rot(m,i);float f=dot(m,z.f),g=dot(m,z.g);int x=80+(int)(92*g/f);if(f<.05f||x<0||x>159)continue;int id=J.M.colW[x];bool mur=N.mur>>i&1,vu=id!=0xFFFF&&(id&8)&&(id>>4)==0&&(id&3)==i;
     if(mur){tot++;if(!vu){inv++;if(inv<5)printf("nuit %d carrefour n%d cote %d essai %d : barre mais non dessine, id %x\n",n+1,c.n(),i,w,id);}if(img<8&&w==1&&k%5==0){J.zc=0;J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int X=0;X<SW;X++){u16 q=rev(im[X*SH+y]);u8 o[3]={(u8)((q>>11)*255/31),(u8)((q>>5&63)*255/63),(u8)((q&31)*255/31)};fwrite(o,1,3,F);}img++;}}
     else{ouv++;if(vu)faux++;}}
   int i=rand()&3;if(!(N.mur>>i&1)&&N.nb[i].n()<15)c=N.nb[i];}}
 printf("passages barres %d, invisibles %d ; ouverts %d, faussement dessines %d\n",tot,inv,ouv,faux);fclose(F);}
