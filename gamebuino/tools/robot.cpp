// Un robot joue les nuits. robot graine nuit0 nuit1 [film.ppm pas]
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
#include <assert.h>
using namespace P;static Jeu J;static Synth Sy;static FILE*F=0;static int PAS=8,nf=0;static int a5=-1;static int maxv=0,maxo=0,nchat=0,ntel=0,nrep=0,CAD=5,pris13=0;static u16 im[SW*SH];
static bool dedans(V p){for(int v=0;v<4;v++){V r=rot(p,-v);if(dot(r,FN)>.004f&&dot(mir(r),FN)>.004f)return true;}return false;}
static void sort_(){fprintf(F,"P6 160 128 255\n");for(int y=0;y<SH;y++)for(int x=0;x<SW;x++){u16 c=rev(im[x*SH+y]);u8 o[3]={(u8)((c>>11)*255/31),(u8)((c>>5&63)*255/63),(u8)((c&31)*255/31)};fwrite(o,1,3,F);}}
static void un(u8 k){static int rg=0,rx=0;const int pt0=J.porteT;J.image(k);nf++;if(J.rareG!=rg){rg=J.rareG;}{static int ry=0;const int y=J.rareG==2&&J.rareE;if(y&&!ry)ntel++;ry=y;}if(J.rareG==1&&J.rareE==1&&rx!=1){nchat++;assert(!J.chasse);}rx=J.rareE;if(pt0>=749&&!J.porteT&&J.avant())nrep++;for(int i=0;i<160*3;i++)Sy.echant();bool d=F?nf%PAS==0:nf%23==0;if(d){J.prepare();for(int b=0;b<20;b++)J.bande(b,im+b*8*SH);if(F&&(PAS>0&&(a5<0||(J.lui.on&&J.luiD<1.3f&&J.luiVoit)||(J.ami.on&&nf%60==0)||nf%150==0||J.e==E_FIN&&J.te>40)))sort_();if(J.M.nv>maxv)maxv=J.M.nv;if(J.M.nob>maxo)maxo=J.M.nob;}
  assert(J.q.c.n()<=LOIN);assert(fabsf(dot(J.q.p,J.q.p)+(ENV?-1:1))<2e-3f);assert(!dedans(J.q.p));if(J.lui.on)assert(!dedans(J.lui.q.p));}
static void tape(u8 k){un(k);un(0);}
static u8 vers_(V o,bool cours){float a=Jeu::angle(J.q,o);u8 k=0;if(a>.07f)k|=K_D;if(a<-.07f)k|=K_G;if(fabsf(a)<.8f)k|=K_HAUT|(cours?K_A:0);return k;}
static Cell cible;static bool aCible=false;static Cell derC;static V derV;
static void va(Cell c,V p){ // un pas vers un point de la ville
  if(!(derC==c)||derV.x!=p.x){aCible=false;derC=c;derV=p;}
  if(Jeu::voisine(J.q.c,c)){V o=vers(J.q.c,c,p);if(J.ligne(J.q,o)){aCible=false;un(vers_(o,J.chasse));return;}}
  if(aCible&&!Jeu::voisine(J.q.c,cible))aCible=false;
  if(!aCible||Jeu::dist(vers(J.q.c,cible,V{1,0,0}),J.q.p)<(ENV?.1f:.07f)){if(!aCible&&(ENV?J.q.p.t<.9950f:J.q.p.t>1.0025f))cible=J.q.c;else cible=J.pasVers(J.q.c,c);aCible=true;}
  un(vers_(vers(J.q.c,cible,V{1,0,0}),J.chasse));}
