// Plan hyperbolique (courbure -1), points (t,x,y) avec t²-x²-y²=1. Partie en nombres à virgule : marche, ennemis, boussole.
#pragma once
#include "Pavage.h"
#include "Data.h"
#include "Envers.h"
#include <math.h>
#include <string.h>
namespace P{
// Fonctions usuelles, juste assez précises pour le jeu (erreur < 0,0005) : la bibliothèque mathématique coûterait 7 Ko.
static float sinusCourt(float a,float&c){float a2=a*a;c=1-a2*(.5f-a2*(1/24.f-a2*(1/720.f)));return a*(1-a2*(1/6.f-a2*(1/120.f)));}
static float sinC(float a,float&c){int k=(int)(a*.63661977f+(a<0?-.5f:.5f));float s=sinusCourt(a-k*1.57079633f,c);switch(k&3){case 1:{float u=s;s=c;c=-u;}break;case 2:s=-s;c=-c;break;case 3:{float u=s;s=-c;c=u;}}return s;}
static float sinV(float a){float c;return sinC(a,c);}
static float atan2V(float y,float x){float ax=x<0?-x:x,ay=y<0?-y:y;bool s=ay>ax;float u=s?ax/(ay+1e-20f):ay/(ax+1e-20f),u2=u*u;float r=u*(.99997726f+u2*(-.33262347f+u2*(.19354346f+u2*(-.11643287f+u2*(.05265332f-u2*.01172120f)))));if(s)r=1.57079633f-r;if(x<0)r=3.14159265f-r;return y<0?-r:r;}
static float logV(float x){union{float f;uint32_t u;}v;v.f=x;int e=(int)(v.u>>23)-127;v.u=(v.u&0x7FFFFFu)|0x3F800000u;float m=v.f;if(m>1.41421356f){m*=.5f;e++;}float t=(m-1)/(m+1),t2=t*t;return e*.69314718f+2*t*(1+t2*(1/3.f+t2*(.2f+t2*(1/7.f))));}
struct V{float t,x,y;};
static __attribute__((noinline)) V operator+(const V&a,const V&b){V r={a.t+b.t,a.x+b.x,a.y+b.y};return r;}
static __attribute__((noinline)) V operator*(const V&a,float s){V r={a.t*s,a.x*s,a.y*s};return r;}
static bool ENV=false;                             // vrai dans l'envers de la ville : la sphère t²+x²+y²=1, pavée par les six carrés du cube
static __attribute__((noinline)) float dot(const V&a,const V&b){float t=a.t*b.t;return a.x*b.x+a.y*b.y+(ENV?t:-t);}
static __attribute__((noinline)) V rot(V v,int q){float a;switch(q&3){case 1:a=v.x;v.x=-v.y;v.y=a;break;case 2:v.x=-v.x;v.y=-v.y;break;case 3:a=v.x;v.x=v.y;v.y=-a;}return v;}
static __attribute__((noinline)) V mir(V v){float a=v.x;v.x=v.y;v.y=a;return v;}
static const float R0=.5306375f,CR=1.1441228f,SR=.5558930f,CL=1.6180340f,SL=1.2720196f;
static float TR=.4858684f;static V FN,FB;          // tangente de la demi-largeur d'un carrefour ; normale et milieu d'une façade
static const V FN_={.1722664f*0+C_NT/16384.f,C_NX/16384.f,C_NY/16384.f},FB_={C_BT/16384.f,C_BX/16384.f,C_BY/16384.f}; // normale (vers le mur) et milieu de la façade du coin 0, côté 0
V passe(V v,int i,int j);                         // du repère d'un carrefour à celui du voisin : sortie par i, entrée par j
float coss(float),acosh1(float);
struct Noeud{Cell c;Cell nb[4];u16 h[4];u16 idx;u8 cote,mur;u16 vu;}; // voisins, nom des quatre pâtés de maisons, rang du coin (4 bits chacun), côtés d'entrée, rues barrées ; quatre bits du haut de mur : passages mous, que le joueur traverse
struct Atlas{
  static const int N=64;Noeud t[N];u16 ici;u8 barre,fond;u32 graine;                // fond : au-delà de cette distance de l'entrée, toutes les rues sont barrées
  void vide(u8 b,u32 g,int f=LOIN){fond=(u8)f;memset(t,0xFF,sizeof t);for(int i=0;i<N;i++)t[i].vu=0;ici=1;barre=b;graine=g;}
  int trouve(Cell c){int old=0;u16 a=0;for(int i=0;i<N;i++){Noeud&n=t[i];if(n.c.lo==c.lo&&n.c.hi==c.hi){n.vu=ici;return i;}u16 d=ici-n.vu;if(d>a){a=d;old=i;}}calcule(t[old],c);t[old].vu=ici;return old;}
  Noeud&get(Cell c){return t[trouve(c)];}
  void calcule(Noeud&n,Cell c);
  static int cote(const Noeud&n,int i){return n.cote>>(2*i)&3;}
};
struct Pose{Cell c;V p,f,g;                       // carrefour, position, direction de marche, droite
  void tourne(float a);void va(float df,float dg);void fixe();bool range(Atlas&A);};
V vers(Cell from,Cell to,V v,bool dir=false);     // point (ou direction lointaine) d'un autre carrefour, vu d'ici
#ifdef PAVAGE_ICI
V passe(V v,int i,int j){v=rot(v,-i);if(ENV){float a=v.t;v.t=v.x;v.x=-a;return rot(v,j-2);}float t=CL*v.t-SL*v.x,x=CL*v.x-SL*v.t;v.t=t;v.x=x;return rot(v,j-2);}
void Atlas::calcule(Noeud&n,Cell c){
  n.c=c;n.cote=n.mur=0;n.idx=0;
  if(ENV){for(int i=0;i<4;i++){n.nb[i].hi=0;n.nb[i].lo=EVOIS[c.lo*4+i];n.cote|=(u8)(ECOTE[c.lo*4+i]<<(2*i));}
    for(int v=0;v<4;v++){u32 a=c.lo,b=a;int k=v,bv=v,bk=0;for(int q=1;q<3;q++){int j=ECOTE[a*4+k];a=EVOIS[a*4+k];k=(j+3)&3;if(a<b){b=a;bv=k;bk=q;}}Cell B={b,0};n.h[v]=(u16)melange(B,graine+700+bv);n.idx|=((3-bk)%3)<<(4*v);}return;}
  State s=state(c);
  for(int i=0;i<4;i++){Move m=bouge(c,i);n.nb[i]=m.c;n.cote|=m.side<<(2*i);
    if((c.n()>m.c.n()?c.n():m.c.n())>fond)n.mur|=1<<i;
    else if(barre){bool arbre=(i==0&&c.n())||(m.side==0&&m.c.n()>c.n());      // les rues de l'arbre restent ouvertes : tout reste accessible
      if(!arbre){bool k=c<m.c;Cell a=k?c:m.c;u32 h=melange(a,graine+(k?i:m.side));if((h&255)<barre)n.mur|=(h>>8&1)?1<<i:17<<i;}}}
  (void)s;
  for(int v=0;v<4;v++){Cell a=c,b=c;int k=v,bv=v,bk=0;for(int q=1;q<5;q++){Move m=q==1?Move{n.nb[k],(u8)cote(n,k)}:bouge(a,k);a=m.c;k=(m.side+3)&3;if(a<b){b=a;bv=k;bk=q;}}
    n.h[v]=(u16)melange(b,graine+100+bv);n.idx|=((5-bk)%5)<<(4*v);}
}
void Pose::tourne(float a){float k,s=sinC(a,k);V F=f*k+g*s,G=g*k+f*-s;f=F;g=G;}
void Pose::va(float df,float dg){float l2=df*df+dg*dg;if(l2<1e-12f)return;
  if(ENV){float c=1-l2*(.5f-l2*(1/24.f)),s=1-l2*(1/6.f-l2*(1/120.f)),e=-.5f+l2*(1/24.f);V u=f*df+g*dg,q=p*c+u*s,d=p*-s+u*e;f=f+d*df;g=g+d*dg;p=q;return;}
  float c=1+l2*(.5f+l2*(1/24.f)),s=1+l2*(1/6.f+l2*(1/120.f)); // pas courts : séries de cosh et sinh
  V u=f*df+g*dg,q=p*c+u*s;                                  // transport parallèle : f <- f + p·s·df + u·(cosh-1)/l²·df
  float e=.5f+l2*(1/24.f);V d=p*s+u*e;f=f+d*df;g=g+d*dg;p=q;}
void Pose::fixe(){if(ENV){p=p*(1/sqrtf(dot(p,p)));f=f+p*-dot(f,p);f=f*(1/sqrtf(dot(f,f)));g=g+p*-dot(g,p);g=g+f*-dot(g,f);g=g*(1/sqrtf(dot(g,g)));return;}
  p=p*(1/sqrtf(-dot(p,p)));f=f+p*dot(f,p);f=f*(1/sqrtf(dot(f,f)));g=g+p*dot(g,p);g=g+f*-dot(g,f);g=g*(1/sqrtf(dot(g,g)));}
bool Pose::range(Atlas&A){bool ch=false;for(int k=0;k<4;k++){int i=-1;float m=TR*p.t+1e-5f;for(int s=0;s<4;s++){V r=rot(p,-s);if(r.x>m){m=r.x;i=s;}}if(i<0)break;const Noeud&n=A.get(c);int j=Atlas::cote(n,i);p=passe(p,i,j);f=passe(f,i,j);g=passe(g,i,j);c=n.nb[i];ch=true;}return ch;}
void geometrie(bool e){ENV=e;TR=e?1.f:.4858684f;if(e){V n={-E_NT/16384.f,-E_NX/16384.f,E_NY/16384.f},b={E_BT/16384.f,E_BX/16384.f,E_BY/16384.f};FN=n;FB=b;}else{FN=FN_;FB=FB_;}}
V vers(Cell from,Cell to,V v,bool dir){if(ENV){for(int k=0;k<2&&!(from==to);k++){int i=0;for(int j=0;j<4;j++)if(EVOIS[to.lo*4+j]==from.lo)i=j;v=passe(v,i,ECOTE[to.lo*4+i]);to.lo=EVOIS[to.lo*4+i];}return v;}
  int k=commun(from,to);while(to.n()>k){v=passe(v,0,to.digit(to.n()-1));to=to.moins();if(dir)v=v*(1/v.t);}for(;k<from.n();k++){v=passe(v,from.digit(k),0);if(dir)v=v*(1/v.t);}return v;}
#endif
}
