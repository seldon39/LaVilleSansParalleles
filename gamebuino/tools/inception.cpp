// L'envers contre un calcul indépendant, en double précision, dans le repère du monde : sommets des immeubles par colonne, et pied des réverbères
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;static u16 im[SW*SH];typedef double D;struct W{D a[3];};
static W M_[6][3];                                                  // axes du monde vus de chaque carrefour
static W p3(W v,int i,int j){V w={(float)v.a[0],(float)v.a[1],(float)v.a[2]};w=passe(w,i,j);return W{{w.t,w.x,w.y}};}
static D dt(const W&a,const W&b){return a.a[0]*b.a[0]+a.a[1]*b.a[1]+a.a[2]*b.a[2];}
static W monde_(int c,V v){W u={{v.t,v.x,v.y}};W r;for(int k=0;k<3;k++)r.a[k]=dt(M_[c][k],u);return r;}
static W nm(W a){D n=1/sqrt(dt(a,a));for(D&x:a.a)x*=n;return a;}
static W cr(W a,W b){return W{{a.a[1]*b.a[2]-a.a[2]*b.a[1],a.a[2]*b.a[0]-a.a[0]*b.a[2],a.a[0]*b.a[1]-a.a[1]*b.a[0]}};}
int main(int a,char**v){Sy.init();J.boot(&Sy,0,5);J.balade(2);srand(a>1?atoi(v[1]):1);const int N=a>2?atoi(v[2]):300;
  for(int k=0;k<3;k++)for(int i=0;i<3;i++)M_[0][k].a[i]=i==k;int vu=1;for(int t=0;t<3;t++)for(int c=0;c<6;c++)if(vu>>c&1)for(int i=0;i<4;i++){int o=EVOIS[c*4+i];if(vu>>o&1)continue;vu|=1<<o;for(int k=0;k<3;k++)M_[o][k]=p3(M_[c][k],i,ECOTE[c*4+i]);}
  // hauteur de chaque pate, par octant
  D Hh[8];for(int c=0;c<6;c++){Cell C={(u32)c,0};const Noeud&n=J.M.A.get(C);for(int q=0;q<4;q++){V z={1,1,1};W w=monde_(c,rot(z,q));int o=0;for(int k=0;k<3;k++)o|=(w.a[k]>0)<<k;Hh[o]=(256+((n.h[q]>>4)&31)*6)/1024.*48/23;}}
  D s=sin(.17),co=cos(.17),S=sqrt(.5),kk=s*S/(co-s*S);W cn[3]={nm(W{{1,kk,kk}}),nm(W{{kk,1,kk}}),nm(W{{kk,kk,1}})},nn[3];for(int i=0;i<3;i++)nn[i]=nm(cr(cn[i],cn[(i+1)%3]));
  long col=0,ec[4]={0},lam=0,le=0;D pire=0;
  for(int it=0;it<N;it++){Pose&q=J.q;q.c.lo=rand()%6;q.c.hi=0;V o={1,0,0},f={0,1,0},g={0,0,-1};q.p=o;q.f=f;q.g=g;q.tourne(rand()%628*.01f);int nb=rand()%60;for(int i=0;i<nb;i++){q.va(.02f,0);J.repousse(q,.030f,false);q.range(J.M.A);}q.tourne(rand()%628*.01f);q.fixe();
    J.msgT=0;J.prepare();W P=monde_(q.c.lo,q.p),F=monde_(q.c.lo,q.f),G=monde_(q.c.lo,q.g);const D h=2287./256/92,K=92;const int hor=J.M.hor;
    for(int b=0;b<20;b++){J.bande(b,im+b*8*SH);for(int i=0;i<8;i++){const int x=b*8+i;const D sx=(x-79.5)/92,r=sqrt(1+sx*sx);W u;for(int k=0;k<3;k++)u.a[k]=(F.a[k]+G.a[k]*sx)/r;
      D haut=128;int nbat=0;bool dans=false;D som=0;const int NP=4000;     // marche le long du rayon
      for(int j=1;j<NP&&haut>0;j++){const D d=M_PI*j/NP;W Q;for(int k=0;k<3;k++)Q.a[k]=P.a[k]*cos(d)+u.a[k]*sin(d);W A={{fabs(Q.a[0]),fabs(Q.a[1]),fabs(Q.a[2])}};bool in=true;for(int k=0;k<3;k++)if(dt(A,nn[k])<=0)in=false;
        const D y0=hor+K*h*r*cos(d)/sin(d);if(in){int oc=0;for(int k=0;k<3;k++)oc|=(Q.a[k]>0)<<k;const D y=y0-K*r*Hh[oc]/sin(d);if(y<haut)haut=y;}else if(y0<haut)haut=y0;
        if(dans&&!in||in&&haut<=0){if(nbat<4){const int m=J.M.hE[i][nbat],e=(int)fabs(m-(haut<0?0:floor(haut+.5)));if(J.M.kE[i][nbat]){col++;ec[e>3?3:e]++;if(e>pire)pire=e;}}nbat++;}dans=in;}
      }}
    for(int c=0;c<6;c++)for(int w=0;w<4;w++){V l={ELT,ELX,ELX};l=rot(l,w);W L=monde_(c,l);D C=dt(L,P),A=dt(L,F),B=dt(L,G);if(A<.05)continue;int x;u32 gg;if(!J.M.projette(J.M.vis[c],l,x,gg))continue;lam++;D n=1/sqrt(C*C+A*A+B*B);D e=fabs(J.M.pied/32.-K*h*C/A);if(e>1||fabs(x-(79.5+92*B/A))>1.5)le++;}
  }
  printf("%d vues, %ld immeubles : ecart 0 px %.2f %%, 1 px %.2f %%, 2 px %.3f %%, plus %ld (pire %g) ; %ld reverberes, %ld mal places\n",N,col,100.*ec[0]/col,100.*ec[1]/col,100.*ec[2]/col,ec[3],pire,lam,le);}
