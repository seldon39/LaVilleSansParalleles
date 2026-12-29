#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
using namespace P;
int main(){int n=X_NB;printf("%d textes\n",n);for(int l=0;l<2;l++)for(int i=0;i<n;i++){const char*s=l?EN[i]:FR[i];if(!s){printf("VIDE %d %d\n",l,i);continue;}int w=largeur(s,i==X_TITRE?2:1);if(w>156)printf("%d large %d : %s\n",l,w,s);for(const char*p=s;*p;){const char*q=p;int g=glyphe(p);if(!g&&*q!=' ')printf("%d sans dessin : %s\n",l,s);}}
 int m=0;for(int i=0;i<40;i++)for(int k=0;k<5;k++)for(int l=0;l<2;l++){char b[40];if(l)ecritDans(b,40,"96, %s%s",SAVANT[i],VOIEEN[k]);else ecritDans(b,40,"96, %s%s",FR[X_RUE+k],SAVANT[i]);int w=largeur(b,1);if(w>m)m=w;if(strlen(b)>33)printf("long %s\n",b);}printf("adresse la plus large %d\n",m);
 printf("%s|%s|%s|%s|%s\n",FR[X_FIN],FR[X_TITRE],FR[X_COINS],FR[X_GLISSE],EN[X_MERCI+2]);}
