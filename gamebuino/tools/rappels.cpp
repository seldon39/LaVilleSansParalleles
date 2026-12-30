// Les ajouts de la 1.16 : tic-tac, réverbères qui vacillent autour de l'homme, boucle qui se souvient. rappels sortie.ppm
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <assert.h>
#include <math.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
static void un(u8 k,int f=1){while(f--)J.image(k);}
static int tics(int n){int r=0;for(int i=0;i<n;i++){Sy.dem=0;J.image(0);if(Sy.dem==SO_CLIC+1){r++;if(r<5)printf("  tic image %d force %d\n",i,Sy.dv);}}return r;}
int main(int a,char**v){F=fopen(v[1],"wb");Sy.init();J.boot(&Sy,0,9);V u={1,0,0},f={0,1,0},g={0,0,-1};Cell z={0,0};
  // tic-tac : près de l'horloge de la Poste, puis à un carrefour sans horloge
  J.lance(2);J.e=E_JEU;J.rareT=0;V p={coshf(.15f),sinhf(.15f),0};J.q.c=z;J.q.p=p;V f2={sinhf(.15f),coshf(.15f),0};J.q.f=f2;J.q.g=g;printf("sans evenement : %d tics\n",tics(100));J.rareG=2;J.rareE=0;printf("evenement, pres : %d tics en 100 images\n",tics(100));
  J.q.c=J.M.A.get(z).nb[0];J.q.p=u;J.q.f=f;printf("en s'eloignant : %d, fini %d\n",tics(100),J.rareG==0);J.q.c=z;J.q.p=p;J.q.f=f2;J.q.g=g;printf("de retour : %d\n",tics(100));
  // l'homme à un carrefour devant : ses réverbères vacillent, pas ceux d'ici s'il est loin
  J.lance(3);J.e=E_JEU;J.msgT=0;Cell b=J.M.A.get(z).nb[0];int k=0;for(int i=0;i<4;i++)if(J.M.A.get(b).nb[i]==z)k=i;J.q.c=b;J.q.p=u;J.q.f=f;J.q.g=g;Cell w=J.M.A.get(J.M.A.get(b).nb[(k+2)&3]).nb[0];w=J.M.A.get(b).nb[(k+2)&3];for(int i=0;i<60;i++){float an=Jeu::angle(J.q,vers(b,w,u));J.q.tourne(an>.1f?.1f:an<-.1f?-.1f:an);}J.q.va(.3f,0);
  J.lui.on=true;J.lui.q.c=w;J.lui.q.p=u;J.lui.q.f=f;J.lui.q.g=g;J.lui.but=w;J.lui.att=0;for(int i=0;i<6;i++){J.t+=4;img();}J.lui.on=false;img();while(0);
  // la boucle, et la partie gardée
  J.e=E_GENERIQUE;J.te=60;J.phase=0;J.prev=0;un(K_A);assert(J.e==E_CARTON&&J.nuit==0&&J.sv.vers==2);un(0,50);img();Sauve d=J.sv;J.boot(&Sy,&d,5);assert(J.sv.vers==2);J.lance(0);J.e=E_CARTON;J.te=0;un(0,50);J.sv.langue=1;img();
  d.vers=1;J.boot(&Sy,&d,5);J.lance(0);J.e=E_CARTON;J.te=0;un(0,50);J.sv.langue=0;img();puts("boucle ok");for(int i=0;i<2;i++)img();fclose(F);}