int main(int a,char**v){int gr=atoi(v[1]),n0=atoi(v[2]),n1=atoi(v[3]);if(a>4){F=fopen(v[4],"wb");PAS=atoi(v[5]);if(a>6)a5=1;}srand(gr);if(getenv("CAD"))CAD=atoi(getenv("CAD"));Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.son=4;d.lum=2;d.nuit=11;Sy.init();J.boot(&Sy,&d,gr*7919);
  for(int n=n0;n<=n1;n++){J.lance(n);J.e=E_CARTON;J.te=0;aCible=false;int g=0,rates=0;for(int i=0;i<40;i++)un(0);tape(K_A);int f0=nf;static Cell an[6];
    while(J.e!=E_FIN&&g++<12000){
      if(J.e==E_LETTRE){for(int i=0;i<25;i++)un(0);tape(K_A);continue;}
      if(J.phase==14){un(0);continue;}
      if(J.phase==13&&J.e==E_JEU){tape(K_A);if(getenv("DBG"))printf("%.2f d%.2f on%d v%d et %d\n",J.effort,J.luiD,J.lui.on,J.luiVoit,J.lui.et);for(int i=2;i<CAD;i++)un(0);if(J.e==E_RATE)pris13++;continue;}
      if(J.e==E_RATE){rates++;for(int i=0;i<25;i++)un(0);tape(K_A);continue;}
      if(J.e!=E_JEU){printf("nuit %d etat %d ?\n",n+1,J.e);return 1;}
      if(J.invite&&J.invite!=X_TENDS){tape(K_A);continue;}
      if(J.avant()){static int fl=0;if(getenv("FLANE")&&fl<1600){fl++;un(0);if(fl==1600)printf("flane fini\n");continue;}va(J.butC,J.butP);continue;}
      switch(J.m.genre){
        case M_ENVERS:if(!ENV){if(J.pli)un(0);else tape(K_A);break;}{static int ph=-1,bat=0;static Cell ici,but_;static u8 cote_;V o={1,0,0};
          if(J.phase!=ph){ph=J.phase;ici=J.q.c;but_=ici;cote_=255;}
          if(J.phase==11){ // fuir : vers le côté libre le plus éloigné de lui ; sinon livrer
            if(J.lui.on&&J.luiVoit&&J.luiD<.75f){Cell m_=J.q.c;float mx=-9;Cell A[5]={J.q.c};for(int i=0;i<4;i++)A[i+1]=J.M.A.get(J.q.c).nb[i];V l=vers(J.lui.q.c,J.q.c,V{1,0,0});for(int i=1;i<5;i++){float d=Jeu::dist(vers(J.lui.q.c,A[i],V{1,0,0}),J.lui.q.p),e=Jeu::dist(vers(J.q.c,A[i],V{1,0,0}),J.q.p);if(d-e*.7f>mx){mx=d-e*.7f;m_=A[i];}}un(vers_(vers(J.q.c,J.q.p.t<.985f?J.q.c:m_,o),true));break;}
            va(J.butC,J.butP);break;}
          // tour du pâté (à droite à chaque carrefour) ou tout droit
          if(J.q.c==but_){const Noeud&n=J.M.A.get(J.q.c);int i;if(cote_==255){float mx=-9;i=0;for(int k=0;k<4;k++){float a=fabsf(Jeu::angle(J.q,vers(n.nb[k],J.q.c,o)));if(-a>mx){mx=-a;i=k;}}if(ph==10)i=0;}else i=(cote_+(ph==10?1:2))&3;
            if(J.q.p.t<.996f&&cote_!=255){un(vers_(o,false));break;}but_=n.nb[i];cote_=(u8)Atlas::cote(n,i);}
          {V z=vers(J.q.c,but_,o);if(!J.ligne(J.q,z))z=o;un(vers_(z,false));}}break;
        case M_LECON:{Cell c={0,0};an[0]=c;int k=0;for(int i=1;i<6;i++){Move x=bouge(c,k);c=x.c;an[i]=c;k=(x.side+1)&3;}static int fc=-1;int f=J.fait;if(f==5){va(J.pt[0].c,J.pt[0].p);break;}V o={1,0,0};if(f&&fc!=f){V i=vers(J.q.c,an[f],o);if(Jeu::dist(i,J.q.p)<.06f)fc=f;un(vers_(i,false));}else un(vers_(vers(J.q.c,an[f+1],o),false));}break;
        case M_LETTRES:va(J.butC,J.butP);break;
        case M_PORTE:va(J.dest.c[0],Jeu::devant(J.dest,.03f));break;
        case M_PANNE:va(J.butC,J.butP);break;
        case M_COULOIRS:{int k=-1;for(int i=0;i<J.npt;i++)if(J.pt[i].k==3)k=i;if(k>=0)va(J.pt[k].c,J.pt[k].p);else va(J.dest.c[0],Jeu::devant(J.dest,.03f));}break;
        case M_CHAT:{V o=vers(J.q.c,J.ami.q.c,J.ami.q.p);if(J.ami.et>1)va(J.dest.c[0],Jeu::devant(J.dest,.03f));else if(Jeu::dist(o,J.q.p)<.2f)un(0);else va(J.ami.q.c,J.ami.q.p);}break;
        case M_ANCIEN:if(!J.ami.et)va(J.ami.q.c,J.ami.q.p);else{V o=vers(J.q.c,J.ami.q.c,J.ami.q.p);if(Jeu::dist(o,J.q.p)>.5f&&!J.chasse)un(0);else va(J.dest.c[0],Jeu::devant(J.dest,.03f));}break;
        case M_DERNIERE:if(J.lui.on){V o=vers(J.q.c,J.lui.q.c,J.lui.q.p);if(J.invite){tape(K_A);}else if(J.luiD<.7f){u8 k=vers_(o,false);un(k&~K_HAUT);}else va(J.lui.q.c,J.lui.q.p);}else un(0);break;}
    }
    printf("nuit %2d : %s %5d images (%d s), %3d m, pris %d, rates %d, etoiles %d\n",n+1,J.e==E_FIN?"ok":"BLOQUE",nf-f0,(nf-f0)/25,(int)(J.parcouru*28),J.pris,rates,J.etoiles);if(J.e!=E_FIN)return 1;for(int i=0;i<60;i++)un(0);}
  printf("avant hasard : chat %d tic %d\n",nchat,ntel);
  // mode libre, appuis au hasard
  if(!F){J.titre();u8 k=0;for(int i=0;i<20000;i++){if(rand()%12==0)k=rand()&(rand()%30?63:127);un(k);}puts("hasard ok");}
  printf("rares : chat %d, tic-tac %d ; porte repartie %d ; pris en depliant %d\n",nchat,ntel,nrep,pris13);printf("visites max %d, objets max %d\n",maxv,maxo);if(F)fclose(F);}
