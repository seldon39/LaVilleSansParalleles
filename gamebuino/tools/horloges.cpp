// Les horloges publiques : leur nombre, jamais voisines, et des images en marchant vers l'une d'elles puis autour, et sur la carte. horloges sortie.ppm
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <set>
#include <vector>
using namespace P;static Jeu J;static Synth Sy;static FILE*F;static u16 im[SW*SH];
static void img(){J.prepare();for(int k=0;k<20;k++)J.bande(k,im+k*8*SH);fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
int main(int a,char**v){F=fopen(v[1],"wb");Sy.init();J.boot(&Sy,0,9);J.lance(2);J.e=E_JEU;J.msgT=0;
  std::set<Cell>vu;std::vector<Cell>l;Cell z={0,0};l.push_back(z);vu.insert(z);int nh=0,nv=0,pr[12]={0},tt[12]={0};
  for(size_t i=0;i<l.size();i++){Cell c=l[i];const Noeud n=J.M.A.get(c);tt[c.n()]++;if(J.publique(c)){nh++;pr[c.n()]++;for(int k=0;k<4;k++)if(J.publique(n.nb[k]))nv++;}if(c.n()<7)for(int k=0;k<4;k++)if(vu.insert(n.nb[k]).second)l.push_back(n.nb[k]);}
  printf("%d carrefours, %d horloges (une sur %.1f), voisines %d\n",(int)l.size(),nh,l.size()/(float)nh,nv);for(int k=0;k<8;k++)printf("  a %d pas : %d / %d\n",k,pr[k],tt[k]);
  Cell b=z;for(Cell c:l)if(c.n()&&J.publique(c)){b=c;break;}printf("la plus proche : %d pas\n",b.n());
  Cell d=J.M.A.get(b).nb[0];d=J.pasVers(d,z);V u={1,0,0},f={0,1,0},g={0,0,-1};J.rareT=0;J.q.c=d;J.q.p=u;J.q.f=f;J.q.g=g;int n=0;
  for(int i=0;i<700&&n<14;i++){V o=vers(J.q.c,b,u);if(!J.ligne(J.q,o)){Cell c=J.pasVers(J.q.c,b);o=vers(J.q.c,c,u);}float an=Jeu::angle(J.q,o),ds=Jeu::dist(vers(J.q.c,b,u),J.q.p);J.image(fabsf(an)>.12f&&ds>.15f?(an>0?K_D:K_G):K_HAUT);if(i%14==0){img();n++;}}
  for(int i=0;i<30;i++)J.image(K_B);img();for(;n<17;n++)img();fclose(F);}
