// Nuit 9 : le chat reste-t-il bloqué ? Joueurs qui traînent, partent, courent, le collent
#define PAVAGE_ICI
#include "../Ville/Jeu.h"
#include <stdio.h>
#include <stdlib.h>
using namespace P;static Jeu J;static Synth Sy;
static u8 vers_(V o,bool c){float a=Jeu::angle(J.q,o);u8 k=0;if(a>.07f)k|=K_D;if(a<-.07f)k|=K_G;if(fabsf(a)<.8f)k|=K_HAUT|(c?K_A:0);return k;}
int main(int a,char**v){int N=atoi(v[1]);Sauve d;memset(&d,0,sizeof d);d.magie=0x56494C31;d.vers=1;d.lum=2;d.nuit=11;Sy.init();int fini=0,fige=0,porte=0,pasvu=0,loin_=0;float mx=0;
  for(int g=1;g<=N;g++){srand(g);J.boot(&Sy,&d,g*7919);J.lance(8);J.e=E_JEU;J.te=0;int st=g%5,im=0,ecart=0;Cell but;bool ab=false;V av={0,0,0};Cell avc;avc.lo=avc.hi=0;int i=0;
    for(;i<15000&&J.e==E_JEU&&!J.M.monde;i++){V o=vers(J.q.c,J.ami.q.c,J.ami.q.p);float D=Jeu::dist(o,J.q.p);bool arr=J.ami.et>1;
      bool bouge_=!(J.ami.q.c==avc)||J.ami.q.p.x!=av.x||J.ami.q.p.y!=av.y;avc=J.ami.q.c;av=J.ami.q.p;
      if(arr){V b=Jeu::devant(J.dest,.03f);if(J.invite){J.image(0);J.image(K_A);continue;}V w=vers(J.q.c,J.dest.c[0],b);if(!Jeu::voisine(J.q.c,J.dest.c[0])||!J.ligne(J.q,w)){V u={1,0,0};w=vers(J.q.c,Jeu::voisine(J.q.c,J.dest.c[0])&&!(J.q.c==J.dest.c[0])?J.dest.c[0]:J.pasVers(J.q.c,J.dest.c[0]),u);}J.image(vers_(w,false));im=0;continue;}
      if(D<.7f&&!bouge_)im++;else im=0;if(im>150){fige++;if(fige<9)printf("graine %d style %d : fige image %d, d %.2f, chat c%x n%d p %.4f %.4f %.4f, but c%x att %d, dest c%x\n",g,st,i,D,J.ami.q.c.lo,J.ami.q.c.n(),J.ami.q.p.t,J.ami.q.p.x,J.ami.q.p.y,J.ami.but.lo,J.ami.att,J.dest.c[0].lo);break;}
      if(ecart>0){ecart--;if(!ab){but=J.loin(J.q.c,2);ab=true;}V u={1,0,0};if(J.q.c==but&&J.q.p.t<1.003f)ecart=0;V w=vers(J.q.c,J.q.c==but?but:J.pasVers(J.q.c,but),u);J.image(vers_(w,st==3));continue;}ab=false;
      if(st==1&&rand()%200==0)ecart=250;if(st==3&&rand()%300==0)ecart=400;if(st==2&&rand()%100==0){for(int k=0;k<120;k++)J.image(0);continue;}
      if(D<(st==4?.06f:.2f)){J.image(st==4?vers_(o,false):0);continue;}
      if(!Jeu::voisine(J.q.c,J.ami.q.c)||!J.ligne(J.q,o)){V u={1,0,0};o=vers(J.q.c,J.pasVers(J.q.c,J.ami.q.c),u);if(!J.ligne(J.q,o))o=u;}J.image(vers_(o,st!=2&&D>.5f));}
    if(J.M.monde)fini++;else if(im<=150){pasvu++;if(pasvu<6){V o=vers(J.q.c,J.ami.q.c,J.ami.q.p);printf("graine %d style %d : pas fini, arrive %d chat a %.2f ; joueur c%x p %.3f %.3f vit %.3f ; chat c%x p %.3f %.3f att %d ; ligne %d voisine %d\n",g,st,J.ami.q.c==J.dest.c[0]&&J.auCentre(J.ami),Jeu::dist(o,J.q.p),J.q.c.lo,J.q.p.x,J.q.p.y,J.vit,J.ami.q.c.lo,J.ami.q.p.x,J.ami.q.p.y,J.ami.att,J.ligne(J.q,o),Jeu::voisine(J.q.c,J.ami.q.c));}}}
  printf("%d parties : %d finies, %d chat fige, %d autres\n",N,fini,fige,pasvu);}
