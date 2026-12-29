// Un marcheur s'éloigne toujours de l'entrée, puis erre : la limite invisible (message X_LOIN) ne doit jamais se déclencher.
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth S;
int main(){int lim=0;for(int n=0;n<12;n++){int mx=0,mn=99;for(int g=1;g<=6;g++){J.boot(&S,0,g*31+n);J.lance(n);J.e=E_JEU;J.te=5;J.m.flags&=~(F_LUI|F_TEMPS);if(n==8)J.m=ANCIEN;if(J.avant()||n==8)J.entreCouloirs();srand(g*7+n);int loin=0;Cell cible=J.q.c;
   for(int t=0;t<9000;t++){V o=vers(J.q.c,cible,V{1,0,0});if(!Jeu::voisine(J.q.c,cible)||Jeu::dist(o,J.q.p)<.07f){Noeud N=J.M.A.get(J.q.c);Cell b=J.q.c;int e[4],k=0;for(int i=0;i<4;i++)if(!(N.mur>>i&1)&&(t<4500?N.nb[i].n()>=J.q.c.n():true))e[k++]=i;if(!k)for(int i=0;i<4;i++)if(!(N.mur>>i&1))e[k++]=i;cible=N.nb[e[rand()%k]];o=vers(J.q.c,cible,V{1,0,0});}
     float a=Jeu::angle(J.q,o);u8 q=0;if(a>.07f)q|=K_D;if(a<-.07f)q|=K_G;if(fabsf(a)<.8f)q|=K_HAUT;J.msg[0]=0;J.image(q);if(J.e!=E_JEU)break;if(J.msg[0]==X_LOIN)lim++;if(J.q.c.n()>loin)loin=J.q.c.n();}
   if(loin>mx)mx=loin;if(loin<mn)mn=loin;}printf("nuit %d : eloignement atteint %d a %d carrefours\n",n+1,mn,mx);}
 printf("limite invisible touchee : %d fois\n",lim);}
