#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
static void devantPorte(float d,float cote){V p=Jeu::devant(J.dest,d);Pose z={J.dest.c[0],{1,0,0},{0,1,0},{0,0,-1}};V e={-SR,-CR,0};if(J.dest.s[0])e=mir(e);e=rot(e,J.dest.v[0]);p=p+e*cote;z.p=p*(1/sqrtf(-dot(p,p)));z.fixe();V b=Jeu::devant(J.dest,0);z.tourne(Jeu::angle(z,b));z.range(J.M.A);J.q=z;}
int main(int a,char**v){F=fopen("/tmp/c.ppm","wb");Sy.init();J.boot(&Sy,0,9);
 J.lance(0);J.e=E_JEU;J.te=0;for(int i=0;i<4;i++)J.image(0);img();{Pose z=J.q;J.q.va(-.35f,0);J.q.range(J.M.A);J.q.fixe();img();J.q=z;}
 const int N[3]={4,7,8};for(int i=0;i<3;i++){J.lance(N[i]);J.e=E_CARTON;J.te=52;img();J.e=E_JEU;J.te=5;devantPorte(.22f,.05f);J.image(0);J.image(0);img();devantPorte(.13f,0);J.image(0);J.msgT=0;J.image(0);img();J.image(K_A);J.image(0);img();if(i==0)for(int k=0;k<2;k++){V o=vers(J.pt[k].c,J.pt[k].c,J.pt[k].p);Pose z={J.pt[k].c,{1,0,0},{0,1,0},{0,0,-1}};z.tourne(Jeu::angle(z,o)+.35f);J.q=z;J.msgT=0;J.image(0);img();}}
 J.lance(1);J.e=E_JEU;J.te=5;J.rentre();J.debutPose();J.q.va(-.1f,0);J.image(0);J.image(0);img();
 // bout de la ville
 {Cell c={0,0};for(int k=0;k<16;k++){Noeud n=J.M.A.get(c);for(int i=0;i<4;i++)if(n.nb[(i+k)&3].n()>c.n()){c=n.nb[(i+k)&3];break;}}Noeud n=J.M.A.get(c);printf("n %d mur %x\n",c.n(),n.mur);for(int i=0;i<4;i++)if(n.mur>>i&1){Pose z={c,{1,0,0},{0,1,0},{0,0,-1}};z.tourne(-i*1.5707963f);J.q=z;J.image(0);J.image(0);img();z.va(.3f,0);J.q=z;J.image(0);img();break;}}
 fclose(F);}
