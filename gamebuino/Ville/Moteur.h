// Moteur : vue à la première personne d'une ville hyperbolique, en nombres entiers.
// Le rayon de la colonne x part de p dans la direction w = f + s·g, s = SX[x]. Le point p·T + w·... est noté p·z + w, avec z = 1/T.
//  - le long d'un mur (une droite du plan), z est une fonction affine de s : une façade coûte une division, puis une addition par colonne ;
//  - un point de hauteur tanh H se voit à K·H·G pixels de l'horizon, G = 1/sinh(distance) = racine(z² - 1 - s²).
// Un parcours des carrefours visibles, de rue en rue, remplit le tampon de profondeur ; l'image est ensuite dessinée colonne par colonne.
#pragma once
#include "Plan.h"
#include "Sprites.h"
#include "Police.h"
namespace P{
enum{SW=160,SH=128,MV=40,MO=56,NR=110};                           // NR : rangées au plus de part et d'autre de l'horizon, regard levé ou baissé
struct V3{s32 t,x,y;};
#define VITE inline __attribute__((always_inline))
static VITE s32 mq(s32 a,s32 b){return (a>>14)*b+(s32)(((u32)(a&0x3FFF)*(u32)b)>>14);}     // a·b, b en Q14 positif ou négatif
static inline s32 mqs(s32 a,s32 b){return b<0?-mq(a,-b):mq(a,b);}
static inline s32 m16(s32 a,s32 b){u32 l=a&0xFFFF;return (s32)((u32)(a>>16)*(u32)b+l*(u32)(b>>16)+((l*(u32)(b&0xFFFF))>>16));}
static inline u16 rev(u16 v){return (u16)(v<<8|v>>8);}
static inline __attribute__((always_inline)) u16 melc(u32 c,u32 d,u32 k){                       // mélange de couleurs non inversées, k sur 16
  u32 a=(c|c<<16)&0x07E0F81F,b=(d|d<<16)&0x07E0F81F;a=(a+(((b-a)*k)>>4))&0x07E0F81F;return (u16)(a|a>>16);}
#if defined(__arm__)
static inline u32 rev2(u32 v){__asm__("rev16 %0,%1":"=l"(v):"l"(v));return v;}
#else
static inline u32 rev2(u32 v){return (v&0x00FF00FFu)<<8|(v>>8&0x00FF00FFu);}
#endif
static u32 racine(u32 v){                                        // racine carrée entière, précision relative 1/20000
  if(v<4)return v?1:0;int s=0;if(v<1u<<16){v<<=16;s=8;}if(v<1u<<24){v<<=8;s+=4;}if(v<1u<<28){v<<=4;s+=2;}if(v<1u<<30){v<<=2;s++;}
  u32 i=(v>>24)-64,f=(v>>8)&0xFFFF,a=RAC[i],b=RAC[i+1];return (a+(((b-a)*f)>>16))>>s;}
static u32 hauteur(s32 z,s32 r){                                 // G en Q10 ; z et r en Q16
  s32 d=z-r;if(d<=0)return 0;
  if(z<3<<16)return racine((u32)d*(u32)((z+r)>>4))>>4;
  return racine((u32)(d>>6)*(u32)((z+r)>>6));}
static u32 hauteurE(s32 z,s32 r){                                // sur la sphère : G = racine(z² + 1 + s²)
  u32 a=(u32)(z<0?-z:z);if(a<3u<<16){a>>=2;u32 b=(u32)r>>2;return racine(a*a+b*b)>>4;}if(a>60u<<16)a=60u<<16;a>>=6;u32 b=(u32)r>>6;return racine(a*a+b*b);}
static int niveau(u32 g){if(!g)return 23;int e=0;while(g>=16){g>>=1;e++;}if(g<8)return 23;return NIVG[e>12?103:(e*8+(g&7))];} // brume 0..23
struct Vis{u8 noeud,par,entree,a,b;V3 p,f,g;s32 zA,zB;};
struct Obj{s16 x;u16 g,k;s16 b;u8 type,arg;};                       // g : grandeur à l'écran ; k : proximité (égale à g, sauf au-delà du quart de tour de la sphère) ; b : le pied, sous l'horizon, en 1/32 de pixel
struct Porte{Cell c[2];u8 v[2],s[2];u8 genre;};                   // façade : carrefour, sommet, moitié ; et la même vue du carrefour voisin
struct Rangee{u32 F;const u16*pal;};
struct Trace{s32 px,cx,py,cy;const u8*sol;const u16*fin;uintptr_t somme;};
#if defined(__arm__)
extern "C"{void planEnvers(u16*,const u16*const*,intptr_t,const Trace*)__attribute__((long_call));void planVille(u16*,const Rangee*,intptr_t,const Trace*)__attribute__((long_call));void planDouble(u16*,const Rangee*,intptr_t,const Trace*)__attribute__((long_call));void planMoquette(u16*,const Rangee*,intptr_t,const Trace*)__attribute__((long_call));void tuile(u16*,const u8*,u32,u32,int,const u16*)__attribute__((long_call));}
#else
static void planC(u16*d,const Rangee*r,intptr_t dz,const Trace*t,int mode){for(;d!=t->fin;d++,r++){u32 z=*(const u16*)((uintptr_t)d+dz);u32 X=(u32)(t->cx+((s32)((u32)t->px*z)>>10))*r->F,Y=(u32)(t->cy+((s32)((u32)t->py*z)>>10))*r->F;
  u32 a=(X^(u32)((s32)X>>31))>>23,b=(Y^(u32)((s32)Y>>31))>>23;if(b>a){u32 q=a;a=b;b=q;}if(!mode){if(b>101)b=101;*d=r->pal[t->sol[b<<8|a]];continue;}if(b>101)b=101;u32 v=t->sol[b<<8|a];*d=r->pal[v&15];if(mode==1)*(u16*)(t->somme-(uintptr_t)d)=r->pal[16+(v>>4)];}}
static void planEnvers(u16*d,const u16*const*r,intptr_t dz,const Trace*t){s32 X_=t->cx,Y_=t->cy;for(;d!=t->fin;d++,r++,X_+=t->px,Y_+=t->py){u32 F=*(const u16*)((uintptr_t)d+dz),X=(u32)X_*F,Y=(u32)Y_*F;
  u32 a=(X^(u32)((s32)X>>31))>>23,b=(Y^(u32)((s32)Y>>31))>>23;if(b>a){u32 q=a;a=b;b=q;}if(b>101)b=101;*d=(*r)[t->sol[b<<8|a]];}}
static void planVille(u16*d,const Rangee*r,intptr_t dz,const Trace*t){planC(d,r,dz,t,0);}
static void planDouble(u16*d,const Rangee*r,intptr_t dz,const Trace*t){planC(d,r,dz,t,1);}
static void planMoquette(u16*d,const Rangee*r,intptr_t dz,const Trace*t){planC(d,r,dz,t,2);}
static void tuile(u16*d,const u8*t,u32 pos,u32 pas,int n,const u16*p){while(n-->0){*d++=p[t[pos>>16]];pos+=pas;}}
#endif
struct Tex{const char*s;s16 x,y;u16 c;u8 z;};
struct Mur{u16 id;s32 np;V3 e;s32 pe,fe,ge,pb,fb,gb;u8 vis,moitie;u16 h;u8 fac,genre;}; // façade en cours de dessin
struct Face{s32 pe,fe,ge,pb,fb,gb;u16 h;u8 fac,genre;};             // l'envers : les 24 façades
struct Droite{s32 A,B;};                                          // z = A + B·s
// Rayon de courbure : 28 m dans la ville, 10 m dans les couloirs, 15 m dans l'envers. Les plans sont fixés par la géométrie (cinq coins droits, ou
// trois) ; seul compte le rapport entre les hauteurs et ce rayon : tout ce qui est vertical est donc 2,8 ou 1,87 fois plus grand qu'en ville.
enum{OEIL=1225,OEILC=3430,OEILE=2287};                           // 256·K·hauteur des yeux ; un pixel de hauteur : OEIL/256·cot(d) ou /sinh(d)
struct Moteur{
  Atlas A;Vis vis[MV];int nv;union{struct{s32 colZ[SW];u16 colW[SW];};struct{Face fa[24];Droite mur[24],bord[24];};};
  int haulant;                                                    // hauteur de la lanterne de la Poste : 92·tanh, Q8
  int hor;u8 monde;u8 noir;u8 alerte;                             // monde : 0 ville, 1 couloirs ; noir : éclairage éteint
  Porte po[3];u8 npo;Obj ob[MO];u8 nob;Tex tx[16];u8 ntx;
  struct Voile{s16 x0,y0,x1,y1;u8 k;}vo[4];u8 nvo;struct Icone{s16 x,y;u8 t,f;}ic[10];u8 nic;u8 peur;union{u16 gcol[8];u16 kE[8][4];};u8 hE[8][4]; // dans l'envers, jusqu'à quatre immeubles par colonne : proximité et sommet ; peur 0..15 : l'image s'assombrit par les bords
  Mur mu;enum{NP=10};u16 pal[NP][32];u16 palK[NP];u8 palN;
  union{Rangee ran[NR];const u16*ranE[2*NR];};u8 ranK;       // dans l'envers : une palette par rangée, NR au-dessus de l'horizon et NR au-dessous
  void rangees(){u8 k=(u8)(1+monde*2+(noir?1:0)+(ENV?8:0));if(k==ranK)return;ranK=k;if(ENV){rangeesE();return;}for(int j=0;j<NR;j++){const int i=monde?(5*j+2)/14:j,n=NIVY[i<74?i:73];ran[j].F=monde?763364u/(u32)(2*j+1):j<74?FY[j]:272630u/(u32)(2*j+1);ran[j].pal=monde?COULPAL+(noir?768:0)+n*32:noir?SOLNOIR+(n>>1)*128:SOLPAL+n*128;}}
  struct Noeuds{u16 n[11][74],suite[NR-74];};Noeuds&fE(){return *(Noeuds*)(vis+6);}  // 1/racine(1+s²+z²) toutes les huit colonnes, rangé dans la place des carrefours que la sphère n'a pas
  void rangeesE(){static_assert(sizeof(Vis)*(MV-6)>=sizeof(Noeuds),"place");for(int j=0;j<NR;j++){const float z=(j+.5f)*(256.f/OEILE),q=1+z*z;if(j>=74)fE().suite[j-74]=(u16)(65536*147/(2*j+1));else for(int i=0;i<11;i++){const float u=i*(8/92.f);fE().n[i][j]=(u16)(65535.f/sqrtf(q+u*u));}
      const int n=niveauE((u32)(1024*sqrtf(q)),0),m=niveauE((u32)(1024*sqrtf(q)),1);ranE[NR+j]=SOLCY+(n>14?14:n)*128;ranE[NR-1-j]=SOLCY+(m>14?14:m)*128;}}
  static int niveauE(u32 g,bool loin){const int n=niveau(g)*5>>3;return loin?n+1:n;}
  s16 lx,ly;u8 lune;s16 et[40];u8 ey[40];u8 t;                      // lune, étoiles
  static s32 q16(float v){return (s32)(v*65536.f);}
  static V3 v3(V v){V3 r={q16(v.t),q16(v.x),q16(v.y)};return r;}
  static VITE V3 tour(V3 v,int q){s32 a;switch(q&3){case 1:a=v.x;v.x=-v.y;v.y=a;break;case 2:v.x=-v.x;v.y=-v.y;break;case 3:a=v.x;v.x=v.y;v.y=-a;}return v;}
  static V3 __attribute__((noinline)) passeE(V3 v,int i,int j){v=tour(v,-i);s32 a=v.t;v.t=v.x;v.x=-a;return tour(v,j-2);}
  static VITE V3 passe3(V3 v,int i,int j){v=tour(v,-i);s32 t=mq(v.t,C_CL)-mq(v.x,C_SL),x=mq(v.x,C_CL)-mq(v.t,C_SL);v.t=t;v.x=x;return tour(v,j-2);}
  static s32 colonne(s32 F,s32 G){s32 f=F>>4,g=G>>4;s32 v=(g<0?-g:g);if(v>f*2)v=f*2;v=(s32)((u32)v*1472u/(u32)f);return g<0?1272-v:1272+v;} // abscisse en 1/16 de pixel
  // étendue à l'écran d'un segment vu de face ; faux s'il est derrière
  static bool etendue(s32 F0,s32 G0,s32 F1,s32 G1,int&xa,int&xb){
    const s32 E=400;bool a=F0>E,b=F1>E;if(!a&&!b)return false;s32 X0,X1;
    if(a)X0=colonne(F0,G0);if(b)X1=colonne(F1,G1);
    if(!a||!b){s64 c=(s64)G0*F1-(s64)G1*F0;if(!a){c=b?c:-c;X0=c>0?99999:-99999;}else{c=-c;X1=c>0?99999:-99999;}}
    if(X0>X1){s32 t=X0;X0=X1;X1=t;}
    xa=X0<0?0:(X0+8)>>4;xb=X1>99990?SW-1:(X1+7)>>4;if(xb>=SW)xb=SW-1;return xa<=xb&&X1>=0;}
  static bool ligne(s32 np,s32 nf,s32 ng,s32&A_,s32&B_){           // z = -(n·w)/(n·p), np<0
    u32 d=(u32)-np;if(d<16)return false;u32 r=0xFFFFFFFFu/d;A_=(s32)(((s64)nf*r)>>16);B_=(s32)(((s64)ng*r)>>16);return A_<(1<<23)&&A_>-(1<<23)&&B_<(1<<23)&&B_>-(1<<23);}
  void raye(s32 A_,s32 B_,int xa,int xb,u16 id){                   // pose un mur dans le tampon de profondeur
    s32 z=(A_+mqs(B_,SX[xa]))*16,d=(s32)(((s64)B_*11396)>>16);
    for(int x=xa;x<=xb;x++,z+=d)if(z>colZ[x]){colZ[x]=z;colW[x]=id;}}
  void debut(const Pose&q){
    A.ici++;rangees();mu.id=0xFFFF;palN=0;for(int i=0;i<NP;i++)palK[i]=0xFFFF;if(ENV){debutE(q);return;}for(int x=0;x<SW;x++){colZ[x]=0;colW[x]=0xFFFF;}
    nv=1;Vis&r=vis[0];r.noeud=(u8)A.trouve(q.c);r.par=255;r.entree=255;r.a=0;r.b=SW-1;r.p=v3(q.p);r.f=v3(q.f);r.g=v3(q.g);r.zA=r.zB=0;
    for(int k=0;k<nv;k++)visite(k);}
  // l'envers : les six carrefours et les 24 façades, d'un coup ; chaque colonne trouve ensuite elle-même les pâtés qu'elle traverse
  static Droite droite(s32 np,s32 nf,s32 ng){                       // z = -(n·w)/(n·p)
    if(np<0){np=-np;}else{nf=-nf;ng=-ng;}if(np<130)np=130;const u32 r=0xFFFFFFFFu/(u32)np;Droite d={(s32)(((s64)nf*r)>>16),(s32)(((s64)ng*r)>>16)};return d;}
  void debutE(const Pose&q){
    nv=6;Vis&r=vis[q.c.lo];r.p=v3(q.p);r.f=v3(q.f);r.g=v3(q.g);ici=(u8)q.c.lo;dehors=0;
    for(int fait=1<<q.c.lo,tour_=0;tour_<2;tour_++)for(int k=0,deja=fait;k<6;k++)if(deja>>k&1)for(int i=0;i<4;i++){const int o=EVOIS[k*4+i];if(fait>>o&1)continue;fait|=1<<o;const int j=ECOTE[k*4+i];vis[o].p=passeE(vis[k].p,i,j);vis[o].f=passeE(vis[k].f,i,j);vis[o].g=passeE(vis[k].g,i,j);}
    for(int k=0;k<6;k++){Cell c={(u32)k,0};vis[k].noeud=(u8)A.trouve(c);const Noeud&n=A.t[vis[k].noeud];
      for(int v=0;v<4;v++){const V3 p=tour(vis[k].p,-v),f=tour(vis[k].f,-v),g=tour(vis[k].g,-v);const int e=k*4+v;Face&F=fa[e];
        F.pe=pR<true>(p.t,p.x);F.fe=pR<true>(f.t,f.x);F.ge=pR<true>(g.t,g.x);F.pb=pB<true>(p.t,p.x,p.y);F.fb=pB<true>(f.t,f.x,f.y);F.gb=pB<true>(g.t,g.x,g.y);bord[e]=droite(F.pe,F.fe,F.ge);
        const s32 np=pN<true>(p.t,p.x,p.y);if(np>0)dehors|=1u<<e;mur[e]=droite(np,pN<true>(f.t,f.x,f.y),pN<true>(g.t,g.x,g.y));
        F.h=n.h[v];F.fac=(u8)(n.idx>>(4*v)&15);F.genre=0;for(int i=0;i<npo;i++)for(int j=0;j<2;j++)if(po[i].v[j]==v&&!po[i].s[j]&&po[i].c[j]==n.c)F.genre=po[i].genre;}}}
  u8 ici;u32 dehors;                                               // carrefour du joueur ; façades vues de dos
  static __attribute__((noinline)) s32 mql(s32 a,s32 b){return mq(a,b);}   // sans recopie : la sphère a de la marge
  // les mêmes droites, en version plan hyperbolique (E faux) ou sphère (E vrai)
  template<bool E>static VITE s32 pN(s32 t,s32 x,s32 y){return E?mql(y,E_NY)-mql(x,E_NX)-mql(t,E_NT):mq(x,C_NX)+mq(y,C_NY)-mq(t,C_NT);}  // façade
  template<bool E>static VITE s32 pB(s32 t,s32 x,s32 y){return E?mql(x,E_BX)+mql(y,E_BY)+mql(t,E_BT):mql(x,C_BX)+mql(y,C_BY)-mql(t,C_BT);}  // son milieu
  template<bool E>static VITE s32 pK(s32 t,s32 xy){return E?mql(xy,E_KX)+mql(t,E_KT):mql(xy,C_KX)-mql(t,C_KT);}                             // coin
  template<bool E>static VITE s32 pR(s32 t,s32 x){return E?mql(x-t,E_R):mq(x,C_CR)-mq(t,C_SR);}                                          // bord du carrefour
  void visite(int k){const bool E=false;
    Vis&q=vis[k];const Noeud&n=A.t[q.noeud];
    struct{s32 F,G;}c[4],b0[4],b1[4];                              // coin, milieux des deux façades de chaque pâté
    for(int v=0;v<4;v++){V3 f=tour(q.f,-v),g=tour(q.g,-v);c[v].F=pK<E>(f.t,f.x+f.y);c[v].G=pK<E>(g.t,g.x+g.y);
      b0[v].F=pB<E>(f.t,f.x,f.y);b1[v].F=pB<E>(f.t,f.y,f.x);b0[v].G=pB<E>(g.t,g.x,g.y);b1[v].G=pB<E>(g.t,g.y,g.x);}
    for(int v=0;v<4;v++){V3 p=tour(q.p,-v);
      for(int m=0;m<2;m++){int xa,xb;s32 px=m?p.y:p.x,py=m?p.x:p.y,np=pN<E>(p.t,px,py);if(np>=0)continue; // vue de dos
        if(!(m?etendue(c[v].F,c[v].G,b1[v].F,b1[v].G,xa,xb):etendue(b0[v].F,b0[v].G,c[v].F,c[v].G,xa,xb)))continue;
        if(xa<q.a)xa=q.a;if(xb>q.b)xb=q.b;if(xa>xb)continue;
        V3 f=tour(q.f,-v),g=tour(q.g,-v);s32 nf=m?pN<E>(f.t,f.y,f.x):pN<E>(f.t,f.x,f.y),ng=m?pN<E>(g.t,g.y,g.x):pN<E>(g.t,g.x,g.y);
        s32 A_,B_;if(ligne(np,nf,ng,A_,B_))raye(A_,B_,xa,xb,(u16)(k<<4|v<<1|m));}}
    for(int i=0;i<4;i++){if(i==q.entree)continue;int d=(i+3)&3,xa,xb;V3 p=tour(q.p,-i);s32 np=pR<E>(p.t,p.x);const bool seuil=np>(n.mur>>i&1?-1966:-4096)&&(!(n.mur>>i&1)||n.mur>>(4+i)&1); // pile sur la limite entre deux carrefours : on voit tout l'autre
      if(seuil){np=-4096;xa=0;xb=SW-1;}else if(!etendue(b0[i].F,b0[i].G,b1[d].F,b1[d].G,xa,xb))continue;
      if(xa>0)xa--;if(xb<SW-1)xb++;if(xa<q.a)xa=q.a;if(xb>q.b)xb=q.b;if(xa>xb)continue;
      if(b0[i].F>720896&&b1[d].F>720896)continue;                  // sinh de la distance > 11 : perdu dans la brume
      V3 f=tour(q.f,-i),g=tour(q.g,-i);if(np>=0)continue;
      s32 A_,B_;if(!ligne(np,pR<E>(f.t,f.x),pR<E>(g.t,g.x),A_,B_))continue;
      if(!seuil&&n.mur>>i&1){raye(A_,B_,xa,xb,(u16)(k<<4|8|i));continue;}
      if(nv>=MV)continue;
      int j=Atlas::cote(n,i);Vis&o=vis[nv];o.noeud=(u8)A.trouve(n.nb[i]);o.par=(u8)k;o.entree=(u8)j;o.a=(u8)xa;o.b=(u8)xb;o.zA=A_;o.zB=B_;o.p=passe3(q.p,i,j);o.f=passe3(q.f,i,j);o.g=passe3(q.g,i,j);nv++;}
  }
  // ---- objets posés au sol (réverbères, passants...) : à appeler après debut()
  u16 proche;s16 pied;                                                      // proximité du dernier point projeté
  bool projette(const Vis&q,V o,int&x,u32&g){V3 P=v3(o);if(ENV)P.t=-P.t;s32 F=(s32)(((s64)P.x*q.f.x+(s64)P.y*q.f.y-(s64)P.t*q.f.t)>>16);if(F<(ENV?700:3000))return false;s32 G=(s32)(((s64)P.x*q.g.x+(s64)P.y*q.g.y-(s64)P.t*q.g.t)>>16);
    s32 X=colonne(F,G);x=X>>4;g=67108864u/(u32)F;{u32 k=g;pied=(s16)((g>65535?65535:g)*(monde?OEILC:OEIL)>>13);if(ENV){const s32 C=(s32)(((s64)P.x*q.p.x+(s64)P.y*q.p.y-(s64)P.t*q.p.t)>>18);if(C<0)k=1048576u/g;const s32 b=mqs((s32)((g>>2)*OEILE>>8),C)>>3;pied=(s16)(b>32000?32000:b<-32000?-32000:b);}proche=(u16)(k>65535?65535:k);}return X>-900&&X<SW*16+900;}
  void objet(int x,u32 g,int type,int arg){if(nob>=MO||!ENV&&g<(u32)(type==S_HORLOGE||(type==S_DEST&&monde)?90:460))return;int j=nob++;while(j>0&&ob[j-1].k>proche){ob[j]=ob[j-1];j--;}Obj o={(s16)x,(u16)(g>65535?65535:g),proche,pied,(u8)type,(u8)arg};ob[j]=o;}
  int voit(Cell c,V p,int type,int arg){int r=0;for(int k=0;k<nv;k++)if(A.t[vis[k].noeud].c==c){int x;u32 g;if(projette(vis[k],p,x,g)){objet(x,g,type,arg);r=1;}break;}return r;}
  // ---- dessin d'une colonne
  const u16*HOT palette(int teinte,int lum,int niv);
  struct{s32 F,R,cz;s16 c,s;}hl[3];                                 // les horloges en vue : leur centre devant et à droite, cos ou cosh de la distance, cap du joueur
  void horloge(const Obj&o,int x0,u16*buf,const u16*p);
  int visible(int i,const Obj&o)const{if(!ENV)return gcol[i]<=o.k?SH:0;int l=SH;for(int n=0;n<4&&kE[i][n]>o.k;n++)l=hE[i][n];return l;}   // dans l'envers, ce qui est loin dépasse des toits
  void prepare(u16 id){const bool E=false;                                           // change de façade
    mu.id=id;int k=id>>4;mu.vis=(u8)k;const Vis&q=vis[k];const Noeud&n=A.t[q.noeud];int v=(id>>1)&3,m=id&1;V3 p,f,g;
    if(!E&&id&8){v=id&3;p=tour(q.p,-v);f=tour(q.f,-v);g=tour(q.g,-v);   // rue barrée : abscisse y le long du bord
      mu.pe=p.y;mu.fe=f.y;mu.ge=g.y;mu.pb=mq(p.t,C_CR)-mq(p.x,C_SR);mu.fb=mq(f.t,C_CR)-mq(f.x,C_SR);mu.gb=mq(g.t,C_CR)-mq(g.x,C_SR);mu.moitie=2;mu.h=n.h[v];mu.fac=9;mu.genre=n.mur>>(4+v)&1;return;}
    p=tour(q.p,-v);f=tour(q.f,-v);g=tour(q.g,-v);if(m){s32 a=p.x;p.x=p.y;p.y=a;a=f.x;f.x=f.y;f.y=a;a=g.x;g.x=g.y;g.y=a;}
    // -(q·e), e = (-SR,-CR,0) ; -(q·b)
    mu.pe=pR<E>(p.t,p.x);mu.fe=pR<E>(f.t,f.x);mu.ge=pR<E>(g.t,g.x);
    mu.pb=pB<E>(p.t,p.x,p.y);mu.fb=pB<E>(f.t,f.x,f.y);mu.gb=pB<E>(g.t,g.x,g.y);if(!E){mu.pb=-mu.pb;mu.fb=-mu.fb;mu.gb=-mu.gb;}
    mu.moitie=(u8)m;mu.h=n.h[v];int ix=n.idx>>(4*v)&15;mu.fac=(u8)(m?(ix+4)%5:ix);mu.genre=0;
    for(int i=0;i<npo;i++)for(int j=0;j<2;j++)if(po[i].v[j]==v&&po[i].s[j]==m&&po[i].c[j]==n.c)mu.genre=po[i].genre;}
  static u32 hz(u32 h,int a,int b){h=(h+a*40503u+b*30011u+77)*2654435761u;h^=h>>15;h*=2246822519u;return h>>16;}
  void ciel(float lf,float lg,int haut);void sprite(const Obj&o,int x0,u16*buf);void icone(const Icone&o,int x0,u16*buf);void HOT ecrit(Tex&t,int x0,u16*buf);void dessus(int x0,u16*buf);
  void texte(int x,int y,const char*s,u16 c,int z=1);void centre(int y,const char*s,u16 c,int z=1);void voile(int x0,int y0,int x1,int y1,int k);
  void bande(int k,u16*b){
    if(ENV)colonnesE(k*8,b);else colonnes(k*8,b);for(int i=0;i<nob;i++)sprite(ob[i],k*8,b);dessus(k*8,b);}
  void HOT colonnes(int x0,u16*buf);
  void plan(u16*d,int jb,int j0,int j1,int x,int w);
  template<bool E>int facade(u16*d,int x,s32 z,u32 g,int yb,int bmax,u16 id);
  void colonnesE(int x0,u16*buf);
  u16 zc[NR];                                                      // couloirs : profondeur de chaque rangée du sol pour deux colonnes, z = racine(G²+1+s²) - r, en Q12
  void rangsC(int ax){const u32 r=(u32)RX[ax|1]>>2;for(int j=0;j<20;j++){const u32 g=(u32)(2*j+1)*1223u>>1;zc[j]=(u16)((racine(g*g+r*r)-r)>>2);}
    const u16*d=DZ+(ax>>1)*74;u32 v=41*11703u-32768u;for(int j=20;j<NR;j++,v+=23406){const int i=v>>16;zc[j]=(u16)(d[i]+((u32)(d[i+1]-d[i])*(v>>8&255)>>8));}}   // plus près, la table de la ville, étirée
  int fini(int x,s32&z,u32&g){z=colZ[x]>>4;s32 r=RX[x<80?79-x:x-80];g=colZ[x]?hauteur(z,r):0;return colW[x];}
};
// l'envers est un cyanotype : un bleu selon la lumière, du blanc pour ce qui est allumé (tools/art.py fait le même calcul pour le sol)
static u16 cyano(u32 c){int r=c>>11,g=c>>5&63,b=c&31;u32 v=RAMPE[(r*154+g*141+b*76)>>8];int k=((r-b)*27-180)>>4;return k<=0?(u16)v:melc(v,0xFFFF,(u32)(k>16?16:k));}
// les passants, eux, sont à l'encre rouge
static u16 encre(u32 c){u32 l=((c>>11)*154+(c>>5&63)*141+(c&31)*76)>>8;return l<32?melc(0x48A2,0xEA66,l>>1):melc(0xEA66,0xFF9A,(l-32)>>1);}
const u16*Moteur::palette(int teinte,int lum,int niv){u16 key=(u16)(teinte<<8|lum<<5|niv);for(int i=0;i<NP;i++)if(palK[i]==key)return pal[i];
    int s=palN;palN=palN==NP-1?0:palN+1;palK[s]=key;u16*d=pal[s];
    if(monde){const u16*o=PAPPAL+lum*32;u32 f=noir?JAN565:JAU565;int k=(niv*17)/23;if(k>16)k=16;for(int i=0;i<32;i++)d[i]=rev(melc(noir&&!(i>=24&&i<29)?(o[i]&0xE79C)>>2:o[i],f,i>=24&&i<29?k/3:k));return d;}
    const u16*o=FACPAL+(teinte<10?teinte*6+lum:40+teinte*2+lum/5)*32;u32 f=noir?BRNOIR565:BRUME565;int k=(niv*15)/23;
    if(noir)for(int i=0;i<32;i++){u32 c=o[i];int e=EMIS[i];if(!e)c=(c&0xE79C)>>2;d[i]=rev(melc(c,f,(u32)(k*(16-e*3/4)+8)>>4));}
    else{const u32 M=0x07E0F81F,F=(f|f<<16)&M;for(int i=0;i<32;i++){if(i==8){for(;i<16;i++)d[i]=rev(melc(o[i],f,(u32)(k*(16-EMIS[i]*3/4)+8)>>4));}u32 c=o[i],a=(c|c<<16)&M;a=(a+(((F-a)*k)>>4))&M;a|=a>>16;d[i]=rev((u16)a);}if(ENV)for(int i=0;i<32;i++)d[i]=rev(cyano(rev(d[i])));}return d;}
// façades : tuiles choisies par le nom du pâté de maisons
template<bool E>inline int Moteur::facade(u16*d,int x,s32 z,u32 g,int yb8,int bmax,u16 id){
  if(id!=mu.id){if(E){const Face&F=fa[id];mu.id=id;mu.pe=F.pe;mu.fe=F.fe;mu.ge=F.ge;mu.pb=F.pb;mu.fb=F.fb;mu.gb=F.gb;mu.h=F.h;mu.fac=F.fac;mu.genre=F.genre;}else prepare(id);}
  int s=SX[x];s32 N=m16(mu.pe,z)+mu.fe+mqs(mu.ge,s),D=m16(mu.pb,z)+mu.fb+mqs(mu.gb,s);
  while(D>=65536){D>>=1;N>>=1;}while(D>0&&D<16384){D<<=1;N=(s32)((u32)N<<1);}if(D<=0)D=1;if(E)mu.moitie=N>=0;
  if(N==(s32)0x80000000)N++;s32 an=N<0?-N:N;if(an>D)an=D;u32 r=((u32)an<<15)/(u32)D;         // tanh de la distance au milieu, Q15
  int niv=niveau(g)&~1;if(E)niv=niveauE(g,z<0);
  const int mon=E?0:monde;int H;u32 X;int nc;                          // X : position en tuiles, Q8
  if(mu.moitie==2){nc=5;X=r*8590>>16;if(X>639)X=639;X=N<0?640-X:640+X;if(X>1279)X=1279;}   // rue barrée : cinq tuiles d'un trottoir à l'autre
  else{u32 a;if(E){a=(r*41)>>12;a+=(a*(255-a))>>10;if(a>255)a=255;nc=5;}else{a=(r*91)>>12;if(a>255)a=255;nc=mon?4:5+2*(mu.h>>13&1);}X=(mu.moitie?255+a:255-a)*nc>>1;}
  int i=X>>8,tx=(X&255)>>3;
  #define TU(T) (COLT+(T)*56)
  #define CO(k) ((const u8*)TUILES+t[k])
  // un étage : tuile T entre les hauteurs a et b (Q10, unités de K·tanh)
  if(mon){ // couloir : mur unique du sol au plafond
    int T=T_PA0;u32 q=hz(mu.h,mu.fac,i);if(mu.moitie==2)T=mu.genre?(i&1?T_PA0:T_PA1):i==2?T_MP:T_PA0;else if((q&15)==9)T=T_PA2;else if((q&15)==3)T=T_MP;
    if(mu.genre==4&&i==(nc>>1))T=T_SO;
    int l=mu.moitie==2?(mu.genre&&!(t&24)?1:3):(mu.moitie?3:2);/* un mur mou respire */const u16*p=palette(0,l,niv);
    s32 h8=(s32)((g*(2*OEILC))>>10);if(h8<1)h8=1;                  // du sol au plafond, Q8
    s32 y0=yb8-h8;int a=(y0+128)>>8,b=(yb8+128)>>8;    u32 pas=(32u<<24)/(u32)h8;
    if(a<0)a=0;if(b>SH)b=SH;if(b<=a)return 0;s32 de=(a<<8)+128-y0;if(de<0)de=0;u32 pos=(u32)m16(de<<8,(s32)pas);
    const u16*t=TU(T);if(pas<98304)tuile(d+a,CO(tx),pos,pas,b-a,p);else if(pas<196608)tuile(d+a,CO(32+(tx>>1)),pos>>1,pas>>1,b-a,p);else tuile(d+a,CO(48+(tx>>2)),pos>>2,pas>>2,b-a,p);return a;}
  if(!E&&mu.moitie==2){                                               // au bout de la ville : une palissade, haute comme deux fois les yeux
    const u16*p=palette(0,noir?0:2,niv);s32 h8=(s32)((g*2449u)>>10);if(h8<1)h8=1;s32 y0=yb8-h8;int a=(y0+128)>>8,b=(yb8+128)>>8;u32 pas=(32u<<24)/(u32)h8;if(a<0)a=0;if(b>SH)b=SH;if(b<=a)return SH;
    s32 de=(a<<8)+128-y0;if(de<0)de=0;tuile(d+a,(const u8*)TUILES+TU(T_PL)[tx],(u32)m16(de<<8,(s32)pas),pas,b-a,p);return a;}
  int haut=SH;
  u32 h=mu.h;int teinte=(h>>3)%10,style=(h>>9)%3;H=256+((h>>4)&31)*6;  // tanh de la hauteur, Q10 : 0,25 à 0,43
  int et=H>348?3:2;                                               // étages au-dessus du rez-de-chaussée
  // lumière : façade à l'ombre ou non, réverbère au coin
  int l0=E?mu.fac:(mu.moitie^((id>>1)&1))?1:0;u32 u=E?(r*41)>>12:(r*91)>>12;int gl=noir?0:(int)u-128+((x&1)?12:0);gl=gl<0?0:gl*5>>7;if(gl>4)gl=4;
  int lb=l0+gl;if(lb>5)lb=5;int lh=l0+((u>140&&!noir)?((u-140)*3>>8)+1:0);
  const int kr=266,kt=880;                                        // rez-de-chaussée et toit, Q10
  s32 hh=(s32)((g*(u32)H*(E?48u:23u))>>10);                              // hauteur totale en pixels Q8 : K·H·G  (92 = 23·4 ; H Q10, G Q10 -> Q8)
  if(hh<1)hh=1;
  s32 y1=yb8;const u32 inv=0xFFFFFFFFu/(u32)hh;                    // 2^32/hauteur : le pas de texture de chaque étage s'en déduit sans division
  for(int e=0;e<et+2;e++){
    int T,lum;s32 f1;int kind;
    if(e==0){f1=kr;kind=0;lum=lb;}else if(e<=et){f1=kr+(kt-kr)*e/et;kind=1;lum=e==1?lh:l0;}else{f1=1024;kind=2;lum=l0;}
    s32 y0=yb8-(s32)((hh>>10)*f1+(((hh&1023)*f1)>>10));int a=(y0+128)>>8,b=(y1+128)>>8;s32 hs=y1-y0;y1=y0;
    if(b<=0)break;if(b>bmax)b=bmax;if(a<0)a=0;if(b<=a||hs<1)continue;
    int te=teinte;
    if(kind==0){if(i==nc>>1){T=mu.genre==2?T_PO1:T_PO0;if(mu.genre)te=9+mu.genre;}else{u32 q=hz(h,mu.fac*8+i,1);T=(q&7)<3?T_BO0:(q&7)<5?T_BO1:(q&8)?T_RZ1:T_RZ0;}}
    else if(kind==1){u32 q=hz(h,mu.fac*8+i,e+2)&15;T=T_FE00+style*4+(q<7?0:q<13?1:q<14?2:3);if(noir&&(q&3))T=T_FE00+style*4;}
    else T=(i&1)?((hz(h,mu.fac*8+i,9)&3)?T_TO1:T_TO2):T_TO0;
    if(noir&&(T==T_BO0||T==T_BO1||T==T_RZ1))T=T_RZ0;
    haut=a;const u16*p=palette(te,lum,niv);u32 pas=kind==0?(inv>>10)*492+(((inv&1023)*492)>>10):kind==1?(et==2?(inv>>10)*427+(((inv&1023)*427)>>10):(inv>>10)*640+(((inv&1023)*640)>>10)):(inv>>10)*910+(((inv&1023)*910)>>10);s32 de=(a<<8)+128-y0;if(de<0)de=0;u32 pos=(u32)m16(de<<8,(s32)pas);if(pos>=32u<<16)pos=(32u<<16)-1;{u32 f=pos+(u32)(b-a-1)*pas;if(f>=32u<<16){f-=(32u<<16)-1;if(pos>=f)pos-=f;else pas-=(pas>>5)+256;}}  // l'arrondi du pas ne doit pas faire lire la colonne suivante
    const u16*t=TU(T);
    if(pas<98304)tuile(d+a,CO(tx),pos,pas,b-a,p);else if(pas<196608)tuile(d+a,CO(32+(tx>>1)),pos>>1,pas>>1,b-a,p);else tuile(d+a,CO(48+(tx>>2)),pos>>2,pas>>2,b-a,p);
    }return haut;
}
// sol (et plafond des couloirs), des rangées j0 (loin) à j1 (près), dans le carrefour w ; hm : rangées de plafond
// au-delà de 74 rangées (regard levé ou baissé), la table des profondeurs s'arrête : z = racine(G²+1+s²) vaut alors G + r²/2G, en Q11 au lieu de Q12
inline void Moteur::plan(u16*d,int jb,int j0,int j1,int x,int w){      // jb : rangées de sol visibles ; le plafond en a hor
  const Vis&q=vis[w];int ax=x<80?79-x:x-80,s=SX[x];s32 r=RX[ax];Trace t;u16 loin[NR-74],hors[NR];const bool C=monde;
  t.cx=(m16(q.p.x,r)+q.f.x+mqs(q.g.x,s))*2;t.cy=(m16(q.p.y,r)+q.f.y+mqs(q.g.y,s))*2;t.sol=SOLT+SOL_VILLE+(monde?102*256:0);
  u16*const o=d+hor;
  for(int p=0;p<2;p++){int a=p&&j0<74?74:j0;const int b=!p&&!C&&j1>74?74:j1;if(a>=b||p&&C)continue;const u16*dz=C?zc:DZ+(ax>>1)*74;
    t.px=q.p.x>>1;t.py=q.p.y>>1;                                   // Q17 ; p Q15 fois DZ Q12 = Q27
    if(p){t.px=q.p.x;t.py=q.p.y;const s32 r1=r>>5,r2=(r1*r1)>>12;for(int j=a;j<b;j++)loin[j-74]=(u16)(((2*j+1)*54783>>8)-r1+((((u32)r2*ran[j].F)>>14)*147>>8));dz=loin-74;}
    #define ECART(o_) ((intptr_t)((uintptr_t)dz-(uintptr_t)(o_)))
    if(!monde){t.fin=o+b;planVille(o+a,ran+a,ECART(o),&t);continue;}
    const int m=jb<hor?jb:hor;                                     // sol et plafond ensemble, puis celui des deux qui reste
    if(a<m){const int f=b<m?b:m;t.fin=o+f;t.somme=(uintptr_t)o*2-2;planDouble(o+a,ran+a,ECART(o),&t);a=f;}
    if(a>=b)continue;
    if(jb>hor){const int f=b<jb?b:jb;if(a<f){t.fin=o+f;planMoquette(o+a,ran+a,ECART(o),&t);}}
    else{const int f=b<hor?b:hor;if(a<f){t.fin=hors+f;t.somme=(uintptr_t)hors+(uintptr_t)o-2;planDouble(hors+a,ran+a,ECART(hors),&t);}}}  // le sol, hors de l'écran, part dans une colonne perdue
}
static const u8 LUNE[17]={3,5,6,7,7,8,8,8,8,8,8,8,7,7,6,5,3};
// lune et étoiles : direction de la Poste (lf, lg : composantes devant et à droite), hauteur de la lune
inline void Moteur::ciel(float lf,float lg,int haut){
  float n=1/sqrtf(lf*lf+lg*lg+1e-9f);s32 F=(s32)(lf*n*4096),G=(s32)(lg*n*4096);lune=0;lx=ly=-99;
  if(F>800){int x=80+G*92/F;if(x>-12&&x<172){lx=(s16)x;ly=(s16)(hor-haut);lune=1;}}
  for(int i=0;i<40;i++){u32 h=(u32)(i+3)*2654435761u;h^=h>>15;h*=2246822519u;h^=h>>14;int c=(int)(h&255)-128,s=(int)(h>>8&255)-128;s32 f=(c*F-s*G)>>7,g=(c*G+s*F)>>7;et[i]=-99;
    if(f>600&&(c||s)){int x=80+g*92/f;if(x>=0&&x<160){et[i]=(s16)x;ey[i]=(u8)(8+(h>>16)%90);}}}}
inline void Moteur::sprite(const Obj&o,int x0,u16*buf){
  const SprT&T=SPR[o.type];int hp=monde||ENV?(int)((((monde?258u:172u)*T.haut>>3)*(u32)o.g)>>11):(int)((92u*T.haut*(u32)o.g)>>14);        // hauteur Q8
  int wp=hp*T.w/T.h;
  int lum=o.arg>>4,f=o.arg&7;s32 xa=(o.x<<8)+128-wp/2;int c0=(xa+128)>>8,c1=(xa+wp+128)>>8;if(c1<=c0)c1=c0+1;
  int yb=((hor<<8)+(o.b<<3)-((lum&4)?hp/2:(lum&8)?(int)((o.g*(u32)haulant)>>10):0)+128)>>8;int ya=yb-((hp+128)>>8);if(ya>=yb)ya=yb-1;
  const bool haute=o.type==S_LAMPE||o.type==S_HORLOGE,vif=(o.type==S_LAMPE&&f==0)||o.type==S_LANTERNE;const bool pale=o.type==S_DEST&&monde&&o.g<6000;if(!vif&&!pale&&(c1<=x0||c0>=x0+8))return;
  if(vif||pale){const u32 ech=monde?258:ENV?172:92;int r=pale?3+(int)((ech*22*o.g)>>20):o.type==S_LAMPE?3+(int)((ech*42>>3)*o.g>>17):4+(int)((ech*50>>3)*o.g>>17);if(r>22)r=22;if(o.x+r<x0||o.x-r>x0+8)goto corps;int cy=pale?ya+((yb-ya)*46>>8):o.type==S_LAMPE?ya+((yb-ya)*13>>7)+1:(ya+yb)>>1;u32 inv=(9u<<16)/(u32)(r*r);u32 col=pale?0xFFDA:o.type==S_LAMPE?(ENV?0xFFFF:0xFE0D):0xF9A6;
    for(int x=x0;x<x0+8;x++){int dx=x-o.x;if(dx<=-r||dx>=r)continue;const int vy=visible(x-x0,o);u16*d=buf+(x-x0)*SH;for(int y=cy-r;y<=cy+r;y++){if(y<0||y>=vy)continue;int q=dx*dx+(y-cy)*(y-cy);if(q>=r*r)continue;int k=9-(int)((q*inv)>>16);k=k*k>>3;if(k>0)d[y]=rev(melc(rev(d[y]),col,(u32)k));}}}
corps:
  if(pale&&yb-ya<6){int x=o.x-x0,y=ya+((yb-ya)*46>>8);if(x>=0&&x<8&&y>=0&&y<SH&&gcol[x]<=o.k)buf[x*SH+y]=0xDAFF;return;}  // au loin, rien qu'un visage pâle
  if(c1<=x0||c0>=x0+8||ya>=SH||yb<=0)return;
  u16 p[16];int niv=ENV?niveauE(o.g,o.k<1024):niveau(o.k);u32 fo=monde?(noir?JAN565:JAU565):(noir?BRNOIR565:BRUME565);int k=(niv*15)/23;if(ENV&&!haute)k>>=2;             // à l'encre rouge, on se voit de loin
  for(int i=1;i<16;i++){u32 c=SPRP[o.type*16+i];if(ENV&&!haute)c=encre(c);int e=o.type==S_REVERB?1:o.type==S_HORLOGE?!noir&&(i==5||i==6):vif?(o.type==S_LAMPE?(i>=4&&i<=6):1):o.type==S_DEST?(i>=5&&i<=8)||i==9||i==10:o.type==S_CHAT?i==4||i==7||i==6:0;if(noir&&!e&&o.type!=S_LAMPE)c=(c&0xF7DE)>>1;u16 z_=melc(c,ENV&&!haute?0x8E5B:fo,(u32)(e?k>>1:k));p[i]=rev(ENV&&haute?cyano(z_):z_);}
  if(o.type==S_HORLOGE){horloge(o,x0,buf,p);return;}
  const u32 px=((u32)T.w<<16)/(u32)(c1-c0);u32 py=((u32)T.h<<16)/(u32)(yb-ya);const u16*col=SPRC+T.off+(u32)(f%T.n)*T.w;
  for(int x=x0<c0?c0:x0;x<x0+8&&x<c1;x++){const int vy=visible(x-x0,o);int tx=((u32)(x-c0)*px+(px>>1))>>16;if(tx>=T.w)tx=T.w-1;if(lum&1)tx=T.w-1-tx;const u8*t=SPRD+col[tx];u16*d=buf+(x-x0)*SH;
    u32 v=py>>1;int y=ya;if(y<0){v+=(u32)(-y)*py;y=0;}for(;y<yb&&y<vy;y++,v+=py){int j=v>>16;int c=t[j>>1];c=(j&1)?c>>4:c&15;if(c)d[y]=p[c];}}
  if(pale&&yb-ya<18){int x=o.x-x0,y=ya+((yb-ya)*46>>8);if(x>=0&&x<8&&gcol[x]<=o.k)for(int k=0;k<2;k++)if(y+k>=0&&y+k<SH)buf[x*SH+y+k]=0xDAFF;}
}
static int pixIcone(const SprT&T,const u16*data,int x,int y){if((unsigned)x>=T.w||(unsigned)y>=T.h)return 0;int c=SPRD[data[x]+(y>>1)];return (y&1)?c>>4:c&15;}
// L'horloge du rond de la Poste : un empilement de cylindres, coupés par chaque rayon ; quatre cadrans peints sur le tambour, qui tournent quand on tourne autour
struct Tambour{s16 ray,h0,h1;u8 ton,genre;};                       // rayon Q16 ; hauteurs 92·h, Q8 ; genre : 1 cadrans, 2 cône, 3 allumé
#define HT(r,a,b,t,g) {(s16)((r)*65536),(s16)((a)*23552),(s16)((b)*23552),t,g}
static const Tambour HORL[11]={HT(.010,.232,.244,0,0),HT(.034,.215,.238,1,2),HT(.035,.208,.216,2,0),HT(.030,.146,.209,1,1),HT(.033,.139,.147,2,0),HT(.017,.130,.139,1,0),HT(.0095,.066,.130,1,0),HT(.015,.058,.066,2,0),   // du haut vers l'œil
  HT(.040,.0,.009,1,0),HT(.029,.009,.018,1,0),HT(.018,.018,.059,1,0)};                                                                                                                                                      // du sol vers l'œil
// un trait depuis le centre du cadran, dans la direction (x, y) ; les aiguilles marquent dix heures dix, la position la plus lisible en si petit
static inline bool aiguille(int a,int b,int x,int y,int l){const int e=a*y-b*x,t=a*x+b*y;return e<120&&e>-120&&t>-90&&t<l;}
void Moteur::horloge(const Obj&o,int x0,u16*buf,const u16*p){const auto&hl=this->hl[o.arg];
  for(int x=x0;x<x0+8;x++){const int s=SX[x];const s32 r=RX[x<80?79-x:x-80],r2=(s32)(((u32)(r>>8)*(u32)(r>>8))>>2),b=hl.R-mqs(hl.F,s),m=hl.F+mqs(hl.R,s);if(b>6200||b<-6200||m<200)continue;
    u16*d=buf+(x-x0)*SH;const int vy=visible(x-x0,o);if(vy<=0)continue;const bool haut=ENV&&hl.cz<3300;  // loin dans l'envers, on la voit d'en haut : on la peint du sol au sommet
    for(int i=0;i<11;i++){const int q=!haut?i:i<3?8+i:10-i;const Tambour&T_=HORL[q];const int ec=ENV?478:256;const struct{int ray,h0,h1,ton,genre;}T={T_.ray*ec>>8,T_.h0*ec>>8,T_.h1*ec>>8,T_.ton,T_.genre};const s32 R2=T.ray*T.ray,D=(s32)(((s64)R2*r2)>>14)-b*b;if(D<=0)continue;
      const s32 co=(s32)(racine((u32)D<<6)>>3),e=mqs(co,hl.cz);                                         // demi-corde, vue de face (négative au-delà du quart de tour)
      s32 t=m-e;if(t<64)t=64;u32 g=((u32)r2<<12)/(u32)t,gd=((u32)r2<<12)/(u32)(m+e<64?64:m+e);if(g>20000)g=20000;if(gd>20000)gd=20000;
      const s32 dc=ENV?(s32)((u32)co*(u32)(m>>4)>>14):0,c=ENV?hl.cz+dc:16384;                            // cosinus de la distance, devant (et derrière : cz - dc)
      const int h1=T.genre==2?T.h1-(int)((T.h1-T.h0)*(b<0?-b:b)/T.ray):T.h1;                            // cône : plus bas sur les bords
      #define YH(h,G,C) (((hor<<8)-(int)((h)*(s32)(G)>>10)+mqs((s32)((ENV?OEILE:OEIL)*(G)>>10),C)+128)>>8)
      int y0=YH(h1,g,c),y1=YH(T.h0,g,c);const int yh=YH(h1,gd,ENV?c-2*dc:c),yb=YH(T.h0,gd,ENV?c-2*dc:c); // dessus et dessous, vus par la tranche du fond
      int k=2+(b*3)/(2*T.ray)+T.ton/2;if(T.ton&1)k+=(x&1)&&((b*6/T.ray)&1);k=k<1?1:k>4?4:k;const u16 mur_=p[k];
      for(int y=yh<0?0:yh;y<y0&&y<vy;y++)d[y]=p[4];for(int y=y1<0?0:y1;y<yb&&y<vy;y++)d[y]=p[1];
      if(y0<0)y0=0;if(y1>vy)y1=vy;
      if(T.genre!=1){const u16 c_=q?mur_:p[5];for(int y=y0;y<y1;y++)d[y]=c_;continue;}
      const s32 e1=(s32)(((s64)t<<14)/r2)-hl.F,e2=mqs(e1+hl.F,s)-hl.R;s32 wx=mqs(e1,hl.c)+mqs(e2,hl.s),wy=mqs(e1,hl.s)-mqs(e2,hl.c);{const bool fx=(wx<0?-wx:wx)>(wy<0?-wy:wy);wy=fx?(wx<0?-wy:wy):(wy<0?wx:-wx);}   // écart au milieu du cadran, positif à droite
      const int in=ENV?137:256,A=(wy>>4)*in>>8,pas=(1<<18)/(int)g;for(int y=y0,H=((hor-y0)*pas)-(T.h0+T.h1)/2+((ENV?OEILE:OEIL)*c>>14);y<y1;y++,H-=pas){const int B=(int)((H*89)>>9)*in>>8,n=A*A+B*B;   // A et B : Q12
        d[y]=n>94*94?mur_:n>80*80?p[7]:aiguille(A,B,14,8,1000)||aiguille(A,B,-13,9,620)||(n>62*62&&((A<8&&A>-8)||(B<8&&B>-8)))?p[8]:p[6];}}}}
inline void Moteur::icone(const Icone&o,int x0,u16*buf){const SprT&T=SPR[o.t];const u16*data=SPRC+T.off+(u32)o.f*T.w;const bool cl=o.t==S_CHAT;   // le chat noir a un liseré clair, sinon on ne le voit pas la nuit
  for(int x=x0;x<x0+8;x++){int tx=x-o.x;if(tx<-1||tx>T.w)continue;u16*d=buf+(x-x0)*SH;for(int j=-1;j<=T.h;j++){int c=pixIcone(T,data,tx,j),y=o.y+j;if(y<0||y>=SH)continue;if(c)d[y]=rev(SPRP[o.t*16+c]);else if(cl&&(pixIcone(T,data,tx-1,j)|pixIcone(T,data,tx+1,j)|pixIcone(T,data,tx,j-1)|pixIcone(T,data,tx,j+1)))d[y]=rev(0xE73C);}}}
// ---- textes, voiles
static int glyphe(const char*&s){u8 a=(u8)*s++;if(a<0x80)return a<32?0:a-32;u8 b=(u8)*s;if(b)s++;int cp=((a&31)<<6)|(b&63);if(cp==171||cp==187)return 2;for(unsigned i=0;i<sizeof ACC;i++)if(ACC[i]==cp)return 95+i;return 0;}
static inline void bornes(int g,int&a,int&b){a=BORNE[g]&15;b=BORNE[g]>>4;}
static int largeur(const char*s,int z){int w=0;while(*s){int a,b;bornes(glyphe(s),a,b);w+=(b-a+2)*z;}return w-z;}
inline void Moteur::texte(int x,int y,const char*s,u16 c,int z){if(ntx<16){Tex t={s,(s16)x,(s16)y,rev(c),(u8)z};tx[ntx++]=t;}}
inline void Moteur::centre(int y,const char*s,u16 c,int z){texte((SW-largeur(s,z))/2,y,s,c,z);}
inline void Moteur::voile(int x0,int y0,int x1,int y1,int k){if(nvo<4){Voile v={(s16)x0,(s16)y0,(s16)x1,(s16)y1,(u8)k};vo[nvo++]=v;}}
void Moteur::ecrit(Tex&t,int x0,u16*buf){
  int X=t.x,z=t.z;const char*s=t.s;if(X>x0+8)return;
  while(*s){int g=glyphe(s),a,b;bornes(g,a,b);int w=(b-a+2)*z;if(X-z>x0+8)return;if(X+w<x0-z){X+=w;t.s=s;t.x=(s16)X;continue;}
    if(g){u32 m[8];for(int i=0;i<8;i++)m[i]=0;for(int i=a;i<=b;i++)m[i-a+1]=(u32)FONT[g*5+i]<<1;
      for(int i=0;i<=b-a+2;i++){u32 o=m[i]|(i?m[i-1]:0)|m[i+1];o|=o<<1|o>>1;u32 n=m[i];
        if(z==1){int x=X+i-1-x0;if((unsigned)x>7||t.y<1||t.y>SH-9)continue;u16*p=buf+x*SH+t.y-1;const u16 c=t.c;for(;o;o>>=1,n>>=1,p++)if(o&1)*p=(n&1)?c:0x6108;continue;}
        for(int q=0;q<z;q++){int x=X+(i-1)*z+q-x0;if(x<0||x>7)continue;u16*d=buf+x*SH;for(int j=0;j<10;j++)if(o>>j&1){u16 c=(n>>j&1)?t.c:0x6108;for(int e=0;e<z;e++){int y=t.y+(j-1)*z+e;if(y>=0&&y<SH)d[y]=c;}}}}}
    X+=w;}}
static inline u16 sombre(u16 c,int k){if(k==4)return 0;c=rev(c);if(k==1)c=(c&0xF7DE)>>1;else if(k==2)c=(c&0xE79C)>>2;else c=((c&0xE79C)>>2)+((c&0xF7DE)>>1);return rev(c);} // 1 : moitié, 2 : quart, 3 : trois quarts
inline void Moteur::dessus(int x0,u16*buf){
  if(peur){for(int x=x0;x<x0+8;x++){int dx=2*x-159;dx=dx<0?-dx:dx;u16*d=buf+(x-x0)*SH;for(int q=0;q<4;q++){int R=256-peur*(11-q)+q*3;int h=0;if(dx<R)h=(int)(racine((u32)(R*R-dx*dx))*52>>7);int a=64-h,b=64+h;const int s=q&1,o=(x+(q>>1))&1;if(s){for(int y=0;y<a&&y<64;y++)if((y&1)==o)d[y]=sombre(d[y],1);for(int y=b<64?64:b;y<SH;y++)if((y&1)==o)d[y]=sombre(d[y],1);}else{for(int y=0;y<a&&y<64;y++)if((y&1)!=o)d[y]=sombre(d[y],1);for(int y=b<64?64:b;y<SH;y++)if((y&1)!=o)d[y]=sombre(d[y],1);}} /* quatre anneaux tramés */}}
  for(int i=0;i<nvo;i++){const Voile&v=vo[i];for(int x=x0<v.x0?v.x0:x0;x<x0+8&&x<v.x1;x++){u16*d=buf+(x-x0)*SH;int y=v.y0<0?0:v.y0,y1=v.y1>SH?SH:v.y1;if(v.k<3){const u32 m=v.k==1?0xF7DEF7DEu:0xE79CE79Cu;const int k=v.k;if(y&1&&y<y1){d[y]=sombre(d[y],k);y++;}u32*w=(u32*)(d+y);for(;y+1<y1;y+=2){u32 c=(rev2(*w)&m)>>k;*w++=rev2(c);}}for(;y<y1;y++)d[y]=sombre(d[y],v.k);}}
  for(int i=0;i<nic;i++)icone(ic[i],x0,buf);
  for(int i=0;i<ntx;i++)ecrit(tx[i],x0,buf);
}
void Moteur::colonnes(int x0,u16*buf){
  const u16 fond=rev(monde?(noir?JAN565:JAU565):(noir?BRNOIR565:BRUME565));
  for(int x=x0;x<x0+8;x++){u16*d=buf+(x-x0)*SH;s32 z;u32 g;int id=fini(x,z,g);int h8=hor<<8;
    if(g<37){g=37;}                                                // rien : la brume, à hauteur de l'horizon
    s32 yb8=h8+(s32)((g*(monde?OEILC:OEIL))>>10);if(monde&&!(x&1))rangsC(x<80?79-x:x-80);                               // K·EYE·G, Q8
    int yb=(yb8+128)>>8;if(yb<hor)yb=hor;
    gcol[x-x0]=(u16)(id==0xFFFF?0:g>65535?65535:g);
    for(int y=hor;y<yb&&y<SH;y++)d[y]=fond;
    int haut=hor;
    if(monde)for(int y=hor-(yb-hor);y<hor;y++)if(y>=0)d[y]=fond;
    if(id!=0xFFFF){int a=facade<false>(d,x,z,g,yb8,SH,(u16)id);if(a<haut)haut=a;}
    if(!monde&&haut>0){                                             // ciel au-dessus des toits ; hor est toujours pair : copie par mots
      const u16 reste=d[haut];const u16*c=CIEL+(x&1)*68;int o=68-hor;for(int y=0;y<-o&&y<haut;y++)d[y]=c[0];int y=o<0?-o:0;const u32*w=(const u32*)(c+o+y);u32*v=(u32*)(d+y);for(int n=(haut-y+1)>>1;n>0;n--)*v++=*w++;
      if(haut&1){d[haut]=reste;}
      if(noir){for(y=0;y<haut;y++)d[y]=rev((rev(d[y])&0xF7DE)>>1);}
      else for(int i=0;i<40;i++)if(et[i]==x){y=hor-3-ey[i];if(y>=0&&y<haut)d[y]=((i+(t>>3))&15)?0xBEEF:0x1084;}
      if(lune&&x>=lx-8&&x<=lx+8){int h=LUNE[x-lx+8];for(y=ly-h;y<=ly+h;y++)if(y>=0&&y<haut){int a=x-lx,b=y-ly;d[y]=((a+3)*(a+3)+(b+2)*(b+2)<6||(a-3)*(a-3)+(b-2)*(b-2)<4||a*a+(b-5)*(b-5)<3)?0x33E6:0x99FF;}}}
    // sol : du carrefour le plus lointain jusqu'à celui du joueur
    int w=id==0xFFFF?-1:id>>4;
    if(w<0){int xx=x;w=0;for(int k=nv-1;k>=0;k--)if(vis[k].a<=xx&&xx<=vis[k].b){w=k;break;}}
    int j=yb-hor;const int jb=SH-hor,jm=monde&&hor>jb?hor:jb;
    while(j<jm){int je=jm;const Vis&q=vis[w];if(q.par!=255){s32 ze=q.zA+mqs(q.zB,SX[x]);u32 ge=hauteur(ze,RX[x<80?79-x:x-80]);je=(int)((ge*(monde?OEILC:OEIL)>>10)+128)>>8;if(je>jm)je=jm;if(je<j)je=j;}
      if(je>j){plan(d,jb,j,je,x,w);j=je;}
      if(q.par==255)break;w=q.par;}
  }
}
// L'envers. Le sol est une grande sphère : à la distance d, il est à K·yeux·z pixels sous l'horizon, z = r·cot d. Au-delà du quart de tour z est négatif :
// la rue remonte, et le quartier du point opposé pend au-dessus de nos têtes. Un pâté est traversé entre deux valeurs de z, affines en s ; on peint du plus
// près au plus loin, en ne remplissant que ce qui dépasse (haut : première rangée déjà peinte).
void Moteur::colonnesE(int x0,u16*buf){
  u16 F[SH];const s32 INF=30<<16;
  #define RANG(z) (((hor<<8)+(((z)>>4)*OEILE>>12)+128)>>8)
  for(int x=x0;x<x0+8;x++){u16*d=buf+(x-x0)*SH;const int ax=x<80?79-x:x-80,s=SX[x];const s32 r=RX[ax];
    if(!(x&1)){const int a=(ax&~1)+1;const u16*n0=fE().n[a>>3],*n1=n0+74;const int w=a&7;for(int j=0;j<74;j++){const u16 v=(u16)(n0[j]+(((int)n1[j]-n0[j])*w>>3));if(hor+j<SH)F[hor+j]=v;if(j<hor)F[hor-1-j]=v;}
      const u32 v=(u32)(n0[73]+(((int)n1[73]-n0[73])*w>>3));for(int j=74;hor+j<SH;j++)F[hor+j]=(u16)(v*fE().suite[j-74]>>16);for(int j=74;j<hor;j++)F[hor-1-j]=(u16)(v*fE().suite[j-74]>>16);}   // loin de l'horizon, 1/z suffit
    s32 en[8],so[8];for(int i=0;i<8;i++){en[i]=INF*2;so[i]=-INF*2;}
    struct{s32 a,b;u8 e;}l[5];int nl=0;u8 ef[8];
    for(int e=0;e<24;e++){const s32 z=mur[e].A+mqs(mur[e].B,s);const int b=EPATE[e];if(dehors>>e&1){if(z>so[b])so[b]=z;}else if(z<en[b]){en[b]=z;ef[b]=(u8)e;}}
    for(int b=0;b<8;b++)if(so[b]<en[b]&&nl<5){int i=nl++;while(i>0&&l[i-1].a<en[b]){l[i]=l[i-1];i--;}l[i].a=en[b];l[i].b=so[b];l[i].e=ef[b];}
    int haut=SH,c=ici,ent=-1;s32 zc=INF*8;                  // carrefour traversé, son entrée ; rangée atteinte
    s32 zs=0;int is=-1;                                            // sa sortie
    for(int i=0;i<4;i++)kE[x-x0][i]=0;
    for(int n=0;n<=nl&&haut>0;n++){
      const s32 zf=n<nl?(l[n].a>INF?INF:l[n].a<-INF?-INF:l[n].a):-INF;int yf=n<nl?RANG(zf):0;if(yf<0)yf=0;
      while(haut>yf){                                              // la rue, d'un carrefour à l'autre
        if(is<0){zs=-INF*8;for(int i=0;i<4;i++)if(i!=ent){const Droite&D=bord[c*4+i];const s32 z=D.A+mqs(D.B,s);if(z<zc&&z>zs){zs=z;is=i;}}if(is<0)is=4;}
        int ys=zs<-INF?0:zs>INF?SH:RANG(zs);if(ys<yf)ys=yf;if(ys>=SH)ys=SH;
        if(ys<haut){const Vis&q=vis[c];Trace t;const int k=2*(ys-hor)+1;const s32 ux=m16(q.p.x,5130),uy=m16(q.p.y,5130);   // 5130 : 1/(8,934·2·0,715) en Q16, par rangée
          t.px=ux;t.py=uy;t.cx=m16(q.f.x+mqs(q.g.x,s),45830)+(ux*k>>1);t.cy=m16(q.f.y+mqs(q.g.y,s),45830)+(uy*k>>1);t.sol=SOLT;t.fin=d+haut;
          planEnvers(d+ys,ranE+NR+ys-hor,(intptr_t)((uintptr_t)F-(uintptr_t)d),&t);haut=ys;}
        if(haut<=yf||is==4)break;const int o=c*4+is;c=EVOIS[o];ent=ECOTE[o];zc=zs;is=-1;}
      if(n==nl||haut<=0)break;
      const s32 z=zf;const u32 g=hauteurE(z,r);const int yb8=(hor<<8)+((z>>4)*OEILE>>12);int a=facade<true>(d,x,z,g,yb8,haut,l[n].e);if(a<haut)haut=a;
      {const s32 z2=l[n].b>-INF?l[n].b:-INF;const u32 H=256+((mu.h>>4)&31)*6;int y=((hor<<8)+((z2>>4)*OEILE>>12)-(int)((hauteurE(z2,r)*H*48u)>>10)+128)>>8;if(y<0)y=0;     // le toit
        if(y<haut){const u16 t=ranE[NR][4*16+4];for(int j=y;j<haut;j++)d[j]=t;haut=y;}}
      {const u32 k=z<0?1048576u/g:g;if(n<4){kE[x-x0][n]=(u16)(k>65535?65535:k);hE[x-x0][n]=(u8)haut;}}
    }
  }
}
}
