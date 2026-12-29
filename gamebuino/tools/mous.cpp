// Passages mous : combien, à quelle distance ; le joueur passe, lui non ; images de la traversée et du visage au loin.
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth S;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(){F=fopen("/tmp/c.ppm","wb");S.init();const int N[3]={4,7,8};for(int q=0;q<3;q++){J.boot(&S,0,5);J.lance(N[q]);if(q==2)J.m=ANCIEN;J.entreCouloirs();J.e=E_JEU;J.te=5;J.m.flags&=~F_LUI;
  static Cell L[3000];int n=1;L[0]=Cell{0,0};int m[9]={0},b[9]={0};int pass=0,tot=0,blo=0,gli=0;
  for(int h=0;h<n;h++){Noeud K=J.M.A.get(L[h]);for(int i=0;i<4;i++){if(K.mur>>i&1){b[L[h].n()]++;if(K.mur>>(4+i)&1){m[L[h].n()]++;
        // le joueur marche droit dessus
        tot++;Pose z={L[h],{1,0,0},{0,1,0},{0,0,-1}};z.tourne(-i*1.5707963f);J.q=z;J.msgT=0;J.vit=0;J.rotv=0;bool f=q==0&&tot==1;for(int t=0;t<70;t++){J.image(K_HAUT);if(f&&(t==0||t==14||t==26||t==29||t==31||t==33||t==36||t==40))img();J.M.debut(J.q);int v=0;for(int x=0;x<SW;x++)v+=J.M.colW[x]==0xFFFF;if(v>120)gli++;}if(J.q.c==K.nb[i]||!(J.q.c==L[h]))pass++;
        Etre&u=J.lui;u.q=z;for(int t=0;t<70;t++){V c={1,0,0};J.avance(u,vers(u.q.c,K.nb[i],c),.017f);}if(u.q.c==L[h])blo++;}}
      else if(n<2990&&K.nb[i].n()>L[h].n()){bool d=false;for(int j=0;j<n;j++)if(L[j]==K.nb[i])d=true;if(!d)L[n++]=K.nb[i];}}}
  printf("nuit %d : %d carrefours ; passages mous (barres) par distance :",N[q]+1,n);for(int i=0;i<8;i++)printf(" %d(%d)",m[i],b[i]);printf(" ; joueur passe %d/%d, lui arrete %d, images vides %d\n",pass,tot,blo,gli);}
 J.lance(7);J.entreCouloirs();J.e=E_JEU;J.te=5;const float D[5]={2.2f,1.5f,1.0f,.6f,.3f};for(int i=0;i<4;i++){J.debutPose();Noeud K=J.M.A.get(J.q.c);int s=0;for(int j=0;j<4;j++)if(!(K.mur>>j&1)&&!(J.M.A.get(K.nb[j]).mur>>((Atlas::cote(K,j)+2)&3)&1))s=j;J.q.tourne(-s*1.5707963f);Pose z=J.q;for(float d=D[i];d>0;d-=.1f){z.va(d<.1f?d:.1f,0);z.range(J.M.A);}z.fixe();J.lui.on=true;J.lui.q=z;J.lui.marche=.1f;J.msgT=0;J.M.peur=0;J.M.noir=0;img();}
 fclose(F);}
