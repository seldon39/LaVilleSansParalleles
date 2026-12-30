// Petit synthétiseur : boîte à musique à cinq temps (un par coin), vent, bourdonnement des néons, cœur, pas et bruitages.
// echant() est appelé par l'interruption audio (12000 Hz) ; le jeu ne fait que régler des nombres.
#pragma once
#include <stdint.h>
#include <string.h>
namespace P{
static const uint32_t NOTE0[12]={2247346494u,2380980670u,2522561148u,2672560440u,2831479154u,2999847666u,3178227890u,3367215155u,3567440188u,3779571220u,4004316221u,4242425254u};
enum Son{SO_PAS,SO_CLIC,SO_LETTRE,SO_COIN,SO_GAGNE,SO_CARTE,SO_NON,SO_VOL,SO_VU,SO_LUI,SO_PORTE,SO_LAMPE,SO_CRAIE,SO_MIAOU,SO_TEL};
struct Voix{uint32_t ph,inc;int32_t vol;int16_t dec;};
struct Effet{uint32_t ph,inc;int32_t vol,dinc;int16_t dec;uint16_t n;uint8_t bruit;};
struct Synth{
  Voix v[4];Effet f[2];uint32_t lfsr;int16_t cnt;int32_t souffle;uint32_t neon;uint16_t t;uint8_t pas5,mes,reste,coeurT;uint16_t vph;uint8_t arp;int16_t gorge,lo,bd;
  volatile uint8_t volume,mode,peur,dem,dv;               // mode : 0 silence, 1 ville, 2 couloirs, 3 poursuite, 4 l'envers ; dem : bruitage demandé, dv : sa force
  void init(){memset(this,0,sizeof *this);lfsr=0xACE1u;cnt=1;volume=4;}
  static uint32_t inc(int n){uint32_t v=NOTE0[n%12]>>(10-n/12);return v+v/3;}   // table à 16000 Hz
  void joue(int s,int force=100){dv=(uint8_t)force;dem=(uint8_t)(s+1);}   // la force d'abord : l'interruption lit les deux dès que dem est posé
  void lance(int s,int fo){
    static const struct{uint8_t n0;int16_t gl;uint8_t br,len,vol;}T[]={{38,-300,1,5,26},{84,0,0,4,40},{70,300,1,9,40},{81,0,0,22,60},{74,0,0,46,70},{76,200,1,8,34},{52,0,0,14,50},{57,-60,2,60,110},{45,-12,2,50,90},{26,-200,2,9,110},{40,-90,1,30,90},{69,260,0,26,60},{74,-30,1,14,40},{68,0,3,70,50},{78,0,0,71,60}};
    const auto&e=T[s];const bool sec=s==SO_PAS||s==SO_CLIC||s==SO_LUI;Effet&q=f[sec?0:1];if(s==SO_PAS&&q.n&&q.bruit==2)return;
    q.inc=inc(e.n0);q.dinc=((int32_t)(q.inc>>12)*e.gl)>>8;q.n=e.len;q.bruit=e.br;q.vol=((int32_t)e.vol*fo/100)<<4;q.dec=(int16_t)(q.vol/(e.len?e.len:1));if(!sec)arp=s==SO_GAGNE?1:s==SO_COIN?2:s==SO_TEL?3:s==SO_MIAOU?4:0;if(arp==4){q.dec=0;gorge=121;}}   // un pas ne coupe pas la clochette
  void frappe(int i,int n,int vol,int dec){Voix&q=v[i];q.inc=inc(n);q.vol=vol<<6;q.dec=(int16_t)dec;}
  void tic(){                                             // 75 fois par seconde
    if(dem){int s=dem-1;dem=0;lance(s,dv);}
    for(int i=0;i<2;i++){Effet&q=f[i];if(q.n){q.n--;q.inc+=(uint32_t)q.dinc;q.vol-=q.dec;if(q.vol<0||!q.n){q.vol=0;q.n=0;}}}
    if(arp&&f[1].n){static const uint8_t G[5]={74,78,81,86,90};int k=f[1].n;if(arp==1){int i=(46-k)/6;f[1].inc=inc(G[i>4?4:i]);}else if(arp==4){Effet&q=f[1];q.inc+=k>52?4665000:-438000;gorge+=k>41?7:-4;if(k==43)q.dec=(int16_t)(q.vol/43);}else if(arp==3){Effet&q=f[1];q.inc=inc(k&2?82:78);if((k&3)==3){q.vol=k*13;q.dec=(int16_t)(k*2);}}else if(k==14)f[1].inc=inc(86);}
    for(int i=0;i<4;i++){Voix&q=v[i];q.vol-=(q.vol*q.dec)>>12;q.vol-=2;if(q.vol<0)q.vol=0;}
    if(!mode){return;}
    vph++;{int w=vph>>3&63;w=w<32?w:63-w;souffle=mode==2?3:4+(w>>2);}
    if(peur>2){if(coeurT)coeurT--;else{coeurT=(uint8_t)(70-peur*3);frappe(3,28,62,260);}if(coeurT==(uint8_t)(70-peur*3)-14)frappe(3,26,46,300);}
    if(reste){reste--;return;}
    static const uint8_t ACCORD[5][3]={{50,57,65},{46,53,62},{53,60,69},{48,55,64},{45,52,61}},MEL[5][5]={{74,0,77,76,72},{74,70,0,69,65},{72,0,69,77,76},{79,76,0,72,74},{73,0,76,81,0}},
      MIR[5][5]={{74,0,70,72,76},{74,77,0,79,82},{76,0,79,70,72},{69,72,0,76,74},{76,0,73,69,0}};   // l'envers : la même mélodie, en miroir
    if(mode==1||mode==4){reste=33;int m=mes%5,tr=mes/5;const uint8_t*a=ACCORD[m];int n=(mode==4?MIR:MEL)[m][(pas5+tr)%5];                   // la mélodie tourne d'un cran à chaque reprise, comme le pâté de maisons
      if(pas5==0)frappe(2,a[0]-12,90,30);else if(pas5==2||pas5==3)frappe(1,a[pas5-1],26,70);
      if(n&&peur<8&&(tr%3!=2||!(pas5&1)))frappe(0,n+(tr%4==3?12:0),46,90);
      if(++pas5>=5){pas5=0;mes=mes>=59?0:mes+1;}}
    else if(mode==2){reste=60;pas5++;uint32_t r=lfsr;if((r&15)<3)frappe(0,49+((r>>4)&3)*3,14,16);if((r&31)==9)frappe(1,86+(r>>5&1),8,60);}
    else{reste=(uint8_t)(12);static const uint8_t B[8]={26,0,26,27,0,26,32,0};int n=B[pas5&7];pas5++;if(n)frappe(2,n+12,84,120);if((pas5&15)==1)frappe(0,75,30,24);if((pas5&15)==9)frappe(1,76,26,24);}
  }
  inline __attribute__((always_inline)) int echant(){     // environ -500..500
    if(--cnt<=0){cnt=160;tic();}
    int o=0;{Voix&q=v[0];if(q.vol){q.ph+=q.inc;int32_t t=(int32_t)(q.ph^(uint32_t)((int32_t)q.ph>>31));o=(((t>>23)-128)*q.vol)>>7;}}
    {Voix&q=v[1];if(q.vol){q.ph+=q.inc;int a=q.vol>>1;if(q.ph>>30)a=-(a>>1);o+=a;}}
    {Voix&q=v[2];if(q.vol){q.ph+=q.inc;int32_t t=(int32_t)(q.ph^(uint32_t)((int32_t)q.ph>>31));o+=(((t>>23)-128)*q.vol)>>7;}}
    {Voix&q=v[3];if(q.vol){q.ph+=q.inc;int32_t t=(int32_t)(q.ph^(uint32_t)((int32_t)q.ph>>31));o+=(((t>>23)-128)*q.vol)>>6;}}
    o>>=5;
    uint32_t l=lfsr;l=(l>>1)^((0u-(l&1))&0xB400u);lfsr=l;
    if(mode==2){neon+=35791394u;o+=(int)(neon>>31)*18+(int)(neon>>30&1)*10-14;if((l&7)==0)o+=(l&8)?5:-5;}   // néons : 100 Hz
    else if(mode){int a=(int)(l&31)-16;vph_+=((a*souffle)-vph_)>>4;o+=vph_>>2;}
    {Effet&q=f[0];if(q.vol){q.ph+=q.inc;int a=q.vol>>4;if(q.bruit==1?(l>>(q.ph>>30))&1:q.bruit?((q.ph>>31)^((l>>2)&(q.ph>>30)&1)):q.ph>>31)a=-a;o+=a;}}
    {Effet&q=f[1];if(q.vol){q.ph+=q.inc;int a=q.vol>>4;if(q.bruit==3){int x=q.ph<465000000u?a:-(a>>3);lo+=(gorge*bd)>>8;int h=x-lo-(bd>>3);bd+=(gorge*h)>>8;a=bd+(x>>2);}else if(q.bruit==1?(l>>(q.ph>>30))&1:q.bruit?((q.ph>>31)^((l>>2)&(q.ph>>30)&1)):q.ph>>31)a=-a;o+=a;}}
    return o;}
  int32_t vph_;
};
}
