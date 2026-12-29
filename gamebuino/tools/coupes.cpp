// Aucun texte copié dans une ligne d'écran n'est coupé (taille des tampons)
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
using namespace P;
int main(){int n=0;char o[80];for(int l=0;l<2;l++){Liste&T=l?EN:FR;int A[]={X_JAUNE,X_JAUNEB,X_RENTRE,X_LUNE};for(int k:A)if(strlen(T[k])>33){printf("coupe : %s\n",T[k]);n++;}
    for(int c=0;c<10;c++){sprintf(o,"%s%s",T[X_FAC],T[X_TEINTE+c]);if(strlen(o)>33){puts(o);n++;}}
    for(int s=0;s<40;s++)for(int v=0;v<5;v++){if(l)sprintf(o,"%s%s",SAVANT[s],VOIEEN[v]);else sprintf(o,"%s%s",T[X_RUE+v],SAVANT[s]);if(strlen(o)>29){puts(o);n++;}char q[90];sprintf(q,"100, %s",o);if(strlen(q)>33){puts(q);n++;}}}printf("%d textes coupes\n",n);}
