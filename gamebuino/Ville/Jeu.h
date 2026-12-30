// Les règles : onze nuits, le Destinataire, le facteur d'avant, le chat, et des tournées sans fin.
#pragma once
#include <stdarg.h>
#include "Carte.h"
#include "Synth.h"
#include "Textes.h"
namespace P{
enum{K_BAS=1,K_G=2,K_D=4,K_HAUT=8,K_A=16,K_B=32,K_MENU=64,K_HOME=128};
enum Etat{E_TITRE,E_NUITS,E_CARTON,E_JEU,E_FIN,E_RATE,E_PAUSE,E_GENERIQUE,E_MONDES,E_EXPLI,E_LETTRE};
enum Genre{M_LECON,M_LETTRES,M_PORTE,M_PANNE,M_COULOIRS,M_CHAT,M_ANCIEN,M_DERNIERE,M_ENVERS,M_BALADE};
enum{F_FLECHE=1,F_LUI=2,F_NOIR=4,F_TEMPS=8,F_DUR=16};
// petit snprintf : %d, %02d, %s
static int ecritDans(char*o,int n,const char*f,...){va_list a;va_start(a,f);int k=0;for(;*f;f++){if(*f!='%'){if(k<n-1)o[k++]=*f;continue;}f++;bool z=*f=='0';if(z)f+=2;
    if(*f=='s'){const char*s=va_arg(a,const char*);while(*s&&k<n-1)o[k++]=*s++;}else{int v=va_arg(a,int);if(v<0){v=-v;if(k<n-1)o[k++]='-';}char t[11];int i=0;do t[i++]=(char)('0'+v%10);while(v/=10);if(z&&i<2)t[i++]='0';while(i&&k<n-1)o[k++]=t[--i];}}
  va_end(a);while(k&&(o[k-1]&0xC0)==0xC0)k--;o[k]=0;return k;}
struct Mission{u8 genre,n,d0,d1,flags,barre;};
static const Mission NUIT[12]={{M_LECON,0,0,0,0,0},{M_LETTRES,2,1,2,F_FLECHE,0},{M_LETTRES,2,2,2,0,0},{M_LETTRES,3,2,3,F_FLECHE|F_LUI,0},{M_PORTE,0,3,4,F_FLECHE,110},{M_LETTRES,4,2,3,F_FLECHE|F_TEMPS,0},
 {M_PANNE,4,2,3,F_FLECHE|F_NOIR|F_LUI,0},{M_COULOIRS,3,3,4,F_LUI|F_FLECHE,130},{M_CHAT,0,9,9,F_LUI,0},{M_DERNIERE,0,0,0,F_FLECHE|F_LUI|F_DUR,0},{M_ENVERS,3,1,2,F_FLECHE,0},{M_LETTRES,3,3,4,F_FLECHE|F_LUI,0}};   // les onze nuits, puis les tournées sans fin
enum{N_CHAT=8,N_LETTRE,N_ENVERS,N_LIBRE};
static const Mission BALADE={M_BALADE,0,0,0,0,0};
static const Mission ANCIEN={M_ANCIEN,1,5,5,F_LUI|F_DUR|F_FLECHE,130};    // la suite de la nuit du chat, derrière la porte jaune
struct Sauve{u32 magie;u8 nuit,et[11],langue,son,lum,libre;u16 record;u8 et12,vers;};   // nuit : nuits finies ; vers : 1 depuis que le chat et le vieux facteur ne font plus qu'une nuit (1.6), 2 si l'on s'est porté volontaire
struct Etre{Pose q;bool on;u8 et;Cell but;s16 att;float marche;};
static float metre(){return ENV?15:28;}                            // rayon de courbure, en mètres
static const u8 RUE_E[3]={3,29,27};                                // les trois rues de l'envers : Riemann, Ptolémée..., rangs dans SAVANT
struct Jeu{
  Moteur M;Carte carte;Globe globe;Vus vus;u8 pli;Synth*S;Sauve sv;bool aSauver,quitter;
  Pose q;u8 e,ret;u16 t;s16 te;u8 prev,pr;float vit,rotv,marche,bob,souffle;bool essouffle;u8 zc,sel;u32 g;
  u8 nuit;Mission m;u8 fait;u8 phase;bool dansCouloirs;float parcouru,metres;u32 temps;s16 chrono;u8 pris;u8 etoiles;
  Porte dest,poste;Cell butC;V butP,butV;Cell butIci;bool butOn;float butD,butA;
  struct Pt{Cell c;V p;u8 k;}pt[6];u8 npt;
  Etre lui,ami;float luiD,luiA;bool luiVoit,chasse;u8 vuT,flic;s16 perdu;u16 luiT;
  char adr[34],adr2[34],bd[10],be[26],rue[30];u8 msg[2];s16 msgT;Cell rueC;u8 rueA,rueE;Cell rC;u8 rI;u8 rS;
  u8 rareG,rareE,rareS;s16 rareT,porteT;bool rareAv;float effort;   // événement rare : 1 le chat, 2 le tic-tac ; porteT : la porte jaune change de rue ; effort : carrés du plan dépliés
  u8 led[6],coupLed;bool vCarte,vInd,indVu;s16 seul;float indA,indD;u8 indI;   // coupLed : images restantes de l'éclat rouge, relancé à chacun de ses pas
  const char*T(int i)const{return sv.langue?EN[i]:FR[i];}
  u32 rnd(){g^=g<<13;g^=g>>17;g^=g<<5;return g;}
  void son(int s,int f=100){if(S)S->joue(s,f);}
  // ---------------------------------------------------------------- départ
  void boot(Synth*s,const Sauve*d,u32 graine){S=s;g=graine|1;memset(&sv,0,sizeof sv);sv.magie=0x56494C31;sv.son=4;sv.lum=2;if(d&&d->magie==sv.magie&&d->nuit<=12&&d->langue<2&&d->son<=6&&d->lum<4)sv=*d;
    if(!sv.vers){sv.et[9]=sv.et[10];sv.et[10]=sv.et12;sv.et12=0;if(sv.nuit>8)sv.nuit--;}   // partie d'avant la 1.6 : douze nuits, la dixième a rejoint la neuvième
    if(sv.vers!=2)sv.vers=1;if(sv.nuit>11)sv.nuit=11;if(S)S->volume=sv.son;t=0;prev=0xFF;aSauver=quitter=false;M.ranK=0;titre();}
  void monde(int k,u32 gr,int barre,bool noir,int fond=LOIN,bool envers_=false){geometrie(envers_);M.monde=(u8)k;M.noir=noir;M.A.vide((u8)barre,gr,fond);dansCouloirs=k==1;npt=0;butOn=false;lui.on=ami.on=false;rareG=0;luiD=9;chasse=luiVoit=false;flic=0;if(S){S->mode=(u8)(k?2:1);S->peur=0;}}
  void debutPose(){Pose z={{0,0},{1,0,0},{0,1,0},{0,0,-1}};q=z;vit=rotv=bob=0;souffle=1;essouffle=false;rueE=0;rue[0]=0;rueC.hi=0xFFFFFFFF;zc=0;}
  void titre(){e=E_TITRE;te=0;sel=0;monde(0,1,0,false);debutPose();q.c.lo=0x1b;q.c.hi=3u<<26;q.va(-.2f,0);M.npo=0;nuit=0;}
  void porte(Porte&p,Cell c,int v,int s,int genre){p.genre=(u8)genre;p.c[0]=c;p.v[0]=(u8)v;p.s[0]=(u8)s;int i=s?(v+1)&3:v;const Noeud&n=M.A.get(c);int j=Atlas::cote(n,i);p.c[1]=n.nb[i];p.v[1]=(u8)(s?j:(j+3)&3);p.s[1]=(u8)(s?0:1);}
  static V devant(const Porte&p,float recul){V b=FB*(1+recul*recul*.5f)+FN*-recul;if(p.s[0])b=mir(b);return rot(b,p.v[0]);}
  static V lanterne(){Porte z;z.v[0]=0;z.s[0]=0;return devant(z,.020f);}  // la lanterne rouge est suspendue juste au-dessus de la porte de la Poste
  void vise(Cell c,V p){butC=c;butP=p;butOn=true;butIci=q.c;butV=vers(q.c,c,p);butD=dist(butV,q.p);butA=angle(q,butV);}
  void affiche(){M.npo=0;if(!M.monde)M.po[M.npo++]=poste;if(dest.genre)M.po[M.npo++]=dest;}
  Cell loin(Cell a,int d){Cell c=a;for(int k=0;k<60&&distArbre(a,c)<d;k++){const Noeud&n=M.A.get(c);int i=rnd()&3;if(n.mur>>i&1)continue;Cell o=n.nb[i];if(o.n()<=LOIN-4&&distArbre(a,o)>distArbre(a,c))c=o;}return c;}
  void lance(int k){nuit=(u8)k;m=NUIT[k];fait=0;phase=0;parcouru=metres=0;temps=0;pris=0;chrono=0;msgT=0;dest.genre=0;
    monde(0,1,0,m.flags&F_NOIR);debutPose();coupLed=0;pli=0;porte(poste,q.c,0,0,1);{int H=256+((M.A.get(q.c).h[0]>>4)&31)*6;M.haulant=H*23*266/1024*88/100;}vus.vide(); // le haut de la porte
    q.va(R0,0);q.tourne(-1.1f);
    switch(m.genre){
      case M_LECON:{q.tourne(1.1f);pt[0].c=q.c;pt[0].p=lanterne();pt[0].k=1;npt=1;}break;
      case M_LETTRES:nouvelle();break;
      case M_COULOIRS:                               // le vieux facteur attend devant la porte jaune
      case M_PORTE:adresse(m.genre==M_PORTE?m.d0:1,3);invitant();ecritAdresse();break;
      case M_PANNE:{Cell c=q.c;for(int i=0;i<m.n;i++){c=loin(c,2);for(int j=0;j<i;j++)if(pt[j].c==c){c=loin(c,2);j=-1;}pt[i].c=c;int v=rnd()&3;V l={LAMPT,LAMPX,LAMPX};pt[i].p=rot(l,v);pt[i].k=2;}npt=m.n;proche();}break;
      case M_CHAT:{q.tourne(1.1f);ami.on=true;ami.q=q;ami.q.va(.25f,0.f);ami.att=0;ami.et=0;ami.marche=0;Cell c=q.c;c=loin(c,m.d0);int v=rnd()&3,s=rnd()&1;porte(dest,c,v,s,3);ami.but=c;}break;
      case M_ENVERS:phase=9;break;                   // d'abord dans la ville : le plan à plier
      case M_DERNIERE:apparait(3);break;}
    affiche();if(m.flags&F_LUI)luiT=m.genre==M_DERNIERE?0:350;
    porteT=0;rareT=k&&k<N_CHAT&&k!=6&&(int)(rnd()&15)<(rareAv?5:10)?(s16)(90+(rnd()&255)):0;rareAv=false;}   // un événement rare toutes les deux nuits à peu près
  // ---------------------------------------------------------------- promenade : les trois mondes, sans personne, avec leur carte
  void balade(int w){lance(N_LIBRE);m=BALADE;lui.on=false;dest.genre=0;butOn=false;adr[0]=adr2[0]=0;
    if(w==1){u32 gr=rnd()&1023;monde(1,gr,130,false,10);vus.vide();debutPose();M.npo=0;}
    else if(w==2){entreEnvers();npt=0;phase=0;}
    else affiche();
    e=E_JEU;te=0;dis(X_LIBRE,130);}
  // ---------------------------------------------------------------- onzième nuit : l'envers (six carrefours, trois rues qui se referment)
  // phase 10 : le tour d'un pâté, trois coins ; 11 : trois lettres, et le facteur à l'encre rouge ; 12 : tout droit jusqu'à revenir
  u8 droit,entre;Cell avantC;
  void entreEnvers(){monde(0,1,0,false,LOIN,true);debutPose();q.va(.16f,0);porte(poste,q.c,0,0,1);{int H=256+((M.A.get(q.c).h[0]>>4)&31)*6;M.haulant=H*48*266/1024*88/100;}
    phase=10;fait=0;droit=0;avantC=q.c;pt[0].c.lo=EVOIS[4*EVOIS[0]+((ECOTE[0]+2)&3)];pt[0].c.hi=0;V o={1,0,0};pt[0].p=o;pt[0].k=6;npt=1;affiche();dis(X_EN1,150);}   // lui, au point opposé à la Poste : il paraît immense
  void lettreE(){Cell c;do{c.lo=rnd()%6;c.hi=0;}while(c==q.c||c==dest.c[0]);int v=rnd()&3,w=rnd()&1;porte(dest,c,v,w,2);vise(c,devant(dest,.03f));affiche();ecritAdresse();son(SO_LETTRE);}
  void envers(){
    if(!(q.c==avantC)){const Noeud&n=M.A.get(avantC);int i=0;for(int j=0;j<4;j++)if(n.nb[j]==q.c)i=j;int en=Atlas::cote(n,i);
      if(phase==10){if(i==((entre+1)&3)||!fait){fait++;son(SO_COIN);}else{fait=1;}if(fait==2)dis(X_EN2,70);else if(fait==3)dis(X_EN3,70);if(fait>=4){phase=11;fait=0;npt=0;vuT=0;dis(X_EN4,150);dest.c[0]=q.c;lettreE();luiT=200;}}
      else if(phase==12){droit=(droit&&i==((entre+2)&3))?droit+1:1;son(SO_COIN);npt=0;
        if(droit>=5){lettre();return;}                              // passé à côté de lui sans le voir
        if(droit>1){Cell z=q.c;int j=en;for(int s=droit;s<4;s++){int o=(j+2)&3;const Noeud&y=M.A.get(z);j=Atlas::cote(y,o);z=y.nb[o];}pt[0].c=z;V u={1,0,0};pt[0].p=u;pt[0].k=6;npt=1;vuT=0;}}  // le bout de la rue, c'est là d'où l'on vient
      entre=(u8)en;avantC=q.c;}
    if(msgT==1&&msg[0]==X_EN6)dis(X_EN9,110);                      // ce facteur, c'est toi : sur la sphère, au bout de la rue droite, il y a ton propre dos
    if(phase==11&&pres(butV)){invite=X_GLISSE;if(act()){fait++;son(SO_LETTRE);if(fait<m.n)lettreE();else{phase=12;droit=0;lui.on=false;luiD=9;luiVoit=chasse=false;dest.genre=0;butOn=false;affiche();dis(X_EN5,150);}}}
    if(phase==10&&npt&&presDe(pt[0].c,pt[0].p,.35f)){npt=0;son(SO_VOL,50);}   // de près, il n'y a plus personne
    if(phase==12&&npt&&!vuT&&droit==2){V u={1,0,0};if(dist(vers(q.c,pt[0].c,u),q.p)<3.f){vuT=1;dis(X_EN8,130);son(SO_VU);}}
    if(phase==12&&droit>2&&npt&&presDe(pt[0].c,pt[0].p,.2f)){lettre();return;}
    if(phase==13){invite=X_DEPLIER;const int n=(int)effort;effort-=.006f;if(effort<n)effort=(float)n;if(act()){effort+=.32f+pris*.03f;son(SO_CARTE);}if(effort>=6){phase=14;pli=114;lui.on=chasse=luiVoit=false;son(SO_LETTRE);return;}}
    if(phase==11||phase==13)majRouge();}
  // sa lettre, de votre écriture ; puis le plan à déplier en martelant A : un carré ouvert est acquis, le suivant se referme peu à peu, et le facteur arrive
  void lettre(){e=E_LETTRE;page=0;te=0;son(SO_LETTRE);}
  void deplie(){e=E_JEU;te=0;phase=13;effort=0;npt=0;butOn=lui.on=luiVoit=chasse=false;luiT=15;dis(X_SEME,60);}
  // le facteur à l'encre rouge : il marche toujours tout droit, et les rues se referment ; le fuir tout droit ramène à lui
  void majRouge(){
    if(!lui.on){luiD=9;if(luiT){luiT--;return;}Cell c;for(int k=0;k<6;k++){c.lo=k;c.hi=0;if(!voisine(q.c,c))break;}lui.q.c=c;V o={1,0,0},f={0,1,0},h={0,0,-1};lui.q.p=o;lui.q.f=f;lui.q.g=h;lui.but=c;lui.on=true;lui.et=0;luiVoit=chasse=false;}
    V o=vers(lui.q.c,q.c,q.p);luiD=dist(o,lui.q.p);luiA=angle(q,vers(q.c,lui.q.c,lui.q.p));
    if((t&3)==0){bool v=luiD<(luiVoit?1.5f:1.2f)&&ligne(lui.q,o);if(v&&!luiVoit){if(!vuT){vuT=1;dis(X_EN6,130);}son(SO_VU);}luiVoit=chasse=v;}
    if(luiVoit){avance(lui,o,.0160f);lui.but=lui.q.c;}
    else if(phase==13)suitChemin(lui,q.c,.0160f);
    else{V z={1,0,0};if(lui.q.c==lui.but&&auCentre(lui)){const Noeud&n=M.A.get(lui.q.c);int b=0;float mx=-9;for(int i=0;i<4;i++){float x=rot(lui.q.f,-i).x;if(x>mx){mx=x;b=i;}}if((rnd()&3)==0)b=(b+1+2*(rnd()&1))&3;lui.but=n.nb[b];}
      if(!(lui.q.c==lui.but))z=vers(lui.q.c,lui.but,z);avance(lui,z,.0130f);}
    if((int)(lui.marche*8)!=pasLui){pasLui=(int)(lui.marche*8);coupLed=4;if(luiD<1.8f)son(SO_LUI,(int)(100-luiD*50));}
    if(luiD<.055f){pris++;if(phase==13){rate(X_PLACE);return;}son(SO_VOL);lui.on=false;luiVoit=chasse=false;luiT=150;debutPose();avantC=q.c;droit=0;if(butOn)vise(butC,butP);dis(X_EN7,130);M.peur=15;}}
  bool avant()const{return !M.monde&&(m.genre==M_PORTE||m.genre==M_COULOIRS);}  // encore dehors, avant la porte jaune
  V leLong()const{V e={-SR,-CR,0};if(dest.s[0])e=mir(e);return rot(e,dest.v[0]);}      // direction du mur, à côté de la porte
  V aCote()const{V b=devant(dest,.034f)+leLong()*.095f;return b*(1/sqrtf(-dot(b,b)));}
  void assis(){V e=leLong();ami.q.c=dest.c[0];ami.q.p=aCote();ami.q.f=e;ami.q.g=rot(e,3);ami.but=ami.q.c;ami.att=0;}
  void invitant(){ami.on=true;ami.et=0;ami.marche=0;assis();}
  // le vieux facteur, quelque part dans les couloirs, loin de l'entrée et de la sortie
  void cacheAncien(){ami.on=true;ami.et=0;fait=0;Cell a=q.c;for(int k=0;k<40;k++){a=loin(q.c,5);if(distArbre(a,dest.c[0])>=4)break;}ami.q.c=a;V o={1,0,0},f={0,1,0},h={0,0,-1};ami.q.p=o;ami.q.f=f;ami.q.g=h;ami.but=a;ami.att=0;ami.marche=0;}
  void entreCouloirs(){phase=1;vuMou=false;vInd=indVu=false;seul=m.genre==M_PORTE?-1100:0;                    // plans choisis (tools/mous.cpp) pour avoir des passages mous près de l'entrée
    monde(1,m.genre==M_PORTE?68:m.genre==M_COULOIRS?140:386,m.barre,false,m.genre==M_PORTE?5:m.genre==M_COULOIRS?6:7);debutPose();dest.genre=0;
    Cell c=loin(q.c,m.genre==M_COULOIRS?5:m.genre==M_ANCIEN?6:4);porte(dest,c,rnd()&3,1,4);if(M.A.get(c).mur>>((dest.v[0]+1)&3)&1){for(int v=0;v<4;v++)if(!(M.A.get(c).mur>>((v+1)&3)&1)){porte(dest,c,v,1,4);break;}}
    if(m.genre==M_COULOIRS){Cell a=q.c;for(int i=0;i<m.n;i++){a=loin(i==1?q.c:a,3);bool d=a==c;for(int j=0;j<i;j++)if(pt[j].c==a)d=true;if(d){i--;a=loin(a,1);if(!(rnd()&3))a=q.c;continue;}pt[i].c=a;V o={1,0,0};pt[i].p=o;pt[i].k=3;}npt=m.n;}
    if(m.genre==M_ANCIEN)cacheAncien();
    affiche();luiT=200;dis(m.genre==M_PORTE?X_DED5:m.genre==M_COULOIRS?X_DED8:X_DED10,150);}
  void dis(int a,int d=110){msg[0]=(u8)a;msg[1]=(u8)(a+1);msgT=(s16)d;}
  // une adresse à d carrefours d'ici
  void adresse(int d,int genre){static Cell avant;Cell c=q.c;for(int k=0;k<30;k++){c=loin(q.c,d);if(!(c==avant)&&c.n())break;}avant=c;int v=rnd()&3,w=rnd()&1;porte(dest,c,v,w,genre);vise(c,devant(dest,.03f));affiche();}
  // les deux lignes du bas de l'écran, d'après l'état du jeu : refaites aussi quand on change de langue
  void ecritAdresse(){adr2[0]=0;
    if(phase==1){ecritDans(adr,34,"%s",T(X_RENTRE));ecritDans(adr2,34,"%s",T(X_LUNE));return;}
    if(avant()){ecritDans(adr,34,"%s",T(X_JAUNE));ecritDans(adr2,34,"%s",T(X_JAUNEB));return;}
    adr[0]=0;if(!dest.genre)return;const Cell c=dest.c[0];const Noeud&n=M.A.get(c);const int v=dest.v[0],i=dest.s[0]?(v+1)&3:v;const u16 h=n.h[v];
    if(ENV){const int r=ERUE[c.lo*2+(i&1)];ecritDans(adr,34,"%d, %s%s",1+(h%19)*5,sv.langue?"":T(X_RUE),SAVANT[RUE_E[r]]);return;}
    if(m.genre!=M_LETTRES)return;
    const int num=1+(h%19)*5+(n.idx>>(4*v)&3);rC=c;rI=(u8)i;rS=0;while(!suit()){}char r[30];nomme(r);ecritDans(adr,34,"%d, %s",num,r);ecritDans(adr2,34,"%s%s",T(X_FAC),T(X_TEINTE+(h>>3)%10));
    rueE=0;rueC.hi=0xFFFFFFFF;}                                    // la recherche du nom de la rue du joueur, qui partage ses variables, repart de zéro
  void nouvelle(){int d=m.d0+(int)(rnd()%(m.d1-m.d0+1));if(nuit==N_LIBRE){d+=sv.libre>9?3:sv.libre/3;}adresse(d,2);
    ecritAdresse();if(m.flags&F_TEMPS)chrono=(s16)(chrono+190+d*95);son(SO_LETTRE);}
  void rentre(){dest.genre=0;affiche();vise(poste.c[0],devant(poste,.03f));phase=1;if(m.flags&F_TEMPS)chrono=(s16)(chrono+200+q.c.n()*80);ecritAdresse();}
  void proche(){float b=1e9f;for(int i=0;i<npt;i++)if(pt[i].k==2){float d=vers(q.c,pt[i].c,pt[i].p).t;if(d<b){b=d;vise(pt[i].c,pt[i].p);}}}
  // ---- nom d'une rue : on la remonte jusqu'à son carrefour le plus proche de la Poste, quelques pas par image
  bool suit(){ // rS 0 et 1 : vers un bout, puis vers l'autre ; vrai quand c'est fini
    Move a=bouge(rC,rI);if(a.c.n()<rC.n()){rC=a.c;rI=(a.side+2)&3;return false;}
    if(rS<1){rS++;rI=(rI+2)&3;return false;}
    rS=0;Move b=bouge(rC,(rI+2)&3);if(a.c.n()==rC.n()&&a.c<rC){rC=a.c;rI=(a.side+2)&3;}else if(b.c.n()==rC.n()&&b.c<rC){rC=b.c;rI=(b.side+2)&3;}return true;}
  void nomme(char*o){u32 h=melange(rC,50+(rI&1));if(sv.langue)ecritDans(o,30,"%s%s",SAVANT[h%40],VOIEEN[(h>>8)%5]);else ecritDans(o,30,"%s%s",T(X_RUE+(h>>8)%5),SAVANT[h%40]);}
  void majRue(){if(ENV){bool x=fabsf(q.p.x)>fabsf(q.p.y);const char*n=SAVANT[RUE_E[ERUE[q.c.lo*2+(x?0:1)]]];if(sv.langue)ecritDans(rue,30,"%s%s",n,VOIEEN[0]);else ecritDans(rue,30,"%s%s",T(X_RUE),n);return;}
    float a=fabsf(q.p.x),b=fabsf(q.p.y);int i=a>b?(q.p.x>0?0:2):(q.p.y>0?1:3);if(!(q.c==rueC)||((i^rueA)&1)){rueC=q.c;rueA=(u8)i;rC=q.c;rI=(u8)i;rS=0;rueE=1;}else if(rueE){for(int k=0;k<2&&rueE;k++)if(suit()){nomme(rue);rueE=0;}}}
  // ---------------------------------------------------------------- distances et vue
  static float dist(V a,V b){if(ENV){float c=dot(a,b),s=1-c*c;return atan2V(sqrtf(s<0?0:s),c);}float c=-dot(a,b);if(c<1)c=1;return c<1.02f?sqrtf(2*(c-1)):logV(c+sqrtf(c*c-1));}
  static float angle(const Pose&a,V o){return atan2V(dot(o,a.g),dot(o,a.f));}
  // rien entre a et le point o (exprimé dans le repère de a) ?
  bool ligne(const Pose&a,V o){
    float F=dot(o,a.f),G=dot(o,a.g),n=1/sqrtf(F*F+G*G+1e-12f);V w=a.f*(F*n)+a.g*(G*n),p=a.p;float zc_=(ENV?dot(o,a.p):-dot(o,a.p))*n;Cell c=a.c;int ent=-1; // cible en z = 1/tanh(distance)
    for(int k=0;k<6;k++){const Noeud&N=M.A.get(c);float zo=-1e9f;int ex=0;for(int i=0;i<4;i++){if(i==ent)continue;V P=rot(p,-i),W=rot(w,-i);float f1=W.x-TR*W.t;if(f1>0){float z=f1/(TR*P.t-P.x);if(z>zo){zo=z;ex=i;}}}
      for(int v=0;v<4;v++){V P=rot(p,-v),W=rot(w,-v);float in=1e9f,out=-1e9f;bool ok=true;for(int m_=0;m_<2;m_++){float f0=dot(m_?mir(P):P,FN),f1=dot(m_?mir(W):W,FN);if(f0<0){if(f1<=0){ok=false;break;}float z=-f1/f0;if(z<in)in=z;}else if(f1<0){float z=f0>1e-9f?-f1/f0:1e9f;if(z>out)out=z;}}
        if(ok&&in<1e8f&&in>out&&in>zc_&&in>=zo-1e-5f)return false;}
      if(zc_>=zo)return true;if(N.mur>>ex&1)return false;
      int j=Atlas::cote(N,ex);p=passe(p,ex,j);w=passe(w,ex,j);c=N.nb[ex];ent=j;}
    return false;}
  void repousse(Pose&a,float ro,bool mou=false){const Noeud&N=M.A.get(a.c);for(int k=0;k<2;k++){for(int v=0;v<4;v++){V r=rot(a.p,-v);float x=dot(r,FN),y=dot(mir(r),FN);if(x>-ro&&y>-ro){bool s=y<x;V n=rot(s?mir(FN):FN,v);float d=(s?y:x)+ro;a.va(-dot(n,a.f)*d,-dot(n,a.g)*d);}}
      if(N.mur)for(int i=0;i<4;i++)if(N.mur>>i&1&&!(mou&&N.mur>>(4+i)&1)){V r=rot(a.p,-i);float x=CR*r.x-SR*r.t;if(x>-ro){V n={SR,CR,0};n=rot(n,i);float d=x+ro;a.va(-dot(n,a.f)*d,-dot(n,a.g)*d);}}}}
  // prochain carrefour vers une cellule. En ville : le côté derrière lequel se trouve la cible ; ce côté est la médiatrice des deux centres,
  // donc on s'en rapproche strictement à chaque pas. Dans les couloirs, des rues sont barrées : on suit l'arbre, toujours ouvert.
  Cell pasVers(Cell a,Cell b,bool mou=false){if(a==b)return a;const Noeud&n=M.A.get(a);Cell r=a;
    if(ENV){for(int i=0;i<4;i++)if(n.nb[i]==b)return b;return n.nb[0];}
    if(!M.monde){V o={1,0,0};o=vers(a,b,o,true);int k=0;float mx=-9;for(int i=0;i<4;i++){float x=rot(o,-i).x;if(x>mx){mx=x;k=i;}}return n.nb[k];}
    int best=99;for(int i=0;i<4;i++){if(n.mur>>i&1&&!(mou&&n.mur>>(4+i)&1))continue;int d=distArbre(n.nb[i],b);if(d<best){best=d;r=n.nb[i];}}return r;}
  // une horloge publique, au milieu de ce carrefour ? Celle de la Poste, et un carrefour sur neuf environ, jamais deux voisins
  static bool h9(Cell c){return melange(c,91)%9==0;}
  bool publique(Cell c){if(!(c.hi|c.lo))return true;if(M.monde||ENV||!h9(c))return false;const Noeud&n=M.A.get(c);for(int i=0;i<4;i++){const Cell v=n.nb[i];if(!(v.hi|v.lo)||(h9(v)&&v<c))return false;}return true;}
  // le socle d'une horloge, au milieu du carrefour : on glisse autour, comme à un rond-point, même en arrivant de face
  void contourne(Pose&a){if(M.monde)return;float x=a.p.x,y=a.p.y,r=sqrtf(x*x+y*y);const float R_=ENV?.083f:.046f;if(r>=R_||!publique(a.c))return;if(r<1e-4f){x=a.f.x;y=a.f.y;r=sqrtf(x*x+y*y);}
    const float w=x*a.f.y-y*a.f.x>0?.16f:-.16f,k=R_/r,X=(x-y*w)*k,Y=(y+x*w)*k;V d={0,X-a.p.x,Y-a.p.y};a.va(dot(d,a.f),dot(d,a.g));}
  void avance(Etre&a,V o,float v){a.q.tourne(angle(a.q,o));a.q.va(v,0);a.marche+=v;repousse(a.q,.022f,&a==&ami);contourne(a.q);a.q.range(M.A);a.q.fixe();}
  bool auCentre(const Etre&a){                                     // plus large que le socle de l'horloge, sinon on tournerait autour sans fin (tools/facteur.cpp)
    if(ENV)return a.q.p.t>.9950f;return a.q.p.t<1.0022f;}
  void suitChemin(Etre&a,Cell but,float v){V o={1,0,0};if(!(a.q.c==a.but)&&voisine(a.q.c,a.but))o=vers(a.q.c,a.but,o);else if(a.q.c==a.but&&!auCentre(a)){}else{a.but=pasVers(a.q.c,but,&a==&ami);if(!(a.but==a.q.c))o=vers(a.q.c,a.but,o);else return;}avance(a,o,v);}
  // ---------------------------------------------------------------- lui
  void apparait(int d){for(int k=0;k<20;k++){Cell c=loin(q.c,d);lui.q.c=c;V o={1,0,0},f={0,1,0},h={0,0,-1};lui.q.p=o;lui.q.f=f;lui.q.g=h;V p=vers(c,q.c,q.p);if(distArbre(c,q.c)>=2&&!ligne(lui.q,p)){lui.on=true;lui.et=0;lui.but=c;lui.att=0;lui.marche=0;luiVoit=chasse=false;perdu=0;return;}}luiT=40;}
  void majLui(){
    if(!lui.on){luiD=9;if(m.flags&F_LUI&&!avant()){if(luiT)luiT--;else if(e==E_JEU&&phase<9)apparait(M.monde?4:3);}return;}
    V o=vers(lui.q.c,q.c,q.p);float d=dist(o,lui.q.p);luiD=d;V r=vers(q.c,lui.q.c,lui.q.p);luiA=angle(q,r);
    bool der=m.genre==M_DERNIERE;
    if((t&3)==0){float portee=M.monde?(luiVoit?2.0f:1.25f):chasse&&!luiVoit?1.3f:2.8f;  // dans les couloirs, tu le vois avant qu'il te voie
      bool v=d<portee&&(lui.att<=0||d<.5f)&&ligne(lui.q,o);
      if(v&&!luiVoit&&!chasse){son(SO_VU);if(!der&&!vuT++&&!msgT)dis(X_VU,90);}
      luiVoit=v;if(v){chasse=true;perdu=0;lui.et=1;lui.att=0;}}
    if(lui.att>0){lui.att--;if(luiVoit&&d<.5f)lui.att=0;}
    else if(luiVoit){lui.but=q.c;avance(lui,o,der?.0125f:m.flags&F_DUR?.0182f:.0170f);}
    else{
      // le bruit d'une course porte à deux carrefours
      bool bruit=vit>.020f&&d<2.4f;if(bruit&&lui.et==0){lui.et=2;vuC=q.c;}
      if(chasse&&lui.et==1){vuC=q.c;lui.et=3;}                       // il sait par où tu as tourné, pas plus
      Cell but=lui.et?vuC:erre;
      if(lui.q.c==but&&auCentre(lui)){if(lui.et){lui.att=24;perdu+=40;lui.et=2;vuC=loin(lui.q.c,1);if(perdu>110){chasse=false;lui.et=0;perdu=0;erre=loin(lui.q.c,2);}}else{lui.att=(s16)(rnd()&15);erre=loin(q.c,1+(int)(rnd()%3));}}
      else suitChemin(lui,but,lui.et?.0145f:der?.012f:.0110f);
      if(d>5.5f&&!M.monde){lui.on=false;luiT=60;}}
    if((int)(lui.marche*8)!=pasLui){pasLui=(int)(lui.marche*8);coupLed=4;if(d<2.2f)son(SO_LUI,(int)(100-d*42));}
    if(d<.055f&&e==E_JEU){if(der){rate(X_PASVU);return;}attrape();}}
  Cell vuC,erre;int pasLui;
  void attrape(){pris++;son(SO_VOL);chasse=luiVoit=false;lui.on=false;luiT=420;
    if(M.monde){luiT=(u16)(420+(pris<9?pris:9)*300);debutPose();butIci.hi=0xFFFFFFFF;M.peur=15;                     // pris dans les couloirs : retour à l'entrée, et on perd ce qu'on avait trouvé ; mais il met plus longtemps à revenir à chaque fois
      if(m.genre==M_ANCIEN&&ami.et){cacheAncien();dis(X_PERDU10,150);}
      else if(m.genre==M_COULOIRS&&fait){fait=0;for(int i=0;i<npt;i++)pt[i].k=3;dis(X_PERDU8,150);}
      else dis(X_PRIS,130);return;}
    if(m.genre==M_LETTRES&&!phase){nouvelle();dis(X_VOL,110);}
    else if(m.genre==M_PANNE||m.genre==M_CHAT||m.genre==M_PORTE||phase)dis(X_FOUILLE,110);}
  // ---------------------------------------------------------------- marche
  void marcher(u8 k){
    float cv=(k&K_HAUT?1.f:0)-(k&K_BAS?.7f:0),cr_=(k&K_D?1.f:0)-(k&K_G?1.f:0);bool court=(k&K_A)&&cv>0&&!essouffle;
    if(court){if(lui.on||m.flags&F_TEMPS)souffle-=.0052f;if(souffle<=0){souffle=0;essouffle=true;}}else{souffle+=.0042f;if(souffle>1)souffle=1;if(souffle>.35f)essouffle=false;}
    vit+=(cv*(court?.026f:.0165f)-vit)*.28f;rotv+=(cr_*.072f-rotv)*.38f;q.tourne(rotv);
    Pose garde=q;if(fabsf(vit)>.0004f){for(int s=0;s<2;s++){q.va(vit*.5f,0);repousse(q,.030f,true);contourne(q);}float a=marche;marche+=fabsf(vit);parcouru+=fabsf(vit);metres+=fabsf(vit)*(M.monde?10:metre());if((int)(a*11.7f)!=(int)(marche*11.7f))son(SO_PAS,court?100:50);if(marche>100)marche-=100;}
    bob+=((fabsf(vit)>.004f?1.f:0)-bob)*.2f;
    q.range(M.A);if(M.monde)murMou(garde.c);if(q.c.n()>LOIN){q=garde;vit=0;dis(X_LOIN,60);}q.fixe();if(!ENV)vus.met(q.c);majRue();
    if(butOn){if(!(butIci==q.c)){butIci=q.c;butV=vers(q.c,butC,butP);}butD=dist(butV,q.p);butA=angle(q,butV);}}
  // passages mous : le papier taché se traverse ; lui, il ne peut pas
  bool vuMou;
  void murMou(Cell avant_){if(!(q.c==avant_)){const Noeud&n=M.A.get(avant_);for(int i=0;i<4;i++)if(n.nb[i]==q.c&&n.mur>>i&1){son(SO_VOL,50);flic=14;vuMou=true;}}
    if(!vuMou&&!msgT){const Noeud&n=M.A.get(q.c);for(int i=0;i<4;i++)if(n.mur>>(4+i)&1){V r=rot(q.p,-i);if(CR*r.x-SR*r.t>-.22f){vuMou=true;dis(X_MOU,130);}}}}
  // B dans les couloirs : la direction à prendre. La cible elle-même si on la voit ou si elle est ici ; sinon le prochain passage ouvert qui y mène
  void indice(){Cell c=dest.c[0];V p=devant(dest,.03f);indI=S_PORTEV;
    if(m.genre==M_COULOIRS&&fait<m.n){int b=99;for(int i=0;i<npt;i++)if(pt[i].k==3){int d=distArbre(q.c,pt[i].c);if(d<b){b=d;c=pt[i].c;p=pt[i].p;}}indI=S_LETTRE;}
    else if(m.genre==M_ANCIEN&&!ami.et){c=ami.q.c;p=ami.q.p;indI=S_CASQ;}
    V o=vers(q.c,c,p);indD=dist(o,q.p);if(!(c==q.c)&&!ligne(q,o)){V u={1,0,0};o=vers(q.c,pasVers(q.c,c),u);
      indD=dist(o,q.p)+(distArbre(q.c,c)-1)*2*R0+dist(u,p);   // la distance à parcourir par les couloirs, pas à vol d'oiseau : elle baisse tant qu'on suit la flèche
      if(!ligne(q,o))o=u;}
    indA=angle(q,o);}
  bool pres(V o,float r=.15f){return dist(o,q.p)<r&&fabsf(angle(q,o))<1.15f;}
  // même carrefour ou carrefour voisin (dans l'arbre, deux voisins peuvent être loin l'un de l'autre : on mesure)
  static bool voisine(Cell a,Cell b){if(a==b)return true;if(ENV){for(int i=0;i<4;i++)if(EVOIS[a.lo*4+i]==b.lo)return true;return false;}int d=a.n()-b.n();if(d>1||d<-1)return false;V o={1,0,0};return vers(a,b,o).t<1.7f;}
  bool presDe(Cell c,V p,float r=.15f){return voisine(q.c,c)&&pres(vers(q.c,c,p),r);}
  // ---------------------------------------------------------------- une image
  void image(u8 k){
    pr=k&~prev;prev=k;if(pr&K_HOME&&e!=E_JEU)quitter=true;
    // en jeu, Menu et Accueil : un appui ouvre la pause quand on relâche ; maintenu avec haut ou bas, il fait lever ou baisser les yeux
    int but=0;if(e!=E_JEU)oeil=0;else{const u8 b=k&(K_MENU|K_HOME);if(pr&(K_MENU|K_HOME)&&te>1&&!oeil)oeil=1;pr&=~(K_MENU|K_HOME);
      if(oeil&&b){if(k&(K_HAUT|K_BAS))oeil=2;if(!pli)but=k&K_HAUT?HAUT_:k&K_BAS?-BAS_:oeil==2?regard:0;k&=~(K_HAUT|K_BAS);}else if(oeil){if(oeil==1)pr|=K_MENU;oeil=0;}}
    {const int d=but-regard;regard=(s16)(regard+(d>0?(d+4)/5:(d-4)/5));}
    t++;if(te<30000)te++;if(msgT&&e==E_JEU)msgT--;M.t=(u8)t;vCarte=false;
    switch(e){
      case E_TITRE:menuTitre();break;
      case E_NUITS:if(pr&K_G&&sel){sel--;son(SO_CLIC);}if(pr&K_D&&sel<sv.nuit&&sel<N_ENVERS){sel++;son(SO_CLIC);}if(pr&K_BAS&&sel+4<=sv.nuit&&sel+4<=N_ENVERS){sel+=4;son(SO_CLIC);}if(pr&K_HAUT&&sel>=4){sel-=4;son(SO_CLIC);}
        if(pr&(K_B|K_MENU)){e=E_TITRE;sel=1;te=0;}else if(pr&K_A){son(SO_COIN);lance(sel);e=E_CARTON;te=0;}break;
      case E_MONDES:if(pr&K_BAS){sel=(u8)((sel+1)%3);son(SO_CLIC);}if(pr&K_HAUT){sel=(u8)((sel+2)%3);son(SO_CLIC);}if(pr&(K_B|K_MENU)){e=E_TITRE;sel=(u8)(nbTitre()-3);te=0;}else if(pr&K_A){son(SO_LETTRE);e=E_EXPLI;page=0;te=0;}break;
      case E_EXPLI:if(pr&K_A){if(page){son(SO_COIN);balade(sel);}else{page=1;te=0;son(SO_LETTRE);}}else if(pr&K_MENU)titre();else if(pr&K_B){son(SO_CLIC);te=0;if(page)page=0;else e=E_MONDES;}break;
      case E_CARTON:if(te>12&&(pr&K_A)){son(SO_CLIC);e=E_JEU;te=0;}if(pr&K_MENU)titre();break;
      case E_JEU:jouer(k);if((pr&K_MENU)&&e==E_JEU){ret=e;e=E_PAUSE;sel=0;son(SO_CLIC);}break;
      case E_FIN:if(te>30&&(pr&K_A)){son(SO_CLIC);if(nuit==N_ENVERS){titre();e=E_GENERIQUE;te=0;}else{lance(nuit==N_LIBRE?nuit:nuit+1);e=E_CARTON;te=0;}}else if(pr&K_MENU)titre();break;
      case E_LETTRE:if(te>20&&(pr&K_A)){te=0;son(SO_CARTE);if(page)deplie();else page=1;}break;
      case E_RATE:if(te>20&&(pr&K_A)){if(phase==13)deplie();else{lance(nuit);e=E_JEU;te=0;}}else if(pr&K_MENU)titre();break;
      case E_GENERIQUE:flane();if(te>40&&(pr&K_A)){son(SO_COIN);sv.vers=2;aSauver=true;lance(0);e=E_CARTON;te=0;}else if(pr&K_MENU)titre();break;   // volontaire : tout recommence
      case E_PAUSE:if(pr&K_BAS&&sel<4){sel++;son(SO_CLIC);}if(pr&K_HAUT&&sel){sel--;son(SO_CLIC);}
        if(sel==1||sel==2)reglage(sel==1);
        if(pr&(K_MENU|K_B))e=ret;else if(pr&K_A){if(sel==0){e=ret;son(SO_CLIC);}else if(sel==3){langue();}else if(sel==4){son(SO_CLIC);titre();}}break;}
    ambiance();}
  void langue(){sv.langue^=1;aSauver=true;son(SO_CLIC);rueE=0;rueC.hi=0xFFFFFFFF;if(e==E_PAUSE)ecritAdresse();}
  void reglage(bool s){int d=(pr&K_D?1:0)-(pr&K_G?1:0);if(!d)return;if(s){int v=sv.son+d;if(v>=0&&v<=6)sv.son=(u8)v;if(S)S->volume=sv.son;}else{int v=sv.lum+d;if(v>=0&&v<=3)sv.lum=(u8)v;}son(SO_CLIC);aSauver=true;}
  int nbTitre()const{return sv.nuit>N_LETTRE?6:5;}
  // lignes du titre : jouer, choisir une nuit, (sans fin), son, langue
  // titre et générique : on suit exactement l'axe de la rue, une géodésique. En hyperbolique, le moindre écart grandit comme exp(distance) :
  // il est donc remis à zéro à chaque pas. Au bout du plan, on repart du début sans toucher au menu.
  void flane(){q.va(.006f,0);q.range(M.A);if(fabsf(q.f.x)>fabsf(q.f.y))q.p.y=q.f.y=0;else q.p.x=q.f.x=0;q.fixe();
    if(q.c.n()>LOIN-3){debutPose();q.c.lo=0x1b;q.c.hi=3u<<26;q.va(-.2f,0);}}
  void menuTitre(){flane();
    int n=nbTitre();if(pr&K_BAS){sel=(u8)((sel+1)%n);son(SO_CLIC);}if(pr&K_HAUT){sel=(u8)((sel+n-1)%n);son(SO_CLIC);}
    int s=sel;if(n==5&&s>=2)s++;if(s==4)reglage(true);
    if(pr&K_A){son(SO_COIN);if(s==0){lance(sv.nuit>N_ENVERS?0:sv.nuit);e=E_CARTON;te=0;}else if(s==1){e=E_NUITS;sel=sv.nuit>N_ENVERS?N_ENVERS:sv.nuit;te=0;}else if(s==2){lance(N_LIBRE);e=E_CARTON;te=0;}else if(s==3){e=E_MONDES;sel=0;te=0;}else if(s==5)langue();}}
  void gagne(){e=E_FIN;te=0;son(SO_GAGNE);M.noir=0;float s=temps/25.f,ideal=parcouru/(.0165f*25);int r=3;if(pris)r--;if(m.genre==M_LETTRES&&s>ideal*1.0f+45)r--;if(r<1)r=1;etoiles=(u8)r;
    if(nuit<N_LIBRE){if(sv.et[nuit]<r)sv.et[nuit]=(u8)r;if(sv.nuit<=nuit)sv.nuit=(u8)(nuit+1);}else{if(sv.libre<250)sv.libre++;}aSauver=true;lui.on=false;if(S)S->peur=0;}
  void rate(int msg_){e=E_RATE;te=0;msg[0]=(u8)msg_;msg[1]=(u8)(msg_+1);son(SO_VOL);lui.on=false;}
  bool act(){return pr&K_A;}
  int invite;                                       // texte d'action affiché en bas, ou 0
  void jouer(u8 k){
    temps++;invite=0;
    if(pli&&phase==14){vCarte=false;zc=0;pli-=2;if(pli==56)son(SO_LETTRE);if(!pli){monde(0,1,0,false);debutPose();porte(poste,q.c,0,0,1);affiche();gagne();}return;}   // le plan se rouvre : Quintiaville
    if(pli){vCarte=false;zc=0;if(++pli==115){entreEnvers();dis(X_PLI2,60);son(SO_PORTE);}else if(pli==80)son(SO_LETTRE);else if(pli>=175){pli=0;dis(X_EN1,150);}return;}   // le plan se plie, puis la ville se referme
    const bool bal=m.genre==M_BALADE;vCarte=(k&K_B)&&(!M.monde||bal);marcher(k);
    if(bal){if(ENV&&msgT==1&&msg[0]==X_LIBRE)dis(X_REG,170);return;}
    vInd=(k&K_B)&&M.monde;
    if(vInd){indice();indVu=true;}
    if(M.monde){if(seul<400)seul++;else if(!msgT&&!indVu&&!lui.on){dis(X_INDICE,130);seul=-1100;}}   // au bout de 16 s (tout de suite la première nuit), puis chaque minute, tant qu'il n'a pas servi
    if(m.flags&F_TEMPS&&chrono>0&&--chrono==0){rate(X_TARD);return;}
    if(avant()){if(porteT<750)porteT++;else if(butD>.5f){porteT=0;adresse(m.genre==M_PORTE?3:2,3);invitant();ecritAdresse();son(SO_PORTE,50);dis(X_REPART,70);}   // toutes les trente secondes, sauf si l'on est devant
      V o=vers(q.c,ami.q.c,ami.q.p);if(!ami.et&&dist(o,q.p)<.62f){ami.et=1;son(SO_COIN);dis(m.genre==M_PORTE?X_INV5:X_INV8,130);}
      if(pres(butV)){invite=X_SUIVRE;if(act()){son(SO_PORTE);entreCouloirs();}}return;}
    switch(m.genre){
      case M_ENVERS:if(ENV)envers();else if(!(k&(K_HAUT|K_BAS))){invite=X_PLIER;if(act()){pli=1;zc=0;son(SO_LETTRE);dis(X_PLI1,110);}}break;
      case M_LECON:lecon();break;
      case M_LETTRES:if(pres(butV)){invite=phase?X_POINTE:X_GLISSE;if(act()){fait++;if(phase){gagne();return;}son(SO_LETTRE);if(m.flags&F_LUI&&fait==1&&!lui.on)luiT=60;if(fait<m.n)nouvelle();else{rentre();dis(X_RENTRE,90);}}}break;
      case M_PORTE:if(msgT==1&&msg[0]==X_DED5&&!indVu)dis(X_INDICE,130);sortieC();break;
      case M_PANNE:if(phase){if(pres(butV)){invite=X_POINTE;if(act()){gagne();return;}}}
        else for(int i=0;i<npt;i++)if(pt[i].k==2&&presDe(pt[i].c,pt[i].p,.17f)){invite=X_ALLUME;if(act()){pt[i].k=4;fait++;son(SO_LAMPE);if(fait>=m.n){rentre();M.noir=0;lui.on=false;luiT=30000;dis(X_RENTRE,110);}else proche();}}break;
      case M_COULOIRS:for(int i=0;i<npt;i++)if(pt[i].k==3&&presDe(pt[i].c,pt[i].p,.13f)){invite=X_RAMASSE;if(act()){pt[i].k=0;fait++;son(SO_COIN);if(fait==1)dis(X_RISQUE,130);}}
        if(fait>=m.n)sortieC();break;
      case M_CHAT:leChat();break;
      case M_ANCIEN:lAncien();break;
      case M_DERNIERE:if(lui.on&&luiD<.42f){V o=vers(q.c,lui.q.c,lui.q.p);if(pres(o,.42f)){invite=X_TENDS;if(act()&&luiD>.05f){fin();return;}}}break;}
    if(ENV&&e==E_JEU){return;}
    if(e==E_JEU){if(m.genre==M_LETTRES||(M.monde&&m.genre!=M_ANCIEN))rares();majLui();}}
  // ---------------------------------------------------------------- événements rares : rien ne les explique, et rien quand l'homme est tout près
  // le chat, assis sous une lampe : la lumière saute trois fois, on cligne des yeux, il n'est plus là. Ou, en ville, la prochaine horloge dont on s'approche fait tic-tac, jusqu'à ce qu'on s'en éloigne ; ses aiguilles, elles, ne bougent pas.
  void rares(){if(!rareT&&!rareG)return;const bool dg=lui.on&&(chasse||luiD<(M.monde?1.4f:.5f));V u={1,0,0};
    if(!rareG){if(dg||--rareT)return;rareE=rareS=0;
      if(!M.monde&&(rnd()&1)){rareG=2;return;}
      Cell c=M.monde?loin(q.c,2):pasVers(pasVers(q.c,butC),butC);if(c==q.c||publique(c)||ligne(q,vers(q.c,c,u))){rareT=20;return;}
      V f={0,1,0},h={0,0,-1};ami.q.c=c;ami.q.p=u;ami.q.f=f;ami.q.g=h;ami.on=true;ami.att=0;rareG=1;return;}
    if(rareG==2){if(dg||t%12)return;const int f=publique(q.c)?(int)(100-sqrtf(q.p.x*q.p.x+q.p.y*q.p.y)*180):0;if(f>5){if(!rareE)rareE=rareAv=1;if(!S||S->dem<2)son(SO_CLIC,t%24?f:f*2/3);}else if(rareE)rareG=0;return;}
    if(rareE){if((rareE&7)==1&&rareE<20)son(SO_CLIC);if(++rareE==28)ami.on=false;if(rareE>36)rareG=0;return;}
    V o=vers(q.c,ami.q.c,u);const bool v=ligne(q,o);if(v&&!dg&&pres(o,M.monde?.5f:.4f)){if(++rareS>12){rareE=1;rareAv=true;}}else if(!v&&++rareT>250){ami.on=false;rareG=0;rareT=20;}}
  void fin(){phase=9;Pose z=lui.q;gagne();lui.q=z;lui.on=true;M.noir=0;}
  void sortieC(){if(presDe(dest.c[0],devant(dest,.03f),.17f)){invite=X_SORS;if(act()){son(SO_PORTE);gagne();}}}
  void lecon(){ // cinq tournants à droite autour du pâté de maisons du coin 3
    static Cell an[6];if(te==1||temps==1){Cell c={0,0};an[0]=c;int k=0;for(int i=1;i<6;i++){Move x=bouge(c,k);c=x.c;an[i]=c;k=(x.side+1)&3;}dis(X_L1,130);fait=0;}
    if(fait<5){if(q.c==an[fait+1]){fait++;son(SO_COIN);if(fait>1)dis(X_L1+(fait-1)*2,fait==5?160:80);}
      else if(!(q.c==an[fait])&&!(fait&&q.c==an[fait-1])){int d=voisine(q.c,an[fait])?1:2;if(msg[0]!=X_LP||!msgT){dis(X_LP,100);son(SO_NON);}if(d>1&&++phase>40){lance(0);temps=1;lecon();dis(X_LE,140);}}else phase=0;}
    else if(presDe(pt[0].c,pt[0].p,.22f))gagne();}
  // le chat mène à la porte jaune ; arrivé au dernier carrefour (et = 2), il va s'asseoir à côté d'elle (et = 3)
  void leChat(){V o=vers(q.c,ami.q.c,ami.q.p);float d=dist(o,q.p);
    if(ami.et<2&&ami.q.c==dest.c[0]&&auCentre(ami)){ami.et=2;ami.att=150;vise(dest.c[0],devant(dest,.03f));son(SO_MIAOU);dis(X_INV10,130);}
    if(ami.et>=2&&msgT==1&&msg[0]==X_INV10)dis(X_ARRET,110);
    if(ami.et>=2){
      if(ami.et==2){V p=aCote();if(--ami.att<=20||(ami.q.c==dest.c[0]&&dist(p,ami.q.p)<.025f)){assis();ami.et=3;}else{V z=ami.q.c==dest.c[0]?p:vers(ami.q.c,dest.c[0],p);avance(ami,z,.017f);}}
      else if((t&127)==0&&d<3)son(SO_MIAOU,60);
      if(presDe(dest.c[0],devant(dest,.03f))){invite=X_ENTRE;if(act()){son(SO_PORTE);m=ANCIEN;fait=0;entreCouloirs();}}return;}   // la même nuit continue dedans
    if(d<.95f||(d<1.5f&&ami.att>0)){suitChemin(ami,dest.c[0],d<.35f?.024f:.017f);ami.att=20;ami.et=0;}
    else{if(ami.att)ami.att--;else ami.et=1;if((t&127)==0&&d<4)son(SO_MIAOU,70);if(d>3.2f){suitChemin(ami,q.c,.03f);}}}   // et = 1 : il s'est arrêté pour t'attendre
  void lAncien(){V o=vers(q.c,ami.q.c,ami.q.p);
    if(!ami.et){if(pres(o,.2f)){invite=X_PARLE;if(act()){ami.et=1;fait=1;son(SO_COIN);dis(X_TROUVE,140);}}return;}
    float d=dist(o,q.p);if(d>.17f){V z=vers(ami.q.c,q.c,q.p);if(d<.9f&&((t&3)?ami.att==1:ligne(ami.q,z))){ami.att=1;avance(ami,z,.0160f);ami.but=ami.q.c;}else{ami.att=0;suitChemin(ami,q.c,.0160f);}}
    if(d<.6f)sortieC();}
  // ---------------------------------------------------------------- ambiance : peur, néons, lumières de la console
  void ambiance(){int p=0;if(e==E_JEU&&lui.on&&m.genre!=M_DERNIERE){float x=luiVoit?1.3f-luiD*.55f:(luiD<1.1f?.55f-luiD*.4f:0);p=(int)(x*13);if(p<0)p=0;if(p>15)p=15;}
    if(M.peur<p)M.peur++;else if(M.peur>p)M.peur--;if(S){S->peur=M.peur;S->mode=(u8)(e==E_PAUSE?0:e==E_JEU&&chasse&&luiVoit&&m.genre!=M_DERNIERE?3:M.monde?2:ENV?4:1);}
    if(M.monde&&e==E_JEU){if(flic)flic--;else if((rnd()&(lui.on&&luiD<1.6f?31:255))==0)flic=(u8)(2+(rnd()&7));M.noir=flic&&(flic&2);}
    if(rareG==1&&rareE)M.noir=rareE<20&&(rareE&7)<3;
    if(coupLed&&e==E_JEU)coupLed--;
    int l=sv.lum;u8 a[6]={0,0,0,0,0,0};
    if(e==E_JEU&&lui.on&&luiD<2.2f&&l){                             // un éclat rouge à chacun de ses pas, du côté où il est ; éteint entre deux pas, et quand il s'arrête
      if(coupLed){float s=sinV(luiA);int f=(int)((2.2f-luiD)*(luiVoit?75:48))+24;f=f*(coupLed+1)/5;a[0]=(u8)(f*(1-s)*.62f);a[3]=(u8)(f*(1+s)*.62f);}}
    else if(l&&(e==E_FIN||e==E_GENERIQUE)){a[0]=a[3]=70;a[1]=a[4]=45;a[2]=a[5]=8;}
    else if(l&&M.monde&&!M.noir){a[0]=a[3]=22;a[1]=a[4]=18;}
    for(int i=0;i<6;i++){int v=a[i]*l/2;led[i]=(u8)(v>200?200:v);}}
  // ---------------------------------------------------------------- dessin
  void prepare(){
    M.nob=M.ntx=M.nvo=M.nic=0;{int h=(ENV?68:58)+(regard&~1);h=h<22?22:h>106?106:h;M.hor=h+2*(int)(sinV(marche*37)*1.45f*bob);}   // toujours pair ; dans l'envers, on lève un peu les yeux
    if(e==E_NUITS){zc=0;}
    int cible=vCarte?8:0;if(zc<cible)zc+=2;else if(zc>cible)zc-=2;
    if(pli&&e!=E_JEU&&e!=E_PAUSE)pli=0;
    if(pli){if(pli>=115)globe.debut(M.A,q,15+(pli-115)*46/45>61?61:15+(pli-115)*46/45);}
    else if(zc>=8){M.A.ici++;if(ENV)globe.debut(M.A,q,61);else carte.debut(M.A,q,M.monde);}
    else if(e!=E_EXPLI){M.debut(q);objets();if(!M.monde&&!ENV){Cell o={0,0};V z={1,0,0},p=vers(q.c,o,z);float c=dot(p,q.p);float s=sqrtf(fabsf(c*c-1)+1e-6f);M.ciel(dot(p,q.f),dot(p,q.g),26+(int)(30/(s<.3f?.3f:s)));}}
    interface();}
  void tour(Cell z,int k,int&nh){int x;u32 h;V u={1,0,0};u=vers(q.c,z,u);const float F=dot(u,q.f),R=dot(u,q.g),C=dot(u,q.p);   // une horloge, au milieu du rond d'un carrefour
    if(F>.01f&&F<7){M.projette(M.vis[ENV?k:0],u,x,h);V f=vers(z,q.c,q.f);const float n=1/sqrtf(f.x*f.x+f.y*f.y+1e-9f);auto&H=M.hl[nh];H.F=Moteur::q16(F);H.R=Moteur::q16(R);H.cz=(s32)((ENV?C:C<-1.9f?1.9f:-C)*16384);H.c=(s16)(f.x*n*16384);H.s=(s16)(f.y*n*16384);M.objet(x,h>16000?16000:h,S_HORLOGE,nh++);}}
  void objets(){
    int nh=0;if(ENV){Cell z={0,0};tour(z,M.ici,nh);}
    for(int k=0;k<M.nv;k++){const Noeud&n=M.A.t[M.vis[k].noeud];bool deja=false;for(int j=0;j<k;j++)if(M.vis[j].noeud==M.vis[k].noeud)deja=true;if(deja)continue;Cell c=n.c;int x;u32 gg;
      if(!M.monde&&!ENV&&nh<3&&publique(c))tour(c,k,nh);
      const bool va=!M.monde&&!ENV&&!M.noir&&lui.on&&voisine(c,lui.q.c);   // les réverbères vacillent autour de lui
      if(!M.monde)for(int v=0;v<4;v++){V l={ENV?ELT:LAMPT,ENV?ELX:LAMPX,ENV?ELX:LAMPX};l=rot(l,v);if(M.projette(M.vis[k],l,x,gg)){int f=M.noir||(va&&(melange(c,(t>>2)*4+v)&3)==0)?1:0;if(M.noir)for(int i=0;i<npt;i++)if(pt[i].k==4&&pt[i].c==c&&dot(pt[i].p,l)>-1.01f)f=0;M.objet(x,gg,S_LAMPE,f);}}
      if(!M.monde&&!c.n()&&!c.lo&&m.genre!=M_LECON&&e!=E_TITRE&&M.projette(M.vis[k],lanterne(),x,gg))M.objet(x,gg,S_LANTERNE,128);
      for(int i=0;i<npt;i++)if(pt[i].c==c&&M.projette(M.vis[k],pt[i].p,x,gg)){if(pt[i].k==6)M.objet(x,gg,S_DEST,0);else if(pt[i].k==1)M.objet(x,gg,S_LANTERNE,128);else if(pt[i].k==3)M.objet(x,gg,S_LETTRE,64);else if(pt[i].k==2&&(t&8))M.objet(x,gg,S_REVERB,64);}
      if(lui.on&&lui.q.c==c&&M.projette(M.vis[k],lui.q.p,x,gg)){static const u8 P_[4]={0,1,0,2};if(ENV)M.objet(x,gg,S_ANCIEN,32|P_[(int)(lui.marche*14)&3]);else M.objet(x,gg,S_DEST,(lui.att>0?0:(int)(lui.marche*16)&3));}
      if(ami.on&&ami.q.c==c&&M.projette(M.vis[k],ami.q.p,x,gg)){if(m.genre==M_CHAT||rareG==1){V d=ami.q.f;M.objet(x,gg,S_CHAT,(ami.att>=19?(int)(ami.marche*22)&3:0)|(dot(vers(q.c,ami.q.c,ami.q.p+d*.1f),q.g)<dot(vers(q.c,ami.q.c,ami.q.p),q.g)?16:0));}else{static const u8 P_[4]={0,1,0,2};M.objet(x,gg,S_ANCIEN,ami.et&&M.monde?P_[(int)(ami.marche*14)&3]:0);}}
    }}
  static const u16 OR=0xFE89,BLANC=0xFFFF,GRIS=0xB5BB,BLEU=0xCEFF;
  void ligneMenu(int y,const char*s,bool on){if(on){int w=largeur(s,1);M.centre(y,s,OR);M.texte((SW-w)/2-9,y,">",OR);}else M.centre(y,s,0xE73E);}
  void jauge(int y,const char*n,int v,int mx,bool on){char*d=be;int k=ecritDans(d,20,"%s  ",n);for(int i=0;i<mx;i++)if(k<24)d[k++]=i<v?'|':'.';d[k]=0;ligneMenu(y,d,on);}
  void fleche(float a,int ico){int s=a>1.6f?1:a<-1.6f?-1:0;float x=a/1.6f;if(x>1)x=1;if(x<-1)x=-1;int X=80+(int)(x*50);Moteur::Icone i={(s16)(X-9),13,(u8)ico,0};M.ic[M.nic++]=i;if(s)M.texte(X+(s>0?12:-17),16,s>0?">":"<",BLANC);}
  void interface(){
    switch(e){
      case E_TITRE:{M.voile(0,0,SW,46,1);M.centre(8,T(X_TITRE),0xFF14,2);M.centre(28,T(X_SOUS),0xFF14);int n=nbTitre(),y=128-n*11-4;M.voile(24,y-4,136,SH,1);int r=0;ligneMenu(y,T(X_JOUER),sel==r++);ligneMenu(y+11,T(X_NUITS),sel==r++);if(n==6)ligneMenu(y+22,T(X_SANSFIN),sel==r++);ligneMenu(y+11*r,T(X_BALADE),sel==r);r++;jauge(y+11*r,T(X_SON),sv.son,6,sel==r);r++;ligneMenu(y+11*r,T(X_LANGUE),sel==r);}break;
      case E_NUITS:{M.voile(0,0,SW,SH,2);M.centre(6,T(X_NUITS),OR);
        static const char*const C_[11]={"1","2","3","4","5","6","7","8","9","10","11"};
        for(int i=0;i<11;i++){int x=22+(i%4)*32,y=26+(i/4)*22;if(M.ntx<13)M.texte(x+(i<9?3:0),y,C_[i],i==sel?OR:i<=sv.nuit?BLANC:0x4A6B);}
        M.centre(98,sel<=sv.nuit?T(X_NOM+sel):"?",OR);{int k=sv.et[sel];static const char*const E_[4]={". . .","* . .","* * .","* * *"};M.centre(111,E_[k>3?0:k],0xFE89);}}break;
      case E_MONDES:M.voile(0,0,SW,SH,2);M.centre(12,T(X_BALADE),OR,2);for(int i=0;i<3;i++)ligneMenu(46+i*16,T(X_MONDE+i),sel==i);M.centre(104,T(X_MONDED+sel),GRIS);break;
      case E_EXPLI:M.centre(6,T(X_MONDE+sel),OR);M.texte(47,35,"4",BLANC);M.texte(76,35,">",GRIS);M.texte(109,35,sel<2?"5":"3",BLANC);for(int i=0;i<4;i++)if(te>i*4)M.centre(66+i*11,T(X_GEO+sel*8+page*4+i),BLANC);
        if(te>18&&(te&16))M.centre(115,T(page?X_A:X_SUITE),OR);break;
      case E_CARTON:{M.voile(0,0,SW,SH,2);if(nuit!=N_LIBRE){ecritDans(be,26,"%s %d",T(X_NUIT),nuit+1);M.centre(12,be,GRIS);M.centre(25,T(X_NOM+nuit),OR);for(int i=0;i<4;i++)if(te>6+i*5)M.centre(48+i*12,T((!nuit&&sv.vers==2?X_BOUCLE:X_INTRO+nuit*4)+i),BLANC);}
        else{M.centre(25,T(X_SANSFIN),OR);ecritDans(be,26,"%s %d",T(X_NUIT),sv.libre+1);M.centre(56,be,BLANC);}
        if(te>28&&(te&16))M.centre(112,T(X_A),OR);}break;
      case E_FIN:{M.voile(0,0,SW,SH,te>8&&nuit!=N_LETTRE?2:1);ecritDans(be,26,"%s %d",T(X_NUIT),nuit<N_LIBRE?nuit+1:sv.libre);M.centre(8,be,GRIS);{static const char*const E_[4]={"",  "*","* *","* * *"};int n=te>10?(te-4)/7:0;if(n>etoiles)n=etoiles;M.centre(20,E_[n],0xFE89,2);}
        if(nuit!=N_LIBRE)for(int i=0;i<4;i++)M.centre(44+i*12,T(X_FIN+nuit*4+i),BLANC);ecritDans(adr,34,"%s : %d m   %s : %d:%02d",T(X_MARCHE),(int)metres,T(X_TEMPS),(int)(temps/1500),(int)(temps/25%60));M.centre(97,adr,GRIS);if(te>30&&(te&16))M.centre(114,T(X_SUITE),OR);}break;
      case E_LETTRE:M.voile(0,0,SW,SH,2);for(int i=0;i<4;i++)if(te>i*5)M.centre(34+i*12,T(X_LETTRE1+page*4+i),BLANC);if(te>20&&(te&16))M.centre(100,T(X_SUITE),OR);break;
      case E_RATE:M.voile(0,0,SW,SH,2);if(phase!=13)M.centre(26,T(X_RATE),0xFA69,2);M.centre(56,T(msg[0]),BLANC);M.centre(68,T(msg[1]),BLANC);if(te>20&&(te&16))M.centre(100,T(X_ENCORE),OR);break;
      case E_GENERIQUE:M.voile(0,36,SW,96,1);M.centre(44,T(X_MERCI),OR);M.centre(62,T(X_MERCI+1),BLANC);M.centre(78,T(X_MERCI+2),GRIS);if(te>40)M.centre(108,T(X_VOLONT),OR);break;
      case E_PAUSE:M.voile(0,0,SW,SH,2);M.centre(12,T(X_PAUSE),OR,2);ligneMenu(40,T(X_REPR),sel==0);jauge(53,T(X_SON),sv.son,6,sel==1);jaugeL(66);ligneMenu(79,T(X_LANGUE),sel==3);ligneMenu(92,T(X_ABANDON),sel==4);M.centre(106,T(X_REGAIDE),GRIS);M.centre(117,T(M.monde&&m.genre!=M_BALADE?X_INDAIDE:X_CARTEAIDE),GRIS);break;
      case E_JEU:enJeu();break;}}
  char bl[26];
  void jaugeL(int y){int k=ecritDans(bl,20,"%s  ",T(X_LUM));for(int i=0;i<3;i++)if(k<24)bl[k++]=i<sv.lum?'|':'.';bl[k]=0;ligneMenu(y,bl,sel==2);}
  void enJeu(){
    if(rareG==1&&rareE>21){const int E=rareE,p=E<25?(E-21)*22:E<30?66:(35-E)*13;if(p>0){M.voile(0,0,SW,p,4);M.voile(0,SH-p,SW,SH,4);}}   // les paupières
    if(pli){if(msgT){M.voile(0,105,SW,SH,2);const char*b=T(msg[1]);M.centre(b[0]?107:112,T(msg[0]),BLANC);M.centre(118,b,BLANC);}return;}
    if(zc>=8){marques();return;}
    bool fl=butOn&&(m.flags&F_FLECHE||phase==1||m.genre==M_CHAT)&&!M.monde&&m.genre!=M_LECON;
    if(m.genre==M_DERNIERE&&lui.on){fleche(luiA,S_LETTRE);ecritDans(bd,10,"%d m",(int)(luiD*metre()));M.centre(30,bd,BLANC);}
    else if(m.genre==M_CHAT&&!butOn){V o=vers(q.c,ami.q.c,ami.q.p);fleche(angle(q,o),S_CHAT);ecritDans(bd,10,"%d m",(int)(dist(o,q.p)*metre()));M.centre(34,bd,BLANC);}
    else if(fl){const int ic=symbole();fleche(butA,ic);ecritDans(bd,10,"%d m",(int)(butD*metre()));M.centre(16+SPR[ic].h,bd,BLANC);}
    if(vInd){fleche(indA,indI);ecritDans(bd,10,"%d m",(int)(indD*10));M.centre(16+SPR[indI].h,bd,BLANC);}
    if(m.genre==M_LECON&&fait==5){V o=vers(q.c,pt[0].c,pt[0].p);fleche(angle(q,o),S_LANTERNE);}
    if(m.genre==M_LECON){be[0]=0;static const char*const C_[6]={". . . . .",". . . . .","* . . . .","* * . . .","* * * . .","* * * * ."};M.texte(4,3,C_[fait],OR);}
    else if(ENV&&m.genre==M_ENVERS){ecritDans(be,26,"%d/%d",phase==10?(fait?fait-1:0):phase==11?fait+1:phase==13?(int)effort:droit,phase==12?4:phase==13?6:3);M.texte(4,3,be,OR);}
    else if(m.genre==M_LETTRES&&!phase){ecritDans(be,26,"%d/%d",fait+1,m.n);M.texte(4,3,be,OR);}
    else if((m.genre==M_PANNE&&!phase)||(m.genre==M_COULOIRS&&M.monde)){ecritDans(be,26,"%d/%d",fait,m.n);M.texte(4,3,be,OR);}
    if(m.flags&F_TEMPS){ecritDans(bl,26,"%d:%02d",chrono/1500,chrono/25%60);M.texte(4,14,bl,chrono<375?0xFA69:BLANC);}
    if(!M.monde&&rue[0]){int w=largeur(rue,1);M.voile(SW-w-6,1,SW,12,1);M.texte(SW-w-3,3,rue,BLEU);}
    if(souffle<1){M.voile(4,24,36,27,2);static char s_[12];int n=(int)(souffle*9+.5f);for(int i=0;i<n;i++)s_[i]='-';s_[n]=0;M.texte(4,21,s_,essouffle?0xFA69:0x8F16);}
    if(invite){M.centre(98,T(invite),(t&8)?BLANC:OR);}
    if(msgT){M.voile(0,105,SW,SH,2);const char*a=T(msg[0]),*b=T(msg[1]);M.centre(b[0]?107:112,a,BLANC);M.centre(118,b,BLANC);return;}
    const char*a=0,*b="";
    if(m.genre==M_LETTRES||avant()||phase==1){if(!M.monde){a=adr;b=adr2;}}
    if(M.monde&&(m.genre==M_PORTE||(m.genre==M_COULOIRS&&fait>=m.n))){a=T(X_PORTEV);b=T(X_PORTEVB);}
    else if(m.genre==M_COULOIRS&&M.monde){a=T(X_RESTE);}
    else if(m.genre==M_PANNE&&!phase)a=T(X_RALLUME);
    else if(m.genre==M_CHAT){const int k=ami.et>1?X_JAUNE:ami.et?X_ATTEND:X_CHAT;a=T(k);b=T(k+1);}
    else if(m.genre==M_ANCIEN&&M.monde){a=T(ami.et?X_RAMENE:X_CHERCHE);b=T(ami.et?X_RAMENEB:X_CHERCHEB);}
    else if(m.genre==M_DERNIERE){a=T(X_LUI);b=T(X_LUIB);}
    if(m.genre==M_ENVERS&&!ENV){a=T(X_PLAN);b=T(X_PLANB);}
    if(ENV&&m.genre==M_ENVERS){a=phase==10?T(X_EN1B):phase==11?adr:T(X_EN5B);b="";}
    if(a&&!invite){bool d=b[0];M.voile(0,d?107:115,SW,SH,1);M.centre(d?109:118,a,0xF79E);if(d)M.centre(118,b,GRIS);}}
  void marque(Cell c,V p,int ico){V o=vers(q.c,c,p);float k=1-dot(o,q.p),X=dot(o,q.g),Y=dot(o,q.f);if(ENV){k=1;if(dot(o,q.p)<0)k=sqrtf(X*X+Y*Y)+1e-4f;}   // sur l'autre face du globe : au bord, dans sa direction
    int x=80+(int)(X/k*61),y=64-(int)(Y/k*61);const SprT&s=SPR[ico];Moteur::Icone i={(s16)(x-s.w/2),(s16)(y-s.h/2),(u8)ico,0};if(M.nic<10)M.ic[M.nic++]=i;}
  int symbole()const{return phase==1?S_LANTERNE:m.genre==M_PANNE?S_REVERB:avant()||m.genre==M_CHAT?S_PORTEJ:S_LETTRE;}   // ce qu'on cherche : le même dessin en haut de l'écran et sur la carte
  void marques(){Cell z={0,0};V u={1,0,0};if(M.monde)marque(z,u,S_PORTEJ);else{marque(z,u,S_CADRAN);marque(poste.c[0],devant(poste,0),S_LANTERNE);   // l'horloge et la Poste sont au même carrefour : de loin, on les écarte
      Moteur::Icone&h=M.ic[0];const int d=h.x+6-M.ic[1].x-6,v=h.y+6-M.ic[1].y-9;if(d>-12&&d<12&&v>-15&&v<15)h.x=(s16)(M.ic[1].x+(d>0?13:-14));
      if(!ENV)for(int i=0;i<Atlas::N&&M.nic<6;i++){const Noeud&n=M.A.t[i];if((u16)(M.A.ici-n.vu)<2&&n.c.n()&&distArbre(q.c,n.c)<5&&publique(n.c)){V o=vers(q.c,n.c,u);if(dot(o,q.p)>-8)marque(n.c,u,S_CADRAN);}}}
    if(butOn&&phase!=1&&(t&15)<11&&(m.genre==M_LETTRES||avant()||m.genre==M_CHAT||ENV))marque(butC,butP,symbole());
    if(ENV&&phase==12&&npt&&(t&15)<11)marque(pt[0].c,pt[0].p,S_LETTRE);
    if(m.genre==M_CHAT&&!butOn&&(t&15)<11)marque(ami.q.c,ami.q.p,S_CHAT);
    if(m.genre==M_PANNE&&!phase&&(t&15)<11)for(int i=0;i<npt;i++)if(pt[i].k==2)marque(pt[i].c,pt[i].p,S_REVERB);   // tous ceux qui restent à rallumer
    M.texte(78,60,"^",0xFA69);if(rue[0]&&!M.monde)M.texte(3,118,rue,BLEU);}
  int budget;u8 page,oeil;s16 regard;                              // oeil : 1 bouton tenu, 2 il a servi à regarder ; regard : décalage de l'horizon, en pixels
  enum{HAUT_=46,BAS_=36};
  // promenade : un pâté de maisons ordinaire, et celui du monde choisi. Leurs coins font tous un angle droit : c'est la forme exacte vue sur la
  // carte (modèle conforme), bornée par des arcs de cercle : creux pour cinq coins, bombés pour trois. Centres et rayons en quarts de pixel.
  void figure(int x0,u16*b){static const s16 C5[5][2]={{0,-362},{344,-112},{213,293},{-213,293},{-344,-112}},C3[3][2]={{0,218},{189,-109},{-189,-109}};
    const u16 fond=rev(sel==0?0x1069:sel==1?0x2920:0x08AA),mur=rev(sel==0?0xD42B:sel==1?0xB4C6:0x2C98),bord=rev(sel==0?0xFF14:sel==1?0xFF10:0xCF1F);
    for(int x=x0;x<x0+8;x++){u16*d=b+(x-x0)*SH;for(int y=0;y<SH;y++)d[y]=fond;
      if(x>=36&&x<64)for(int y=26;y<54;y++)d[y]=x<38||x>61||y<28||y>51?rev(0xAD55):rev(0x52AA);
      const int X=(x-112)*4+2;if(X<-84||X>84)continue;for(int y=19;y<61;y++){const int Y=((sel==2?43:40)-y)*4-2;if(X*X+Y*Y>81*81)continue;int m=1<<30;
        if(sel<2)for(int i=0;i<5;i++){const int u=X-C5[i][0],v=Y-C5[i][1],q=u*u+v*v-301*301;if(q<m)m=q;}else for(int i=0;i<3;i++){const int u=X-C3[i][0],v=Y-C3[i][1],q=268*268-u*u-v*v;if(q<m)m=q;}
        if(m>0)d[y]=m<4400?bord:mur;}}}
  void bande(int k,u16*b){
    if(e==E_EXPLI){figure(k*8,b);M.dessus(k*8,b);return;}
    if(pli||(zc>=8&&ENV)){if(pli&&pli<115)globe.plan(k*8,b,pli<55?0:pli>=111?256:(pli-55)*256/56);else globe.bande(k*8,b);M.dessus(k*8,b);}
    else if(zc>=8){if(!k)budget=3;carte.bande(k*8,b,M.A,vus,budget);M.dessus(k*8,b);}else M.bande(k,b);}
};
}
