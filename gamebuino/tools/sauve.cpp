// Une partie d'avant la 1.6 (douze nuits) devient une partie à onze nuits
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <assert.h>
using namespace P;static Jeu J;static Synth Sy;
int main(){Sy.init();for(int n=0;n<=12;n++){Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.lum=2;d.nuit=n;for(int i=0;i<11;i++)d.et[i]=i<n?1+i%3:0;d.et12=n>11?3:0;J.boot(&Sy,&d,3);printf("ancienne %2d -> %2d  etoiles",n,J.sv.nuit);for(int i=0;i<11;i++)printf(" %d",J.sv.et[i]);
    Sauve e=J.sv;J.boot(&Sy,&e,3);assert(!memcmp(&e,&J.sv,sizeof e));J.sel=0;J.te=0;J.image(0);J.image(K_A);printf("  Jouer -> nuit %d\n",J.nuit+1);}}
