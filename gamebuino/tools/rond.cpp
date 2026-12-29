// Le rond de la Poste : en marchant droit sur l'horloge, depuis partout, on la contourne sans se bloquer ni la traverser
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
using namespace P;static Jeu J;static Synth Sy;
int main(){Sy.init();J.boot(&Sy,0,5);for(int w=0;w<=2;w+=2){int bloc=0,dans=0,n=0,mx=0;for(int d=0;d<4;d++)for(int o=-20;o<=20;o++)for(int c=0;c<2;c++){J.balade(w);J.debutPose();J.q.tourne(d*1.5707963f);J.q.va(-.3f,o*.004f);J.q.tourne(o*.002f);n++;int i=0;Cell z={0,0};
    for(;i<200;i++){J.image(K_HAUT|(c?K_A:0));if(!(J.q.c==z))break;float r=sqrtf(J.q.p.x*J.q.p.x+J.q.p.y*J.q.p.y);if(r<.040f)dans++;if(!(r<9))return puts("nan"),1;}if(i>=200)bloc++;if(i>mx)mx=i;}
   J.balade(w);J.debutPose();for(int i=0;i<50;i++)J.image(0);J.image(K_HAUT);printf("monde %d : %d passages, %d bloques, %d images dans le socle, au plus %d images ; depart au centre : r %.3f\n",w,n,bloc,dans,mx,sqrtf(J.q.p.x*J.q.p.x+J.q.p.y*J.q.p.y));}}
