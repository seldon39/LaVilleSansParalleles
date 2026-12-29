// Mêmes touches que ESSAI dans Ville.ino : images PC à comparer à celles de l'émulateur. compare graine nuit n prefixe
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];
int main(int a,char**v){u32 h=atoi(v[1]),kk=0,nn=0;int N=atoi(v[3]);Sy.init();J.boot(&Sy,0,h);J.sv.nuit=11;if(atoi(v[2])>19)J.balade(atoi(v[2])-20);else{J.lance(atoi(v[2]));J.e=E_JEU;}J.te=0;int bad=0,cmp=0,fondu=0;
  for(int n=1;n<=N;n++){if(nn++%16==0){h^=h<<13;h^=h>>17;h^=h<<5;kk=h>>9&0x3F;if(h&3)kk=(kk&~1)|8;}J.image(kk);if(a>5)J.regard=(int)(nn*3%83)-36;J.prepare();for(int q=0;q<J.M.nob;q++)if(ENV&&J.M.ob[q].type==S_HORLOGE&&J.M.ob[q].k<560&&J.M.ob[q].k>250)fondu++;for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);
    char f[200];sprintf(f,"%s_%04d.ppm",v[4],n+1);FILE*g=fopen(f,"rb");if(!g)continue;static u8 b[61440];char l[40];fgets(l,40,g);if(!strchr(l+3,' ')){fgets(l,40,g);fgets(l,40,g);}else if(!strstr(l,"255"))fgets(l,40,g);if(fread(b,1,61440,g)!=61440){printf("court %s\n",f);}fclose(g);cmp++;
    int d=0;for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);int o=(y*160+x)*3;if(b[o]>>3!=c>>11||b[o+1]>>2!=(c>>5&63)||b[o+2]>>3!=(c&31))d++;}
    if(d){if(bad<4)printf("image %d : %d pixels differents\n",n,d);bad++;}}
  printf("nuit %s graine %s : %d images comparees, %d differentes (etat %d), horloge en train de s'effacer sur %d\n",v[2],v[1],cmp,bad,J.e,fondu);}
