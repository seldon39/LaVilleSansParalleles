// Les ajouts de la 1.14 en images : le chat qui disparaît, la porte qui change de rue, la lettre, le plan à déplier, la fin.
// evenements sortie.ppm  (une suite d'images 160 x 128)
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];static int n=0;
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}n++;}
static void un(u8 k,int f=1){while(f--)J.image(k);}
static void joue(int k){J.lance(k);J.e=E_CARTON;J.te=0;un(0,40);un(K_A);un(0);}
static bool face(){V u={1,0,0};float a=Jeu::angle(J.q,vers(J.q.c,J.ami.q.c,u));if(fabsf(a)>.1f){un(a>0?K_D:K_G);return false;}return true;}
int main(int a,char**v){F=fopen(v[1],"wb");Sy.init();J.boot(&Sy,0,atoi(v[2]));J.sv.langue=a>3;
  for(int w=0;w<2;w++){if(!w)joue(2);else{joue(4);J.lui.on=false;J.entreCouloirs();un(0,170);}
    for(int g=0;g<400;g++){J.rareG=0;J.rareT=1;J.ami.on=false;un(0);if(J.rareG==1)break;}
    if(J.rareG!=1){puts("pas de chat");continue;}
    J.msgT=0;for(int i=0;i<900&&!J.rareE;i++){V u={1,0,0};V o=vers(J.q.c,J.ami.q.c,u);bool l=J.ligne(J.q,o);if(!l){Cell c=J.pasVers(J.q.c,J.ami.q.c);o=vers(J.q.c,c,u);}float an=Jeu::angle(J.q,o);un(l&&fabsf(an)<.1f&&Jeu::dist(o,J.q.p)<.2f?0:(an>.07f?K_D:an<-.07f?K_G:0)|(fabsf(an)<.8f?K_HAUT:0));}
    printf("monde %d : chat vu %d\n",w,J.rareE);for(int i=0;i<18;i++){if(i%3==0||i>9)img();un(0,2);}printf("ami %d rareG %d noir %d\n",J.ami.on,J.rareG,J.M.noir);while(n%18)img();}
  // la porte jaune
  joue(4);img();Cell c0=J.dest.c[0];int k=0;while(k<800&&J.porteT<749){un(0);k++;}un(0,3);printf("porte : %d images, a change %d, ami a la porte %d, lisible %d\n",k,!(J.dest.c[0]==c0),J.ami.q.c==J.dest.c[0],J.avant());img();
  // la fin
  joue(10);J.phase=0;J.entreEnvers();un(0,130);J.phase=12;J.droit=9;J.lettre();un(0,30);img();un(K_A);un(0,30);img();un(K_A);un(0,10);img();
  for(int i=0;i<9;i++){un(K_A);un(0,4);if(i%3==2)img();}un(0,400);img();printf("etat %d\n",J.e);un(0,20);img();un(K_A);un(0,2);for(int i=0;i<30&&J.phase==13;i++){un(K_A);un(0,3);}for(int i=0;i<6;i++){img();un(0,11);}
  un(0,60);img();printf("etat %d (4 = fin) nuit %d\n",J.e,J.nuit);un(0,60);img();un(K_A);un(0,45);printf("etat %d (7 = generique)\n",J.e);img();un(K_A);un(0,45);printf("nuit %d etat %d\n",J.nuit,J.e);img();
  while(n%6)img();fclose(F);printf("%d images\n",n);}
