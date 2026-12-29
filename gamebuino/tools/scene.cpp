#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sy.init();J.boot(&Sy,0,9);const int N[6]={3,7,6,9,8,10};for(int n=0;n<6;n++){J.lance(N[n]);J.e=E_JEU;J.msgT=0;J.debutPose();J.q.va(-.3f,.02f);for(int i=0;i<4;i++){Pose z=J.q;const float D[4]={1.3f,.55f,.24f,.12f};z.va(0,i&1?.03f:-.03f);for(float d=D[i];d>0;d-=.1f)z.va(d<.1f?d:.1f,0);z.range(J.M.A);z.fixe();Etre&t=(N[n]>=8&&N[n]<10)?J.ami:J.lui;J.ami.on=J.lui.on=false;t.on=true;t.q=z;t.marche=i*.07f;t.att=N[n]==8?20:0;t.et=1;J.M.peur=(&t==&J.lui)?i*4:0;J.invite=0;J.luiD=D[i];J.luiA=0;J.temps=5;img();}}fclose(F);}
