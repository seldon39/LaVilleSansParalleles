// Les carrefours de la ville : cellules du pavage {4,5} du plan hyperbolique (carrés, cinq autour de chaque sommet).
// Un carrefour est désigné par son chemin depuis la Poste, dans un arbre : la ville est infinie et rien n'est stocké.
#pragma once
#include <stdint.h>
typedef uint8_t u8;typedef uint16_t u16;typedef uint32_t u32;typedef uint64_t u64;typedef int32_t s32;typedef int16_t s16;typedef int8_t s8;typedef int64_t s64;
namespace P{
#ifndef HOT
#define HOT
#endif
struct Cell{u32 lo,hi;                            // deux bits par pas (le premier en bas) ; les six bits du haut : nombre de pas (25 au plus)
  bool operator==(const Cell&o)const{return lo==o.lo&&hi==o.hi;}
  bool operator<(const Cell&o)const{return hi<o.hi||(hi==o.hi&&lo<o.lo);}
  int n()const{return hi>>26;}
  int digit(int k)const{return k<16?(lo>>(2*k))&3:(hi>>(2*k-32))&3;}
  Cell plus(int i)const{int k=n();Cell c=*this;if(k<16)c.lo|=(u32)i<<(2*k);else c.hi|=(u32)i<<(2*k-32);c.hi+=1u<<26;return c;}
  Cell moins()const{int k=n()-1;Cell c=*this;if(k<16)c.lo&=~(3u<<(2*k));else c.hi&=~(3u<<(2*k-32));c.hi-=1u<<26;return c;}
};
static const int LOIN=16;                         // carrefour le plus éloigné où l'on puisse marcher ; la vue va 8 carrefours plus loin
enum{CH=0,PA=1,SA=2};                             // côté menant plus loin de la Poste, plus près, à la même distance
struct State{u8 r[4],m[4];};                      // côtés 0 à 3 dans le sens direct ; le côté 0 mène au parent ; sommet v entre les côtés v et v+1
struct Move{Cell c;u8 side;};
inline State child(const State&c,int i){State d={{PA,CH,CH,CH},{0,0,0,0}};
  for(int k=0;k<2;k++){int nb=k?(i+3)&3:(i+1)&3,v=k?(i+3)&3:i,side=k?1:3,dv=k?0:3;
    if(c.r[nb]==CH)d.m[dv]=1;else if(c.r[nb]==SA)d.m[dv]=2;else if(c.m[v]==1)d.r[side]=SA;else{d.r[side]=PA;d.m[k?1:2]=1;}}
  return d;}
inline State state(Cell c){State s={{CH,CH,CH,CH},{0,0,0,0}};int n=c.n();for(int k=0;k<n;k++)s=child(s,c.digit(k));return s;}
Move bouge(Cell c,int i);
// tourne autour d'un sommet, quatre pas, jusqu'au voisin situé juste avant
inline Move autour(Cell c,int v,int dir){for(int k=0;k<4;k++){Move m=bouge(c,dir?(v+1)&3:v);c=m.c;v=dir?m.side:(m.side+3)&3;}Move o={c,(u8)(dir?(v+1)&3:v)};return o;}
#ifdef PAVAGE_ICI
Move bouge(Cell c,int i){
  if(i==0&&c.n()){Move m={c.moins(),(u8)c.digit(c.n()-1)};return m;}
  State s=state(c);
  if(s.r[i]==CH){State d=child(s,i);if(d.r[1]!=PA){Move m={c.plus(i),0};return m;}return autour(c,(i+3)&3,0);} // deux parents : l'autre donne son nom au carrefour
  return i==3?autour(c,3,1):autour(c,0,0);}
#endif
inline u32 melange(Cell c,u32 k){u32 h=(c.lo^(c.hi*2166136261u)^(k*2654435761u))*2246822519u;h^=h>>15;h*=2246822519u;h^=h>>13;h*=3266489917u;return h^h>>16;}
// distance dans l'arbre : majorant de la distance par les rues, calculé d'un coup d'œil
inline int commun(Cell a,Cell b){int n=a.n()<b.n()?a.n():b.n(),k=0;while(k<n&&a.digit(k)==b.digit(k))k++;return k;}
inline int distArbre(Cell a,Cell b){return a.n()+b.n()-2*commun(a,b);}
}
