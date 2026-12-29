// La carte : le plan hyperbolique entier dans un disque (modèle de Poincaré), le joueur au centre, sa rue vers le haut.
// Le long d'une colonne, le point de l'hyperboloïde est un polynôme de degré 2 : deux additions par pixel ;
// chaque fois qu'il sort d'un carrefour, on change de repère.
#pragma once
#include "Moteur.h"
namespace P{
struct Vus{u16 t[128];u8 i;void vide(){memset(t,0,sizeof t);i=0;}static u16 cle(Cell c){return (u16)(melange(c,3)|1);}bool a(Cell c)const{u16 k=cle(c);for(int j=0;j<128;j++)if(t[j]==k)return true;return false;}void met(Cell c){if(a(c))return;t[i++&127]=cle(c);}};
struct Carte{
  u8 cou;                                          // 1 : les couloirs (jaunes, avec leurs murs)
  V3 p,f,g;int cel;                               // repère du joueur, exprimé dans le carrefour de la colonne ; son rang dans l'atlas, ou -1
  enum{RA=61};
static s32 c3(s32 p,s32 a,s32 f,s32 b,s32 g,s32 c){return (s32)(((s64)p*a+(s64)f*b+(s64)g*c)>>10);}                  // repères en Q20, coefficients Q14, points en Q24
  static V3 lin(V3 p,s32 a,V3 f,s32 b,V3 g,s32 c){V3 r={c3(p.t,a,f.t,b,g.t,c),c3(p.x,a,f.x,b,g.x,c),c3(p.y,a,f.y,b,g.y,c)};return r;}
  static VITE s32 hu(s32 a){return (s32)(((s64)a*144287)>>22);}                     // a·16·8/RA²
  static VITE int sort(const V3&o){s32 l=mq(o.t,7960)+512,ax=o.x<0?-o.x:o.x,ay=o.y<0?-o.y:o.y;if(ax<=l&&ay<=l)return -1;return ax>=ay?(o.x>0?0:2):(o.y>0?1:3);}
  s8 lien[Atlas::N][4];u8 connu[Atlas::N];u16 tein[Atlas::N][4];     // voisins déjà retrouvés dans l'atlas ; déjà visité ? ; couleurs des pâtés : une seule recherche par image
  void oublie(){memset(lien,-2,sizeof lien);memset(connu,0,sizeof connu);}
  static int cherche(Atlas&A,Cell c,int&budget){bool libre=false;for(int i=0;i<Atlas::N;i++){Noeud&n=A.t[i];if(n.c==c){n.vu=A.ici;return i;}if(n.vu!=A.ici)libre=true;}if(budget<=0||!libre)return -1;budget--;return A.trouve(c);}
  int voisin(Atlas&A,int i,int&j,int&bud){if(cel<0){j=0;return -1;}const Noeud&n=A.t[cel];j=Atlas::cote(n,i);s8&l=lien[cel][i];if(l==-2)l=(s8)cherche(A,n.nb[i],bud);return l;}
  void fiche(Atlas&A,int c,const Vus&vu){if(connu[c])return;const Noeud&n=A.t[c];bool v=vu.a(n.c);connu[c]=v?2:1;murs[c]=n.mur;for(int i=0;i<4;i++)tein[c][i]=cou?(v?0x7A85:0x4983):FACPAL[((n.h[i]>>3)%10*6+(v?4:1))*32+3];}
  V3 p0,f0,g0;Cell c0;
  u8 murs[Atlas::N];u8(*mur)[Atlas::N];
  void debut(Atlas&A,const Pose&q,u8 couloirs){cou=couloirs;mur=&murs;p0=Moteur::v3(q.p*16);f0=Moteur::v3(q.f*16);g0=Moteur::v3(q.g*16);c0=q.c;oublie();reprend(A);}
  void reprend(Atlas&A){p=p0;f=f0;g=g0;cel=A.trouve(c0);}      // au centre, on repart de la position exacte
  inline __attribute__((always_inline)) void point(u16*d,const V3&o,int c,bool vu,int prof){
    s32 x=o.x<0?-o.x:o.x,y=o.y<0?-o.y:o.y;s32 t0=o.t,t=mq(o.t,C_NT),a=mq(x,C_NX)+mq(y,C_NY)-t,b=mq(y,C_NX)+mq(x,C_NY)-t;u32 col;
    if(a>0&&b>0){s32 e=o.t>>6;if(c<0)col=cou?0x3121:0x2949;else{int v=o.x>=0?(o.y>=0?0:3):(o.y>=0?1:2);col=tein[c][v];}if(a<e||b<e)col=(col&0xF7DE)>>1;}
    else{col=cou?(vu?0xEE8E:0x8387):vu?0xFEB1:0x4A53;
      if(cou&&c>=0){const bool h=x>=y;if(mq(h?x:y,C_CR)-mq(t0,C_SR)>-(o.t>>4)){const u8 m=(*mur)[c]>>(h?(o.x>0?0:2):(o.y>0?1:3));if(m&1)col=m&16?0x9A26:0x1082;}}}   // un mur ; s'il est mou, brun
    if(prof>3)col=melc(col,0x10A6,prof>9?14:(u32)(prof-3)*2);*d=rev((u16)col);}
  static V3 __attribute__((noinline)) passeC(const V3&v,int i,int j){return Moteur::passe3(v,i,j);}
  void __attribute__((noinline,optimize("O2"))) bande(int x0,u16*buf,Atlas&A,const Vus&vu,int&bud){
    if(x0==80)reprend(A);
    for(int x=x0;x<x0+8;x++){u16*d=buf+(x-x0)*SH;int dx=2*x+1-160;int R=2*RA,hh=dx*dx<R*R?(int)racine((u32)(R*R-dx*dx)):0;int h=hh>>1;
      for(int y=0;y<SH;y++)d[y]=0x4108;
      int hb=0;{int R2=R+3;if(dx*dx<R2*R2)hb=(int)racine((u32)(R2*R2-dx*dx))>>1;}
      for(int y=64-hb;y<64+hb;y++)if(y>=0&&y<SH)d[y]=0x13CD;
      if(h<2)continue;
      if(dx>116||dx<-116){for(int y=64-h;y<64+h;y++)d[y]=0xA610;continue;}
      s32 u=dx*16384/R,u2=(u*u)>>14;const s32 pas=16384/RA;          // Q14
      for(int k=0;k<8;k++){V3 o=lin(p,16384+u2,g,2*u,f,0);int i=sort(o);if(i<0)break;int j,c=voisin(A,i,j,bud);p=passeC(p,i,j);f=passeC(f,i,j);g=passeC(g,i,j);cel=c;}
      for(int s=0;s<2;s++){ // vers le haut, puis vers le bas
        // rangées deux par deux : v = ±h/2, ±3h/2..., h = 2/RA
        V3 o=lin(p,16384+u2+((pas*pas)>>14),g,2*u,f,s?-2*pas:2*pas),d1=lin(p,(8*pas*pas)>>14,f,s?-4*pas:4*pas,g,0),d2={hu(p.t),hu(p.x),hu(p.y)};
        int c=cel;if(c>=0)fiche(A,c,vu);bool v=c>=0&&connu[c]==2;int y=s?64:62,n=h>>1;
        for(int k=0;k<n;k++){
          for(int q=0;q<3;q++){int i=sort(o);if(i<0)break;int j=0;if(c>=0){const Noeud&nn=A.t[c];j=Atlas::cote(nn,i);s8&l=lien[c][i];if(l==-2)l=(s8)cherche(A,nn.nb[i],bud);c=l;if(c>=0)fiche(A,c,vu);v=c>=0&&connu[c]==2;}
            o=Moteur::passe3(o,i,j);d1=Moteur::passe3(d1,i,j);d2=Moteur::passe3(d2,i,j);}
          int r2=(dx*dx+(4*k+2)*(4*k+2));if(r2>12950||o.t<65536){for(;k<n;k++,y+=s?2:-2)d[y]=d[y+1]=0xA610;break;}const int e=r2>>7;const int pr=(e*e*193)>>17;point(d+y,o,c,v,pr);d[y+1]=d[y];
          o.t+=d1.t;o.x+=d1.x;o.y+=d1.y;d1.t+=d2.t;d1.x+=d2.x;d1.y+=d2.y;y+=s?2:-2;}}
    }}
};
// La carte de l'envers : un globe, vu de dessus, le joueur au centre et sa rue vers le haut. Les trois rues sont les grands cercles
// des trois plans de coordonnées ; les huit pâtés, les huit octants. On devine l'autre face au travers.
struct Globe{
  V3 p,f,g;u16 col[8][2];int R;                     // R : rayon en pixels
  static V3 q14(V v){V3 r={(s32)(v.t*16384),(s32)(v.x*16384),(s32)(v.y*16384)};return r;}
  void debut(Atlas&A,const Pose&q,int rayon){R=rayon;p=q14(q.p);f=q14(q.f);g=q14(q.g);
    Cell o=A.get(q.c).nb[0];int j=Atlas::cote(A.get(q.c),0);o=A.get(o).nb[(j+2)&3];   // le carrefour opposé
    for(int s=0;s<8;s++){V c={s&1?-1.f:1.f,s&2?-1.f:1.f,s&4?-1.f:1.f};const bool loin=s&1;if(loin)c=vers(o,q.c,c);int v=c.x>=0?(c.y>=0?0:3):(c.y>=0?1:2);
      u32 b=melc(0x1251,0x657D,(A.get(loin?o:q.c).h[v]>>3)%10+2);col[s][0]=(u16)b;col[s][1]=(u16)((b&0xF7DE)>>1);}}
  static s32 petit(const s32*c){s32 m=0x7FFFFFFF;for(int i=0;i<3;i++){s32 a=c[i]<0?-c[i]:c[i];if(a<m)m=a;}return m;}
  void bande(int x0,u16*buf){const int D=2*R;const s32 rue=D*2772;
    for(int x=x0;x<x0+8;x++){u16*d=buf+(x-x0)*SH;const int X=2*x+1-160;
      for(int h=0;h<SH/2;h++){const int Y_=127-2*h,r=X*X+Y_*Y_;if(r>=D*D){d[h]=d[SH-1-h]=r<(D+4)*(D+4)?0x9E75:0x4108;continue;}
        const s32 z=(s32)racine((u32)(D*D-r)),b[3]={p.t*z,p.x*z,p.y*z};         // la même profondeur en haut et en bas : une racine pour deux pixels
        for(int y=h,Y=Y_;;y=SH-1-h,Y=-Y_){
        const s32 a[3]={f.t*Y+g.t*X,f.x*Y+g.x*X,f.y*Y+g.y*X},u[3]={a[0]+b[0],a[1]+b[1],a[2]+b[2]};
        s32 m=petit(u);u32 c;if(m<rue)c=z*5<D*2?0x9DBA:0xDF3E;else if(m<rue+(rue>>2))c=0x0928;
        else{c=col[(u[0]<0?1:0)|(u[1]<0?2:0)|(u[2]<0?4:0)][z*5<D*2];s32 w[3]={a[0]-b[0],a[1]-b[1],a[2]-b[2]};if(petit(w)<rue)c=melc(c,0xDF3E,4);}
        d[y]=rev((u16)c);if(y!=h)break;}}}}
  // le plan à plier : six carrés (une croix), vus de face pendant que les côtés se rabattent ; k de 0 (à plat) à 256 (cube fermé)
  void plan(int x0,u16*buf,int k){float co;sinC(k*(1.5707963f/256),co);const int S=30,c=(int)(S*co),c2=(int)(S*(2*co*co-1)),g_=80-(S+(c2>0?c2:0))/2;
    const s16 r[6][4]={{0,0,S,S},{(s16)-c,0,(s16)c,S},{S,0,(s16)c,S},{(s16)(S+c),0,(s16)(c2>0?c2:0),S},{0,(s16)-c,S,(s16)c},{0,S,S,(s16)c}};   // coin, largeur, hauteur
    for(int x=x0;x<x0+8;x++){u16*d=buf+(x-x0)*SH;for(int y=0;y<SH;y++)d[y]=0x4108;
      for(int q=5;q>=0;q--){const s16*e=r[q];int u=x-g_-e[0];if(u<0||u>=e[2])continue;int U=2*u+1-e[2];if(U<0)U=-U;
        for(int v=0;v<e[3];v++){int V_=2*v+1-e[3];if(V_<0)V_=-V_;const bool bord=u==0||v==0||u==e[2]-1||v==e[3]-1;
          d[44+e[1]+v]=rev(bord?0x0928:U*5<e[2]||V_*5<e[3]?0xDF3E:q?0x3373:0x2A4E);}}}}
};
}
