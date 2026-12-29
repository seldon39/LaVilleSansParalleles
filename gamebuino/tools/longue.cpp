// Très longues parties au hasard, tous écrans et tous mondes, compteurs au bord du débordement : longue graine images
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(int a,char**v){int s=atoi(v[1]);long N=atol(v[2]);srand(s);Sy.init();Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.son=4;d.lum=2;d.nuit=11;d.langue=s&1;J.boot(&Sy,&d,s);J.t=60000;long et[10]={0};int nq=0,ns=0;u8 k=0;long env=0;
 for(long i=0;i<N;i++){if(rand()%12==0){k=(u8)((rand()%3?K_HAUT:0)|(rand()%4==0?K_D:0)|(rand()%4==0?K_G:0)|(rand()%4==0?K_A:0)|(rand()%9==0?K_B:0)|(rand()%160==0?K_MENU:0)|(rand()%400==0?K_HOME:0)|(rand()%8==0?K_BAS:0));}
  J.image(k);et[J.e]++;env+=ENV;if(J.quitter){J.quitter=false;nq++;}if(J.aSauver){J.aSauver=false;ns++;}for(int e=0;e<480/8;e++)Sy.echant();
  if(!(J.q.p.t==J.q.p.t)||fabsf(J.q.p.t)>3){printf("position perdue a l'image %ld\n",i);return 1;}if(J.sv.nuit>11||J.led[0]>200){puts("etat faux");return 1;}
  if(i%37==0){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);}}
 printf("graine %d : %ld images (%.1f h) ; titre %ld nuits %ld carton %ld jeu %ld fin %ld rate %ld pause %ld gen %ld mondes %ld ; envers %ld ; quitter %d, sauver %d\n",s,N,N/90000.,et[0],et[1],et[2],et[3],et[4],et[5],et[6],et[7],et[8],env,nq,ns);}
