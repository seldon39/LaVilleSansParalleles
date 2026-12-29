// Les lumières : rouge seul, un éclat par pas, plus fort de près, du bon côté ; éteint quand il est arrêté ou loin, ou si l'option est à zéro
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;
int main(){int pas=0,ecl=0,faux=0,autre=0,cote=0,ncote=0,noir=0;double pf=0,np_=0,lf=0,nl=0;Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;Sy.init();
  for(int g=1;g<40;g++){J.boot(&Sy,&d,g*771);J.lance(3+g%2*4);J.e=E_JEU;J.te=0;if(g%2){J.porte(J.dest,J.q.c,0,0,3);J.entreCouloirs();}J.luiT=0;if(g%5==0)J.sv.lum=0;int av=0;float m0=0;int p0=0;bool on0=false;
    for(int i=0;i<3000&&J.e==E_JEU;i++){J.image(0);int r=J.led[0]+J.led[3];if(!J.lui.on||J.luiD>=2.2f){on0=false;av=0;continue;}
      if(J.sv.lum==0){if(r)noir++;continue;}
      if(J.led[1]|J.led[2]|J.led[4]|J.led[5])autre++;bool pas_=on0&&J.pasLui!=p0;if(pas_)pas++;if(on0&&r>av){ecl++;if(!pas_)faux++;}
      if(r>av&&fabsf(sinV(J.luiA))>.5f){ncote++;if((sinV(J.luiA)>0)==(J.led[3]>J.led[0]))cote++;}
      if(r>av){if(J.luiD<.7f){pf+=r;np_++;}else if(J.luiD>1.6f){lf+=r;nl++;}}
      av=r;p0=J.pasLui;on0=true;}}
  printf("pas %d, eclats %d (sans pas : %d), autres couleurs %d, bon cote %d/%d, force pres %.0f loin %.0f, option a zero allumee %d\n",pas,ecl,faux,autre,cote,ncote,pf/np_,lf/nl,noir);}
